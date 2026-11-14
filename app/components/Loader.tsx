"use client";

import React from "react";
import { useLoader } from "../context/LoaderContext";

/**
 * PURPOSE:
 * Global backdrop loading overlay for asynchronous operations across the application.
 * Styled after the Cyber-Nordic Obsidian theme with a neon cyan spinning radar ring
 * and sharp minimal card framing.
 *
 * CONTEXT/PARENT FILE:
 * Mounted globally inside app/layout.tsx.
 *
 * INPUTS / PARAMETERS:
 * None (consumes state directly from LoaderContext).
 */
export function Loader() {
  const { isOpenLoader } = useLoader();

  /**
   * BEHAVIORAL MECHANISM:
   * Checks the isOpenLoader flag from LoaderContext. If false, returns null to avoid rendering.
   * If true, renders a fixed backdrop overlay with blur effects and a centered glowing dual-ring spinner.
   */
  if (!isOpenLoader) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-polar-navy/70 backdrop-blur-sm select-none p-4 font-mono">
      <div className="bg-polar-surface border border-polar-accent/30 rounded-sm p-8 shadow-2xl shadow-polar-ink/30 flex flex-col items-center justify-center gap-5 text-center max-w-xs w-full relative overflow-hidden">
        {/* Top cyan neon highlight line */}
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-polar-accent/70" />

        {/* Cyber Neon Ring Spinner */}
        <div className="relative w-12 h-12 flex items-center justify-center">
          <div className="absolute inset-0 rounded-full border-2 border-polar-ink/20" />
          <div className="w-12 h-12 rounded-full border-2 border-transparent border-t-polar-accent border-r-polar-accent/40 animate-spin shadow-[0_0_16px_rgba(242,126,138,0.35)]" />
          <div className="w-2 h-2 rounded-sm bg-polar-accent shadow-[0_0_8px_var(--polar-accent)]" />
        </div>

        {/* Loading Labels */}
        <div className="space-y-1">
          <p className="text-xs font-bold text-polar-ink uppercase tracking-widest font-mono">
            PROCESSING...
          </p>
          <p className="text-[10px] text-polar-subtle uppercase tracking-wider font-mono">
            PLEASE WAIT A MOMENT
          </p>
        </div>

        {/* System Activity Indicator */}
        <div className="flex items-center gap-2 pt-1 border-t border-polar-ink/20 w-full justify-center">
          <span className="w-1.5 h-1.5 rounded-full bg-polar-accent animate-pulse" />
          <span className="text-[9px] font-mono text-polar-subtle uppercase tracking-widest font-bold">
            SYSTEM OPERATION ACTIVE
          </span>
        </div>
      </div>
    </div>
  );
}

export default Loader;
