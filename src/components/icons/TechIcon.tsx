
import * as React from 'react';

export const TechIcon = (props: React.SVGProps<SVGSVGElement>) => (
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
    <rect width="18" height="12" x="3" y="10" rx="2" />
    <line x1="7" x2="7" y1="10" y2="16" />
    <line x1="17" x2="17" y1="10" y2="16" />
    <path d="M16 10s-2-3-4-3-4 3-4 3" />
  </svg>
);
