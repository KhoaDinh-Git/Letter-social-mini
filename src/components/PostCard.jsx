import { useState } from 'react';

function getInitials(name = '') {
  return name.trim().split(/\s+/).slice(-2).map((part) => part[0] || '').join('').toUpperCase();
}

function PostCard({ post, onLike, onSave, onDelete, onEdit, onComment, isSaved }) {
  console.log('Render PostCard:', post.id);
  const [expanded, setExpanded] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [commentDraft, setCommentDraft] = useState('');
  const isLong = (post.content || '').length > 180;
  const content = expanded || !isLong ? post.content : `${post.content.slice(0, 180).trimEnd()}...`;
  const comments = post.comments || [];

  function submitComment(event) {
    event.preventDefault();
    const clean = commentDraft.replace(/<[^>]*>/g, '').trim();
    if (!clean) return;
    onComment(post.id, clean);
    setCommentDraft('');
    setShowComments(true);
  }

  return (
    <article className="post-card">
      <div className="post-head">
        <div className="post-author-line"><div className="avatar post-avatar">{getInitials(post.author)}</div><div className="post-author"><strong>{post.author}</strong><span>{post.time || 'Vừa đăng'} <i>·</i> {post.source === 'api' ? 'Từ REST API' : post.source === 'local' ? 'Bài viết cộng đồng' : 'Bài viết mẫu'}</span></div></div>
        <div className="post-head-right"><span className={`post-source ${post.source === 'api' ? 'api-source' : ''}`}>{post.topic || 'Chia sẻ'}</span><button type="button" className="post-more" aria-label="Chỉnh sửa bài viết" title="Chỉnh sửa nội dung" onClick={() => onEdit(post)}>✎</button></div>
      </div>
      <div className="post-body">{post.title && <h4 className="post-title">{post.title}</h4>}<p>{content}</p>{isLong && <button type="button" className="read-more" onClick={() => setExpanded((value) => !value)}>{expanded ? 'Thu gọn' : 'Xem thêm'}</button>}</div>
      {post.image && (
        <figure className="post-media">
          <img src={post.image} alt={post.imageAlt || `Ảnh minh họa bài viết của ${post.author}`} loading="lazy" decoding="async" onError={(event) => {
            const imageElement = event.currentTarget;
            if (!imageElement.dataset.fallbackUsed) {
              imageElement.dataset.fallbackUsed = 'true';
              imageElement.src = `${import.meta.env.BASE_URL}post-image-fallback.svg`;
              imageElement.alt = 'Ảnh minh họa Letters Social';
            } else {
              imageElement.closest('.post-media')?.classList.add('image-load-error');
            }
          }} />
          <figcaption>{post.imageCaption || 'Chia sẻ từ cộng đồng Letters Social'}</figcaption>
        </figure>
      )}
      {post.location && Number.isFinite(Number(post.location.lat)) && Number.isFinite(Number(post.location.lng)) && (
        <div className="post-location-tag">
          <span aria-hidden="true">⌖</span>
          <span>{post.locationName || 'Có vị trí đính kèm'} · {Number(post.location.lat).toFixed(5)}, {Number(post.location.lng).toFixed(5)}</span>
          <a href={`https://www.google.com/maps/search/?api=1&query=${post.location.lat},${post.location.lng}`} target="_blank" rel="noreferrer">Mở bản đồ ↗</a>
        </div>
      )}
      <div className="post-engagement"><span>{post.likes || 0} lượt thích</span><button type="button" onClick={() => setShowComments((value) => !value)}>{comments.length} bình luận</button></div>
      <div className="post-action-bar"><button type="button" className={post.liked ? 'liked' : ''} onClick={() => onLike(post.id)} aria-pressed={Boolean(post.liked)}><span>{post.liked ? '♥' : '♡'}</span>{post.liked ? 'Đã thích' : 'Thích'}</button><button type="button" onClick={() => setShowComments((value) => !value)}><span>▢</span>Bình luận</button><button type="button" className={isSaved ? 'saved' : ''} onClick={() => onSave(post.id)}><span>{isSaved ? '▣' : '▢'}</span>{isSaved ? 'Đã lưu' : 'Lưu bài'}</button><button type="button" className="post-delete" onClick={() => onDelete(post.id)}><span>×</span>Xóa</button></div>
      {showComments && <div className="comment-area"><div className="comment-list">{comments.length === 0 ? <p className="no-comments">Chưa có bình luận. Hãy là người đầu tiên phản hồi.</p> : comments.map((comment) => <div className="comment-item" key={comment.id}><div className="avatar comment-avatar">{getInitials(comment.author)}</div><div className="comment-bubble"><strong>{comment.author}</strong><p>{comment.text}</p><small>{comment.time}</small></div></div>)}</div><form className="comment-form" onSubmit={submitComment}><input value={commentDraft} onChange={(event) => setCommentDraft(event.target.value)} placeholder="Viết bình luận..." aria-label="Viết bình luận" /><button type="submit" disabled={!commentDraft.trim()}>Gửi</button></form></div>}
    </article>
  );
}
export default PostCard;
