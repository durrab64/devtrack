interface LogoProps {
  size?: number;
}

/** The DevTrack mark: two code brackets around a central dot. */
export function Logo({ size = 34 }: LogoProps) {
  return (
    <svg
      className="logo-mark"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      aria-hidden="true"
      focusable="false"
    >
      <rect width="64" height="64" rx="14" fill="var(--logo-bg)" />
      <rect
        x="1"
        y="1"
        width="62"
        height="62"
        rx="13"
        fill="none"
        stroke="var(--logo-border)"
      />
      <path
        d="M25 20 13 32l12 12"
        fill="none"
        stroke="var(--accent)"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M39 20l12 12-12 12"
        fill="none"
        stroke="var(--teal)"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="32" cy="32" r="3" fill="var(--logo-dot)" />
    </svg>
  );
}
