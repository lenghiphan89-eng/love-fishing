# LOVE FISHING V1.1 Beta release checklist

Current decision: **NO-GO until the protected production journey passes three consecutive times.**

## Automated gates

- [x] Unit/component suite passes.
- [x] Production build passes and contains no service-role secret.
- [x] Public API/security smoke passes.
- [x] Local Chromium, Firefox and WebKit regression passes.
- [x] Responsive emulation matrix passes.
- [ ] Protected production journey passes 3/3 consecutively.
- [ ] QA gifts are revoked and audit cleanup is verified.

## Production critical journey

- [ ] Admin authentication and authorization.
- [ ] Gift creation with QA-only/no-real-payment label.
- [ ] Guest access without Supabase Auth.
- [ ] Real Canvas catch, Reward Reveal, turns, total and Journal.
- [ ] Reload/resume, miss and bonus-turn behavior.
- [ ] Finalize, immutable result, summary and payout request.
- [ ] Test-only payout confirmation and final letter.
- [ ] Replay, wrong-order, invalid token, CORS and rate-limit regression.

## Human-only gates

- [ ] iPhone physical-device smoke test.
- [ ] Android physical-device smoke test.
- [ ] GitHub `beta-production` environment is protected and QA secrets are configured.
- [ ] Confirm no bank transfer, payment provider or real-money obligation is triggered.

## Rollback readiness

- [x] Safe checkpoint tag: `qa-stabilization-start-20261127`.
- [ ] Record the exact frontend deployment and Edge Function versions that pass the gate.
- [ ] If a P0/P1 production regression appears, stop distribution and redeploy the last verified Vercel deployment/Edge Function version; do not reset the database.

