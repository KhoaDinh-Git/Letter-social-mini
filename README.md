# Letters Social Mini 4.1.3

Mạng xã hội học tập xây dựng bằng React + Vite, kế thừa nội dung thực hành Buổi 5–9.

## Điểm cập nhật giao diện

- Bản đồ Mapbox hiển thị trực tiếp trên trang Bảng tin; có trang Bản đồ cộng đồng riêng để xem lớn.
- Logo Letters Social mới: biểu tượng cuốn sách mở kết hợp bong bóng trò chuyện.
- Điều hướng dùng icon SVG rõ nét, có màu phân loại và trạng thái đang chọn.
- Có nút đổi giao diện sáng/tối; lựa chọn được lưu trong localStorage và Mapbox chuyển giữa style sáng/tối.
- Bài viết mẫu có ảnh minh họa; người dùng có thể chọn ảnh từ máy hoặc dán URL ảnh khi tạo bài viết.
- Dùng font hệ thống (Segoe UI / Roboto / Arial) để hiển thị tiếng Việt ổn định, không phụ thuộc Google Fonts.

## Chức năng học tập được giữ lại

- Buổi 5: Component, Props, State, useEffect, cleanup, cập nhật tiêu đề.
- Buổi 6: Controlled Form, Validation, Sanitization, useRef.
- Buổi 7: Conditional Rendering, lọc chủ đề, Like, lưu bài, bình luận, xem thêm/thu gọn.
- Buổi 8: REST API, fetch, GET/POST, JSON, Loading/Error và trang minh chứng.
- Buổi 9: Mapbox GL JS, useRef/useEffect, Marker, click chọn vị trí, Geocoder, gắn vị trí vào bài viết.

## Cài đặt và chạy

Yêu cầu Node.js 20.19+ hoặc 22.12+.

```bash
npm install
npm run dev
```

## Cấu hình Mapbox

1. Sao chép `.env.example` thành `.env.local`.
2. Thay giá trị mẫu bằng Public Access Token bắt đầu bằng `pk.`:

```env
VITE_MAPBOX_TOKEN=pk.YOUR_PUBLIC_TOKEN
```

3. Khởi động lại `npm run dev`.

Không dùng Secret Token (`sk.`) trong Front-end. Không đưa `.env.local` lên GitHub. Hãy giới hạn Public Token theo URL sử dụng trong Mapbox Dashboard.

## GitHub Pages

Workflow `.github/workflows/deploy.yml` đã dùng `GITHUB_PAGES=true` và đọc secret `VITE_MAPBOX_TOKEN`.

Trong repository GitHub, vào Settings → Secrets and variables → Actions → New repository secret, tạo:

- Name: `VITE_MAPBOX_TOKEN`
- Secret: Public Token `pk...` của bạn.

Sau khi commit mã nguồn, GitHub Actions sẽ build và deploy. `.env.local` luôn ở máy cá nhân, không commit lên GitHub.

## Ảnh trong bài viết

- 5 bài mẫu dùng ảnh minh họa từ Unsplash CDN nên cần Internet để tải ảnh.
- Khi tạo bài, có thể chọn ảnh từ máy (được resize/nén trước khi lưu) hoặc dán URL ảnh HTTP(S).
- Ảnh bài viết do người dùng chọn được lưu cục bộ trong localStorage cùng bài viết. Không có upload server trong phạm vi bài học này.

## Kiểm thử

```bash
npm run test:api
npm run build
```

`test:api` kiểm tra logic GET/POST và xử lý HTTP 404 bằng mock fetch; `build` kiểm tra toàn bộ gói Vite.

## Giới hạn dữ liệu

JSONPlaceholder là REST API giả lập. GET đọc dữ liệu mẫu; POST mô phỏng phản hồi thành công, không lưu vĩnh viễn. Bài viết tự tạo, ảnh và lựa chọn vị trí là dữ liệu Front-end trong trình duyệt (localStorage), không phải Database thật.


### Footer Google Maps
Footer có khung Google Maps hiển thị trực tiếp địa điểm Cao đẳng Công nghệ Thông tin TP.HCM và liên kết mở bản đồ/đường đi ở tab mới. Google Maps embed không cần API key riêng.

## Giao diện cam-vàng và Geocoder Việt Nam

Bản 4.1.3 dùng bảng màu cam/vàng có độ tương phản cao, footer ba cột với bản đồ Google Maps thu gọn, logo SVG cam-vàng. Mapbox Geocoder giới hạn kết quả vào Việt Nam (`countries: 'vn'`), ưu tiên `language: 'vi,en'` và vị trí gần trung tâm TP.HCM. Dữ liệu tìm kiếm ở cấp hẻm/số nhà có thể thay đổi theo độ phủ dữ liệu của Mapbox.
