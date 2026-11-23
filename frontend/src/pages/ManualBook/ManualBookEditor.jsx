
import { useEffect } from 'react';
import { EditorContent, useEditor } from '@tiptap/react';
import { Node } from '@tiptap/core';

import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import TextAlign from '@tiptap/extension-text-align';
import Image from '@tiptap/extension-image';
import Link from '@tiptap/extension-link';

// TipTap v3: TextStyle dan Color menggunakan named import.
import { TextStyle, Color } from '@tiptap/extension-text-style';

// TipTap v3: gunakan TableKit agar tidak perlu import
// TableRow, TableHeader, dan TableCell satu per satu.
import { TableKit } from '@tiptap/extension-table';

import {
  Bold,
  Italic,
  Underline as UnderlineIcon,
  Strikethrough,
  List,
  ListOrdered,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Undo2,
  Redo2,
  ImagePlus,
  Table2,
  Link as LinkIcon,
  Minus,
  FilePlus2,
  Quote,
  Palette,
} from 'lucide-react';

// ======================================================
// CUSTOM PAGE BREAK
// ======================================================

const PageBreak = Node.create({
  name: 'pageBreak',

  group: 'block',

  atom: true,

  parseHTML() {
    return [
      {
        tag: 'div[data-page-break]',
      },
    ];
  },

  renderHTML() {
    return [
      'div',
      {
        'data-page-break': 'true',
        class: 'manual-page-break',
      },
    ];
  },
});

// ======================================================
// TOOLBAR BUTTON
// ======================================================

function ToolButton({
  active = false,
  disabled = false,
  title,
  onClick,
  children,
}) {
  return (
    <button
      type="button"
      title={title}
      disabled={disabled}
      onClick={onClick}
      className={`mb-tool ${active ? 'active' : ''}`}
    >
      {children}
    </button>
  );
}

// ======================================================
// MAIN EDITOR
// ======================================================

export default function ManualBookEditor({
  initialContent,
  onChange,
  editable = true,
}) {
  const editor = useEditor({
    editable,

    extensions: [
      StarterKit,

      Underline,

      TextStyle,

      Color.configure({
        types: ['textStyle'],
      }),

      TextAlign.configure({
        types: ['heading', 'paragraph'],
      }),

      Image.configure({
        inline: false,
        allowBase64: true,
      }),

      Link.configure({
        openOnClick: false,
        autolink: true,
        linkOnPaste: true,
      }),

      TableKit.configure({
        table: {
          resizable: true,
        },
      }),

      PageBreak,
    ],

    content: initialContent || {
      type: 'doc',
      content: [
        {
          type: 'paragraph',
        },
      ],
    },

    onUpdate: ({ editor: currentEditor }) => {
      onChange?.({
        json: currentEditor.getJSON(),
        html: currentEditor.getHTML(),
      });
    },

    editorProps: {
      attributes: {
        class: 'manual-editor-content',
        spellcheck: 'true',
      },
    },
  });

  // ====================================================
  // UPDATE CONTENT
  // ====================================================

  useEffect(() => {
    if (!editor || !initialContent) return;

    const current = JSON.stringify(editor.getJSON());
    const incoming = JSON.stringify(initialContent);

    if (current !== incoming) {
      editor.commands.setContent(initialContent);
    }
  }, [editor, initialContent]);

  // ====================================================
  // READONLY / EDITABLE
  // ====================================================

  useEffect(() => {
    if (!editor) return;

    editor.setEditable(editable);
  }, [editor, editable]);

  if (!editor) {
    return (
      <div className="p-8 text-center">
        Menyiapkan editor...
      </div>
    );
  }

  // ====================================================
  // INSERT IMAGE FROM URL
  // ====================================================

  const addImage = () => {
    const url = window.prompt(
      'Masukkan URL gambar:'
    );

    if (!url) return;

    editor
      .chain()
      .focus()
      .setImage({
        src: url.trim(),
      })
      .run();
  };

  // ====================================================
  // UPLOAD IMAGE
  // ====================================================

  const uploadImage = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith('image/')) {
      window.alert('File harus berupa gambar.');

      event.target.value = '';

      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      window.alert('Ukuran gambar maksimal 2 MB.');

      event.target.value = '';

      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      editor
        .chain()
        .focus()
        .setImage({
          src: reader.result,
          alt: file.name,
        })
        .run();
    };

    reader.readAsDataURL(file);

    event.target.value = '';
  };

  // ====================================================
  // INSERT LINK
  // ====================================================

  const addLink = () => {
    const previous =
      editor.getAttributes('link').href || '';

    const url = window.prompt(
      'Masukkan URL:',
      previous
    );

    if (url === null) return;

    if (!url.trim()) {
      editor
        .chain()
        .focus()
        .unsetLink()
        .run();

      return;
    }

    editor
      .chain()
      .focus()
      .setLink({
        href: url.trim(),
      })
      .run();
  };

  // ====================================================
  // INSERT TABLE
  // ====================================================

  const addTable = () => {
    editor
      .chain()
      .focus()
      .insertTable({
        rows: 3,
        cols: 3,
        withHeaderRow: true,
      })
      .run();
  };

  // ====================================================
  // INSERT PAGE BREAK
  // ====================================================

  const addPageBreak = () => {
    editor
      .chain()
      .focus()
      .insertContent({
        type: 'pageBreak',
      })
      .run();
  };

  // ====================================================
  // TEXT COLOR
  // ====================================================

  const setColor = (event) => {
    editor
      .chain()
      .focus()
      .setColor(event.target.value)
      .run();
  };

  // ====================================================
  // HEADING
  // ====================================================

  const handleHeading = (event) => {
    const value = event.target.value;

    if (value === 'p') {
      editor
        .chain()
        .focus()
        .setParagraph()
        .run();

      return;
    }

    editor
      .chain()
      .focus()
      .toggleHeading({
        level: Number(value.replace('h', '')),
      })
      .run();
  };

  // ====================================================
  // RENDER
  // ====================================================

  return (
    <div className="manual-editor-shell">

      {/* TOOLBAR */}

      {editable && (
        <div className="manual-toolbar">

          {/* UNDO / REDO */}

          <div className="manual-toolbar-group">

            <ToolButton
              title="Undo"
              disabled={!editor.can().undo()}
              onClick={() =>
                editor.chain().focus().undo().run()
              }
            >
              <Undo2 size={17} />
            </ToolButton>

            <ToolButton
              title="Redo"
              disabled={!editor.can().redo()}
              onClick={() =>
                editor.chain().focus().redo().run()
              }
            >
              <Redo2 size={17} />
            </ToolButton>

          </div>

          {/* HEADING */}

          <div className="manual-toolbar-group">

            <select
              className="mb-select"
              value={
                editor.isActive('heading', { level: 1 })
                  ? 'h1'
                  : editor.isActive('heading', { level: 2 })
                    ? 'h2'
                    : editor.isActive('heading', { level: 3 })
                      ? 'h3'
                      : 'p'
              }
              onChange={handleHeading}
            >
              <option value="p">Normal</option>
              <option value="h1">Heading 1</option>
              <option value="h2">Heading 2</option>
              <option value="h3">Heading 3</option>
            </select>

          </div>

          {/* TEXT FORMATTING */}

          <div className="manual-toolbar-group">

            <ToolButton
              title="Bold"
              active={editor.isActive('bold')}
              onClick={() =>
                editor.chain().focus().toggleBold().run()
              }
            >
              <Bold size={17} />
            </ToolButton>

            <ToolButton
              title="Italic"
              active={editor.isActive('italic')}
              onClick={() =>
                editor.chain().focus().toggleItalic().run()
              }
            >
              <Italic size={17} />
            </ToolButton>

            <ToolButton
              title="Underline"
              active={editor.isActive('underline')}
              onClick={() =>
                editor.chain().focus().toggleUnderline().run()
              }
            >
              <UnderlineIcon size={17} />
            </ToolButton>

            <ToolButton
              title="Strikethrough"
              active={editor.isActive('strike')}
              onClick={() =>
                editor.chain().focus().toggleStrike().run()
              }
            >
              <Strikethrough size={17} />
            </ToolButton>

          </div>

          {/* TEXT ALIGNMENT */}

          <div className="manual-toolbar-group">

            <ToolButton
              title="Align left"
              active={editor.isActive({
                textAlign: 'left',
              })}
              onClick={() =>
                editor.chain().focus().setTextAlign('left').run()
              }
            >
              <AlignLeft size={17} />
            </ToolButton>

            <ToolButton
              title="Align center"
              active={editor.isActive({
                textAlign: 'center',
              })}
              onClick={() =>
                editor.chain().focus().setTextAlign('center').run()
              }
            >
              <AlignCenter size={17} />
            </ToolButton>

            <ToolButton
              title="Align right"
              active={editor.isActive({
                textAlign: 'right',
              })}
              onClick={() =>
                editor.chain().focus().setTextAlign('right').run()
              }
            >
              <AlignRight size={17} />
            </ToolButton>

          </div>

          {/* LIST AND QUOTE */}

          <div className="manual-toolbar-group">

            <ToolButton
              title="Bullet list"
              active={editor.isActive('bulletList')}
              onClick={() =>
                editor.chain().focus().toggleBulletList().run()
              }
            >
              <List size={17} />
            </ToolButton>

            <ToolButton
              title="Numbered list"
              active={editor.isActive('orderedList')}
              onClick={() =>
                editor.chain().focus().toggleOrderedList().run()
              }
            >
              <ListOrdered size={17} />
            </ToolButton>

            <ToolButton
              title="Quote"
              active={editor.isActive('blockquote')}
              onClick={() =>
                editor.chain().focus().toggleBlockquote().run()
              }
            >
              <Quote size={17} />
            </ToolButton>

          </div>

          {/* INSERT CONTENT */}

          <div className="manual-toolbar-group">

            <ToolButton
              title="Insert table"
              onClick={addTable}
            >
              <Table2 size={17} />
            </ToolButton>

            <ToolButton
              title="Insert link"
              onClick={addLink}
            >
              <LinkIcon size={17} />
            </ToolButton>

            <ToolButton
              title="Insert image URL"
              onClick={addImage}
            >
              <ImagePlus size={17} />
            </ToolButton>

            {/* UPLOAD IMAGE */}

            <label
              className="mb-tool"
              title="Upload image"
            >
              <ImagePlus size={17} />

              <input
                type="file"
                accept="image/*"
                hidden
                onChange={uploadImage}
              />
            </label>

            {/* HORIZONTAL LINE */}

            <ToolButton
              title="Insert horizontal line"
              onClick={() =>
                editor
                  .chain()
                  .focus()
                  .setHorizontalRule()
                  .run()
              }
            >
              <Minus size={17} />
            </ToolButton>

            {/* PAGE BREAK */}

            <ToolButton
              title="Insert page break"
              onClick={addPageBreak}
            >
              <FilePlus2 size={17} />
            </ToolButton>

            {/* TEXT COLOR */}

            <label
              className="mb-tool"
              title="Text color"
            >
              <Palette size={17} />

              <input
                type="color"
                className="mb-color-input"
                onChange={setColor}
              />
            </label>

          </div>

        </div>
      )}

      {/* EDITOR PAPER */}

      <div className="manual-editor-paper">
        <EditorContent editor={editor} />
      </div>

      {/* FOOTER */}

      <div className="manual-editor-footer">
        <span>Editor Manual Book</span>
        <span>Format dokumen A4</span>
      </div>

    </div>
  );
}
