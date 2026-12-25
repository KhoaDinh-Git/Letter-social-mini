import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Đã xảy ra lỗi khi hiển thị ứng dụng.' };
  }

  componentDidCatch(error, info) {
    console.error('Letters Social render error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <main style={{ maxWidth: 680, margin: '12vh auto', padding: 24, fontFamily: 'Arial, sans-serif', color: '#29283f' }}>
          <div style={{ padding: 28, border: '1px solid #f0dfe4', borderRadius: 16, background: '#fff' }}>
            <p style={{ color: '#c15d74', fontWeight: 700 }}>LETTERS SOCIAL MINI 4.0</p>
            <h1>Ứng dụng gặp lỗi khi hiển thị</h1>
            <p style={{ color: '#77758a', lineHeight: 1.6 }}>{this.state.message}</p>
            <p style={{ color: '#9997a9', fontSize: 13 }}>Hãy tải lại trang. Nếu lỗi tiếp tục, mở F12 → Console và kiểm tra thông báo.</p>
            <button type="button" onClick={() => window.location.reload()} style={{ padding: '10px 16px', border: 0, borderRadius: 8, background: '#7358d2', color: '#fff', fontWeight: 700 }}>Tải lại ứng dụng</button>
          </div>
        </main>
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;
