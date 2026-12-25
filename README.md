# Letters Social Mini 4.0

Dự án React + Vite tích hợp nội dung thực hành Buổi 5, Buổi 6, Buổi 7 và Buổi 8 của môn **Ứng dụng Web**. Buổi 8 nâng cấp nguồn dữ liệu của ứng dụng bằng cách kết nối REST API, nhưng vẫn giữ lại các Component và chức năng đã thực hiện ở ba buổi trước.

## 1. Công nghệ sử dụng

- React Function Component và Hooks (`useState`, `useEffect`, `useRef`).
- Vite, JavaScript (JSX) và CSS thuần.
- Fetch API (`fetch`, `async/await`, `AbortController`).
- REST API mẫu: `https://jsonplaceholder.typicode.com/posts`.
- Dữ liệu trao đổi giữa Client và Server theo định dạng JSON.

Yêu cầu môi trường: Node.js 22.12+ (hoặc Node.js 20.19+).

## 2. Cài đặt và chạy dự án

Mở Terminal tại thư mục `letter-social`, chạy:

```bash
npm install
npm run dev
```

Mở địa chỉ Local do Vite hiển thị trong Terminal (thường là `http://localhost:5173/`). Máy tính cần có kết nối Internet để tải bài viết từ JSONPlaceholder và gửi POST.

Kiểm tra bản build trước khi nộp:

```bash
npm run build
```

Chạy thử bản build:

```bash
npm run preview
```

## 3. Chức năng đã tích hợp

### Buổi 5 — Component, Props, Rendering và Lifecycle

- `Header`, `NewsFeed`, `PostCard`, `CreatePostForm`, `Footer` được tách thành các Component riêng.
- Hiển thị 5 bài viết mẫu bằng `map()` với `key={post.id}`.
- `App` quản lý danh sách bài viết; Props truyền dữ liệu và Callback truyền sự kiện từ Component con lên Component cha.
- Like/Bỏ thích cập nhật State bất biến; số Like của bài này không làm thay đổi bài khác.
- Ẩn/hiện `NewsFeed` để quan sát Mount/Unmount; `NewsFeed` có `useEffect` setup/cleanup.
- `App` đồng bộ `document.title` theo số lượng bài viết.
- Có `console.log` để quan sát Render trong Developer Tools. React StrictMode có thể làm Effect setup/cleanup xuất hiện thêm trong môi trường development.

### Buổi 6 — Form, Validation và Sanitization

- Form đăng bài là Controlled Component dùng `useState`, `value`, `onChange`, `onSubmit`.
- Có trường tên tác giả, chủ đề và nội dung.
- Sanitization: bỏ thẻ HTML thô, gộp khoảng trắng liên tiếp, trim đầu/cuối.
- Validation: tác giả tối thiểu 2 ký tự; nội dung từ 5 đến 250 ký tự.
- Lỗi hiển thị dưới trường tương ứng; bộ đếm nội dung cập nhật khi gõ.
- Bài mới xuất hiện đầu bảng tin, mặc định 0 Like.
- Footer có form góp ý Uncontrolled dùng `useRef`.

### Buổi 7 — Conditional Rendering

- `if` trong `NewsFeed` để hiện thông báo khi danh sách rỗng.
- `&&` để ẩn/hiện Form và NewsFeed.
- `? :` để đổi nhãn nút thao tác.
- Bài dài hơn 120 ký tự có nút Xem thêm/Thu gọn.
- Lọc theo chủ đề và chỉ xem bài đã thích.
- Like/Bỏ thích bằng trạng thái `liked`.
- Hiển thị số bài đang xem; có nút Xóa bộ lọc và Xóa bài viết.

### Buổi 8 — Kết nối REST API (Mini 4.0)

- Tạo `src/services/postService.js` để tách riêng logic gọi API khỏi giao diện React.
- `getPosts(signal)` dùng GET để lấy 5 bài viết từ JSONPlaceholder (`?_limit=5`).
- `sendPost(post)` dùng POST, header `Content-Type: application/json` và `JSON.stringify()` để gửi dữ liệu.
- Kiểm tra `response.ok` trước khi đọc JSON vì `fetch()` không tự báo lỗi với các HTTP status như 404/500.
- `useEffect` gọi GET khi App Mount; `AbortController` hủy request ở hàm cleanup.
- Bài viết API được ánh xạ về cấu trúc mà `PostCard` đang dùng: `id`, `author`, `topic`, `time`, `content`, `likes`, `liked`, `comments`.
- Bài API được bổ sung sau 5 bài mẫu; không ghi đè dữ liệu mẫu.
- Giao diện có trạng thái Loading, Error và Success; nếu GET thất bại, 5 bài mẫu vẫn được hiển thị.
- Khi POST thất bại, thông báo lỗi xuất hiện và nội dung Form được giữ nguyên để gửi lại. Form chỉ reset sau khi POST thành công.
- Sau POST thành công, bài viết mới xuất hiện đầu bảng tin, Like bằng 0 và các bộ lọc được đưa về trạng thái ban đầu.
- Tiêu đề tab tiếp tục cập nhật theo tổng số bài viết.

**Lưu ý về JSONPlaceholder:** Đây là REST API giả lập dùng cho thực hành. GET lấy dữ liệu mẫu; POST trả về phản hồi mô phỏng (thường HTTP 201) nhưng không lưu bài viết vĩnh viễn. Bài vừa đăng được thêm vào React State để hiển thị trong phiên đang mở; tải lại trang thì bài này không còn. Dự án không tạo Backend hoặc Database.

## 4. Cấu trúc thư mục

```text
letter-social/
├── .github/
│   └── workflows/
│       └── deploy.yml
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── CreatePostForm.jsx
│   │   ├── Footer.jsx
│   │   ├── Header.jsx
│   │   ├── NewsFeed.jsx
│   │   └── PostCard.jsx
│   ├── data/
│   │   └── posts.js
│   ├── services/
│   │   └── postService.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── index.html
├── package.json
└── vite.config.js
```

## 5. Kịch bản tự kiểm tra

1. Chạy ứng dụng khi có Internet: ban đầu có 5 bài mẫu; trong lúc tải sẽ thấy thông báo Loading; sau khi GET thành công sẽ có thêm 5 bài từ API.
2. Kiểm tra tiêu đề tab: số bài viết phải cập nhật theo tổng số bài đang có.
3. Lọc chủ đề `Công nghệ`: hiển thị các bài viết lấy từ API.
4. Like một bài API rồi nhấn lại: số Like tăng rồi giảm đúng một đơn vị.
5. Lọc chủ đề cũ (`React`, `JavaScript`, `UI/UX`, `Chia sẻ học tập`), bật `Chỉ xem bài đã thích`, sau đó Xóa bộ lọc.
6. Ẩn/hiện bảng tin: kiểm tra Console có log Effect cleanup/setup của `NewsFeed`.
7. Đóng/mở Form bằng nút Tạo bài viết.
8. Gửi Form trống: Validation của Buổi 6 vẫn hiển thị và không gọi POST.
9. Nhập một bài hợp lệ rồi đăng khi có Internet: Form hiển thị trạng thái đang gửi; khi POST thành công, bài mới xuất hiện đầu danh sách và Form được đóng/reset.
10. Tắt Internet hoặc thử một URL API không hợp lệ rồi gửi bài: giao diện báo lỗi và giữ nguyên nội dung đã nhập để thử lại.
11. Khi GET thất bại, kiểm tra 5 bài mẫu vẫn hiển thị và có thông báo Error.
12. Thử Xem thêm/Thu gọn, Xóa bài viết và góp ý nhanh ở Footer.
13. Tải lại trang: dữ liệu GET được tải lại; bài POST mô phỏng ở phiên trước không được lưu vĩnh viễn.

## 6. Giải thích nhanh luồng Buổi 8

- Khi App xuất hiện: `useEffect` → `getPosts()` → GET → nhận JSON → ánh xạ dữ liệu → `setPosts()` → React render lại.
- Khi người dùng đăng bài: Validation/Sanitization → `handleAddPost()` → `sendPost()` → POST JSON → nhận phản hồi thành công → thêm bài vào State → render lại.
- Khi App bị gỡ khỏi giao diện trong lúc GET: cleanup gọi `controller.abort()` để hủy request.
- `loading`, `error`, `sending`, `sendError` điều khiển các trạng thái giao diện bằng Conditional Rendering.

## 7. Deploy GitHub Pages

Workflow đã có tại `.github/workflows/deploy.yml` và dùng Node.js 22. Trong repository GitHub, vào **Settings → Pages**, chọn **GitHub Actions** làm nguồn deploy. Repository GitHub Pages hiện dùng đường dẫn `/Letter-social-mini/`. Giá trị `base` trong `vite.config.js` đã được đặt đúng theo tên repository này; nếu đổi tên repository, cần cập nhật lại đường dẫn `base` tương ứng.
