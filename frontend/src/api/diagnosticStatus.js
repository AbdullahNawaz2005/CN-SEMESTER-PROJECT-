export function diagnosticStatus(status) {
  return ({ resolved: 'Resolved successfully', reachable: 'Reachable', no_reply: 'No reply', connected: 'Connected', refused: 'Connection Refused', timeout: 'Timed Out', error: 'Unable to Check' })[status] || 'Unable to Check';
}
