
import * as React from 'react';

export const GroomIcon = (props: React.SVGProps<SVGSVGElement>) => (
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
    <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2z" />
    <path d="M12 12a5 5 0 0 0-5 5h10a5 5 0 0 0-5-5z" />
    <path d="M12 12V7" />
    <path d="M9 7h6" />
  </svg>
);
