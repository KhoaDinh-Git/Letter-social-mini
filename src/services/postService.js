// REST API service - Buổi 8: tách logic GET/POST khỏi React Component.
export const API_URL = 'https://jsonplaceholder.typicode.com/posts';

export async function getPosts(signal) {
  const response = await fetch(`${API_URL}?_limit=5`, { signal });
  if (!response.ok) {
    const error = new Error(`Không tải được bài viết (HTTP ${response.status}).`);
    error.status = response.status;
    throw error;
  }
  const data = await response.json();
  if (!Array.isArray(data)) throw new Error('Dữ liệu API không đúng định dạng danh sách.');
  return {
    status: response.status,
    posts: data.map((item) => ({
      id: `api-${item.id}`,
      author: `Thành viên ${item.userId}`,
      topic: 'Công nghệ',
      title: item.title || '',
      time: 'Dữ liệu API',
      content: item.body || item.title || 'Bài viết được tải từ API.',
      likes: 0,
      liked: false,
      comments: [],
      source: 'api',
    })),
  };
}

export async function sendPost(post) {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: post.topic, body: post.content, userId: 1 }),
  });
  if (!response.ok) {
    const error = new Error(`Gửi bài viết thất bại (HTTP ${response.status}).`);
    error.status = response.status;
    throw error;
  }
  return { status: response.status, data: await response.json() };
}
