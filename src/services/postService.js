// Tầng giao tiếp với REST API được tách riêng khỏi các Component React.
const API_URL = 'https://jsonplaceholder.typicode.com/posts';

/**
 * Lấy 5 bài viết mẫu từ JSONPlaceholder.
 * signal được truyền từ AbortController để có thể hủy request khi App unmount.
 */
export async function getPosts(signal) {
  const response = await fetch(`${API_URL}?_limit=5`, { signal });

  // fetch() không tự throw khi Server trả về HTTP 404/500.
  if (!response.ok) {
    throw new Error(`Không tải được bài viết (HTTP ${response.status}).`);
  }

  const data = await response.json();

  if (!Array.isArray(data)) {
    throw new Error('Dữ liệu API trả về không đúng định dạng danh sách.');
  }

  // Ánh xạ JSONPlaceholder sang cấu trúc dữ liệu mà PostCard hiện tại sử dụng.
  return data.map((item) => ({
    id: `api-${item.id}`,
    author: `Thành viên ${item.userId}`,
    topic: 'Công nghệ',
    time: 'Dữ liệu API',
    content: item.body || item.title || 'Bài viết từ API.',
    likes: 0,
    liked: false,
    comments: [],
  }));
}

/** Gửi bài viết mới lên REST API bằng phương thức POST. */
export async function sendPost(post) {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      title: post.topic,
      body: post.content,
      userId: 1,
    }),
  });

  if (!response.ok) {
    throw new Error(`Gửi bài viết thất bại (HTTP ${response.status}).`);
  }

  return response.json();
}
