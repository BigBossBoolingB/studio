
import * as React from 'react';

export const QuestBadgeIcon = (props: React.SVGProps<SVGSVGElement>) => (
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
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" fill="#9A82D4" stroke="#9A82D4" />
    <path d="M12 11l4 2-4 2-4-2 4-2z" fill="white" stroke="white" />
    <path d="M12 11v-4" stroke="white" />
  </svg>
);
