'use client';

import { useEffect, useState } from 'react';
import { EditorContent, useEditor, useEditorState, type Editor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import TextAlign from '@tiptap/extension-text-align';
import Image from '@tiptap/extension-image';
import { TextStyle } from '@tiptap/extension-text-style';
import Color from '@tiptap/extension-color';
import Highlight from '@tiptap/extension-highlight';
import {
  MdAddPhotoAlternate,
  MdCode,
  MdFormatAlignCenter,
  MdFormatAlignLeft,
  MdFormatAlignRight,
  MdFormatBold,
  MdFormatClear,
  MdFormatItalic,
  MdFormatListBulleted,
  MdFormatListNumbered,
  MdFormatQuote,
  MdFormatStrikethrough,
  MdFormatUnderlined,
  MdHighlight,
  MdLink,
  MdRedo,
  MdUndo,
} from 'react-icons/md';
import { messageFor } from '@/utils/apiError';
import { useDialog } from './useDialog';

type Level = 1 | 2 | 3 | 4 | 5 | 6;

interface Props {
  content: string;
  setContent: (value: string) => void;
  /** Taller writing area, for pages where the text is the main thing. */
  tall?: boolean;
}

/** What the toolbar shows as pressed at the cursor. */
const toolbarState = (editor: Editor) => ({
  level: (editor.isActive('heading') ? editor.getAttributes('heading').level : 0) as Level | 0,
  bold: editor.isActive('bold'),
  italic: editor.isActive('italic'),
  underline: editor.isActive('underline'),
  strike: editor.isActive('strike'),
  highlight: editor.isActive('highlight'),
  bullet: editor.isActive('bulletList'),
  ordered: editor.isActive('orderedList'),
  quote: editor.isActive('blockquote'),
  code: editor.isActive('codeBlock'),
  center: editor.isActive({ textAlign: 'center' }),
  right: editor.isActive({ textAlign: 'right' }),
  color: (editor.getAttributes('textStyle').color as string | undefined) ?? '#2c3749',
  canUndo: editor.can().undo(),
  canRedo: editor.can().redo(),
});

export default function TiptapEditor({ content, setContent, tall = false }: Props) {
  const { alert, dialog } = useDialog();
  /** Address being typed for "picture from a link"; null while that row is closed. */
  const [imageUrl, setImageUrl] = useState<string | null>(null);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      // Includes underline.
      StarterKit,
      TextStyle,
      Color,
      Highlight,
      Image,
      TextAlign.configure({
        types: ['heading', 'paragraph'],
      }),
    ],
    // The class the public pages use: text looks here the way it will there.
    editorProps: { attributes: { class: 'rich-content' } },
    content: content,
    onUpdate: ({ editor }) => {
      setContent(editor.getHTML());
    },
  });

  // Follows the cursor, but only from the first edit or click on: until then it
  // is null, and the toolbar is read from the editor directly (see below).
  const live = useEditorState({
    editor,
    selector: ({ editor }) => (editor ? toolbarState(editor) : null),
  });

  useEffect(() => {
    if (!editor || editor.isDestroyed) return;
    if (content !== editor.getHTML()) {
      // Pass false to prevent triggering onUpdate, which would cause an infinite loop
      editor.commands.setContent(content, { emitUpdate: false });
    }
  }, [content, editor]);

  if (!editor) return null;
  const at = live ?? toolbarState(editor);

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const input = event.target;
    const file = input.files?.[0];
    if (!file) return;

    // Upload to server instead of embedding as base64 (which bloats DB and causes slow requests)
    const form = new FormData();
    form.append('file', file);
    try {
      const res = await fetch('/api/upload', { method: 'POST', body: form });
      const body = await res.json().catch(() => null);
      if (!res.ok || !body?.url) {
        await alert(messageFor(res.status, body?.error, 'Зургийг оруулж чадсангүй.'));
        return;
      }
      editor.chain().focus().setImage({ src: body.url }).run();
    } catch {
      await alert('Зургийг оруулж чадсангүй. Интернэт холболтоо шалгана уу.');
    } finally {
      // So the same file can be chosen again.
      input.value = '';
    }
  };

  const insertImageUrl = () => {
    if (imageUrl?.trim()) editor.chain().focus().setImage({ src: imageUrl.trim() }).run();
    setImageUrl(null);
  };

  const run = () => editor.chain().focus();

  return (
    <div className="overflow-hidden rounded-lg border border-slate-300 bg-white transition-colors focus-within:border-brand-500">
      {dialog}
      <div
        role="toolbar"
        aria-label="Бичвэр засах хэрэгсэл"
        className="flex flex-wrap items-center gap-x-0.5 gap-y-1 border-b border-slate-200 bg-slate-50 px-2 py-1.5"
      >
        <select
          aria-label="Догол мөрийн төрөл"
          value={at.level}
          onChange={(e) => {
            const level = Number(e.target.value);
            if (level === 0) run().setParagraph().run();
            else run().setHeading({ level: level as Level }).run();
          }}
          className="h-9 rounded-sm bg-transparent px-2 text-[14px] font-medium text-slate-700 hover:bg-slate-200/60"
        >
          <option value={0}>Энгийн бичвэр</option>
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <option key={n} value={n}>
              Гарчиг {n}
            </option>
          ))}
        </select>
        <Divider />
        <Tool label="Тод" on={at.bold} onClick={() => run().toggleBold().run()} icon={MdFormatBold} />
        <Tool label="Налуу" on={at.italic} onClick={() => run().toggleItalic().run()} icon={MdFormatItalic} />
        <Tool label="Доогуур зураас" on={at.underline} onClick={() => run().toggleUnderline().run()} icon={MdFormatUnderlined} />
        <Tool label="Дундуур зураас" on={at.strike} onClick={() => run().toggleStrike().run()} icon={MdFormatStrikethrough} />
        <Tool label="Тодруулах" on={at.highlight} onClick={() => run().toggleHighlight().run()} icon={MdHighlight} />
        <input
          type="color"
          aria-label="Үсгийн өнгө"
          title="Үсгийн өнгө"
          value={at.color.startsWith('#') ? at.color : '#2c3749'}
          onChange={(e) => run().setColor(e.target.value).run()}
          className="mx-1.5 h-6 w-6 cursor-pointer appearance-none rounded-full border border-slate-300 bg-transparent p-0 [&::-moz-color-swatch]:rounded-full [&::-moz-color-swatch]:border-0 [&::-webkit-color-swatch-wrapper]:p-0 [&::-webkit-color-swatch]:rounded-full [&::-webkit-color-swatch]:border-0"
        />
        <Divider />
        <Tool label="Цэгтэй жагсаалт" on={at.bullet} onClick={() => run().toggleBulletList().run()} icon={MdFormatListBulleted} />
        <Tool label="Дугаартай жагсаалт" on={at.ordered} onClick={() => run().toggleOrderedList().run()} icon={MdFormatListNumbered} />
        <Tool label="Ишлэл" on={at.quote} onClick={() => run().toggleBlockquote().run()} icon={MdFormatQuote} />
        <Tool label="Код" on={at.code} onClick={() => run().toggleCodeBlock().run()} icon={MdCode} />
        <Divider />
        <Tool label="Зүүн тийш" on={!at.center && !at.right} onClick={() => run().setTextAlign('left').run()} icon={MdFormatAlignLeft} />
        <Tool label="Голлуулах" on={at.center} onClick={() => run().setTextAlign('center').run()} icon={MdFormatAlignCenter} />
        <Tool label="Баруун тийш" on={at.right} onClick={() => run().setTextAlign('right').run()} icon={MdFormatAlignRight} />
        <Divider />
        <label title="Зураг оруулах" className={`${toolCls} relative cursor-pointer has-focus-visible:outline-2 has-focus-visible:outline-brand-500`}>
          <MdAddPhotoAlternate size={20} aria-hidden="true" />
          <span className="sr-only">Зураг оруулах</span>
          <input type="file" accept="image/*" onChange={handleImageUpload} className="sr-only" />
        </label>
        <Tool
          label="Холбоосоор зураг оруулах"
          on={imageUrl !== null}
          onClick={() => setImageUrl(imageUrl === null ? '' : null)}
          icon={MdLink}
        />
        <Divider />
        <Tool label="Загварыг арилгах" onClick={() => run().clearNodes().unsetAllMarks().run()} icon={MdFormatClear} />
        <Tool label="Буцаах" disabled={!at.canUndo} onClick={() => run().undo().run()} icon={MdUndo} />
        <Tool label="Дахин хийх" disabled={!at.canRedo} onClick={() => run().redo().run()} icon={MdRedo} />
      </div>

      {imageUrl !== null && (
        <div className="flex gap-2 border-b border-slate-200 p-2">
          <input
            type="url"
            aria-label="Зургийн холбоос"
            placeholder="https://…"
            autoFocus
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') setImageUrl(null);
              if (e.key !== 'Enter') return;
              // This editor usually sits inside a form that must not be sent.
              e.preventDefault();
              insertImageUrl();
            }}
            className="field"
          />
          <button type="button" onClick={insertImageUrl} className="btn-secondary">
            Оруулах
          </button>
        </div>
      )}

      <EditorContent
        editor={editor}
        className={`max-h-[70vh] overflow-y-auto [&_.ProseMirror]:px-5 [&_.ProseMirror]:py-4 [&_.ProseMirror]:outline-none ${
          tall ? '[&_.ProseMirror]:min-h-[420px]' : '[&_.ProseMirror]:min-h-[150px]'
        }`}
      />
    </div>
  );
}

const toolCls =
  'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-sm text-slate-600 transition-colors hover:bg-slate-200/60 hover:text-slate-900 disabled:opacity-35 disabled:hover:bg-transparent';

function Tool({
  label,
  icon: Icon,
  on,
  disabled,
  onClick,
}: {
  label: string;
  icon: React.ElementType;
  on?: boolean;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={on}
      disabled={disabled}
      onClick={onClick}
      className={`${toolCls} ${on ? 'bg-brand-100 text-brand-700' : ''}`}
    >
      <Icon size={20} aria-hidden="true" />
    </button>
  );
}

const Divider = () => <span aria-hidden="true" className="mx-1.5 h-5 w-px bg-slate-300" />;
