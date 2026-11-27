# LOVE FISHING V1.1 QA report

Date: 2026-11-27 (Asia/Saigon)  
Production: https://love-fishing.vercel.app  
Baseline checkpoint: `qa-stabilization-start-20261127` (`b77cd3d`)

## Release decision

**NO-GO (verification in progress).** A release GO is prohibited until the protected production browser journey passes three consecutive runs and physical-device checks are completed.

## Root causes already confirmed

1. Backend SQL operations initially lacked the required `service_role` grants.
2. Canvas cleared the caught object ID before the delayed callback delivered it.
3. The player API did not return `screen=reveal` after a successful catch.
4. Reloading an exhausted, not-yet-finalized session could resume at an unusable playing screen.
5. `pointermove` was registered with an anonymous callback but cleanup removed a different callback, allowing Canvas listeners to accumulate across effect reruns.

Regression coverage now targets each of these failure modes. No reward-engine, budget, art-direction or gameplay-rule change is part of this QA work.

## Results

| Area | Status | Evidence |
|---|---|---|
| Checkpoint and production incident recovery | PASS | Tag and fixes through `b77cd3d` |
| Unit/component suite | PASS | 6 files, 11 tests |
| Production build | PASS | Vite build; local bundle `index-bvUA39N3.js`; self-hosted font assets emitted |
| Frontend secret scan | PASS | No service-role key, secret-key prefix or database URL pattern in `dist` |
| Public API/security smoke | PASS | 4/4 against production Edge Functions |
| Local browser matrix | PASS | 55 passed; 36 intentional project exclusions; 91 collected |
| Real Canvas mouse journey | PASS | Chromium catch/reveal/Journal/reload and miss |
| Real Canvas touch journey | PASS | Pixel 5 emulation catch/reveal via `touchscreen.tap` |
| Production frontend Canvas smoke | PASS | Chromium catch/reveal/Journal/reload + miss; Android-emulated touch catch/reveal |
| Protected production E2E 3x | FAIL / PENDING RETEST | Run #1 exposed a test-script defect; fix is locally verified |
| Physical iPhone/Android | BLOCKED | Requires physical devices |

## Security and evidence handling

- Production traces and videos are disabled because requests contain a bearer gift token.
- Manual screenshots contain page pixels only; browser chrome and gift URLs are excluded.
- Sanitized network attachments contain action, status and gameplay counters only.
- `.env*`, `.auth`, test results, Playwright reports and QA artifacts are ignored by Git.
- Production writes require explicit `QA_ALLOW_PRODUCTION_WRITE=true` and protected secrets.
- Every created QA gift is uniquely labelled and revoked with an audit event during cleanup.

## Remaining risks

- Production Admin/full player journey has not yet been rerun under the reusable protected suite.
- Emulator coverage does not replace the two physical-device checks.
- The exposed non-admin QA password must be rotated before protected run #2.

## Protected production run history

### Run 45999361349 — FAIL (test-script defect)

- Environment protection and all five secret names were verified before dispatch.
- The non-admin UI correctly rejected access, but the test reused a JWT after the UI had signed out. The gateway therefore returned 401 before `admin-api` could produce the expected 403 `ADMIN_FORBIDDEN` response.
- The serial group stopped before Gift creation. A read-only production query confirmed that no `QA-%-NO-REAL-PAYMENT` Gift was created by this run.
- The failed Playwright DOM snapshot retained the non-admin password field. The GitHub artifact and downloaded local copy were deleted immediately. The UI now clears password state after every login attempt, and failed-run artifacts are filtered before upload.
- Required follow-up: rotate only the non-admin QA password/secret before the next protected run. No production user Gift or payment data was affected.

Regression changes add a fresh non-admin Auth session for the 403 check, Admin create idempotency replay, database ledger/attempt/budget/audit reconciliation, and an actual immutable-ledger trigger assertion.

### CI run 46000915876 — FAIL (test timeout configuration)

- 54 browser tests passed and one stochastic Chromium miss test exceeded Playwright's 30-second default on the slower single-worker runner.
- The Canvas helper's bounded wait is 90 seconds, so the runner timeout incorrectly terminated the test before its own failure condition.
- The suite timeout is raised to 120 seconds; assertions, Canvas interaction and the 90-second bounded helper remain unchanged.

### CI run 46006815325 — PASS

- HEAD `c781fce` passed unit, production build, public API security and the complete local browser matrix.
- No active recent Auth sessions remained for the dedicated QA users after credential rotation.
- Protected production coverage is extended to three desktop journeys and three Pixel 5 touch journeys, including reload during bite, two-tab resume and temporary offline recovery.

### Protected run 46008195445 — FAIL (Admin QA credential mismatch)

- All six non-admin authorization checks passed across desktop/mobile repetitions.
- All six Admin UI logins failed before Gift creation. Database checks confirmed exactly one active `LOVE FISHING QA` profile: confirmed, not banned, not deleted, no successful sign-in, and no active session.
- No QA Gift was created, so no revocation was required. The uploaded artifact contained only sanitized text/JSON/PNG types and matched zero credential, bearer, Supabase-key or raw gift-token patterns.
- A one-time credential preflight now runs before any repeated production journey, preventing a credential/configuration defect from being repeated across projects.

The 36 local skips are deliberate project scoping: stochastic mouse gameplay runs once in Chromium and touch gameplay once in the Android project. They are not failed or unexecuted release gates; the remaining projects cover navigation, layout, overflow and action visibility.

## Verified deployment

- Commit pushed: `4b197f7`.
- Vercel deployment: `dpl_27xofB7hqwrYHFZmN6miFotysk1e`, Ready, production aliases active, created 2026-11-27 13:27 GMT+7.
- `gift-api` redeployed from the same source set and passed the 4/4 public API/security smoke afterward.
- The production `/demo` browser smoke uses the real deployed Canvas bundle and no API mocking. It does not substitute for the still-blocked protected Gift/Admin journey.

