import assert from 'node:assert/strict';
import { getPosts, sendPost, API_URL } from '../src/services/postService.js';

const originalFetch = globalThis.fetch;

try {
  // Kiểm thử GET với phản hồi JSON giả lập, không phụ thuộc Internet.
  globalThis.fetch = async (url, options = {}) => {
    assert.equal(url, `${API_URL}?_limit=5`);
    assert.equal(options.method, undefined);
    return new Response(JSON.stringify([
      { userId: 3, id: 21, title: 'Hoc React', body: 'Bai viet kiem thu GET.' },
      { userId: 4, id: 22, title: 'Hoc JavaScript', body: 'Noi dung thu hai.' },
    ]), { status: 200, headers: { 'Content-Type': 'application/json' } });
  };

  const getResult = await getPosts(new AbortController().signal);
  assert.equal(getResult.status, 200);
  assert.equal(getResult.posts.length, 2);
  assert.equal(getResult.posts[0].id, 'api-21');
  assert.equal(getResult.posts[0].author, 'Thành viên 3');
  assert.equal(getResult.posts[0].topic, 'Công nghệ');
  assert.equal(getResult.posts[0].content, 'Bai viet kiem thu GET.');
  assert.equal(getResult.posts[0].source, 'api');
  console.log('PASS GET: response.ok, JSON parse và ánh xạ dữ liệu.');

  // Kiểm thử POST: method, header và JSON.stringify payload.
  globalThis.fetch = async (url, options = {}) => {
    assert.equal(url, API_URL);
    assert.equal(options.method, 'POST');
    assert.equal(options.headers['Content-Type'], 'application/json');
    const body = JSON.parse(options.body);
    assert.deepEqual(body, { title: 'React', body: 'Bai dang thu POST', userId: 1 });
    return new Response(JSON.stringify({ id: 101, ...body }), {
      status: 201,
      headers: { 'Content-Type': 'application/json' },
    });
  };

  const postResult = await sendPost({ topic: 'React', content: 'Bai dang thu POST' });
  assert.equal(postResult.status, 201);
  assert.equal(postResult.data.id, 101);
  console.log('PASS POST: method, Content-Type, JSON.stringify và HTTP 201.');

  // Kiểm thử lỗi HTTP: fetch không tự throw nên service phải kiểm tra response.ok.
  globalThis.fetch = async () => new Response('Not Found', { status: 404 });
  await assert.rejects(() => getPosts(), (error) => error.status === 404);
  console.log('PASS ERROR: HTTP 404 được nhận diện qua response.ok.');
} finally {
  globalThis.fetch = originalFetch;
}
