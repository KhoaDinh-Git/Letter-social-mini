import { useRef, useState } from 'react';
import BrandLogo from './BrandLogo';

const GITHUB_PROFILE = 'https://github.com/KhoaDinh-Git';
const GITHUB_REPOSITORY = 'https://github.com/KhoaDinh-Git/Letter-social-mini';
const GOOGLE_MAPS_URL = 'https://www.google.com/maps/search/?api=1&query=Cao+%C4%91%E1%BA%B3ng+C%C3%B4ng+ngh%E1%BB%87+Th%C3%B4ng+tin+TP.HCM';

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
      <div className="footer-inner footer-inner-expanded">
        <div className="footer-identity-stack">
          <div className="footer-brand">
            <BrandLogo size={42} className="footer-brand-logo" />
            <div>
              <strong>Letters Social Mini 4.1.3</strong>
              <p>Không gian học tập, chia sẻ và kết nối.</p>
            </div>
          </div>

          <section className="footer-developer" aria-label="Thông tin nhà phát triển">
            <span className="footer-section-label">NHÀ PHÁT TRIỂN</span>
            <strong>KhoaDinh-Git</strong>
            <p>Dự án cá nhân do KhoaDinh-Git thiết kế và phát triển.</p>
            <div className="footer-link-list">
              <a href={GITHUB_PROFILE} target="_blank" rel="noreferrer">GitHub cá nhân ↗</a>
              <a href={GITHUB_REPOSITORY} target="_blank" rel="noreferrer">Mã nguồn dự án ↗</a>
            </div>
          </section>
        </div>

        <section className="footer-map-links" aria-label="Bản đồ địa điểm">
          <span className="footer-section-label">BẢN ĐỒ & ĐỊA ĐIỂM</span>
          <p>Cao đẳng Công nghệ Thông tin TP.HCM</p>
          <div className="footer-map-frame">
            <iframe
              title="Bản đồ Google Maps – Cao đẳng Công nghệ Thông tin TP.HCM"
              src="https://maps.google.com/maps?q=Cao%20%C4%91%E1%BA%B3ng%20C%C3%B4ng%20ngh%E1%BB%87%20Th%C3%B4ng%20tin%20TP.HCM&t=&z=15&ie=UTF8&iwloc=&output=embed"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
          <a className="footer-map-button" href={GOOGLE_MAPS_URL} target="_blank" rel="noreferrer">
            <span aria-hidden="true">⌖</span> Xem đường đi trên Google Maps ↗
          </a>
        </section>

        <div className="footer-actions-column">
          <section className="footer-community-links" aria-label="Liên kết cộng đồng">
            <span className="footer-section-label">KẾT NỐI CỘNG ĐỒNG</span>
            <a href={GITHUB_REPOSITORY} target="_blank" rel="noreferrer">Mã nguồn & cập nhật dự án ↗</a>
            <a href={GOOGLE_MAPS_URL} target="_blank" rel="noreferrer">Địa điểm trên Google Maps ↗</a>
          </section>
          <div className="feedback-area">
            <form className="feedback-form" onSubmit={handleFeedbackSubmit}>
              <label htmlFor="quick-feedback">Góp ý nhanh</label>
              <div className="feedback-input-row">
                <input id="quick-feedback" ref={feedbackRef} type="text" placeholder="Để lại lời nhắn cho lớp..." />
                <button type="submit" aria-label="Gửi góp ý">Gửi <span aria-hidden="true">↗</span></button>
              </div>
            </form>
            {notice && <p className={`feedback-notice ${noticeType}`} role="status">{notice}</p>}
          </div>
        </div>
      </div>
      <div className="footer-bottom">© 2026 Letters Social Mini 4.1.3 · Thực hành React Buổi 5–6–7–8–9</div>
    </footer>
  );
}

export default Footer;
