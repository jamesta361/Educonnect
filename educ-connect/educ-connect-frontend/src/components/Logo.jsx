const Logo = ({ size = 40 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="logoGrad" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
        <stop stopColor="#4f46e5"/>
        <stop offset="1" stopColor="#7c3aed"/>
      </linearGradient>
    </defs>
    <rect width="48" height="48" rx="12" fill="url(#logoGrad)"/>
    <path d="M9 16C9 14.9 9.9 14 11 14H22V34H11C9.9 34 9 33.1 9 32V16Z" fill="white" opacity="0.92"/>
    <path d="M39 16C39 14.9 38.1 14 37 14H26V34H37C38.1 34 39 33.1 39 32V16Z" fill="white" opacity="0.7"/>
    <rect x="22" y="14" width="4" height="20" rx="1" fill="#c7d2fe"/>
    <circle cx="16" cy="10" r="2.5" fill="#34d399"/>
    <circle cx="24" cy="8" r="2.5" fill="#34d399"/>
    <circle cx="32" cy="10" r="2.5" fill="#34d399"/>
    <line x1="18.2" y1="10.4" x2="21.8" y2="8.8" stroke="#34d399" strokeWidth="1.3"/>
    <line x1="26.2" y1="8.8" x2="29.8" y2="10.4" stroke="#34d399" strokeWidth="1.3"/>
  </svg>
);

export default Logo;
