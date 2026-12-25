# Letters Social Mini 4.0

Dự án React thực hành tổng hợp Buổi 5, 6, 7 và nâng cấp kết nối REST API ở Buổi 8. Đây là ứng dụng Front-end phục vụ học tập/thực hành; các mục Nhóm, Bạn học, Sự kiện, Tin nhắn và Thông báo đang dùng dữ liệu minh họa trong trình duyệt, chưa có Backend hoặc tài khoản thật.

## 1. Công nghệ

- React 19 + Vite
- JavaScript (ES Modules)
- React Hooks: `useState`, `useEffect`, `useRef`, `useMemo`, `useCallback`
- Fetch API, REST API, JSON, HTTP GET/POST
- `localStorage` để giữ bài đăng và thao tác cá nhân ở trình duyệt
- GitHub Pages để triển khai bản Front-end

## 2. Chức năng giao diện mạng xã hội

- Thanh đầu trang: logo, tìm kiếm, tin nhắn, thông báo và lối tắt trang cá nhân.
- Menu bên trái: Bảng tin, Khám phá, Bạn học, Nhóm học tập, Sự kiện, Bài viết đã lưu, Tin nhắn, Thông báo, Trang cá nhân và Minh chứng Buổi 8.
- Bảng tin: tạo bài viết, lọc chủ đề, tìm kiếm, sắp xếp, lọc bài đã thích, Like/Bỏ thích, bình luận, lưu bài, sửa nội dung, xóa bài, Xem thêm/Thu gọn.
- Khám phá: lọc bài theo các chủ đề React, JavaScript, UI/UX, Chia sẻ học tập và Công nghệ.
- Bài đã lưu: tập hợp các bài mà người dùng đã đánh dấu.
- Bạn học/Nhóm/Sự kiện: giao diện tương tác minh họa cho cộng đồng học tập.
- Tin nhắn: khung trò chuyện minh họa; tin nhắn chỉ nằm trong State của phiên chạy.
- Thông báo: danh sách thông báo mẫu, có đánh dấu đã đọc khi mở trang.
- Trang cá nhân: chỉnh sửa tên hiển thị, mô tả và email; bài đăng cá nhân dựa trên tên hiển thị.
- Footer: gửi góp ý bằng `useRef`.

## 3. Nội dung kế thừa từ Buổi 5–7

### Buổi 5 – Component và Hooks

- Chia giao diện thành Header, CreatePostForm, NewsFeed, PostCard, Footer.
- Dữ liệu bài viết được truyền qua Props.
- `map()` render danh sách; State quản lý bài viết và lượt thích.
- `useEffect` tải dữ liệu khi App Mount và cập nhật `document.title`; ErrorBoundary hiển thị thông báo thay vì để vùng ứng dụng trắng khi có lỗi render.
- Cleanup dùng `AbortController` để hủy request GET khi App Unmount.

### Buổi 6 – Form và kiểm tra dữ liệu

- Form dùng Controlled Components.
- Validation tên tác giả và nội dung.
- Sanitization loại bỏ thẻ HTML và khoảng trắng dư trước khi gửi.
- Khi POST thất bại, nội dung Form được giữ lại để người dùng thử lại.

### Buổi 7 – Conditional Rendering

- Ẩn/hiện Form và bảng tin.
- Trạng thái bảng tin rỗng.
- Lọc chủ đề, lọc bài đã thích, sắp xếp.
- Xem thêm/Thu gọn nội dung và danh sách.

## 4. Minh chứng trực quan Buổi 8 – REST API

Mở menu **Minh chứng Buổi 8** trong ứng dụng. Trang này có các khu vực:

1. Endpoint thật đang sử dụng: `https://jsonplaceholder.typicode.com/posts`.
2. **Thực hiện GET**: gửi request `GET /posts?_limit=5`, hiển thị trạng thái HTTP, số bản ghi, thời gian phản hồi và mẫu dữ liệu đã ánh xạ.
3. **Thử gửi POST**: gửi JSON bằng `method: 'POST'`, header `Content-Type: application/json` và `JSON.stringify()`; khi thành công, hiển thị HTTP 201 và JSON response.
4. **Kiểm thử lỗi 404**: gửi request đến endpoint không tồn tại để quan sát phản hồi HTTP lỗi và cách kiểm tra `response.ok`.
5. Nhật ký Request/Response: thời gian, method, endpoint, HTTP status, kết quả và thời gian phản hồi.
6. Mẫu code GET/POST và bảng ánh xạ dữ liệu JSON sang cấu trúc bài viết của ứng dụng.

### Quy trình demo để chụp minh chứng nộp bài

1. Mở ứng dụng và đợi trạng thái GET hoàn tất.
2. Vào **Minh chứng Buổi 8**; chụp phần endpoint, GET HTTP 200, số bài nhận và danh sách dữ liệu ánh xạ.
3. Nhấn **Thử gửi POST**; chờ kết quả HTTP 201 và chụp phần POST Response JSON.
4. Nhấn **Kiểm thử lỗi 404**; chụp phần hiển thị response không thành công.
5. Chụp bảng lịch sử Request/Response để thể hiện các lần gọi API.

Các nút này gửi request tới JSONPlaceholder thật tại thời điểm thao tác; kết quả có thể thay đổi nếu máy chủ hoặc kết nối mạng không sẵn sàng.

## 5. Luồng dữ liệu Buổi 8

### GET

`App.jsx` gọi `getPosts()` trong `useEffect`. `postService.js` dùng `fetch()` để tải 5 bản ghi. Ứng dụng kiểm tra `response.ok`, phân tích bằng `response.json()`, ánh xạ dữ liệu sang cấu trúc PostCard và bổ sung vào danh sách hiện có, không ghi đè 5 bài mẫu.

### POST

Khi người dùng gửi Form, dữ liệu được Validation và Sanitization trước. `handleAddPost()` gọi `sendPost()` trong `postService.js`. Service gửi `Content-Type: application/json` cùng `JSON.stringify()`. Chỉ sau khi API trả phản hồi thành công, bài mới mới được thêm vào danh sách giao diện.

### Loading / Success / Error

- Loading: thông báo khi đang chờ request.
- Success: mã HTTP, số bản ghi và JSON phản hồi được hiển thị ở trang Minh chứng Buổi 8.
- Error: giao diện hiện thông báo và giữ dữ liệu cục bộ đã có.

## 6. Giới hạn quan trọng của API mẫu

JSONPlaceholder là REST API giả lập. GET trả dữ liệu ví dụ. POST có thể phản hồi HTTP 201 nhưng **không lưu dữ liệu mới vĩnh viễn trên máy chủ**. Ứng dụng sử dụng `localStorage` để giữ bài đăng và thao tác người dùng trên cùng trình duyệt. Đây không phải Database hoặc Backend thật.

Các mục Nhóm, Bạn học, Sự kiện, Tin nhắn và Thông báo hiện chỉ là mô phỏng Front-end; không có đăng nhập, đồng bộ đa người dùng, chat thời gian thực hoặc thông báo đẩy.

## 7. Cấu trúc thư mục

```text
letter-social-4.0/
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── Header.jsx
│   │   ├── Footer.jsx
│   │   ├── CreatePostForm.jsx
│   │   ├── NewsFeed.jsx
│   │   └── PostCard.jsx
│   ├── data/
│   │   └── posts.js
│   ├── services/
│   │   └── postService.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── .github/workflows/deploy.yml
├── index.html
├── package.json
└── vite.config.js
```

## 8. Cài đặt và chạy

Yêu cầu Node.js 22.12 trở lên (hoặc 20.19 trở lên theo yêu cầu của Vite 8).

```bash
npm install
npm run dev
```

Mở URL Vite hiển thị ở Terminal, thường là `http://localhost:5173`.

Build kiểm tra:

```bash
npm run build
npm run preview
npm run test:api
```

`npm run test:api` chạy kiểm thử cục bộ bằng fetch giả lập, xác nhận ánh xạ GET, cấu hình POST/JSON và nhận diện HTTP 404 mà không cần Internet.

## 9. GitHub Pages

Repository hiện được cấu hình cho đường dẫn `Letter-social-mini`.

- `vite.config.js` dùng `base: '/Letter-social-mini/'` khi biến `GITHUB_PAGES` bằng `true`.
- Workflow `.github/workflows/deploy.yml` đặt `GITHUB_PAGES: "true"` trong job build.
- Mỗi lần push vào `main`, GitHub Actions cài dependency, build thư mục `dist` và deploy lên Pages.

Website: <https://khoadinh-git.github.io/Letter-social-mini/>

Nếu trang trắng sau khi deploy, kiểm tra Actions đã build commit mới nhất, `GITHUB_PAGES` có đúng giá trị và đường dẫn repository có đúng chữ hoa/chữ thường.

## 10. Ghi chú về kiểm thử

Các file JavaScript/JSX đã được kiểm tra cú pháp tĩnh. Môi trường đóng gói hiện không truy cập được npm registry nên chưa thực hiện được `npm install` và `npm run build` trong môi trường này. Cần chạy các lệnh ở Mục 8 trên máy có mạng để xác nhận build hoàn chỉnh.
