
import * as React from 'react';

export const IntelligenceIcon = (props: React.SVGProps<SVGSVGElement>) => (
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
    <path d="M22 12h-4M2 12h4" />
    <path d="M12 22v-4M12 2v4" />
    <path d="m16 16-1.5-1.5M8 8l1.5 1.5" />
    <path d="m8 16 1.5-1.5M16 8l-1.5 1.5" />
    <circle cx="12" cy="12" r="2" />
  </svg>
);
