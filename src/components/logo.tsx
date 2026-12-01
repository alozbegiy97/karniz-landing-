import { SITE } from "@/lib/site";

/** Mark: roof, cantilevered floor and a lit window. Letters are drawn, so no font is needed. */
export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 291 40" className={className} role="img" aria-label={SITE.name}>
      <path fill="currentColor" d="M10 0h48v6H10zM18 8h34v14H18zM4 24h34v16H4z" />
      <path fill="var(--logo-window)" d="M27 11h17v11H27z" />
      <svg x="77" width="214" height="40" fill="none" stroke="currentColor" strokeWidth="6">
        <path d="M3 0V40M29.6 -4L8 20L30.8 44" />
        <path d="M34.4 44L51 3.5L67.6 44M41 28H61" strokeLinejoin="bevel" />
        <path d="M78 40V3H91a10.5 10.5 0 0 1 0 21H78" />
        <path d="M116 0V40M138 0V40M116 20H138" />
        <path d="M154 0V40M176 0V40M154 36L176 4" />
        <path d="M187.5 8.5C191 5 195 3 199.5 3a8.2 8.2 0 0 1 0 16.4H194M200.5 19.4a8.8 8.8 0 0 1 0 17.6C195 37 190 35 186.5 31" />
      </svg>
    </svg>
  );
}
