export default function BrandLogo({ size = 42, className = '' }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 48 48" role="img" aria-label="Letters Social logo">
      <defs>
        <linearGradient id={`lettersLogoBg${size}`} x1="5" y1="3" x2="43" y2="46" gradientUnits="userSpaceOnUse">
          <stop stopColor="#F59E0B" />
          <stop offset=".58" stopColor="#EA7A22" />
          <stop offset="1" stopColor="#C65D12" />
        </linearGradient>
        <linearGradient id={`lettersLogoBook${size}`} x1="11" y1="26" x2="37" y2="43" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#FFE5AE" />
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="46" height="46" rx="15" fill={`url(#lettersLogoBg${size})`} />
      <path d="M10 26.5c5.6-2.3 9.6-1.8 14 1.3 4.4-3.1 8.4-3.6 14-1.3v12c-5.4-2-9.5-1.5-14 1.6-4.5-3.1-8.6-3.6-14-1.6z" fill={`url(#lettersLogoBook${size})`} opacity=".98" />
      <path d="M24 27.8v12.1" stroke="#D97706" strokeWidth="1.3" />
      <path d="M12.4 15.5c0-3 2.4-5.4 5.4-5.4h13.1c3 0 5.4 2.4 5.4 5.4v7.1c0 3-2.4 5.4-5.4 5.4h-5.6l-5.6 4.1v-4.1h-1.9c-3 0-5.4-2.4-5.4-5.4z" fill="#fff" />
      <circle cx="19.4" cy="19.1" r="1.55" fill="#C65D12" />
      <circle cx="24" cy="19.1" r="1.55" fill="#C65D12" />
      <circle cx="28.6" cy="19.1" r="1.55" fill="#C65D12" />
      <path d="M37.6 9.4l1.4 2.8 2.8 1.4-2.8 1.4-1.4 2.8-1.4-2.8-2.8-1.4 2.8-1.4z" fill="#FFC56F" />
    </svg>
  );
}
