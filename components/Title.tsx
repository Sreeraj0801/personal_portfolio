/** Page title with the yellow marker and a paper clip holding it to the page. */
export default function Title({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <h1 className={`title ${className}`}>
      <PaperClip className="clip title-clip" />
      <span className="hi">{children}</span>
    </h1>
  );
}

export function PaperClip({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 22 56" aria-hidden="true" focusable="false">
      <path
        d="M6 15v26a5 5 0 0 0 10 0V10a7 7 0 0 0-14 0v34a9 9 0 0 0 18 0V18"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** The same clip as an HTML string, for notes inside Markdown posts. */
export const paperClipSvg =
  '<svg class="clip" viewBox="0 0 22 56" aria-hidden="true" focusable="false"><path d="M6 15v26a5 5 0 0 0 10 0V10a7 7 0 0 0-14 0v34a9 9 0 0 0 18 0V18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
