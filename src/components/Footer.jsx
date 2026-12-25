import { useRef, useState } from 'react';

function Footer() {
  const feedbackRef = useRef(null);
  const [notice, setNotice] = useState('');
  const [noticeType, setNoticeType] = useState('success');

  function handleFeedbackSubmit(event) {
    event.preventDefault();
    const rawValue = feedbackRef.current?.value.trim() || '';

    if (!rawValue) {
      setNoticeType('error');
      setNotice('Vui lòng nhập góp ý trước khi gửi.');
      return;
    }

    setNoticeType('success');
    setNotice(`Đã ghi nhận góp ý: “${rawValue}”`);
    feedbackRef.current.value = '';
  }

  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <span className="brand-mark footer-mark">L</span>
          <div>
            <strong>Letters Social Mini</strong>
            <p>Không gian học tập, chia sẻ và kết nối.</p>
          </div>
        </div>

        <div className="feedback-area">
          <form className="feedback-form" onSubmit={handleFeedbackSubmit}>
            <label htmlFor="quick-feedback">Góp ý nhanh</label>
            <div className="feedback-input-row">
              <input
                id="quick-feedback"
                ref={feedbackRef}
                type="text"
                placeholder="Để lại lời nhắn cho lớp..."
              />
              <button type="submit" aria-label="Gửi góp ý">Gửi <span aria-hidden="true">↗</span></button>
            </div>
          </form>
          {notice && <p className={`feedback-notice ${noticeType}`} role="status">{notice}</p>}
        </div>
      </div>
      <div className="footer-bottom">© 2026 Letters Social Mini · Thực hành React Buổi 5–6–7–8</div>
    </footer>
  );
}

export default Footer;
