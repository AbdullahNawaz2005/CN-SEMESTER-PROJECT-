// The login token is kept only in memory, so refreshing the page signs the user out.
let accessToken = null;
let expiryTimer;
let user = null;
const listeners = new Set();
export const subscribeAuth = (listener) => { listeners.add(listener); return () => listeners.delete(listener); };
export const getAuthUser = () => user;
// Saves or clears the login and tells the page to update. Signs out when the token expires.
export function setAccessToken(token, nextUser = null, expiresIn = 1800) {
  clearTimeout(expiryTimer);
  accessToken = token;
  user = nextUser;
  listeners.forEach(listener => listener());
  if (token) expiryTimer = setTimeout(() => {
    setAccessToken(null);
    window.dispatchEvent(new Event('nethelp:expired'));
  }, expiresIn * 1000);
}

const API_BASE = import.meta.env?.VITE_API_URL || 'http://localhost:8000/api';

class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

// Every call to the backend goes through this function.
async function request(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  const sentToken = accessToken;
  const config = {
    // Logged in users send their token. Guests send their guest token. Neither means a new guest.
    headers: { 'Content-Type': 'application/json', ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : sessionStorage.getItem('nethelp.guest') ? { 'X-Guest-Token': sessionStorage.getItem('nethelp.guest') } : {}) },
    credentials: 'omit',
    // Give up after 15 seconds instead of waiting forever.
    signal: AbortSignal.timeout(15000),
    ...options,
  };

  try {
    const response = await fetch(url, config);
    if (!response.ok) {
      // The login is no longer valid, so sign the user out.
      if (response.status === 401 && sentToken && sentToken === accessToken) {
        setAccessToken(null);
        window.dispatchEvent(new Event('nethelp:expired'));
      }
      const data = await response.json().catch(() => null);
      throw new ApiError(
        data?.error?.message || data?.detail || `Request failed with status ${response.status}`,
        response.status,
        data
      );
    }
    return options.binary ? await response.blob() : await response.json();
  } catch (error) {
    if (error instanceof ApiError) throw error;
    // No reply from the server at all, for example when it is off or still waking up.
    throw new ApiError('Unable to connect to the server. Please try again.', 0, null);
  }
}

// --- Problems ---
export const getProblems = () => request('/problems');

// --- Sessions ---
export async function createSession(problemId) {
  // Verify storage before creating a session whose credential must survive refresh.
  sessionStorage.setItem('nethelp.storage', 'ready');
  const view = await request('/sessions', {
    method: 'POST', body: JSON.stringify({ problem_id: problemId }),
  });
  // Keep the guest token for this tab, so the guest can open their history.
  if (view.guest_token) sessionStorage.setItem('nethelp.guest', view.guest_token);
  return view;
}

export const getCurrentQuestion = (sessionId) => request(`/sessions/${sessionId}/current`);

// Sends one answer. The reply is the next question or the diagnosis.
export const submitAnswer = (sessionId, questionId, optionId) => request(`/sessions/${sessionId}/answers`, {
  method: 'POST',
  body: JSON.stringify({ question_id: questionId, option_id: optionId }),
});

export const goBack = (sessionId) => request(`/sessions/${sessionId}/back`, { method: 'POST' });

export const cancelSession = (sessionId) => request(`/sessions/${sessionId}/cancel`, { method: 'POST' });

export const submitFeedback = (sessionId, resolved) => request(`/sessions/${sessionId}/feedback`, {
  method: 'POST',
  body: JSON.stringify({ resolved }),
});

export const getSessions = () => accessToken || sessionStorage.getItem('nethelp.guest') ? request('/sessions') : Promise.resolve([]);
export const getSession = (sessionId) => request(`/sessions/${sessionId}`);
export const getSessionReport = (sessionId) => request(`/sessions/${sessionId}/report`, { binary: true });

// --- Network Tools ---
export const runPing = (host) => request('/tools/ping', {
  method: 'POST',
  body: JSON.stringify({ host }),
});

export const runDnsLookup = (domain) => request('/tools/dns', {
  method: 'POST',
  body: JSON.stringify({ host: domain }),
});

export const runTcpCheck = (host, port) => request('/tools/tcp', {
  method: 'POST',
  body: JSON.stringify({ host, port }),
});

// --- Auth ---
export const register = (name, email, password) => request('/auth/register', {
  method: 'POST',
  body: JSON.stringify({ name, email, password }),
}).then(data => { setAccessToken(data.access_token, data.user, data.expires_in); return data; });

export const login = (email, password) => request('/auth/login', {
  method: 'POST',
  body: JSON.stringify({ email, password }),
}).then(data => { setAccessToken(data.access_token, data.user, data.expires_in); return data; });

export const getMe = () => request('/auth/me');

export const logout = () => request('/auth/logout', { method: 'POST' }).then(data => { setAccessToken(null); return data; });
