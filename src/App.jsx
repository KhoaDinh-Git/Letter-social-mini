import { useCallback, useEffect, useMemo, useState } from 'react';
import Header from './components/Header';
import CreatePostForm from './components/CreatePostForm';
import NewsFeed from './components/NewsFeed';
import Footer from './components/Footer';
import MapView from './components/MapView';
import AppIcon from './components/AppIcon';
import { initialPosts, topics } from './data/posts';
import { getPosts, sendPost, API_URL } from './services/postService';
const PAGE_ITEMS = [
  { id: 'home', icon: 'home', label: 'Bảng tin' },
  { id: 'explore', icon: 'compass', label: 'Khám phá' },
  { id: 'friends', icon: 'users', label: 'Bạn học' },
  { id: 'groups', icon: 'groups', label: 'Nhóm học tập' },
  { id: 'events', icon: 'calendar', label: 'Sự kiện' },
  { id: 'map', icon: 'map', label: 'Bản đồ cộng đồng', tag: 'MAP' },
  { id: 'saved', icon: 'bookmark', label: 'Bài viết đã lưu' },
  { id: 'notifications', icon: 'bell', label: 'Thông báo', count: 2 },
  { id: 'messages', icon: 'message', label: 'Tin nhắn', count: 1 },
  { id: 'profile', icon: 'user', label: 'Trang cá nhân' },
  { id: 'api', icon: 'code', label: 'Minh chứng Buổi 8', tag: 'API' },
];

const defaultNotifications = [
  { id: 1, title: 'Chào mừng bạn đến Letters Social!', detail: 'Hãy chia sẻ bài học đầu tiên với cộng đồng.', time: 'Vừa xong', read: false, icon: '✦' },
  { id: 2, title: 'Bảng tin đã sẵn sàng', detail: '5 bài viết mẫu và dữ liệu API sẽ xuất hiện tại đây.', time: 'Hôm nay', read: false, icon: '▤' },
  { id: 3, title: 'Mẹo nhỏ', detail: 'Bạn có thể lưu bài viết để xem lại sau.', time: 'Hôm nay', read: true, icon: '▣' },
];

function readStorage(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* Storage may be unavailable in private mode. */ }
}

function readStoredPosts() {
  const stored = readStorage('letters-social-posts-v4', initialPosts);
  if (!Array.isArray(stored)) return initialPosts;
  return stored.map((post) => {
    // Bổ sung ảnh mặc định cho bài viết cũ đã lưu từ bản 4.1 trước đây.
    const topicImage = initialPosts.find((sample) => sample.topic === post.topic)?.image || initialPosts[0]?.image;
    return {
      ...post,
      image: post.image || topicImage || '',
      source: post.source || (String(post.id).startsWith('api-') ? 'api' : String(post.id).startsWith('local-') ? 'local' : 'sample'),
      comments: Array.isArray(post.comments) ? post.comments : [],
    };
  });
}

function initials(name = 'Letters Social') {
  return name.trim().split(/\s+/).slice(-2).map((part) => part[0] || '').join('').toUpperCase();
}

function formatTime() {
  return new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
}

function App() {
  console.log('Render App');
  const [posts, setPosts] = useState(readStoredPosts);
  const [savedIds, setSavedIds] = useState(() => readStorage('letters-social-saved-v4', []));
  const [profile, setProfile] = useState(() => readStorage('letters-social-profile-v4', {
    name: 'Thành viên Letters',
    bio: 'Đang học hỏi, sáng tạo và chia sẻ mỗi ngày.',
    email: 'hello@letterssocial.local',
  }));
  const [activePage, setActivePage] = useState('home');
  const [theme, setTheme] = useState(() => readStorage('letters-social-theme', 'light'));
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    writeStorage('letters-social-theme', theme);
  }, [theme]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTopic, setSelectedTopic] = useState('Tất cả');
  const [likedOnly, setLikedOnly] = useState(false);
  const [sortOrder, setSortOrder] = useState('newest');
  const [showComposer, setShowComposer] = useState(true);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [postLocation, setPostLocation] = useState(null);
  const [feedVisible, setFeedVisible] = useState(true);
  const [showAllPosts, setShowAllPosts] = useState(true);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');
  const [apiStatus, setApiStatus] = useState('Đang kết nối');
  const [apiGetInfo, setApiGetInfo] = useState(null);
  const [apiPostInfo, setApiPostInfo] = useState(null);
  const [apiPostError, setApiPostError] = useState('');
  const [errorTestInfo, setErrorTestInfo] = useState(null);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState('');
  const [requestLog, setRequestLog] = useState(() => readStorage('letters-social-api-log-v4', []));
  const [notifications, setNotifications] = useState(defaultNotifications);
  const [joinedGroups, setJoinedGroups] = useState(['Nhóm học React']);
  const [following, setFollowing] = useState([]);
  const [goingEvents, setGoingEvents] = useState([]);
  const [activeChat, setActiveChat] = useState('Nhóm học React');
  const [chatDraft, setChatDraft] = useState('');
  const [chatMessages, setChatMessages] = useState([
    { id: 1, author: 'Minh Anh', text: 'Mọi người đã thử gọi API bằng fetch chưa?', time: '08:42', mine: false },
    { id: 2, author: 'Bạn', text: 'Mình đang hoàn thiện phần GET và POST.', time: '08:45', mine: true },
    { id: 3, author: 'Quốc Bảo', text: 'Nhớ kiểm tra response.ok nhé!', time: '08:48', mine: false },
  ]);

  useEffect(() => writeStorage('letters-social-posts-v4', posts), [posts]);
  useEffect(() => writeStorage('letters-social-saved-v4', savedIds), [savedIds]);
  useEffect(() => writeStorage('letters-social-profile-v4', profile), [profile]);
  useEffect(() => writeStorage('letters-social-api-log-v4', requestLog.slice(0, 12)), [requestLog]);
  useEffect(() => { document.title = `Letters Social Mini 4.1 · ${posts.length} bài viết`; }, [posts.length]);

  const addLog = useCallback((entry) => {
    setRequestLog((current) => [
      { id: `${Date.now()}-${Math.random().toString(16).slice(2, 7)}`, time: formatTime(), ...entry },
      ...current,
    ].slice(0, 12));
  }, []);

  const loadApiPosts = useCallback(async (signal, isManual = false) => {
    const started = performance.now();
    setLoading(true);
    setApiError('');
    setApiStatus('Đang tải dữ liệu');
    try {
      const result = await getPosts(signal);
      if (signal?.aborted) return;
      const elapsed = Math.round(performance.now() - started);
      setPosts((current) => {
        const currentIds = new Set(current.map((post) => String(post.id)));
        const uniqueApiPosts = result.posts.filter((post) => !currentIds.has(String(post.id)));
        return [...current, ...uniqueApiPosts];
      });
      setApiGetInfo({ status: result.status, count: result.posts.length, elapsed, at: formatTime() });
      setApiStatus('Đã kết nối');
      addLog({ method: 'GET', endpoint: `${API_URL}?_limit=5`, status: result.status, result: `${result.posts.length} bài viết`, duration: `${elapsed} ms`, ok: true });
    } catch (error) {
      if (error.name === 'AbortError') return;
      const elapsed = Math.round(performance.now() - started);
      setApiStatus('Có lỗi kết nối');
      setApiError(error.message || 'Không thể kết nối đến máy chủ API.');
      addLog({ method: 'GET', endpoint: `${API_URL}?_limit=5`, status: error.status || 'Lỗi', result: error.message || 'Request thất bại', duration: `${elapsed} ms`, ok: false });
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [addLog]);

  useEffect(() => {
    const controller = new AbortController();
    loadApiPosts(controller.signal);
    return () => controller.abort();
  }, [loadApiPosts]);

  async function refreshApi() {
    // A dedicated controller is used for the manual refresh button.
    const controller = new AbortController();
    await loadApiPosts(controller.signal, true);
  }

  async function handleAddPost(newPostData, navigateHome = true) {
    const started = performance.now();
    try {
      setSending(true);
      setSendError('');
      setApiPostError('');
      const result = await sendPost(newPostData);
      const elapsed = Math.round(performance.now() - started);
      const newPost = {
        id: `local-${Date.now()}`,
        ...newPostData,
        time: formatTime(),
        likes: 0,
        liked: false,
        comments: [],
        source: 'local',
        ...(postLocation ? { location: { lng: postLocation.lng, lat: postLocation.lat }, locationName: postLocation.placeName || '' } : {}),
        apiId: result.data?.id,
      };
      setPosts((current) => [newPost, ...current]);
      setPostLocation(null);
      if (navigateHome) setShowComposer(false);
      setSelectedTopic('Tất cả');
      setLikedOnly(false);
      setSearchQuery('');
      if (navigateHome) setActivePage('home');
      setApiPostInfo({ status: result.status, at: formatTime(), id: result.data?.id, elapsed, data: result.data });
      addLog({ method: 'POST', endpoint: API_URL, status: result.status, result: `Đã nhận phản hồi · ID ${result.data?.id ?? '—'}`, duration: `${elapsed} ms`, ok: true });
      return true;
    } catch (error) {
      const elapsed = Math.round(performance.now() - started);
      setSendError(error.message || 'Gửi bài viết không thành công.');
      setApiPostError(error.message || 'Gửi bài viết không thành công.');
      addLog({ method: 'POST', endpoint: API_URL, status: error.status || 'Lỗi', result: error.message || 'Request thất bại', duration: `${elapsed} ms`, ok: false });
      return false;
    } finally {
      setSending(false);
    }
  }

  function handleLike(id) {
    setPosts((current) => current.map((post) => post.id === id
      ? { ...post, liked: !post.liked, likes: Math.max(0, post.likes + (post.liked ? -1 : 1)) }
      : post));
  }

  function handleSave(id) {
    setSavedIds((current) => current.includes(id) ? current.filter((item) => item !== id) : [id, ...current]);
  }

  function handleDelete(id) {
    if (!window.confirm('Bạn có chắc muốn xóa bài viết này khỏi bảng tin?')) return;
    setPosts((current) => current.filter((post) => post.id !== id));
    setSavedIds((current) => current.filter((item) => item !== id));
  }

  function handleEdit(post) {
    const nextContent = window.prompt('Chỉnh sửa nội dung bài viết:', post.content);
    if (nextContent === null) return;
    const cleaned = nextContent.replace(/<[^>]*>/g, '').trim();
    if (cleaned.length < 5) {
      window.alert('Nội dung cần tối thiểu 5 ký tự.');
      return;
    }
    setPosts((current) => current.map((item) => item.id === post.id ? { ...item, content: cleaned, edited: true } : item));
  }

  function handleAddComment(id, text) {
    const comment = { id: `comment-${Date.now()}`, author: profile.name, text, time: formatTime() };
    setPosts((current) => current.map((post) => post.id === id ? { ...post, comments: [...(post.comments || []), comment] } : post));
  }

  const unreadCount = notifications.filter((item) => !item.read).length;
  const savedPosts = useMemo(() => posts.filter((post) => savedIds.includes(post.id)), [posts, savedIds]);
  const likedCount = posts.filter((post) => post.liked).length;
  const apiPostsCount = posts.filter((post) => post.source === 'api').length;
  const localPostsCount = posts.filter((post) => post.source !== 'api').length;

  const filteredPosts = useMemo(() => {
    let list = activePage === 'saved' ? savedPosts : posts;
    if (activePage === 'profile') list = list.filter((post) => post.author === profile.name);
    if (selectedTopic !== 'Tất cả') list = list.filter((post) => post.topic === selectedTopic);
    if (likedOnly) list = list.filter((post) => post.liked);
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLocaleLowerCase('vi');
      list = list.filter((post) => `${post.author} ${post.topic} ${post.content}`.toLocaleLowerCase('vi').includes(q));
    }
    const sorted = [...list];
    if (sortOrder === 'popular') sorted.sort((a, b) => (b.likes || 0) - (a.likes || 0));
    if (sortOrder === 'oldest') sorted.reverse();
    return sorted;
  }, [activePage, savedPosts, posts, profile.name, selectedTopic, likedOnly, searchQuery, sortOrder]);

  function navigate(page) {
    setActivePage(page);
    if (page === 'notifications') {
      setNotifications((current) => current.map((item) => ({ ...item, read: true })));
    }
    if (page === 'home' || page === 'explore' || page === 'saved' || page === 'profile') {
      setFeedVisible(true);
    }
  }

  function handleProfileUpdate(updater) {
    const next = typeof updater === 'function' ? updater(profile) : updater;
    if (next.name !== profile.name) {
      setPosts((items) => items.map((post) => post.author === profile.name ? { ...post, author: next.name } : post));
    }
    setProfile(next);
  }

  function clearFilters() {
    setSelectedTopic('Tất cả');
    setLikedOnly(false);
    setSearchQuery('');
  }

  const pageTitle = {
    home: 'Bảng tin cộng đồng', explore: 'Khám phá nội dung', friends: 'Bạn học', groups: 'Nhóm học tập', events: 'Sự kiện', saved: 'Bài viết đã lưu',
    notifications: 'Thông báo', messages: 'Tin nhắn', profile: 'Trang cá nhân', map: 'Bản đồ cộng đồng', api: 'Minh chứng Buổi 8',
  }[activePage];

  return (
    <div className="app-shell">
      <Header
        profile={profile}
        activePage={activePage}
        onNavigate={navigate}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        unreadCount={unreadCount}
        theme={theme}
        onToggleTheme={() => setTheme((current) => current === 'dark' ? 'light' : 'dark')}
      />

      <div className="workspace">
        <aside className="left-sidebar">
          <div className="sidebar-profile-mini">
            <div className="avatar avatar-large">{initials(profile.name)}</div>
            <div className="mini-profile-copy"><strong>{profile.name}</strong><span>Thành viên cộng đồng</span></div>
            <span className="online-dot" title="Đang hoạt động" />
          </div>
          <div className="side-label">KHÔNG GIAN CỦA BẠN</div>
          <nav className="side-nav" aria-label="Điều hướng chính">
            {PAGE_ITEMS.map((item) => (
              <button key={item.id} type="button" className={`side-nav-item ${activePage === item.id ? 'active' : ''}`} onClick={() => navigate(item.id)}>
                <span className={`side-nav-icon icon-${item.id}`}><AppIcon name={item.icon} size={19} /></span>
                <span>{item.label}</span>
                {item.count && (item.id === 'notifications' ? unreadCount : item.count) > 0 && <b>{item.id === 'notifications' ? unreadCount : item.count}</b>}
                {item.tag && <small>{item.tag}</small>}
              </button>
            ))}
          </nav>
          <div className="side-divider" />
          <div className="side-label">CHỦ ĐỀ THEO DÕI</div>
          <div className="followed-topics">
            {topics.slice(0, 5).map((topic, index) => (
              <button key={topic} type="button" onClick={() => { setSelectedTopic(topic); navigate('explore'); }}>
                <i className={`topic-dot dot-${index + 1}`} />{topic}
              </button>
            ))}
          </div>
          <div className="sidebar-bottom-note"><span>✦</span><p><strong>Chia sẻ điều hay</strong><br />Mỗi bài viết đều có thể truyền cảm hứng.</p></div>
        </aside>

        <main className="main-content">
          {activePage === 'map' ? (
            <MapCommunityPage
              selectedLocation={selectedLocation}
              attachedLocation={postLocation}
              onLocationChange={setSelectedLocation}
              theme={theme}
              onUseLocation={() => { setPostLocation(selectedLocation); setShowComposer(true); navigate('home'); }}
              onHideMap={() => navigate('home')}
            />
          ) : activePage === 'api' ? (
            <ApiEvidencePage
              loading={loading} error={apiError} apiStatus={apiStatus} apiGetInfo={apiGetInfo}
              apiPostInfo={apiPostInfo} apiPostError={apiPostError} errorTestInfo={errorTestInfo} apiPostsCount={apiPostsCount} localPostsCount={localPostsCount}
              apiPosts={posts.filter((post) => post.source === 'api')} requestLog={requestLog} onRefresh={refreshApi} onTestError={async () => {
                const endpoint = `${API_URL}/not-a-real-resource`;
                const started = performance.now();
                setErrorTestInfo({ loading: true });
                try {
                  const response = await fetch(endpoint);
                  const result = { status: response.status, elapsed: Math.round(performance.now() - started), isError: !response.ok };
                  setErrorTestInfo(result);
                  addLog({ method: 'GET', endpoint, status: response.status, result: response.ok ? 'Endpoint kiểm thử trả thành công ngoài dự kiến' : 'Đã nhận và xử lý phản hồi lỗi HTTP', duration: `${result.elapsed} ms`, ok: response.ok });
                } catch (testError) {
                  setErrorTestInfo({ error: testError.message, isError: true });
                  addLog({ method: 'GET', endpoint, status: 'Network Error', result: testError.message, duration: `${Math.round(performance.now() - started)} ms`, ok: false });
                }
              }} onTestPost={async () => {
                await handleAddPost({ author: profile.name, topic: 'Công nghệ', content: 'Bài đăng kiểm thử POST từ trang minh chứng Buổi 8 của Letters Social Mini 4.1.' }, false);
              }} sending={sending}
            />
          ) : activePage === 'notifications' ? (
            <NotificationsPage items={notifications} />
          ) : activePage === 'messages' ? (
            <MessagesPage activeChat={activeChat} setActiveChat={setActiveChat} messages={chatMessages} draft={chatDraft} setDraft={setChatDraft} onSend={() => {
              const text = chatDraft.trim();
              if (!text) return;
              setChatMessages((current) => [...current, { id: Date.now(), author: 'Bạn', text, time: formatTime(), mine: true }]);
              setChatDraft('');
            }} />
          ) : activePage === 'groups' ? (
            <GroupsPage joinedGroups={joinedGroups} setJoinedGroups={setJoinedGroups} />
          ) : activePage === 'friends' ? (
            <FriendsPage following={following} setFollowing={setFollowing} />
          ) : activePage === 'events' ? (
            <EventsPage goingEvents={goingEvents} setGoingEvents={setGoingEvents} />
          ) : activePage === 'profile' ? (
            <ProfilePage profile={profile} setProfile={handleProfileUpdate} posts={filteredPosts} onLike={handleLike} onSave={handleSave} onDelete={handleDelete} onEdit={handleEdit} onComment={handleAddComment} savedIds={savedIds} />
          ) : (
            <>
              <div className="page-heading-row">
                <div><span className="eyebrow">LETTERS SOCIAL MINI · PHIÊN BẢN 4.1</span><h1>{pageTitle}</h1><p>{activePage === 'explore' ? 'Tìm ý tưởng mới, đọc chia sẻ và khám phá chủ đề bạn quan tâm.' : 'Một nơi để học hỏi, chia sẻ và kết nối cùng nhau.'}</p></div>
                <div className="page-heading-actions">
                  <button className="button button-secondary" type="button" onClick={() => navigate('map')}><AppIcon name="map" size={16} /> Mở bản đồ lớn</button>
                  <button className="button button-primary" type="button" onClick={() => setShowComposer((value) => !value)}><span>＋</span> Viết bài</button>
                </div>
              </div>

              {activePage === 'home' && (
                <section className="welcome-banner">
                  <div><span className="banner-kicker">MỘT CỘNG ĐỒNG · NHIỀU Ý TƯỞNG</span><h2>Mỗi điều bạn học được<br /><em>đều đáng để chia sẻ.</em></h2><p>Cùng nhau ghi lại kiến thức, kinh nghiệm và những điều nhỏ bé tạo nên tiến bộ mỗi ngày.</p></div>
                  <div className="banner-art"><div className="banner-orbit"><span>L</span></div><i>✦</i><b>✧</b></div>
                </section>
              )}

              {activePage === 'home' && (
                <MapCommunitySection
                  selectedLocation={selectedLocation}
                  attachedLocation={postLocation}
                  onLocationChange={setSelectedLocation}
                  onUseLocation={() => { if (selectedLocation) setPostLocation(selectedLocation); setShowComposer(true); }}
                  onClearAttached={() => setPostLocation(null)}
                  theme={theme}
                  compact
                />
              )}

              {showComposer && (
                <section className="composer-wrap">
                  <div className="composer-intro"><div className="avatar">{initials(profile.name)}</div><div><strong>Chào {profile.name.split(' ').slice(-1)[0]}, hôm nay bạn muốn chia sẻ điều gì?</strong><span>Bài viết của bạn sẽ xuất hiện trong bảng tin cộng đồng.</span></div><button type="button" className="icon-plain" onClick={() => setShowComposer(false)} aria-label="Đóng biểu mẫu">×</button></div>
                  <div className="composer-form-area">
                    {sendError && <div className="inline-alert" role="alert">{sendError}</div>}
                    {sending && <div className="inline-loading" role="status">Đang gửi bài viết lên JSONPlaceholder...</div>}
                    {postLocation && <div className="attached-location-notice"><span>⌖ Đã đính kèm: {postLocation.placeName || 'Vị trí đã chọn'} ({Number(postLocation.lat).toFixed(5)}, {Number(postLocation.lng).toFixed(5)})</span><button type="button" onClick={() => setPostLocation(null)}>Bỏ vị trí</button></div>}
                    <CreatePostForm onAddPost={handleAddPost} isSubmitting={sending} defaultAuthor={profile.name} />
                  </div>
                </section>
              )}

              <div className="feed-header-row"><div><span className="eyebrow">CẬP NHẬT TỪ CỘNG ĐỒNG</span><h2>{activePage === 'saved' ? 'Những bài viết bạn đã lưu' : activePage === 'explore' ? 'Có gì thú vị hôm nay?' : 'Bài viết mới nhất'}</h2></div><div className="feed-header-actions"><button type="button" className={`small-toggle ${feedVisible ? 'selected' : ''}`} onClick={() => setFeedVisible((value) => !value)}>{feedVisible ? 'Ẩn bảng tin' : 'Hiện bảng tin'}</button></div></div>

              <div className="feed-controls">
                <div className="control-search"><span>⌕</span><input value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} placeholder="Tìm theo nội dung, tác giả hoặc chủ đề..." aria-label="Tìm bài viết" /></div>
                <select value={selectedTopic} onChange={(event) => setSelectedTopic(event.target.value)} aria-label="Lọc theo chủ đề"><option value="Tất cả">Tất cả chủ đề</option>{topics.map((topic) => <option key={topic}>{topic}</option>)}</select>
                <select value={sortOrder} onChange={(event) => setSortOrder(event.target.value)} aria-label="Sắp xếp bài viết"><option value="newest">Mới nhất</option><option value="oldest">Cũ nhất</option><option value="popular">Nhiều lượt thích</option></select>
                <label className="check-control"><input type="checkbox" checked={likedOnly} onChange={(event) => setLikedOnly(event.target.checked)} /> Đã thích</label>
                {(selectedTopic !== 'Tất cả' || likedOnly || searchQuery) && <button type="button" className="clear-link" onClick={clearFilters}>Xóa lọc</button>}
              </div>

              {activePage === 'explore' && <div className="explore-topic-row"><strong>Chủ đề nổi bật</strong>{topics.map((topic, i) => <button key={topic} type="button" className={`topic-chip chip-${i + 1} ${selectedTopic === topic ? 'active' : ''}`} onClick={() => setSelectedTopic(selectedTopic === topic ? 'Tất cả' : topic)}># {topic}</button>)}</div>}

              <div className="feed-meta-line"><span>{filteredPosts.length} bài viết phù hợp</span><span className={`connection-pill ${apiError ? 'offline' : loading ? 'waiting' : 'online'}`}><i />{apiError ? 'API chưa kết nối' : loading ? 'Đang tải API' : 'Đã kết nối API'}</span></div>
              {loading && <div className="state-banner loading-banner" role="status"><span className="spinner" /> Đang tải bài viết từ REST API...</div>}
              {apiError && <div className="state-banner error-banner" role="alert"><strong>Không tải được dữ liệu API.</strong> {apiError} Các bài mẫu và dữ liệu đã lưu vẫn được giữ lại.</div>}
              {!loading && !apiError && <div className="api-mini-proof"><span className="proof-method">GET</span><span>JSONPlaceholder</span><span className="proof-status">HTTP {apiGetInfo?.status || 200}</span><span>{apiGetInfo?.count ?? apiPostsCount} bài API đã nhận</span><button type="button" onClick={refreshApi}>Tải lại</button></div>}

              {feedVisible && <NewsFeed posts={showAllPosts ? filteredPosts : filteredPosts.slice(0, 3)} onLike={handleLike} onSave={handleSave} onDelete={handleDelete} onEdit={handleEdit} onComment={handleAddComment} savedIds={savedIds} />}
              {feedVisible && filteredPosts.length > 3 && <div className="show-more-row"><button type="button" onClick={() => setShowAllPosts((value) => !value)}>{showAllPosts ? 'Thu gọn bảng tin' : `Xem thêm ${filteredPosts.length - 3} bài viết`} <span>⌄</span></button></div>}
            </>
          )}
        </main>

        <aside className="right-sidebar">
          <section className="right-card profile-card"><div className="right-card-top"><span className="eyebrow">KHÔNG GIAN CỦA BẠN</span><button type="button" onClick={() => navigate('profile')}>Chi tiết ↗</button></div><div className="profile-card-main"><div className="avatar avatar-xl">{initials(profile.name)}</div><div><strong>{profile.name}</strong><span>Thành viên Letters Social</span></div></div><p>{profile.bio}</p><div className="profile-mini-stats"><div><strong>{posts.filter((post) => post.author === profile.name).length}</strong><span>Bài viết</span></div><div><strong>{savedIds.length}</strong><span>Đã lưu</span></div><div><strong>{likedCount}</strong><span>Đã thích</span></div></div></section>

          <section className="right-card map-shortcut-card"><div className="right-card-top"><span className="eyebrow">BUỔI 9 · MAPBOX</span><button type="button" onClick={() => navigate('map')}>Mở bản đồ ↗</button></div><p>Chọn vị trí, tìm địa điểm và gắn tọa độ vào bài đăng.</p></section>

          <section className="right-card api-card"><div className="right-card-top"><span className="eyebrow">BUỔI 8 · REST API</span><button type="button" onClick={() => navigate('api')}>Xem minh chứng ↗</button></div><div className="api-card-state"><span className={`api-state-icon ${apiError ? 'bad' : loading ? 'pending' : 'good'}`}>{apiError ? '!' : loading ? '…' : '✓'}</span><div><strong>{apiError ? 'Cần kiểm tra kết nối' : loading ? 'Đang lấy dữ liệu' : 'API hoạt động'}</strong><span>GET / POST · JSONPlaceholder</span></div></div><div className="api-card-stats"><div><strong>{apiPostsCount || apiGetInfo?.count || 0}</strong><span>Bài từ GET</span></div><div><strong>{apiPostInfo ? `HTTP ${apiPostInfo.status}` : '—'}</strong><span>POST gần nhất</span></div></div><button className="api-card-link" type="button" onClick={() => navigate('api')}>Mở bảng minh chứng Buổi 8 <span>→</span></button></section>

          <section className="right-card trend-card"><div className="right-card-top"><span className="eyebrow">ĐANG ĐƯỢC QUAN TÂM</span><span className="trend-mark">↗</span></div>{topics.slice(0, 4).map((topic, index) => <button key={topic} type="button" className="trend-item" onClick={() => { setSelectedTopic(topic); navigate('explore'); }}><span>#{index + 1}</span><div><strong>{topic}</strong><small>{posts.filter((post) => post.topic === topic).length} bài chia sẻ</small></div><b>›</b></button>)}</section>

          <section className="right-card helpful-card"><span className="helpful-icon">✦</span><div><strong>Góc tích cực</strong><p>Chia sẻ có trách nhiệm, tôn trọng ý kiến và cùng nhau học tốt hơn.</p></div></section>
        </aside>
      </div>

      <nav className="mobile-bottom-nav" aria-label="Điều hướng trên điện thoại">{PAGE_ITEMS.filter((item) => ['home', 'explore', 'map', 'notifications', 'profile'].includes(item.id)).map((item) => <button key={item.id} className={activePage === item.id ? 'active' : ''} onClick={() => navigate(item.id)} type="button"><span className={`mobile-nav-icon icon-${item.id}`}><AppIcon name={item.icon} size={20} /></span><small>{item.id === 'notifications' ? 'Tin mới' : item.id === 'profile' ? 'Cá nhân' : item.label}</small></button>)}</nav>
      <Footer />
    </div>
  );
}

function MapCommunityPage({ selectedLocation, attachedLocation, onLocationChange, onUseLocation, onHideMap, theme }) {
  return (
    <div className="subpage map-subpage">
      <div className="page-heading-row">
        <div><span className="eyebrow">CHƯƠNG 6 · BUỔI 9 · MAPBOX GL JS</span><h1>Bản đồ cộng đồng</h1><p>Chọn vị trí trên bản đồ hoặc tìm địa điểm tại TP.HCM, sau đó gửi tọa độ về ứng dụng React.</p></div>
        <button type="button" className="button button-secondary" onClick={onHideMap}>← Về bảng tin</button>
      </div>
      <MapCommunitySection
        selectedLocation={selectedLocation}
        attachedLocation={attachedLocation}
        onLocationChange={onLocationChange}
        onUseLocation={onUseLocation}
        onHide={onHideMap}
        theme={theme}
      />
      <div className="map-learning-notes">
        <article><strong>useRef</strong><span>Lưu DOM container, Map và Marker.</span></article>
        <article><strong>useEffect</strong><span>Khởi tạo bản đồ và cleanup khi unmount.</span></article>
        <article><strong>Callback</strong><span>onLocationChange gửi lng/lat về App.</span></article>
        <article><strong>Geocoder</strong><span>Tìm địa điểm và đưa Marker tới kết quả.</span></article>
      </div>
    </div>
  );
}

function MapCommunitySection({ selectedLocation, attachedLocation, onLocationChange, onUseLocation, onClearAttached, onHide, compact = false, theme = 'light' }) {
  const location = selectedLocation;
  const googleMapsHref = location
    ? `https://www.google.com/maps/search/?api=1&query=${location.lat},${location.lng}`
    : 'https://www.google.com/maps/search/?api=1&query=Ho+Chi+Minh+City';

  return (
    <section className={`map-panel ${compact ? 'map-panel-compact' : ''}`} aria-labelledby="community-map-title">
      <div className="map-panel-heading">
        <div><span className="eyebrow">LETTERS SOCIAL · MAPBOX</span><h2 id="community-map-title">Bản đồ cộng đồng Letters Social</h2><p>Tìm địa điểm hoặc nhấn trực tiếp lên bản đồ để chọn tọa độ.</p></div>
        <div className="map-panel-actions">
          <a className="button button-secondary" href={googleMapsHref} target="_blank" rel="noreferrer">Google Maps ↗</a>
          {onHide && <button type="button" className="icon-plain" onClick={onHide} aria-label="Ẩn bản đồ">×</button>}
        </div>
      </div>
      <div className="map-panel-grid">
        <div className="map-main-column">
          <MapView onLocationChange={onLocationChange} selectedLocation={selectedLocation} theme={theme} />
          <div className="map-instruction"><span>ⓘ</span> Gợi ý: tìm “Chợ Bến Thành” hoặc “Cao đẳng Công nghệ Thông tin TP.HCM”, hoặc nhấn vào bản đồ để di chuyển Marker.</div>
        </div>
        <aside className="map-selection-card">
          <span className="eyebrow">VỊ TRÍ ĐANG CHỌN</span>
          {location ? (
            <>
              <h3>{location.placeName || 'Vị trí đã chọn trên bản đồ'}</h3>
              <div className="coordinate-block"><small>Longitude · Kinh độ</small><strong>{Number(location.lng).toFixed(6)}</strong><small>Latitude · Vĩ độ</small><strong>{Number(location.lat).toFixed(6)}</strong></div>
              <button type="button" className="button button-primary map-use-button" onClick={onUseLocation}>Sử dụng vị trí này cho bài đăng</button>
              <a className="map-open-link" href={googleMapsHref} target="_blank" rel="noreferrer">Mở vị trí trên Google Maps ↗</a>
            </>
          ) : (
            <div className="map-no-selection"><span>⌖</span><strong>Chưa chọn vị trí</strong><p>Kết quả tìm kiếm hoặc thao tác click trên bản đồ sẽ hiển thị tọa độ tại đây.</p></div>
          )}
          {attachedLocation && <div className="attached-location-status"><strong>✓ Đã chọn cho bài đăng</strong><span>{attachedLocation.placeName || 'Vị trí đã chọn'}</span>{onClearAttached && <button type="button" onClick={onClearAttached}>Bỏ chọn</button>}</div>}
          <div className="map-coordinate-hint">Mapbox sử dụng thứ tự tọa độ <code>[longitude, latitude]</code>.</div>
        </aside>
      </div>
    </section>
  );
}

function ApiEvidencePage({ loading, error, apiStatus, apiGetInfo, apiPostInfo, apiPostError, errorTestInfo, apiPostsCount, localPostsCount, apiPosts, requestLog, onRefresh, onTestError, onTestPost, sending }) {
  return (
    <div className="api-page">
      <div className="page-heading-row"><div><span className="eyebrow">CHƯƠNG 6 · TÍCH HỢP THƯ VIỆN BÊN THỨ BA</span><h1>Minh chứng thực hành Buổi 8</h1><p>Kết nối React với REST API bằng fetch(), GET, POST và useEffect.</p></div><span className="api-version-badge">MINI 4.1</span></div>
      <section className="api-hero-card"><div><span className="api-hero-kicker">CLIENT ↔ SERVER</span><h2>React trao đổi dữ liệu<br /><em>qua REST API</em></h2><p>Dữ liệu mẫu 3.0 được giữ lại. Dữ liệu từ API được ánh xạ về cấu trúc PostCard và bổ sung vào bảng tin.</p></div><div className="api-flow"><div className="flow-node react-node"><b>R</b><span>React UI</span></div><div className="flow-line"><small>HTTP · JSON</small><span>⇄</span></div><div className="flow-node server-node"><b>API</b><span>JSONPlaceholder</span></div></div></section>
      <div className="api-endpoint-row"><div><span className="eyebrow">ENDPOINT SỬ DỤNG</span><code>{API_URL}</code></div><span className={`connection-pill ${error ? 'offline' : loading ? 'waiting' : 'online'}`}><i />{apiStatus}</span></div>
      <div className="api-evidence-stats"><EvidenceStat label="GET · Bài nhận" value={apiGetInfo?.count ?? apiPostsCount} detail={apiGetInfo ? `HTTP ${apiGetInfo.status} · ${apiGetInfo.elapsed} ms` : 'Chưa có phản hồi'} tone="purple" /><EvidenceStat label="POST · Phản hồi gần nhất" value={apiPostInfo ? `HTTP ${apiPostInfo.status}` : 'Chưa gửi'} detail={apiPostInfo ? `ID ${apiPostInfo.id} · ${apiPostInfo.elapsed} ms` : 'Thử gửi bài đăng mẫu'} tone="green" /><EvidenceStat label="Bài viết cục bộ" value={localPostsCount} detail="Dữ liệu hiển thị trong trình duyệt" tone="orange" /></div>
      <div className="api-action-row"><button type="button" className="button button-primary" onClick={onRefresh} disabled={loading}><span>↻</span>{loading ? 'Đang tải...' : 'Thực hiện GET'}</button><button type="button" className="button button-secondary" onClick={onTestPost} disabled={sending}><span>↑</span>{sending ? 'Đang gửi...' : 'Thử gửi POST'}</button><button type="button" className="button button-quiet" onClick={onTestError}><span>!</span>Kiểm thử lỗi 404</button><span className="api-action-note">Các nút thực hiện request thật.</span></div>
      {loading && <div className="state-banner loading-banner"><span className="spinner" /> Đang chờ phản hồi từ REST API...</div>}
      {error && <div className="state-banner error-banner" role="alert"><strong>GET thất bại:</strong> {error}</div>}
      {apiPostError && <div className="state-banner error-banner" role="alert"><strong>POST thất bại:</strong> {apiPostError}</div>}
      {errorTestInfo?.loading && <div className="state-banner loading-banner"><span className="spinner" /> Đang gửi request đến endpoint không tồn tại...</div>}
      {errorTestInfo && !errorTestInfo.loading && <div className={`state-banner ${errorTestInfo.isError ? 'error-banner' : 'success-banner'}`}><strong>Kiểm thử response.ok:</strong> {errorTestInfo.error || `Server trả HTTP ${errorTestInfo.status} sau ${errorTestInfo.elapsed} ms. ${errorTestInfo.isError ? 'Ứng dụng nhận diện response không thành công.' : 'Endpoint kiểm thử trả thành công ngoài dự kiến; hãy xem mã HTTP để đánh giá.'}`}</div>}
      {!loading && !error && apiGetInfo && <div className="state-banner success-banner"><strong>GET thành công.</strong> Server trả HTTP {apiGetInfo.status}; ứng dụng đã nhận {apiGetInfo.count} bài viết và ánh xạ dữ liệu để hiển thị.</div>}
      <div className="api-detail-grid"><section className="api-detail-card"><div className="detail-heading"><div><span className="method-label get-label">GET</span><h3>Tải danh sách bài viết</h3></div><span className="detail-number">01</span></div><p>Chạy trong useEffect khi App được Mount. AbortController hỗ trợ hủy request khi Component Unmount.</p><pre><code>{`const response = await fetch(API_URL + '?_limit=5', { signal });
if (!response.ok) throw new Error('Lỗi tải bài viết');
const data = await response.json();`}</code></pre><div className="detail-result"><span>Phản hồi gần nhất</span><strong>{apiGetInfo ? `HTTP ${apiGetInfo.status} · ${apiGetInfo.count} records` : 'Đang chờ GET'}</strong></div></section>
      <section className="api-detail-card"><div className="detail-heading"><div><span className="method-label post-label">POST</span><h3>Gửi bài viết mới</h3></div><span className="detail-number">02</span></div><p>Chạy khi người dùng submit Form sau Validation và Sanitization. Nội dung gửi dưới dạng JSON.</p><pre><code>{`fetch(API_URL, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(newPost)
});`}</code></pre><div className="detail-result"><span>Phản hồi gần nhất</span><strong>{apiPostInfo ? `HTTP ${apiPostInfo.status} · ID ${apiPostInfo.id}` : 'Chưa thực hiện POST'}</strong></div></section></div>
      <section className="api-log-card"><div className="api-log-heading"><div><span className="eyebrow">NETWORK ACTIVITY</span><h3>Lịch sử Request / Response</h3><p>Nhật ký được ghi lại từ các lần gọi API thực tế trong phiên sử dụng.</p></div><span className="log-count">{requestLog.length} request</span></div>{requestLog.length === 0 ? <div className="empty-log">Chưa có request. Nhấn “Thực hiện GET” hoặc “Thử gửi POST”.</div> : <div className="request-table-wrap"><table className="request-table"><thead><tr><th>Thời gian</th><th>Method</th><th>Endpoint</th><th>HTTP</th><th>Kết quả</th><th>Thời gian</th></tr></thead><tbody>{requestLog.map((item) => <tr key={item.id}><td>{item.time}</td><td><span className={`method-label ${item.method === 'GET' ? 'get-label' : 'post-label'}`}>{item.method}</span></td><td><code>{item.endpoint.replace(API_URL, '/posts')}</code></td><td><span className={`http-code ${item.ok ? 'http-ok' : 'http-error'}`}>{item.status}</span></td><td>{item.result}</td><td>{item.duration}</td></tr>)}</tbody></table></div>}</section>
      <section className="api-log-card api-data-preview"><div className="api-log-heading"><div><span className="eyebrow">JSON → REACT STATE</span><h3>Dữ liệu GET đã ánh xạ vào ứng dụng</h3><p>Đây là các bản ghi nhận được từ API và đã chuyển sang cấu trúc PostCard.</p></div><span className="log-count">{apiPosts.length} bản ghi</span></div>{apiPosts.length === 0 ? <div className="empty-log">Chưa có dữ liệu GET để hiển thị. Hãy nhấn “Thực hiện GET”.</div> : <div className="api-preview-list">{apiPosts.slice(0, 3).map((post) => <article key={post.id}><div><strong>{post.author}</strong><span>{post.topic} · {post.id}</span></div>{post.title && <h4>{post.title}</h4>}<p>{post.content}</p></article>)}</div>}<div className="mapping-row"><span>userId → author</span><span>title → tiêu đề</span><span>body → content</span><span>topic → Công nghệ</span><span>Khởi tạo likes / liked / comments</span></div></section>
      {apiPostInfo?.data && <section className="api-log-card post-response-preview"><div className="api-log-heading"><div><span className="eyebrow">POST RESPONSE JSON</span><h3>Phản hồi Server mới nhất</h3><p>Đối tượng JSON trả về từ request POST gần nhất.</p></div><span className="http-code http-ok">HTTP {apiPostInfo.status}</span></div><pre><code>{JSON.stringify(apiPostInfo.data, null, 2)}</code></pre></section>}
      <div className="api-disclaimer"><strong>Ghi chú theo tài liệu Buổi 8:</strong> JSONPlaceholder là REST API giả lập. GET dùng để tải dữ liệu mẫu; POST có thể trả HTTP 201 nhưng không lưu bài viết vĩnh viễn trên máy chủ. Bài do người dùng tạo trong giao diện được giữ ở localStorage của trình duyệt, không phải Database/Backend.</div>
    </div>
  );
}

function EvidenceStat({ label, value, detail, tone }) {
  return <div className={`evidence-stat ${tone}`}><span>{label}</span><strong>{value}</strong><small>{detail}</small></div>;
}

function NotificationsPage({ items }) {
  return <div className="subpage"><div className="page-heading-row"><div><span className="eyebrow">CẬP NHẬT MỚI</span><h1>Thông báo</h1><p>Tin nhắn hệ thống và hoạt động trong cộng đồng.</p></div></div><div className="notification-list">{items.map((item) => <article key={item.id} className={`notification-item ${item.read ? '' : 'unread'}`}><span className="notification-icon">{item.icon}</span><div><strong>{item.title}</strong><p>{item.detail}</p><small>{item.time}</small></div>{!item.read && <i />}</article>)}</div></div>;
}

function MessagesPage({ activeChat, setActiveChat, messages, draft, setDraft, onSend }) {
  return <div className="subpage"><div className="page-heading-row"><div><span className="eyebrow">KẾT NỐI CÙNG BẠN HỌC</span><h1>Tin nhắn</h1><p>Khu vực trò chuyện minh họa ở phiên bản Front-end.</p></div></div><div className="messages-layout"><aside className="chat-list"><button type="button" className={activeChat === 'Nhóm học React' ? 'active' : ''} onClick={() => setActiveChat('Nhóm học React')}><span className="chat-avatar">R</span><span><strong>Nhóm học React</strong><small>Quốc Bảo: Nhớ kiểm tra response.ok nhé!</small></span><b>2</b></button><button type="button" className={activeChat === 'Trao đổi UI/UX' ? 'active' : ''} onClick={() => setActiveChat('Trao đổi UI/UX')}><span className="chat-avatar mint">U</span><span><strong>Trao đổi UI/UX</strong><small>Cùng góp ý giao diện dự án.</small></span></button></aside><section className="chat-window"><div className="chat-window-heading"><span className="chat-avatar">{activeChat[0]}</span><div><strong>{activeChat}</strong><small>Cuộc trò chuyện cộng đồng · Demo</small></div></div><div className="chat-messages">{messages.map((item) => <div key={item.id} className={`chat-bubble ${item.mine ? 'mine' : ''}`}><small>{item.author} · {item.time}</small><p>{item.text}</p></div>)}</div><form className="chat-compose" onSubmit={(event) => { event.preventDefault(); onSend(); }}><input value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Viết tin nhắn..." /><button type="submit" disabled={!draft.trim()}>Gửi ↗</button></form></section></div><p className="demo-note">Tin nhắn hiện chỉ lưu trong State của phiên chạy, chưa có máy chủ chat thời gian thực.</p></div>;
}

const sampleGroups = [
  { name: 'Nhóm học React', members: 128, topic: 'React · Front-end', desc: 'Cùng nhau thực hành Component, Hooks và xây dựng dự án React.', icon: 'R', tint: 'violet' },
  { name: 'JavaScript mỗi ngày', members: 86, topic: 'JavaScript', desc: 'Chia sẻ kiến thức nền tảng, mẹo lập trình và bài tập JavaScript.', icon: 'JS', tint: 'yellow' },
  { name: 'Góc UI/UX sáng tạo', members: 64, topic: 'Thiết kế giao diện', desc: 'Thảo luận trải nghiệm người dùng, bố cục và màu sắc giao diện.', icon: 'U', tint: 'pink' },
];

function GroupsPage({ joinedGroups, setJoinedGroups }) {
  return <div className="subpage"><div className="page-heading-row"><div><span className="eyebrow">HỌC CÙNG NHAU · TIẾN BỘ CÙNG NHAU</span><h1>Nhóm học tập</h1><p>Tham gia các nhóm theo chủ đề bạn đang quan tâm.</p></div><span className="api-version-badge">{joinedGroups.length} nhóm đã tham gia</span></div><div className="social-card-grid">{sampleGroups.map((group) => { const joined = joinedGroups.includes(group.name); return <article className="social-feature-card" key={group.name}><div className={`feature-art ${group.tint}`}><span>{group.icon}</span><i>✦</i></div><div className="feature-card-body"><span className="eyebrow">{group.topic}</span><h3>{group.name}</h3><p>{group.desc}</p><div className="feature-card-footer"><small>{group.members.toLocaleString('vi-VN')} thành viên</small><button type="button" className={joined ? 'joined-button' : 'button button-primary'} onClick={() => setJoinedGroups((current) => joined ? current.filter((name) => name !== group.name) : [...current, group.name])}>{joined ? '✓ Đã tham gia' : 'Tham gia nhóm'}</button></div></div></article>; })}</div><p className="demo-note">Danh sách nhóm đang dùng dữ liệu mẫu ở Front-end; thao tác tham gia được giữ trong phiên trình duyệt.</p></div>;
}

const suggestedFriends = [
  { name: 'Nguyễn Minh Anh', role: 'Yêu thích React và Front-end', initials: 'MA', mutual: 8 },
  { name: 'Trần Quốc Bảo', role: 'Đang học JavaScript', initials: 'QB', mutual: 5 },
  { name: 'Phạm Thu Hà', role: 'Quan tâm UI/UX', initials: 'TH', mutual: 3 },
  { name: 'Võ Gia Huy', role: 'Chia sẻ tài liệu học tập', initials: 'GH', mutual: 2 },
];

function FriendsPage({ following, setFollowing }) {
  return <div className="subpage"><div className="page-heading-row"><div><span className="eyebrow">CÙNG LỚP · CÙNG SỞ THÍCH</span><h1>Bạn học</h1><p>Kết nối với những thành viên đang cùng bạn học tập và phát triển.</p></div><span className="api-version-badge">{following.length} đang theo dõi</span></div><div className="friend-list">{suggestedFriends.map((person, index) => { const connected = following.includes(person.name); return <article className="friend-card" key={person.name}><div className={`avatar friend-avatar friend-${index + 1}`}>{person.initials}</div><div className="friend-details"><strong>{person.name}</strong><span>{person.role}</span><small>{person.mutual} bạn học chung</small></div><button type="button" className={connected ? 'joined-button' : 'button button-primary'} onClick={() => setFollowing((current) => connected ? current.filter((name) => name !== person.name) : [...current, person.name])}>{connected ? '✓ Đang theo dõi' : '+ Theo dõi'}</button></article>; })}</div><p className="demo-note">Đây là danh sách thành viên mẫu để minh họa giao diện kết nối; chưa có hệ thống tài khoản hoặc quan hệ bạn bè trên máy chủ.</p></div>;
}

const sampleEvents = [
  { id: 'react-workshop', day: '27', month: 'THÁNG 12', title: 'Buổi chia sẻ React Hooks', time: '09:00 · Trực tuyến', desc: 'Cùng ôn useState, useEffect và cách tổ chức Component.' },
  { id: 'ui-review', day: '29', month: 'THÁNG 12', title: 'Góp ý giao diện Letter Social', time: '14:00 · Phòng học nhóm', desc: 'Thử nghiệm trải nghiệm người dùng và cải thiện bố cục.' },
  { id: 'api-lab', day: '03', month: 'THÁNG 01', title: 'Thực hành REST API', time: '08:00 · Trực tuyến', desc: 'Thử GET, POST, xử lý Loading và Error trong React.' },
];

function EventsPage({ goingEvents, setGoingEvents }) {
  return <div className="subpage"><div className="page-heading-row"><div><span className="eyebrow">HỌC TẬP · CHIA SẺ · TRẢI NGHIỆM</span><h1>Sự kiện cộng đồng</h1><p>Những hoạt động mẫu dành cho thành viên Letters Social.</p></div></div><div className="event-list">{sampleEvents.map((event) => { const joined = goingEvents.includes(event.id); return <article className="event-card" key={event.id}><div className="event-date"><strong>{event.day}</strong><span>{event.month}</span></div><div className="event-info"><h3>{event.title}</h3><span>{event.time}</span><p>{event.desc}</p></div><button type="button" className={joined ? 'joined-button' : 'button button-primary'} onClick={() => setGoingEvents((current) => joined ? current.filter((id) => id !== event.id) : [...current, event.id])}>{joined ? '✓ Đã đăng ký' : 'Tham gia'}</button></article>; })}</div><p className="demo-note">Sự kiện đang là dữ liệu minh họa ở Front-end, chưa kết nối dịch vụ đăng ký hoặc lịch thực tế.</p></div>;
}

function ProfilePage({ profile, setProfile, posts, onLike, onSave, onDelete, onEdit, onComment, savedIds }) {
  return <div className="subpage"><div className="profile-cover"><div className="avatar avatar-profile">{initials(profile.name)}</div><span>TRANG CÁ NHÂN</span></div><section className="profile-edit-card"><div><h2>{profile.name}</h2><p>{profile.bio}</p></div><div className="profile-edit-fields"><label>Tên hiển thị<input value={profile.name} onChange={(event) => setProfile((p) => ({ ...p, name: event.target.value }))} /></label><label>Giới thiệu<input value={profile.bio} onChange={(event) => setProfile((p) => ({ ...p, bio: event.target.value }))} /></label><label>Email<input value={profile.email} onChange={(event) => setProfile((p) => ({ ...p, email: event.target.value }))} /></label></div></section><div className="profile-post-heading"><h2>Bài viết của tôi</h2><span>{posts.length} bài</span></div><NewsFeed posts={posts} onLike={onLike} onSave={onSave} onDelete={onDelete} onEdit={onEdit} onComment={onComment} savedIds={savedIds} /></div>;
}

export default App;
