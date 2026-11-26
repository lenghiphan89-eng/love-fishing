# Asset credits

Không sử dụng sprite, ảnh, nhạc hoặc sound effect bên ngoài.

- Môi trường gameplay, mascot và 18 vật phẩm được vẽ runtime bằng pixel-art renderer procedural nguyên bản trong `src/game/pixelArt.ts`.
- Âm thanh tương tác được tổng hợp runtime bằng Web Audio API.
- Font `Baloo 2` và `Chakra Petch` tải từ Google Fonts theo giấy phép Open Font License. Để production không gửi referrer/tài nguyên sang bên thứ ba, nên self-host các file font trước khi phát hành chính thức.

## V1.1 title artwork

- File: `public/assets/branding/cozy-lake-title-v1.1.png`.
- Tạo bằng built-in OpenAI Imagegen cho riêng LOVE FISHING V1.1; không dùng input/reference thương mại và không sao chép nhân vật game khác.
- Prompt cuối: original premium 16-bit-inspired cozy fishing lake; Momo tròn màu kem, mũ bucket sage, túi đeo, cầu gỗ, hồ nhiều lớp, bảng màu V1.1; wide 16:9; không chữ, logo, watermark hoặc nhân vật có bản quyền.
