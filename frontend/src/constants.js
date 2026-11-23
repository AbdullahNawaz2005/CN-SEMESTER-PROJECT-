/**
 * NETHELP Design Tokens
 * Source of truth for the approved color palette and design constants.
 * White and charcoal dominate. Olive is ~5% accent.
 */

export const colors = {
  primaryWhite: '#FFFFFF',
  warmOffwhite: '#F5F5F2',
  charcoal: '#292B29',
  midGrey: '#555852',
  mutedOlive: '#788566',
  oliveAccent: '#5b684b',
  oliveLight: '#e4eccf',

  surface: '#f8faf2',
  surfaceDim: '#d9dbd3',
  surfaceContainer: '#edefe7',
  surfaceContainerLow: '#f3f4ec',
  surfaceContainerHigh: '#e7e9e1',
  surfaceContainerHighest: '#e1e3db',
  surfaceContainerLowest: '#ffffff',

  onSurface: '#191c18',
  onSurfaceVariant: '#444844',

  outline: '#757874',
  outlineVariant: '#c4c7c3',

  secondary: '#566246',
  secondaryContainer: '#dae8c3',
  onSecondaryContainer: '#5c694b',

  primaryContainer: '#242624',
  onPrimary: '#ffffff',

  error: '#ba1a1a',
  errorContainer: '#ffdad6',
};

/** Navigation items for the app sidebar — exactly four as per master plan. */
export const NAV_ITEMS = [
  { label: 'Dashboard', icon: 'dashboard', path: '/app' },
  { label: 'Troubleshoot', icon: 'troubleshoot', path: '/app/troubleshoot' },
  { label: 'Network Tools', icon: 'terminal', path: '/app/tools' },
  { label: 'History', icon: 'manage_history', path: '/app/history' },
];

/** Ten approved troubleshooting categories. */
export const PROBLEM_CATEGORIES = [
  { id: 'wifi_connection', name: 'WiFi Not Connecting', icon: 'wifi_off', description: 'Your device cannot find or join a wireless network.' },
  { id: 'wifi_no_internet', name: 'Connected but No Internet', icon: 'signal_wifi_connected_no_internet_4', description: 'WiFi connected but websites and services are unreachable.' },
  { id: 'slow_internet', name: 'Slow Internet', icon: 'speed', description: 'Pages load slowly or streaming buffers frequently.' },
  { id: 'disconnections', name: 'Frequent Disconnections', icon: 'signal_wifi_bad', description: 'Your connection drops repeatedly and reconnects.' },
  { id: 'dns', name: 'DNS Resolution Problems', icon: 'dns', description: 'Domain names fail to resolve while IP addresses may work.' },
  { id: 'dhcp', name: 'DHCP or IP Assignment Issues', icon: 'lan', description: 'Your device cannot obtain an IP address automatically.' },
  { id: 'gateway', name: 'Incorrect Default Gateway', icon: 'router', description: 'Traffic cannot reach the local router or gateway.' },
  { id: 'ethernet', name: 'Ethernet Connection Problems', icon: 'settings_ethernet', description: 'Wired connection is not working or is unstable.' },
  { id: 'latency', name: 'High Latency or Packet Loss', icon: 'network_check', description: 'Connections are slow with delays or dropped packets.' },
  { id: 'unreachable', name: 'Website or Server Unreachable', icon: 'cloud_off', description: 'Specific websites or servers cannot be reached.' },
];
