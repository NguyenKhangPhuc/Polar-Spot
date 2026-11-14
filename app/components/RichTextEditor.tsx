"use client";

import React, { useId } from "react";
import type { Value } from "platejs";
import { Plate, usePlateEditor } from "platejs/react";
import { FixedToolbar } from "@/components/ui/fixed-toolbar";
import { EditorContainer, Editor } from "@/components/ui/editor";
import { FixedToolbarButtons } from "@/components/ui/fixed-toolbar-buttons";
import { TooltipProvider } from "@/components/ui/tooltip";

import {
  BoldPlugin,
  ItalicPlugin,
  UnderlinePlugin,
  H1Plugin,
  H2Plugin,
  H3Plugin,
  H4Plugin,
} from "@platejs/basic-nodes/react";

import {
  FontSizePlugin,
  FontColorPlugin,
  TextAlignPlugin,
} from "@platejs/basic-styles/react";

import { IndentPlugin } from "@platejs/indent/react";
import { LinkPlugin } from "@platejs/link/react";
import { ListPlugin } from "@platejs/list/react";
import { LinkElement } from "@/components/ui/link-node";

import { cn } from "@/lib/utils";

interface RichTextEditorProps {
  value?: unknown;
  onChange?: (value: string) => void;
  placeholder?: string;
  className?: string;
  readOnly?: boolean;
}

const normalizeLoadedNodes = (nodes: unknown[]): Value =>
  nodes.map((item) => {
    if (item && typeof item === "object" && !Array.isArray(item)) {
      const node = item as Record<string, unknown>;
      if (
        node.listStyleType &&
        (typeof node.indent !== "number" || node.indent < 1)
      ) {
        return {
          ...node,
          indent: 1,
        };
      }
    }
    return item;
  }) as Value;

// Convert JSON value or HTML string to Slate/Plate value format safely
const parseInitialValue = (val?: unknown): Value => {
  if (!val) {
    return [
      {
        type: "p",
        children: [{ text: "" }],
      },
    ];
  }
  if (Array.isArray(val) && val.length > 0) {
    return normalizeLoadedNodes(val);
  }
  if (typeof val === "string") {
    const trimmed = val.trim();
    if (!trimmed) {
      return [
        {
          type: "p",
          children: [{ text: "" }],
        },
      ];
    }
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return normalizeLoadedNodes(parsed);
      }
    } catch {
      // If val is raw text or HTML, wrap in paragraph
      return [
        {
          type: "p",
          children: [{ text: val }],
        },
      ];
    }
  }
  return [
    {
      type: "p",
      children: [{ text: "" }],
    },
  ];
};

const editorPlugins = [
  BoldPlugin,
  ItalicPlugin,
  UnderlinePlugin,
  H1Plugin,
  H2Plugin,
  H3Plugin,
  H4Plugin,
  FontSizePlugin,
  FontColorPlugin,
  TextAlignPlugin.configure({
    inject: {
      targetPlugins: ["p", "h1", "h2", "h3", "h4"],
    },
  }),
  LinkPlugin.withComponent(LinkElement),
  IndentPlugin.configure({
    options: {
      offset: 28,
      unit: "px",
    },
    inject: {
      targetPlugins: ["p", "h1", "h2", "h3", "h4"],
    },
  }),
  ListPlugin.configure({
    inject: {
      targetPlugins: ["p", "h1", "h2", "h3", "h4"],
    },
  }),
];

// Rich typography rules matching the Polar light theme (design tokens)
const richtextThemeClasses = cn(
  // Base typography
  "text-polar-muted font-sans text-sm md:text-base leading-relaxed selection:bg-polar-accent/20 selection:text-polar-accent-text",
  // Headings
  "[&_h1]:font-montserrat [&_h1]:font-bold [&_h1]:text-2xl [&_h1]:md:text-3xl [&_h1]:text-polar-ink [&_h1]:tracking-tight [&_h1]:mt-6 [&_h1]:mb-3 [&_h1]:pb-2 [&_h1]:border-b [&_h1]:border-polar-ink/25 [&_h1:first-child]:mt-0",
  "[&_h2]:font-montserrat [&_h2]:font-bold [&_h2]:text-xl [&_h2]:md:text-2xl [&_h2]:text-polar-ink [&_h2]:tracking-tight [&_h2]:mt-5 [&_h2]:mb-2.5 [&_h2:first-child]:mt-0",
  "[&_h3]:font-montserrat [&_h3]:font-semibold [&_h3]:text-lg [&_h3]:md:text-xl [&_h3]:text-polar-accent-text [&_h3]:tracking-tight [&_h3]:mt-4 [&_h3]:mb-2 [&_h3:first-child]:mt-0",
  "[&_h4]:font-montserrat [&_h4]:font-semibold [&_h4]:text-base [&_h4]:text-polar-ink [&_h4]:mt-3 [&_h4]:mb-1.5 [&_h4:first-child]:mt-0",
  "[&_h5]:font-semibold [&_h5]:text-sm [&_h5]:text-polar-ink [&_h5]:mt-3 [&_h5]:mb-1",
  "[&_h6]:font-semibold [&_h6]:text-xs [&_h6]:text-polar-subtle [&_h6]:uppercase [&_h6]:tracking-wider [&_h6]:mt-3 [&_h6]:mb-1",
  // Paragraphs
  "[&_p]:text-polar-muted [&_p]:leading-relaxed [&_p]:my-2.5",
  // Inline marks
  "[&_strong]:font-bold [&_strong]:text-polar-ink",
  "[&_em]:italic [&_em]:text-polar-muted",
  "[&_u]:underline [&_u]:underline-offset-2 [&_u]:decoration-polar-accent/60",
  "[&_s]:line-through [&_s]:text-polar-subtle",
  // Links
  "[&_a]:text-polar-accent-text [&_a]:underline [&_a]:underline-offset-4 [&_a]:decoration-polar-accent/50 hover:[&_a]:decoration-polar-accent hover:[&_a]:text-[var(--polar-accent-hover)] [&_a]:transition-colors",
  // Inline Code
  "[&:not(pre)_code]:font-mono [&:not(pre)_code]:text-xs [&:not(pre)_code]:text-polar-accent-text [&:not(pre)_code]:bg-polar-sunken [&:not(pre)_code]:border [&:not(pre)_code]:border-polar-ink/25 [&:not(pre)_code]:px-1.5 [&:not(pre)_code]:py-0.5 [&:not(pre)_code]:rounded-sm",
  // Code Blocks
  "[&_pre]:bg-polar-sunken [&_pre]:border [&_pre]:border-polar-ink/25 [&_pre]:p-4 [&_pre]:rounded-sm [&_pre]:overflow-x-auto [&_pre]:my-4 [&_pre]:text-xs [&_pre]:font-mono [&_pre]:text-polar-accent-text",
  "[&_pre_code]:bg-transparent [&_pre_code]:border-0 [&_pre_code]:p-0 [&_pre_code]:text-polar-accent-text",
  // Blockquotes
  "[&_blockquote]:border-l-2 [&_blockquote]:border-polar-accent [&_blockquote]:bg-polar-accent/5 [&_blockquote]:text-polar-muted [&_blockquote]:italic [&_blockquote]:pl-4 [&_blockquote]:pr-3 [&_blockquote]:py-2.5 [&_blockquote]:my-3.5 [&_blockquote]:rounded-r-sm",
  // Lists
  "[&_ul]:list-disc [&_ul]:!pl-2 [&_ul]:space-y-1.5 [&_ul]:my-1.5 [&_ul]:text-polar-muted [&_ul]:marker:text-polar-accent-text",
  "[&_ol]:list-decimal [&_ol]:!pl-2 [&_ol]:space-y-1.5 [&_ol]:my-1.5 [&_ol]:text-polar-muted [&_ol]:marker:text-polar-accent-text [&_ol]:marker:font-mono",
  "[&:not([style*='margin-left'])>ul]:!pl-7 [&:not([style*='margin-left'])>ol]:!pl-7",
  "[&_[style*='text-align:_center']_ol]:list-inside [&_[style*='text-align:_center']_ul]:list-inside [&_[style*='text-align:_right']_ol]:list-inside [&_[style*='text-align:_right']_ul]:list-inside",
  "[&_li]:text-sm [&_li]:leading-relaxed",
  // Dividers
  "[&_hr]:border-0 [&_hr]:border-t [&_hr]:border-polar-ink/25 [&_hr]:my-6",
  // Tables
  "[&_table]:w-full [&_table]:border-collapse [&_table]:my-4 [&_table]:border [&_table]:border-polar-ink/25 [&_table]:text-sm",
  "[&_th]:bg-polar-sunken [&_th]:border [&_th]:border-polar-ink/25 [&_th]:px-3.5 [&_th]:py-2 [&_th]:text-left [&_th]:text-xs [&_th]:font-mono [&_th]:uppercase [&_th]:tracking-wider [&_th]:text-polar-accent-text",
  "[&_td]:border [&_td]:border-polar-ink/20 [&_td]:px-3.5 [&_td]:py-2 [&_td]:text-polar-muted"
);

export function RichTextEditor({
  value,
  onChange,
  placeholder = "Write detailed event description, schedule rules, guidelines...",
  className = "",
  readOnly = false,
}: RichTextEditorProps) {
  const plateId = useId();
  const editor = usePlateEditor({
    id: plateId,
    value: parseInitialValue(value),
    plugins: editorPlugins,
  });

  // Sync editor change to parent callback
  const handleEditorChange = ({ value: newValue }: { value: unknown }) => {
    if (!readOnly && onChange) {
      // Serialize value as JSON string for storage
      const jsonString = JSON.stringify(newValue);
      onChange(jsonString);
    }
  };

  return (
    <div
      onClick={() => {
        if (!readOnly && editor) {
          editor.tf.focus();
        }
      }}
      className={cn(
        "flex flex-col overflow-hidden transition-all duration-200",
        readOnly
          ? "bg-polar-page border border-polar-ink/20 rounded-sm p-4 md:p-6 text-polar-ink"
          : "border border-polar-ink/25 rounded-sm bg-polar-page text-polar-ink focus-within:border-polar-accent/50 cursor-text",
        className
      )}
    >
      <TooltipProvider>
        <Plate editor={editor} onChange={handleEditorChange} readOnly={readOnly}>
          <EditorContainer
            className={cn(
              "flex-1 flex flex-col min-h-0",
              readOnly ? "overflow-visible" : "cursor-text caret-polar-accent"
            )}
          >
            {!readOnly && (
              <FixedToolbar>
                <FixedToolbarButtons />
              </FixedToolbar>
            )}

            <Editor
              placeholder={readOnly ? "" : placeholder}
              readOnly={readOnly}
              className={cn(
                "flex-1 w-full text-sm leading-relaxed transition-colors focus-visible:outline-none",
                readOnly
                  ? "px-2 py-1 min-h-0 cursor-default select-text focus:ring-0 focus:outline-none"
                  : "px-5 py-4 min-h-[220px] text-polar-ink cursor-text caret-polar-accent",
                richtextThemeClasses
              )}
            />
          </EditorContainer>
        </Plate>
      </TooltipProvider>
    </div>
  );
}

export default RichTextEditor;
