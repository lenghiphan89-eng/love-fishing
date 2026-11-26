# IMPLEMENTATION STATUS — 2026-11-26

## Hoàn thành

- Foundation React/TypeScript/Vite, routes và responsive shell.
- Canvas gameplay: kéo hook, tốc độ giới hạn, collision, bite timing, strike, miss, hỗ trợ sau nhiều lần hụt, keyboard controls.
- 18 item definitions/sprites/hành vi; item instance ID; tối đa 2 bonus turns.
- Chuỗi player demo: invitation, tutorial, gameplay, reveal, secret letter, summary, waiting, final letter.
- Day/night visuals, bubbles, water, reeds, clouds, audio synthesized, mute persistence, haptic, reduced-motion CSS.
- Demo persistence/resume bằng localStorage, phân biệt rõ dữ liệu thử nghiệm.
- Admin demo và production: Supabase Auth, role check, tạo gift, danh sách tiến độ, payout confirmation.
- PostgreSQL schema, constraints, RLS, immutable ledger, atomic catch/finalize functions.
- Supabase player/admin Edge Functions, token hashing, admin verification, idempotent gift creation.
- Reward simulation 10.000 runs.
- README, deployment/security/assets docs, env template, Vercel rewrite.

## Kết quả kiểm thử

- `npm run build`: đạt; bundle JS gzip 85,71 kB.
- `npm test`: đạt; reward simulation 10.000 phiên với nhiều budget/catch order.
- `npm audit`: 0 vulnerabilities sau khi nâng Vitest 5.1.2.
- Playwright: 12/12 scenario đi qua trên Chromium, iPhone 11 emulation, Android emulation và 320px. Runner Windows không tự đóng dev-server sau khi in case cuối; phải dừng tiến trình thủ công.

## Chưa hoàn thành / cần credentials hoặc hạ tầng

- Tạo Supabase/Vercel project, apply migration, deploy functions và production URL.
- Supabase Realtime trong Admin production; player waiting room hiện polling mỗi 8 giây, Admin có nút làm mới.
- QA hai phiên production, Safari/Android thiết bị vật lý.
- Self-host Google fonts và bản nhạc nền dài; hiện chỉ có Web Audio SFX nguyên bản.
- Rotate/revoke token UI/API (schema hỗ trợ revoke, chưa có endpoint).

## Quyết định kỹ thuật

- Canvas 2D thay Phaser vì một scene duy nhất, giúp bundle nhỏ và điều khiển mobile trực tiếp.
- Reward values được reserve phía server trước lựa chọn; sponsor bonus chỉ thêm khi finalize và ghi ledger riêng.
- Demo và production tách cứng qua `VITE_APP_MODE`; production backend lỗi không quay về localStorage.

## Blockers

- Chưa có Supabase/Vercel credentials và không được tự tạo dịch vụ trả phí.
- QA thiết bị vật lý và live production cần người dùng thực hiện sau deploy.
- Playwright teardown trên Windows cần điều tra thêm dù mọi browser assertion đã đi qua.
