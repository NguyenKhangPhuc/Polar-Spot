'use client';

import type { PlateEditor } from 'platejs/react';

import { type NodeEntry, type Path, type TElement, KEYS } from 'platejs';

/**
 * PURPOSE:
 * Lightweight block-type helpers for the "turn into" toolbar dropdown.
 *
 * CONTEXT:
 * The generic Plate kit file `transforms.ts` imports excalidraw, math, media, table and
 * other heavy plugins just to build its insert maps. Importing it from the toolbar made
 * every page with the rich text editor compile and ship all of those packages.
 * This file only depends on core `platejs`, so the toolbar stays light.
 * It supports paragraphs, headings, blockquotes and lists; code blocks and column
 * layouts are not offered by the editor and are intentionally left out.
 */

const LIST_TYPES: string[] = [KEYS.ul, KEYS.ol, KEYS.listTodo];

const setList = (
  editor: PlateEditor,
  type: string,
  entry: NodeEntry<TElement>
) => {
  editor.tf.setNodes(
    editor.api.create.block({
      indent: 1,
      listStyleType: type,
    }),
    { at: entry[1] }
  );
};

export const setBlockType = (
  editor: PlateEditor,
  type: string,
  { at }: { at?: Path } = {}
) => {
  editor.tf.withoutNormalizing(() => {
    if (type === KEYS.blockquote) {
      const target = at ?? editor.selection;

      if (!target || editor.api.some({ at: target, match: { type } })) {
        return;
      }

      editor.tf.toggleBlock(type, {
        ...(at ? { at } : {}),
        wrap: true,
      });

      return;
    }

    const setEntry = (entry: NodeEntry<TElement>) => {
      const [node, path] = entry;

      if (node[KEYS.listType]) {
        editor.tf.unsetNodes([KEYS.listType, 'indent'], { at: path });
      }
      if (LIST_TYPES.includes(type)) {
        return setList(editor, type, entry);
      }
      if (node.type !== type) {
        editor.tf.setNodes({ type }, { at: path });
      }
    };

    if (at) {
      const entry = editor.api.node<TElement>(at);

      if (entry) {
        setEntry(entry);

        return;
      }
    }

    editor.api.blocks({ mode: 'lowest' }).forEach((entry) => {
      setEntry(entry);
    });
  });
};

export const getBlockType = (block: TElement) => {
  if (block[KEYS.listType]) {
    if (block[KEYS.listType] === KEYS.ol) {
      return KEYS.ol;
    }
    if (block[KEYS.listType] === KEYS.listTodo) {
      return KEYS.listTodo;
    }
    return KEYS.ul;
  }

  return block.type;
};
