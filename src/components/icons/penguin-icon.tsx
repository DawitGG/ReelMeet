import type { SVGProps } from 'react';

const PenguinIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    {/* Body */}
    <path d="M12 21C9.23858 21 7 18.7614 7 16V11C7 8.23858 9.23858 6 12 6C14.7614 6 17 8.23858 17 11V16C17 18.7614 14.7614 21 12 21Z" />
    {/* Head */}
    <path d="M12 8C10.3431 8 9 6.65685 9 5C9 3.34315 10.3431 2 12 2C13.6569 2 15 3.34315 15 5C15 6.65685 13.6569 8 12 8Z" />
    {/* Tummy Patch */}
    <path fill="hsl(var(--background))" strokeWidth="1" d="M12 18C10.8954 18 10 17.1046 10 16V11C10 9.89543 10.8954 9 12 9C13.1046 9 14 9.89543 14 11V16C14 17.1046 13.1046 18 12 18Z" />
    {/* Beak */}
    <path d="M11.5 6.5L12 7.25L12.5 6.5Z" fill="hsl(var(--accent))" strokeWidth="0.5" />
    {/* 3D Glasses */}
    <path d="M8.5 4.5H11" strokeWidth="2.5" strokeLinecap="butt" stroke="hsl(197 76% 53%)" />
    <path d="M13 4.5H15.5" strokeWidth="2.5" strokeLinecap="butt" stroke="hsl(0 84.2% 60.2%)" />
    <line x1="11" y1="4.5" x2="13" y2="4.5" />
    {/* Wings */}
    <path d="M7 10L4 13" />
    <path d="M17 10L20 13" />
    {/* Feet */}
    <path d="M9.5 21L8 22.5" />
    <path d="M14.5 21L16 22.5" />
  </svg>
);
export default PenguinIcon;
