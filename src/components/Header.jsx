function Header({ profile, activePage, onNavigate, searchQuery, onSearchChange, unreadCount }) {
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <button className="brand" type="button" onClick={() => onNavigate('home')} aria-label="Letters Social trang chủ">
          <span className="brand-mark">L</span><span className="brand-text"><strong>letters<span>.</span></strong><small>SOCIAL COMMUNITY</small></span>
        </button>
        <label className="global-search"><span>⌕</span><input value={searchQuery} onChange={(event) => onSearchChange(event.target.value)} placeholder="Tìm kiếm bài viết, chủ đề..." /><kbd>⌘ K</kbd></label>
        <div className="topbar-actions">
          <button type="button" className={`header-action ${activePage === 'messages' ? 'active' : ''}`} onClick={() => onNavigate('messages')} aria-label="Tin nhắn"><span>✉</span></button>
          <button type="button" className={`header-action has-badge ${activePage === 'notifications' ? 'active' : ''}`} onClick={() => onNavigate('notifications')} aria-label="Thông báo"><span>♧</span>{unreadCount > 0 && <i>{unreadCount}</i>}</button>
          <button type="button" className="header-profile" onClick={() => onNavigate('profile')}><span className="avatar header-avatar">{profile.name.trim().split(/\s+/).slice(-2).map((p) => p[0]).join('').toUpperCase()}</span><span>{profile.name.split(' ').slice(-1)[0]}</span><b>⌄</b></button>
        </div>
      </div>
    </header>
  );
}
export default Header;
