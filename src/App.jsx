import { useEffect, useState } from 'react';
import Header from './components/Header';
import CreatePostForm from './components/CreatePostForm';
import NewsFeed from './components/NewsFeed';
import Footer from './components/Footer';
import { initialPosts, topics } from './data/posts';
import { getPosts, sendPost } from './services/postService';

function App() {
  // Giữ nguyên 5 bài viết mẫu của phiên bản 3.0.
  const [posts, setPosts] = useState(initialPosts);
  const [showFeed, setShowFeed] = useState(true);
  const [showForm, setShowForm] = useState(true);
  const [selectedTopic, setSelectedTopic] = useState('Tất cả');
  const [likedOnly, setLikedOnly] = useState(false);

  // Các State bổ sung cho quá trình giao tiếp với REST API ở Buổi 8.
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState('');

  console.log('Render App');

  // GET: tải bài viết khi App được Mount.
  useEffect(() => {
    const controller = new AbortController();

    async function loadPosts() {
      try {
        setLoading(true);
        setError('');

        const apiPosts = await getPosts(controller.signal);

        // Bổ sung bài API vào sau dữ liệu mẫu, không ghi đè bài cũ.
        setPosts((currentPosts) => [...currentPosts, ...apiPosts]);
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error('GET posts error:', err);
          setError(
            err.message || 'Không thể kết nối API. Ứng dụng vẫn hiển thị dữ liệu mẫu.',
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadPosts();

    // Cleanup: hủy request nếu App bị Unmount.
    return () => controller.abort();
  }, []);

  // Cập nhật tiêu đề tab theo tổng số bài viết (Buổi 5, tiếp tục dùng ở Buổi 8).
  useEffect(() => {
    document.title = `Letters Social - ${posts.length} bài viết`;
  }, [posts.length]);

  async function handleAddPost(newPostData) {
    try {
      setSending(true);
      setSendError('');

      // Chỉ thêm bài vào giao diện sau khi POST được API xác nhận thành công.
      await sendPost(newPostData);

      const now = new Date();
      const formattedTime = now.toLocaleTimeString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
      });

      const localPost = {
        id: `local-${Date.now()}`,
        ...newPostData,
        time: formattedTime,
        likes: 0,
        liked: false,
        comments: [],
      };

      setPosts((currentPosts) => [localPost, ...currentPosts]);
      setShowForm(false);
      setShowFeed(true);
      setSelectedTopic('Tất cả');
      setLikedOnly(false);
      return true;
    } catch (err) {
      console.error('POST post error:', err);
      setSendError(
        err.message || 'Không thể gửi bài viết. Vui lòng kiểm tra kết nối và thử lại.',
      );
      // Trả về false để CreatePostForm không xóa nội dung người dùng đã nhập.
      return false;
    } finally {
      setSending(false);
    }
  }

  function handleLike(id) {
    setPosts((currentPosts) => currentPosts.map((post) => (
      post.id === id
        ? {
            ...post,
            liked: !post.liked,
            likes: post.likes + (post.liked ? -1 : 1),
          }
        : post
    )));
  }

  function handleDelete(id) {
    setPosts((currentPosts) => currentPosts.filter((post) => post.id !== id));
  }

  const filteredPosts = posts.filter((post) => (
    (selectedTopic === 'Tất cả' || post.topic === selectedTopic)
    && (!likedOnly || post.liked)
  ));

  const likedCount = posts.filter((post) => post.liked).length;
  const hasActiveFilters = selectedTopic !== 'Tất cả' || likedOnly;

  function clearFilters() {
    setSelectedTopic('Tất cả');
    setLikedOnly(false);
  }

  return (
    <div id="top" className="app-shell">
      <Header />

      <main className="page-shell">
        <section className="main-column">
          <div className="welcome-panel">
            <div className="welcome-copy">
              <span className="eyebrow">LETTERS SOCIAL MINI · PHIÊN BẢN 4.0</span>
              <h1>Mỗi điều bạn học được<br /><span>đều đáng để chia sẻ.</span></h1>
              <p>Cùng nhau ghi lại kiến thức, ý tưởng và những khoảnh khắc trong hành trình học tập.</p>
            </div>
            <div className="welcome-art" aria-hidden="true">
              <span className="art-orbit orbit-one" />
              <span className="art-orbit orbit-two" />
              <span className="art-star star-one">✦</span>
              <span className="art-star star-two">✧</span>
              <span className="art-note">L</span>
            </div>
          </div>

          <div className="section-toolbar">
            <div>
              <span className="eyebrow">KẾT NỐI CÙNG LỚP</span>
              <h2>Bảng tin cộng đồng</h2>
            </div>
            <button
              type="button"
              className="outline-button"
              onClick={() => setShowForm((value) => !value)}
              aria-expanded={showForm}
            >
              <span aria-hidden="true">{showForm ? '−' : '+'}</span>
              {showForm ? 'Đóng biểu mẫu' : 'Tạo bài viết'}
            </button>
          </div>

          {showForm && (
            <div className="form-area">
              {sending && (
                <div className="api-status is-loading" role="status">
                  <span className="status-dot" /> Đang gửi bài viết lên API...
                </div>
              )}
              {sendError && (
                <div className="api-status is-error" role="alert">
                  <strong>Chưa gửi được bài viết.</strong> {sendError} Nội dung bạn đã nhập vẫn được giữ lại để thử lần nữa.
                </div>
              )}
              <CreatePostForm onAddPost={handleAddPost} isSubmitting={sending} />
            </div>
          )}

          <div className="feed-toolbar">
            <div className="feed-toolbar-title">
              <h2>Bài viết mới nhất</h2>
              <span className="feed-count">{posts.length}</span>
            </div>
            <button
              type="button"
              className="text-button feed-toggle"
              onClick={() => setShowFeed((value) => !value)}
            >
              {showFeed ? 'Ẩn bảng tin' : 'Hiện bảng tin'}
              <span aria-hidden="true">{showFeed ? ' ↑' : ' ↓'}</span>
            </button>
          </div>

          <div className="filter-panel">
            <div className="filter-field">
              <label htmlFor="topic-filter">Chủ đề</label>
              <select
                id="topic-filter"
                value={selectedTopic}
                onChange={(event) => setSelectedTopic(event.target.value)}
              >
                <option value="Tất cả">Tất cả chủ đề</option>
                {topics.map((topic) => <option key={topic} value={topic}>{topic}</option>)}
              </select>
            </div>
            <label className="liked-filter">
              <input
                type="checkbox"
                checked={likedOnly}
                onChange={(event) => setLikedOnly(event.target.checked)}
              />
              <span className="custom-checkbox" aria-hidden="true">✓</span>
              <span>Chỉ xem bài đã thích</span>
            </label>
            {hasActiveFilters && (
              <button type="button" className="clear-filter-button" onClick={clearFilters}>
                Xóa bộ lọc
              </button>
            )}
          </div>

          <div className="results-line">
            Đang hiển thị <strong>{filteredPosts.length}</strong>/{posts.length} bài viết
            {likedOnly && <span className="results-tag">Đã thích</span>}
          </div>

          {loading && (
            <div className="api-status is-loading" role="status">
              <span className="status-dot" /> Đang tải thêm bài viết từ API...
            </div>
          )}
          {error && (
            <div className="api-status is-error" role="alert">
              <strong>Không tải được dữ liệu API.</strong> {error} Bảng tin vẫn sử dụng các bài viết mẫu.
            </div>
          )}
          {!loading && !error && (
            <p className="api-note">Đang kết nối JSONPlaceholder. API này chỉ mô phỏng POST, dữ liệu gửi mới không được lưu vĩnh viễn.</p>
          )}

          {showFeed && (
            <NewsFeed posts={filteredPosts} onLike={handleLike} onDelete={handleDelete} />
          )}
        </section>

        <aside className="sidebar">
          <section className="sidebar-card community-card">
            <div className="sidebar-card-heading">
              <span className="sidebar-icon purple-icon" aria-hidden="true">✦</span>
              <span className="eyebrow">TỔNG QUAN</span>
            </div>
            <h3>Góc học tập của chúng ta</h3>
            <p>Một nơi nhỏ để cùng chia sẻ kiến thức và lan tỏa cảm hứng mỗi ngày.</p>
            <div className="community-stats">
              <div><strong>{posts.length}</strong><span>Bài viết</span></div>
              <div><strong>{likedCount}</strong><span>Bài đã thích</span></div>
            </div>
          </section>

          <section className="sidebar-card topic-card">
            <div className="sidebar-card-heading">
              <span className="sidebar-icon mint-icon" aria-hidden="true">⌘</span>
              <span className="eyebrow">CHỦ ĐỀ</span>
            </div>
            <h3>Khám phá nội dung</h3>
            <div className="topic-list">
              {topics.map((topic, index) => (
                <button
                  type="button"
                  key={topic}
                  className={`topic-list-item topic-color-${(index % 4) + 1}`}
                  onClick={() => {
                    setSelectedTopic(topic);
                    setShowFeed(true);
                  }}
                >
                  <span className="topic-list-dot" />
                  <span>{topic}</span>
                  <strong>{posts.filter((post) => post.topic === topic).length}</strong>
                </button>
              ))}
            </div>
          </section>

          <section className="sidebar-tip">
            <span aria-hidden="true">✧</span>
            <p><strong>Một lời nhắc nhỏ</strong><br />Hãy tử tế khi chia sẻ và đừng ngại đặt câu hỏi. Mỗi đóng góp đều có giá trị.</p>
          </section>
        </aside>
      </main>

      <Footer />
    </div>
  );
}

export default App;
