
import * as React from 'react';

export const PetIcon = (props: React.SVGProps<SVGSVGElement>) => (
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
    <path d="M16 22a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h10z" />
    <path d="M11 7.5a2.5 2.5 0 0 1 0-5" />
    <path d="M16 16.5a2.5 2.5 0 0 1-5 0" />
  </svg>
);
