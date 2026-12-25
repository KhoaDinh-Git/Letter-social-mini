function Header() {
  return (
    <header className="site-header">
      <div className="header-inner">
        <a className="brand" href="#top" aria-label="Letters Social - Trang chủ">
          <span className="brand-mark">L</span>
          <span className="brand-copy">
            <strong>letters<span>.</span></strong>
            <small>social mini</small>
          </span>
        </a>

        <div className="header-center">
          <span className="header-status-dot" />
          <span>Cộng đồng học tập</span>
        </div>

        <div className="header-user" title="Không gian lớp học">
          <span className="header-user-avatar">LS</span>
          <span className="header-user-label">Lớp của tôi</span>
        </div>
      </div>
    </header>
  );
}

export default Header;
