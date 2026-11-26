# Deployment guide

## 1. Supabase riêng

1. Tạo project Supabase mới dành riêng cho LOVE FISHING; không dùng project LOVE JACKPOT.
2. Trong Project Settings lấy Project URL và publishable key. Không đặt service-role key vào biến `VITE_*`.
3. Cài Supabase CLI theo tài liệu chính thức, chạy `supabase login` trong terminal của bạn. Không gửi access token/OTP qua chat.
4. Chạy `supabase link --project-ref <project-ref>`.
5. Kiểm tra migration bằng `supabase db diff` hoặc môi trường local trước khi chạy `supabase db push`.
6. Đặt secret server: `supabase secrets set APP_ORIGIN=https://your-domain.example`.
7. Deploy: `supabase functions deploy gift-api` và `supabase functions deploy admin-api`.
8. Trong Auth settings, tắt public email signup.
9. Tạo Admin bằng Supabase Auth Dashboard. Sau đó chạy trong SQL Editor:

```sql
insert into public.admin_profiles(user_id, display_name)
values ('UUID_CUA_AUTH_USER', 'Chủ hồ');
```

## 2. Vercel riêng

1. Tạo project Vercel mới từ repo này.
2. Build command: `npm run build`; output: `dist`.
3. Với Beta công khai, cấu hình `VITE_APP_MODE=production`, `VITE_DEMO_ENABLED=true`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `VITE_PUBLIC_APP_URL`. Chế độ này chỉ mở trải nghiệm demo dùng dữ liệu thử nghiệm; `/admin` vẫn dùng xác thực production. Không đặt `VITE_APP_MODE=demo` trên Vercel vì chế độ đó có Admin demo.
4. Deploy. `vercel.json` đã có SPA rewrites và header `no-referrer` cho gift route.
5. Cập nhật `APP_ORIGIN` trong Supabase theo domain production rồi deploy lại functions.

## 3. Production QA

Tạo gift tên `QA TEST LOVE FISHING`, min=max=330.000đ bằng Admin thật. Dùng hai browser profile độc lập cho Admin/Player. Chạy đủ: mở link → chơi → reload → hoàn thành → yêu cầu thanh toán → Admin xác nhận mô phỏng → Player mở thư → kiểm tra ledger. Không chuyển tiền thật. Sau QA chỉ thu hồi/xử lý dữ liệu có nhãn QA bằng thao tác được kiểm soát; không xóa gift có nghĩa vụ thanh toán.

Kiểm tra thêm Safari iPhone vật lý và Android Chrome vật lý. Browser emulation không thay thế QA thiết bị thật.
