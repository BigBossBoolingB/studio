
import * as React from 'react';

export const TrophyBadgeIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" stroke="#facc15" />
    <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" stroke="#facc15" />
    <path d="M9 12V9A3 3 0 0 1 12 6v0a3 3 0 0 1 3 3v3" stroke="#facc15" />
    <path d="M12 12v3" stroke="#facc15" />
    <path d="M12 18.5a2.5 2.5 0 0 1-2.5-2.5V15h5v1.5a2.5 2.5 0 0 1-2.5 2.5z" fill="#facc15" stroke="#facc15" />
    <path d="M12 6h.01" fill="#facc15" stroke="#facc15" strokeWidth="3" />
  </svg>
);
