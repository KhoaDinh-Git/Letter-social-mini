import { useState } from 'react';

function getInitials(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .slice(-2)
    .map((part) => part[0] || '')
    .join('')
    .toUpperCase();
}

function PostCard({ post, onLike, onDelete }) {
  console.log('Render PostCard:', post.id);
  const [expanded, setExpanded] = useState(false);
  const isLongPost = post.content.length > 120;
  const displayContent = expanded || !isLongPost
    ? post.content
    : `${post.content.slice(0, 120).trimEnd()}...`;

  return (
    <article className="post-card">
      <div className="post-card-topline">
        <div className="author-block">
          <div className="avatar avatar-post">{getInitials(post.author)}</div>
          <div className="author-details">
            <strong>{post.author}</strong>
            <span>{post.time || 'Bài từ API'} <span className="meta-separator">·</span> Bảng tin lớp</span>
          </div>
        </div>
        <span className="topic-badge">{post.topic || 'Chia sẻ'}</span>
      </div>

      <p className="post-content">{displayContent}</p>

      {isLongPost && (
        <button
          type="button"
          className="text-button read-more-button"
          onClick={() => setExpanded((value) => !value)}
        >
          {expanded ? 'Thu gọn' : 'Xem thêm'}
          <span aria-hidden="true">{expanded ? ' ↑' : ' ↓'}</span>
        </button>
      )}

      <div className="post-divider" />
      <div className="post-actions">
        <button
          type="button"
          className={`like-button ${post.liked ? 'is-liked' : ''}`}
          onClick={() => onLike(post.id)}
          aria-pressed={Boolean(post.liked)}
        >
          <span className="like-symbol" aria-hidden="true">{post.liked ? '♥' : '♡'}</span>
          {post.liked ? 'Đã thích' : 'Thích'}
          <span className="like-count">{post.likes}</span>
        </button>
        <button
          type="button"
          className="text-button delete-button"
          onClick={() => onDelete(post.id)}
          aria-label={`Xóa bài viết của ${post.author}`}
        >
          Xóa bài viết
        </button>
      </div>
    </article>
  );
}

export default PostCard;
