import test from 'node:test';
import assert from 'node:assert/strict';
import { diagnosticStatus } from '../src/api/diagnosticStatus.js';
import { readFileSync } from 'node:fs';
test('all documented diagnostic statuses map correctly',()=>{
 for(const [status,label] of Object.entries({resolved:'Resolved successfully',reachable:'Reachable',no_reply:'No reply',connected:'Connected',refused:'Connection Refused',timeout:'Timed Out',error:'Unable to Check'})) assert.equal(diagnosticStatus(status),label);
 assert.equal(diagnosticStatus('unknown'),'Unable to Check');
});
test('tools retain one server note and no speculative TCP outcomes',()=>{
 const source=readFileSync(new URL('../src/pages/NetworkToolsPage.jsx',import.meta.url),'utf8');
 assert.equal(source.split('Tests run from the NETHELP server, not your device.').length-1,1);
 assert.ok(!source.includes('Possible evaluation outcomes'));
});
