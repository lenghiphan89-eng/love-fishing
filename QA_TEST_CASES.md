# LOVE FISHING QA test cases

## Unit and component

- Reward allocation and final reward always remain inside the configured budget.
- Invalid budgets and overspend are rejected.
- A successful catch maps to `screen=reveal`; persisted statuses resume on the correct screen.
- An exhausted session is recovered only on safe read actions.
- Function errors expose only an allow-listed message and request ID.
- Reward Reveal renders the backend amount and its continue callback runs once.
- Fishing Journal marks only persisted catches as found.
- Canvas delivery is covered by the existing callback/race regression tests.

## Public API and security smoke

- Invalid guest token is rejected.
- Admin API without JWT is rejected.
- An untrusted Origin is not reflected by CORS.
- Unsupported HTTP methods are rejected.

## Local real-browser regression

- Invitation, tutorial, Canvas load, real pointer catch, Reward Reveal and Journal.
- Reload preserves demo progress.
- Intentional miss leaves gameplay usable.
- Supported viewports have no horizontal overflow and keep the primary action visible.
- Chromium, Firefox, WebKit, iPhone 11, Pixel 5, 320/375/390/414 widths, tablet, 1366x768 and 1920x1080.

## Protected production journey

- Non-admin Auth user cannot enter Admin or invoke `admin-api`.
- Admin logs in and creates a uniquely labelled QA gift with no real-payment wording.
- A clean guest browser opens the gift and operates the real Canvas without API mocking.
- The protected journey runs three times on desktop and three times on Pixel 5 mobile emulation using real touch input.
- Reload during a bite, a second tab, temporary offline mode and online resume preserve server-authoritative progress.
- Early finalize is rejected; catch, reveal, turns, totals, Journal, reload and miss are verified.
- All main and bonus turns complete; final total stays inside the gift budget.
- Summary, payout request, Admin confirmation and final letter are verified.
- Catch replay is rejected and persisted reward/catch count remain stable.
- Rate limiting returns 429.
- The QA gift is revoked with an audit event and its token returns 410.
- Network evidence contains only action/status/counters; raw token and credentials are excluded.

Production tests are intentionally separate and require the protected `beta-production` GitHub environment.

