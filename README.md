# LOVE FISHING V1.1 — THE COZY LAKE UPDATE

Web game câu cá mobile-first: người nhận tự điều khiển lưỡi câu, chọn vật thể, canh thời điểm giật cần, nhận phần thưởng trong giới hạn do chủ hồ thiết lập và mở thư cuối sau khi Admin xác nhận thanh toán thủ công.

V1.1 thay toàn bộ presentation prototype bằng một thế giới pixel-art nhiều lớp: mascot Momo có trạng thái biểu cảm, 18 silhouette vật phẩm riêng, dây câu có độ võng/tension, reward card collectible, Fishing Journal, title artwork nguyên bản và cảnh đêm cảm xúc. Reward engine, ledger và API production của V1.0 được giữ nguyên.

## Chạy local

```bash
npm install
npm run dev
```

Mở `http://localhost:5173/demo`. Admin demo ở `/admin`. Demo được đánh dấu rõ, dùng localStorage và không tạo nghĩa vụ thanh toán thật.

Production không fallback sang demo. Sao chép `.env.example` thành `.env.local`, đặt `VITE_APP_MODE=production`, cấu hình Supabase URL/publishable key và triển khai migrations + Edge Functions theo `DEPLOYMENT_GUIDE.md`.

## Kiến trúc

- React + TypeScript + Vite cho giao diện và state machine.
- Canvas 2D cho gameplay, giữ số DOM nhỏ và bundle nhẹ hơn một engine tổng quát.
- Pixel-art renderer procedural trong `src/game/pixelArt.ts`; không phụ thuộc sprite URL bên ngoài khi chơi.
- Supabase PostgreSQL/Auth/Edge Functions/Realtime cho production.
- Reward reservation được tạo phía server trước khi người chơi chọn; ledger bất biến và catch atomic.
- Vitest cho domain/reward; Playwright cho luồng trình duyệt.

## Scripts

- `npm run dev`: local dev.
- `npm run build`: typecheck + production build.
- `npm test`: unit tests.
- `npm run test:reward`: mô phỏng reward 10.000 phiên.
- `npm run test:e2e`: browser tests sau khi cài Playwright browsers.

Visual changelog và screenshot trước/sau: `V1.1_VISUAL_CHANGELOG.md`.

## Routes

- `/`: hồ chờ thư mời.
- `/demo`: trải nghiệm demo đầy đủ.
- `/g/:token`: gift production.
- `/admin`: Admin Dashboard.

Không commit `.env.local`, service-role key, token gift hoặc database password.
