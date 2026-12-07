import type { SVGProps } from 'react';

export const CustomIcons = {
  Stomach: ({ size = 24, className, ...props }: SVGProps<SVGSVGElement> & { size?: number | string }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} {...props}>
      <path d="M10.5 3v3.5c0 1.5-1 4-3 4.5S3 12 3 16s2.5 5 6 5c6 0 12-4 12-10 0-3-2-5-4.5-5h-1c-1.5 0-3-1-3-3V3z" />
    </svg>
  ),
  Pancreas: ({ size = 24, className, ...props }: SVGProps<SVGSVGElement> & { size?: number | string }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} {...props}>
      <path d="M19 12c-2.5-3-5.5-2-8-1s-4.5.5-6-1-2-3-2-3 4.5-1 7.5 1 6 1 8.5-1 3.5-1 3.5-1-1 5-3.5 5z" />
      <path d="M9 11v3M12 11.5v3M15 11v3" />
    </svg>
  ),
  Kidneys: ({ size = 24, className, ...props }: SVGProps<SVGSVGElement> & { size?: number | string }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} {...props}>
      <path d="M7.5 17C4.5 17 3 14 3 11s2-5 4-5 3.5 2 3.5 5-2 6-3 6z" />
      <path d="M16.5 17C19.5 17 21 14 21 11s-2-5-4-5-3.5 2-3.5 5 2 6 3 6z" />
      <path d="M10 11v6a2 2 0 0 0 4 0v-6" />
    </svg>
  ),
  Lungs: ({ size = 24, className, ...props }: SVGProps<SVGSVGElement> & { size?: number | string }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} {...props}>
      <path d="M12 3v9" />
      <path d="M12 7c-2 0-4-1-6-3-2-1-3 0-3 3v5c0 4 3 7 7 7s3-4 3-4" />
      <path d="M12 7c2 0 4-1 6-3 2-1 3 0 3 3v5c0 4-3 7-7 7s-3-4-3-4" />
    </svg>
  ),
  Skin: ({ size = 24, className, ...props }: SVGProps<SVGSVGElement> & { size?: number | string }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} {...props}>
      <path d="M3 8h18" />
      <path d="M5 8v2a2 2 0 0 0 2 2h0a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2h0a2 2 0 0 0 2-2v-2" />
      <path d="M3 16h18" />
      <circle cx="12" cy="4" r="1.5" />
      <circle cx="6" cy="4" r="1.5" />
      <circle cx="18" cy="4" r="1.5" />
    </svg>
  ),
  Allergy: ({ size = 24, className, ...props }: SVGProps<SVGSVGElement> & { size?: number | string }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} {...props}>
      <path d="M12 2v20" />
      <path d="M12 12c-3-3-6-4-8-4-1 0-2 1-2 2s2 2 4 2c2 0 5 1 6 4" />
      <path d="M12 12c3-3 6-4 8-4 1 0 2 1 2 2s-2 2-4 2c-2 0-5 1-6 4" />
      <circle cx="8" cy="6" r="1.5" />
      <circle cx="16" cy="6" r="1.5" />
    </svg>
  ),
  Tumor: ({ size = 24, className, ...props }: SVGProps<SVGSVGElement> & { size?: number | string }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} {...props}>
      <path d="M12 3a9 9 0 0 0-9 9c0 1.5.5 3 1.5 4l-1.5 5 5-1.5A9 9 0 1 0 12 3z" />
      <path d="M9 10a1 1 0 1 0 0-2 1 1 0 0 0 0 2z" />
      <path d="M14 14a1 1 0 1 0 0-2 1 1 0 0 0 0 2z" />
    </svg>
  ),
  Pain: ({ size = 24, className, ...props }: SVGProps<SVGSVGElement> & { size?: number | string }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} {...props}>
      <path d="M4.5 19.5 19.5 4.5" />
      <path d="m14 5 1-2 2 1 1-2 2 1" />
      <path d="m5 14-2 1 1 2-2 1 1 2" />
      <path d="m8 8-4-4" />
      <path d="m16 16 4 4" />
    </svg>
  ),
  Immune: ({ size = 24, className, ...props }: SVGProps<SVGSVGElement> & { size?: number | string }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} {...props}>
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <path d="M9 12h6" />
        <path d="M12 9v6" />
    </svg>
  )
};
