import { useEffect, useRef, useState } from 'react';
import { EditorContent, useEditor } from '@tiptap/react';
import { Node, mergeAttributes, getHTMLFromFragment } from '@tiptap/core';
import { TextSelection } from '@tiptap/pm/state';

import StarterKit from '@tiptap/starter-kit';
import TextAlign from '@tiptap/extension-text-align';
import Image from '@tiptap/extension-image';

// TipTap v3: TextStyle dan Color menggunakan named import.
import { TextStyle, Color } from '@tiptap/extension-text-style';

// TipTap v3: TableKit (Table, TableRow, TableHeader, TableCell).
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
  FileMinus,
  Quote,
  Palette,
} from 'lucide-react';

// ======================================================
// FORMAT SIMPAN <-> FORMAT EDITOR
// ------------------------------------------------------
// Di backend: doc berisi block biasa, antar halaman
// dipisah node { type: 'pageBreak' } (format lama).
// Di editor: doc berisi node 'sheet' (1 sheet = 1 halaman).
// ======================================================

const PAGE_BREAK_TYPE = 'pageBreak';
const PAGE_BREAK_HTML =
  '<div data-page-break="true" class="manual-page-break"></div>';

const toEditorDoc = (json) => {
  const blocks = Array.isArray(json?.content) ? json.content : [];

  // Sudah format sheet
  if (blocks.length && blocks.every((block) => block.type === 'sheet')) {
    return { type: 'doc', content: blocks };
  }

  const sheets = [];
  let current = [];

  blocks.forEach((block) => {
    if (block.type === PAGE_BREAK_TYPE) {
      sheets.push(current);
      current = [];
    } else {
      current.push(block);
    }
  });

  sheets.push(current);

  return {
    type: 'doc',
    content: sheets.map((content) => ({
      type: 'sheet',
      content: content.length ? content : [{ type: 'paragraph' }],
    })),
  };
};

const toStorageDoc = (json) => {
  const content = [];

  (json?.content || []).forEach((sheet, index) => {
    if (index > 0) content.push({ type: PAGE_BREAK_TYPE });
    content.push(...(sheet.content || []));
  });

  return {
    type: 'doc',
    content: content.length ? content : [{ type: 'paragraph' }],
  };
};

const toStorageHTML = (editor) => {
  const parts = [];

  editor.state.doc.forEach((sheet) => {
    parts.push(getHTMLFromFragment(sheet.content, editor.schema));
  });

  return parts.join(PAGE_BREAK_HTML);
};

// ======================================================
// DOCUMENT & SHEET (HALAMAN)
// ======================================================

const SheetDocument = Node.create({
  name: 'doc',
  topNode: true,
  content: 'sheet+',
});

const Sheet = Node.create({
  name: 'sheet',
  content: 'block+',
  defining: true,

  // Prioritas tinggi agar Ctrl+Enter tidak diambil HardBreak
  priority: 1000,

  parseHTML() {
    return [{ tag: 'div[data-sheet]' }];
  },

  renderHTML({ HTMLAttributes }) {
    return [
      'div',
      mergeAttributes(HTMLAttributes, {
        'data-sheet': 'true',
        class: 'manual-sheet',
      }),
      0,
    ];
  },

  addCommands() {
    return {
      // Tambah halaman kosong setelah halaman aktif
      addSheet:
        () =>
        ({ state, tr, dispatch }) => {
          const { $from } = state.selection;
          const pos =
            $from.depth >= 1 ? $from.after(1) : tr.doc.content.size;

          if (dispatch) {
            const sheet = state.schema.nodes.sheet.createAndFill();
            tr.insert(pos, sheet);
            tr.setSelection(TextSelection.near(tr.doc.resolve(pos + 1)));
            tr.scrollIntoView();
          }

          return true;
        },

      // Hapus halaman aktif
      deleteSheet:
        () =>
        ({ state, tr, dispatch }) => {
          const { $from } = state.selection;

          if ($from.depth < 1 || tr.doc.childCount <= 1) return false;

          const from = $from.before(1);
          const to = $from.after(1);

          if (dispatch) {
            tr.delete(from, to);

            const target = Math.min(from, tr.doc.content.size);
            tr.setSelection(TextSelection.near(tr.doc.resolve(target), -1));
            tr.scrollIntoView();
          }

          return true;
        },
    };
  },

  addKeyboardShortcuts() {
    return {
      'Mod-Enter': () => this.editor.commands.addSheet(),
    };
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
  className = '',
}) {
  return (
    <button
      type="button"
      title={title}
      disabled={disabled}
      onClick={onClick}
      className={`mb-tool ${active ? 'active' : ''} ${className}`}
    >
      {children}
    </button>
  );
}

// ======================================================
// TABLE PICKER (seperti Insert Table di Word)
// ======================================================

const GRID_COLS = 10;
const GRID_ROWS = 8;
const MAX_CUSTOM = 50;

function TablePicker({ onInsert }) {
  const [open, setOpen] = useState(false);
  const [hover, setHover] = useState({ rows: 0, cols: 0 });
  const [custom, setCustom] = useState({ rows: 3, cols: 3 });
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;

    const handleClick = (event) => {
      if (ref.current && !ref.current.contains(event.target)) {
        setOpen(false);
      }
    };

    const handleKey = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', handleClick);
    document.addEventListener('keydown', handleKey);

    return () => {
      document.removeEventListener('mousedown', handleClick);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  const clamp = (value) =>
    Math.min(MAX_CUSTOM, Math.max(1, Number(value) || 1));

  const insert = (rows, cols) => {
    onInsert(clamp(rows), clamp(cols));
    setOpen(false);
    setHover({ rows: 0, cols: 0 });
  };

  return (
    <div className="mb-table-picker" ref={ref}>
      <ToolButton
        title="Insert table"
        active={open}
        onClick={() => setOpen((value) => !value)}
      >
        <Table2 size={17} />
      </ToolButton>

      {open && (
        <div className="mb-table-popover">
          <div className="mb-table-label">
            {hover.rows
              ? `Tabel ${hover.cols} × ${hover.rows}`
              : 'Sisipkan Tabel'}
          </div>

          <div
            className="mb-table-grid"
            style={{ gridTemplateColumns: `repeat(${GRID_COLS}, 18px)` }}
            onMouseLeave={() => setHover({ rows: 0, cols: 0 })}
          >
            {Array.from({ length: GRID_ROWS }).map((_, r) =>
              Array.from({ length: GRID_COLS }).map((__, c) => (
                <button
                  key={`${r}-${c}`}
                  type="button"
                  aria-label={`Tabel ${c + 1} kolom × ${r + 1} baris`}
                  className={`mb-table-cell ${
                    r < hover.rows && c < hover.cols ? 'active' : ''
                  }`}
                  onMouseEnter={() => setHover({ rows: r + 1, cols: c + 1 })}
                  onClick={() => insert(r + 1, c + 1)}
                />
              ))
            )}
          </div>

          <div className="mb-table-divider" />

          <div className="mb-table-custom">
            <label>
              <span>Kolom</span>
              <input
                type="number"
                min="1"
                max={MAX_CUSTOM}
                value={custom.cols}
                onChange={(event) =>
                  setCustom((prev) => ({ ...prev, cols: event.target.value }))
                }
              />
            </label>

            <label>
              <span>Baris</span>
              <input
                type="number"
                min="1"
                max={MAX_CUSTOM}
                value={custom.rows}
                onChange={(event) =>
                  setCustom((prev) => ({ ...prev, rows: event.target.value }))
                }
              />
            </label>

            <button
              type="button"
              className="mb-table-insert"
              onClick={() => insert(custom.rows, custom.cols)}
            >
              Sisipkan
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ======================================================
// MAIN EDITOR
// ======================================================

const EMPTY_STORAGE_DOC = {
  type: 'doc',
  content: [{ type: 'paragraph' }],
};

export default function ManualBookEditor({
  initialContent,
  onChange,
  editable = true,
}) {
  const editor = useEditor({
    editable,

    // TipTap v3: agar toolbar ikut ter-update saat kursor / isi berubah.
    shouldRerenderOnTransaction: true,

    extensions: [
      SheetDocument,
      Sheet,

      // TipTap v3: StarterKit sudah memuat Underline & Link.
      StarterKit.configure({
        document: false, // diganti SheetDocument
        link: {
          openOnClick: false,
          autolink: true,
          linkOnPaste: true,
        },
      }),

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

      TableKit.configure({
        table: {
          resizable: true,
        },
      }),
    ],

    content: toEditorDoc(initialContent || EMPTY_STORAGE_DOC),

    onUpdate: ({ editor: currentEditor }) => {
      onChange?.({
        json: toStorageDoc(currentEditor.getJSON()),
        html: toStorageHTML(currentEditor),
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

    const current = JSON.stringify(toStorageDoc(editor.getJSON()));
    const incoming = JSON.stringify(initialContent);

    if (current !== incoming) {
      editor.commands.setContent(toEditorDoc(initialContent), {
        emitUpdate: false,
      });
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
    return <div className="p-8 text-center">Menyiapkan editor...</div>;
  }

  // ====================================================
  // INFO HALAMAN
  // ====================================================

  const totalSheets = editor.state.doc.childCount;
  const currentSheet = Math.min(
    totalSheets,
    editor.state.selection.$from.index(0) + 1
  );

  const addSheet = () => {
    editor.chain().focus().addSheet().run();
  };

  const removeSheet = () => {
    if (totalSheets <= 1) return;

    const sheet = editor.state.doc.child(currentSheet - 1);
    const isEmpty =
      sheet.childCount === 1 &&
      sheet.firstChild.isTextblock &&
      sheet.firstChild.content.size === 0;

    if (
      !isEmpty &&
      !window.confirm(`Hapus halaman ${currentSheet} beserta isinya?`)
    ) {
      return;
    }

    editor.chain().focus().deleteSheet().run();
  };

  // ====================================================
  // INSERT IMAGE FROM URL
  // ====================================================

  const addImage = () => {
    const url = window.prompt('Masukkan URL gambar:');
    if (!url) return;

    editor.chain().focus().setImage({ src: url.trim() }).run();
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
        .setImage({ src: reader.result, alt: file.name })
        .run();
    };

    reader.readAsDataURL(file);
    event.target.value = '';
  };

  // ====================================================
  // INSERT LINK
  // ====================================================

  const addLink = () => {
    const previous = editor.getAttributes('link').href || '';
    const url = window.prompt('Masukkan URL:', previous);

    if (url === null) return;

    if (!url.trim()) {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
      return;
    }

    editor
      .chain()
      .focus()
      .extendMarkRange('link')
      .setLink({ href: url.trim() })
      .run();
  };

  // ====================================================
  // INSERT TABLE
  // ====================================================

  const insertTable = (rows, cols) => {
    editor
      .chain()
      .focus()
      .insertTable({ rows, cols, withHeaderRow: true })
      .run();
  };

  // ====================================================
  // TEXT COLOR
  // ====================================================

  const setColor = (event) => {
    editor.chain().focus().setColor(event.target.value).run();
  };

  // ====================================================
  // HEADING
  // ====================================================

  const handleHeading = (event) => {
    const value = event.target.value;

    if (value === 'p') {
      editor.chain().focus().setParagraph().run();
      return;
    }

    editor
      .chain()
      .focus()
      .toggleHeading({ level: Number(value.replace('h', '')) })
      .run();
  };

  const inTable = editor.isActive('table');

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
              onClick={() => editor.chain().focus().undo().run()}
            >
              <Undo2 size={17} />
            </ToolButton>

            <ToolButton
              title="Redo"
              disabled={!editor.can().redo()}
              onClick={() => editor.chain().focus().redo().run()}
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
              onClick={() => editor.chain().focus().toggleBold().run()}
            >
              <Bold size={17} />
            </ToolButton>

            <ToolButton
              title="Italic"
              active={editor.isActive('italic')}
              onClick={() => editor.chain().focus().toggleItalic().run()}
            >
              <Italic size={17} />
            </ToolButton>

            <ToolButton
              title="Underline"
              active={editor.isActive('underline')}
              onClick={() => editor.chain().focus().toggleUnderline().run()}
            >
              <UnderlineIcon size={17} />
            </ToolButton>

            <ToolButton
              title="Strikethrough"
              active={editor.isActive('strike')}
              onClick={() => editor.chain().focus().toggleStrike().run()}
            >
              <Strikethrough size={17} />
            </ToolButton>
          </div>

          {/* TEXT ALIGNMENT */}

          <div className="manual-toolbar-group">
            <ToolButton
              title="Align left"
              active={editor.isActive({ textAlign: 'left' })}
              onClick={() => editor.chain().focus().setTextAlign('left').run()}
            >
              <AlignLeft size={17} />
            </ToolButton>

            <ToolButton
              title="Align center"
              active={editor.isActive({ textAlign: 'center' })}
              onClick={() =>
                editor.chain().focus().setTextAlign('center').run()
              }
            >
              <AlignCenter size={17} />
            </ToolButton>

            <ToolButton
              title="Align right"
              active={editor.isActive({ textAlign: 'right' })}
              onClick={() => editor.chain().focus().setTextAlign('right').run()}
            >
              <AlignRight size={17} />
            </ToolButton>
          </div>

          {/* LIST AND QUOTE */}

          <div className="manual-toolbar-group">
            <ToolButton
              title="Bullet list"
              active={editor.isActive('bulletList')}
              onClick={() => editor.chain().focus().toggleBulletList().run()}
            >
              <List size={17} />
            </ToolButton>

            <ToolButton
              title="Numbered list"
              active={editor.isActive('orderedList')}
              onClick={() => editor.chain().focus().toggleOrderedList().run()}
            >
              <ListOrdered size={17} />
            </ToolButton>

            <ToolButton
              title="Quote"
              active={editor.isActive('blockquote')}
              onClick={() => editor.chain().focus().toggleBlockquote().run()}
            >
              <Quote size={17} />
            </ToolButton>
          </div>

          {/* INSERT CONTENT */}

          <div className="manual-toolbar-group">
            <TablePicker onInsert={insertTable} />

            <ToolButton
              title="Insert link"
              active={editor.isActive('link')}
              onClick={addLink}
            >
              <LinkIcon size={17} />
            </ToolButton>

            <ToolButton title="Insert image URL" onClick={addImage}>
              <ImagePlus size={17} />
            </ToolButton>

            <label className="mb-tool" title="Upload image">
              <ImagePlus size={17} />
              <input
                type="file"
                accept="image/*"
                hidden
                onChange={uploadImage}
              />
            </label>

            <ToolButton
              title="Insert horizontal line"
              onClick={() => editor.chain().focus().setHorizontalRule().run()}
            >
              <Minus size={17} />
            </ToolButton>

            <label className="mb-tool" title="Text color">
              <Palette size={17} />
              <input
                type="color"
                className="mb-color-input"
                onChange={setColor}
              />
            </label>
          </div>

          {/* HALAMAN / SHEET */}

          <div className="manual-toolbar-group">
            <ToolButton
              title="Tambah halaman setelah halaman ini (Ctrl+Enter)"
              onClick={addSheet}
            >
              <FilePlus2 size={17} />
            </ToolButton>

            <ToolButton
              title="Hapus halaman ini"
              disabled={totalSheets <= 1}
              onClick={removeSheet}
            >
              <FileMinus size={17} />
            </ToolButton>

            <span className="mb-sheet-info">
              {currentSheet} / {totalSheets}
            </span>
          </div>

          {/* TABLE TOOLS: hanya muncul saat kursor di dalam tabel */}

          {inTable && (
            <div className="manual-toolbar-group mb-table-tools">
              <span className="mb-table-tools-label">Tabel:</span>

              <ToolButton
                className="mb-text-tool"
                title="Tambah baris di atas"
                onClick={() => editor.chain().focus().addRowBefore().run()}
              >
                + Baris ↑
              </ToolButton>

              <ToolButton
                className="mb-text-tool"
                title="Tambah baris di bawah"
                onClick={() => editor.chain().focus().addRowAfter().run()}
              >
                + Baris ↓
              </ToolButton>

              <ToolButton
                className="mb-text-tool"
                title="Tambah kolom di kiri"
                onClick={() => editor.chain().focus().addColumnBefore().run()}
              >
                + Kolom ←
              </ToolButton>

              <ToolButton
                className="mb-text-tool"
                title="Tambah kolom di kanan"
                onClick={() => editor.chain().focus().addColumnAfter().run()}
              >
                + Kolom →
              </ToolButton>

              <ToolButton
                className="mb-text-tool"
                title="Gabung / pisah sel (blok beberapa sel dulu)"
                disabled={!editor.can().mergeOrSplit()}
                onClick={() => editor.chain().focus().mergeOrSplit().run()}
              >
                Gabung/Pisah
              </ToolButton>

              <ToolButton
                className="mb-text-tool"
                title="Header on/off"
                onClick={() => editor.chain().focus().toggleHeaderRow().run()}
              >
                Header
              </ToolButton>

              <ToolButton
                className="mb-text-tool danger"
                title="Hapus baris"
                onClick={() => editor.chain().focus().deleteRow().run()}
              >
                − Baris
              </ToolButton>

              <ToolButton
                className="mb-text-tool danger"
                title="Hapus kolom"
                onClick={() => editor.chain().focus().deleteColumn().run()}
              >
                − Kolom
              </ToolButton>

              <ToolButton
                className="mb-text-tool danger"
                title="Hapus tabel"
                onClick={() => editor.chain().focus().deleteTable().run()}
              >
                Hapus tabel
              </ToolButton>
            </div>
          )}
        </div>
      )}

      {/* EDITOR PAPER */}

      <div className="manual-editor-paper">
        <EditorContent editor={editor} />
      </div>

      {/* FOOTER */}

      <div className="manual-editor-footer">
        <span>Editor Manual Book · Ctrl+Enter untuk halaman baru</span>
        <span>
          Halaman {currentSheet} dari {totalSheets} · A4
        </span>
      </div>
    </div>
  );
}