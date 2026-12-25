import { useEffect } from 'react';
import PostCard from './PostCard';

function NewsFeed({ posts, onLike, onSave, onDelete, onEdit, onComment, savedIds = [] }) {
  console.log('Render NewsFeed');
  useEffect(() => {
    console.log('NewsFeed Mount');
    return () => console.log('NewsFeed Unmount');
  }, []);

  if (posts.length === 0) {
    return <div className="empty-feed"><div className="empty-feed-icon">⌕</div><h3>Chưa có bài viết phù hợp</h3><p>Thử thay đổi từ khóa hoặc bộ lọc, hoặc đăng một bài viết mới để bắt đầu cuộc trò chuyện.</p></div>;
  }
  return <section className="news-feed" aria-label="Bảng tin cộng đồng">
    {posts.map((post) => <PostCard key={post.id} post={post} onLike={onLike} onSave={onSave} onDelete={onDelete} onEdit={onEdit} onComment={onComment} isSaved={savedIds.includes(post.id)} />)}
  </section>;
}
export default NewsFeed;
