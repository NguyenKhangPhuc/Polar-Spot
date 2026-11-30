/**
 * PURPOSE:
 * Lightweight route-transition fallback used by loading.tsx files.
 * Renders inside the page content area (not a fixed overlay), so the navbar stays
 * visible and interactive and no backdrop blur has to be painted.
 *
 * CONTEXT/PARENT FILE:
 * Imported by the loading.tsx route files.
 *
 * INPUTS / PARAMETERS:
 * None.
 */
export default function LoadingComponent() {
    return (
        <div
            role="status"
            aria-live="polite"
            className="w-full min-h-[60vh] flex flex-col items-center justify-center gap-3 select-none"
        >
            <div className="w-10 h-10 rounded-full border-2 border-polar-ink/15 border-t-polar-accent-hover animate-spin" />
            <span className="text-[10px] font-mono font-bold tracking-[0.25em] text-polar-subtle uppercase">
                Loading
            </span>
        </div>
    );
}
