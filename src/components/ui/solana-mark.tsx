import { cn } from "@/lib/cn";

export function SolanaMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn("h-5 w-5", className)}
    >
      <path
        d="M5.1 16.55c.16-.16.38-.25.61-.25h14.02c.39 0 .58.47.31.74l-2.15 2.15a.86.86 0 0 1-.61.25H3.26c-.39 0-.58-.47-.31-.74l2.15-2.15Z"
        fill="currentColor"
      />
      <path
        d="M5.1 4.55c.16-.16.38-.25.61-.25h14.02c.39 0 .58.47.31.74l-2.15 2.15a.86.86 0 0 1-.61.25H3.26c-.39 0-.58-.47-.31-.74L5.1 4.55Z"
        fill="currentColor"
        opacity="0.72"
      />
      <path
        d="M18.9 10.55c-.16-.16-.38-.25-.61-.25H4.27c-.39 0-.58.47-.31.74l2.15 2.15c.16.16.38.25.61.25h14.02c.39 0 .58-.47.31-.74l-2.15-2.15Z"
        fill="currentColor"
        opacity="0.9"
      />
    </svg>
  );
}
