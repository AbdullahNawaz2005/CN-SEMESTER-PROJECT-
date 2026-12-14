# Six issue regression verification

14 November 2026

Build and lint pass. Two Node regression tests pass (all seven documented diagnostic statuses and one server note with no TCP outcome list).

Live Chromium checks against the running API passed:
- Unresolved feedback saved, refreshed and reopened in details.
- Mark as Resolved persisted after refresh.
- History displayed Resolved; dashboard reflected total 1, resolved 1, unresolved 0 for the guest scope at that point.
- Real DNS returned IPv4 and IPv6 addresses with Resolved successfully.
- PDF download event received the session report filename.
- Mobile dashboard had no horizontal overflow at 390 pixels.

Feedback no longer moves focus back to the diagnosis heading on every response. Duplicate action guard uses a synchronous ref; confirmation follows only a successful backend response. The existing feedback API permits overwriting feedback; no contract changes required.

JWT support uses memory only and takes precedence over guest credentials. Existing login and registration screens remain disabled placeholders; end to end account UI testing was therefore unavailable. Guest flows were tested. Source and build checks cover JWT header selection, but authenticated browser isolation is not claimed as tested.

Only frontend files were edited. No backend or contract source changes. No full accessibility, cross browser or exact Stitch comparison claim.
