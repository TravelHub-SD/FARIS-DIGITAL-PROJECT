import logo from "@/lib/logo.json";

// The Fast Store helmet: one path, traced from the client's logo
// (src/lib/logo.json, shared with scripts/make-icons.mjs and
// scripts/make-og-image.mjs). The colour comes from `text-logo`, which is the
// logo's own blue in light mode and a lighter tint of it in dark mode. A logo
// is never mirrored, so this is the same in RTL and LTR.
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox={`0 0 ${logo.width} ${logo.height}`}
      aria-hidden="true"
      focusable="false"
      className={className}
      data-testid="logo-mark"
    >
      <path fill="currentColor" d={logo.d} />
    </svg>
  );
}
