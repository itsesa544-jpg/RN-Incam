import type { SVGProps } from "react";

export const Icons = {
  logo: (props: SVGProps<SVGSVGElement>) => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M16.5 6.5a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0Z" fill="hsl(var(--primary))" stroke="none" />
      <path d="M12 2.5a5 5 0 0 0-5 5v1.5" strokeWidth="1.5" />
      <path d="M12 16.5a5 5 0 0 0 5-5v-1.5" strokeWidth="1.5" />
      <path d="m8.5 14.5 4-4" stroke="hsl(var(--primary-foreground))" strokeWidth="2" />
      <path d="M12.5 6.5A4.5 4.5 0 0 1 17 11a5 5 0 0 1-5 5H7a2 2 0 0 1-2-2v-3a4.5 4.5 0 0 1 7.5-3.5Z" />
    </svg>
  ),
};
