import { useEffect, useState } from 'react';
import { topics } from '../data/posts';

const MAX_CONTENT_LENGTH = 250;

// Làm sạch dữ liệu trước khi xác thực và chuyển lên App.jsx.
function sanitizeText(rawText) {
  return rawText
    .replace(/<[^>]*>/g, '')
    .replace(/[ \t]+/g, ' ')
    .trim();
}

function validateForm(cleanAuthor, cleanContent) {
  const nextErrors = {};

  if (!cleanAuthor) {
    nextErrors.author = 'Vui lòng nhập tên tác giả.';
  } else if (cleanAuthor.length < 2) {
    nextErrors.author = 'Tên tác giả phải có ít nhất 2 ký tự.';
  }

  if (!cleanContent) {
    nextErrors.content = 'Nội dung bài viết không được để trống.';
  } else if (cleanContent.length < 5) {
    nextErrors.content = 'Nội dung bài viết cần tối thiểu 5 ký tự.';
  } else if (cleanContent.length > MAX_CONTENT_LENGTH) {
    nextErrors.content = `Nội dung không được vượt quá ${MAX_CONTENT_LENGTH} ký tự.`;
  }

  return nextErrors;
}

function CreatePostForm({ onAddPost, isSubmitting = false, defaultAuthor = '' }) {
  const [author, setAuthor] = useState(defaultAuthor);
  const [topic, setTopic] = useState('React');
  const [content, setContent] = useState('');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setAuthor(defaultAuthor);
  }, [defaultAuthor]);

  async function handleSubmit(event) {
    event.preventDefault();
    if (isSubmitting) return;

    // Bước 1: Sanitization.
    const cleanAuthor = sanitizeText(author);
    const cleanContent = sanitizeText(content);

    // Bước 2: Validation trên dữ liệu đã làm sạch.
    const validationErrors = validateForm(cleanAuthor, cleanContent);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) return;

    // Bước 3: Chờ App.jsx gửi POST. Chỉ reset khi API xác nhận thành công.
    const success = await onAddPost({ author: cleanAuthor, topic, content: cleanContent });
    if (success === false) return;

    // Bước 4: Đặt lại Controlled Form sau khi gửi thành công.
    setAuthor(defaultAuthor);
    setTopic('React');
    setContent('');
    setErrors({});
  }

  return (
    <section className="composer-card" aria-labelledby="composer-title">
      <div className="section-heading composer-heading">
        <div>
          <span className="eyebrow">CHIA SẺ ĐIỀU BẠN BIẾT</span>
          <h2 id="composer-title">Tạo bài viết mới</h2>
        </div>
        <span className="composer-icon" aria-hidden="true">✦</span>
      </div>

      <form className="post-form" onSubmit={handleSubmit} noValidate>
        <div className="form-row form-row-two">
          <div className="form-group">
            <label htmlFor="post-author">Tên tác giả</label>
            <input
              id="post-author"
              type="text"
              value={author}
              onChange={(event) => {
                setAuthor(event.target.value);
                if (errors.author) setErrors((prev) => ({ ...prev, author: '' }));
              }}
              placeholder="Nhập họ tên của bạn..."
              autoComplete="name"
              aria-invalid={Boolean(errors.author)}
              aria-describedby={errors.author ? 'author-error' : undefined}
            />
            {errors.author && (
              <small className="error-text" id="author-error">{errors.author}</small>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="post-topic">Chủ đề</label>
            <select
              id="post-topic"
              value={topic}
              onChange={(event) => setTopic(event.target.value)}
            >
              {topics.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </div>
        </div>

        <div className="form-group">
          <div className="label-line">
            <label htmlFor="post-content">Nội dung bài viết</label>
            <span className={`character-count ${content.length > MAX_CONTENT_LENGTH ? 'is-over-limit' : ''}`}>
              {content.length}/{MAX_CONTENT_LENGTH}
            </span>
          </div>
          <textarea
            id="post-content"
            rows="4"
            value={content}
            onChange={(event) => {
              setContent(event.target.value);
              if (errors.content) setErrors((prev) => ({ ...prev, content: '' }));
            }}
            placeholder="Bạn đang nghĩ gì về buổi học hôm nay?"
            aria-invalid={Boolean(errors.content)}
            aria-describedby={errors.content ? 'content-error' : 'content-help'}
          />
          {errors.content ? (
            <small className="error-text" id="content-error">{errors.content}</small>
          ) : (
            <small className="field-hint" id="content-help">Tối thiểu 5 ký tự, tối đa 250 ký tự.</small>
          )}
        </div>

        <div className="form-actions">
          <span className="form-note"><span aria-hidden="true">⌁</span> Bài viết sẽ xuất hiện trên bảng tin lớp.</span>
          <button className="primary-button" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Đang gửi...' : 'Đăng bài'} <span aria-hidden="true">{isSubmitting ? '…' : '↗'}</span>
          </button>
        </div>
      </form>
    </section>
  );
}

export default CreatePostForm;
