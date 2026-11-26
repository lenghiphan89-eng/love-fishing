# Security notes

- Gift token là bearer credential entropy 256-bit, database chỉ lưu SHA-256 hash. Không log raw token.
- Public player không có quyền trực tiếp với bảng. Edge Function dùng token hash, chỉ trả reward đã được bắt.
- Admin API xác minh JWT và membership trong `admin_profiles`; có tài khoản Auth không đồng nghĩa có quyền Admin.
- RLS bật trên mọi bảng. Service-role key chỉ nằm trong runtime Edge Functions.
- Catch dùng transaction/row locks, unique nonce và unique object constraint để chống replay/double reward.
- Reward ledger không cho update/delete. Finalization idempotent và khóa kết quả.
- Client không gửi reward, số lượt hay trạng thái thanh toán.
- Production không fallback localStorage/demo khi backend lỗi.
- CORS thu hẹp theo `APP_ORIGIN`; CORS không được xem là xác thực.
- Gift route dùng `Referrer-Policy: no-referrer`, không tích hợp third-party analytics.
- Error trả mã an toàn + request ID, không trả stack trace.

Giới hạn: chống gian lận timing tuyệt đối trong browser là không khả thi. Thiết kế ưu tiên khóa ngân sách, chống replay, quyền chọn có ý nghĩa và audit đầy đủ.
