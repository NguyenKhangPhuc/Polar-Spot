"use client";

import dynamic from "next/dynamic";

/**
 * PURPOSE:
 * Code-split wrapper around RichTextEditor. The Plate editor pulls in ~30 packages, so
 * loading it lazily keeps it out of the shared bundle and speeds up first compile and load
 * of the pages that use it.
 *
 * CONTEXT/PARENT FILE:
 * Used in place of RichTextEditor by EventOverview, BasicInfoSection and CreateEventModal.
 */
const LazyRichTextEditor = dynamic(() => import("./RichTextEditor"), {
  loading: () => (
    <div className="w-full min-h-40 rounded-sm border border-polar-ink/15 bg-polar-surface animate-pulse" />
  ),
});

export default LazyRichTextEditor;
