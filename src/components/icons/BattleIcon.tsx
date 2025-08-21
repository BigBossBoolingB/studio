
import * as React from 'react';

export const BattleIcon = (props: React.SVGProps<SVGSVGElement>) => (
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
    <path d="M14.5 2H18a2 2 0 0 1 2 2v9.5L12 22 4 13.5V4a2 2 0 0 1 2-2h3.5" />
    <path d="M12 13.5 4.2 9.7" />
    <path d="M12 13.5 19.8 9.7" />
    <path d="M12 22V13.5" />
    <path d="m4.5 10.5 1.7-1.2" />
    <path d="m19.5 10.5-1.7-1.2" />
  </svg>
);
