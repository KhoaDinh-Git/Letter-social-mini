import { useEffect } from 'react';
import PostCard from './PostCard';

function NewsFeed({ posts, onLike, onDelete }) {
  console.log('Render NewsFeed');

  useEffect(() => {
    console.log('NewsFeed: effect setup');
    return () => console.log('NewsFeed: effect cleanup');
  }, []);

  if (posts.length === 0) {
    return (
      <div className="empty-feed">
        <div className="empty-feed-icon" aria-hidden="true">✧</div>
        <h3>Chưa tìm thấy bài viết</h3>
        <p>Hãy đổi bộ lọc hoặc đăng bài viết đầu tiên cho bảng tin nhé.</p>
      </div>
    );
  }

  return (
    <section className="news-feed" aria-label="Bảng tin">
      {posts.map((post) => (
        <PostCard key={post.id} post={post} onLike={onLike} onDelete={onDelete} />
      ))}
    </section>
  );
}

export default NewsFeed;
