import AppIcon from './AppIcon';
import BrandLogo from './BrandLogo';

function Header({ profile, activePage, onNavigate, searchQuery, onSearchChange, unreadCount, theme = 'light', onToggleTheme }) {
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <button className="brand" type="button" onClick={() => onNavigate('home')} aria-label="Letters Social trang chủ">
          <BrandLogo size={43} className="brand-logo" />
          <span className="brand-text"><strong>Letters<span>Social</span></strong><small>LEARN · SHARE · CONNECT</small></span>
        </button>
        <label className="global-search"><AppIcon name="search" size={18} /><input value={searchQuery} onChange={(event) => onSearchChange(event.target.value)} placeholder="Tìm kiếm bài viết, chủ đề..." /><kbd>⌘ K</kbd></label>
        <div className="topbar-actions">
          <button type="button" className="header-action theme-toggle" onClick={onToggleTheme} aria-label={theme === 'dark' ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'} title={theme === 'dark' ? 'Giao diện sáng' : 'Giao diện tối'}>
            <AppIcon name={theme === 'dark' ? 'sun' : 'moon'} size={19} />
          </button>
          <button type="button" className={`header-action ${activePage === 'messages' ? 'active' : ''}`} onClick={() => onNavigate('messages')} aria-label="Tin nhắn"><AppIcon name="mail" size={19} /></button>
          <button type="button" className={`header-action has-badge ${activePage === 'notifications' ? 'active' : ''}`} onClick={() => onNavigate('notifications')} aria-label="Thông báo"><AppIcon name="bell" size={19} />{unreadCount > 0 && <i>{unreadCount}</i>}</button>
          <button type="button" className="header-profile" onClick={() => onNavigate('profile')}><span className="avatar header-avatar">{profile.name.trim().split(/\s+/).slice(-2).map((p) => p[0]).join('').toUpperCase()}</span><span>{profile.name.split(' ').slice(-1)[0]}</span><b>⌄</b></button>
        </div>
      </div>
    </header>
  );
}
export default Header;
