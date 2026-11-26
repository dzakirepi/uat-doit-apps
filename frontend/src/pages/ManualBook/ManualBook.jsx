
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import Swal from 'sweetalert2';
import {
  Plus, Search, FileText, Download, Save,
  Eye, Edit3, Trash2, History, Send,
  ArrowLeft, RefreshCw, X, BookOpen,
  CalendarDays, UserRound, FolderOpen, ChevronDown
} from 'lucide-react';

import { manualBookService } from '../../services/manualBookService';
import ManualBookEditor from './ManualBookEditor';
import { sanitizeHTML } from '../../utils/sanitizeHTML';

import './ManualBook.css';

const EMPTY_DOC = {
  type: 'doc',
  content: [{ type: 'paragraph' }],
};

const getId = (item, ...keys) => {
  for (const key of keys) {
    if (item?.[key] !== undefined && item?.[key] !== null) {
      return item[key];
    }
  }
  return '';
};

const getArray = (value) => {
  if (Array.isArray(value)) return value;
  if (Array.isArray(value?.items)) return value.items;
  if (Array.isArray(value?.data)) return value.data;
  return [];
};

const parseJSONContent = (value) => {
  if (!value) return EMPTY_DOC;

  try {
    const parsed = typeof value === 'string' ? JSON.parse(value) : value;
    return parsed?.type === 'doc' ? parsed : EMPTY_DOC;
  } catch {
    return EMPTY_DOC;
  }
};

const formatDate = (value) => {
  if (!value) return '-';

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '-';

  return date.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const getErrorText = (error) => {
  const data = error?.response?.data;

  if (typeof data === 'string') return data;
  if (data?.message) return data.message;
  if (data?.error) return data.error;

  return 'Terjadi kesalahan. Silakan coba kembali.';
};

export default function ManualBook() {
  const pageRef = useRef(null);

  const [books, setBooks] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [projects, setProjects] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const [view, setView] = useState('list');
  const [currentBook, setCurrentBook] = useState(null);
  const [editorContent, setEditorContent] = useState(EMPTY_DOC);
  const [editorHTML, setEditorHTML] = useState('<p></p>');

  const [form, setForm] = useState({
    customer_id: '',
    project_id: '',
    title: '',
    description: '',
    revision_note: '',
  });

  const [revisions, setRevisions] = useState([]);
  const [showRevisions, setShowRevisions] = useState(false);

    const [collapsed, setCollapsed] = useState({
    cover: false,
    content: false,
  });

  const toggleSection = (key) => {
    setCollapsed((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const isEditing = Boolean(currentBook?.manual_book_id);
  const isPublished = currentBook?.status === 'published';

  // Hitung tinggi .manual-page agar pas sampai bawah layar
  useEffect(() => {
    const fit = () => {
      const el = pageRef.current;
      if (!el) return;

      const top = el.getBoundingClientRect().top + window.scrollY;
      const parent = el.parentElement;
      const padBottom = parent
        ? parseFloat(getComputedStyle(parent).paddingBottom) || 0
        : 0;

      el.style.height = `${window.innerHeight - top - padBottom}px`;
    };

    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, [view]);

  const loadBooks = useCallback(async () => {
    setLoading(true);

    try {
      const result = await manualBookService.getAll({
        search,
        status: statusFilter,
      });

      setBooks(getArray(result));
    } catch (error) {
      Swal.fire('Gagal', getErrorText(error), 'error');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  const loadCustomers = useCallback(async () => {
    try {
      const result = await manualBookService.getCustomers();
      setCustomers(getArray(result));
    } catch (error) {
      Swal.fire('Gagal', 'Tidak dapat mengambil data Customer.', 'error');
    }
  }, []);

  useEffect(() => {
    loadCustomers();
  }, [loadCustomers]);

  useEffect(() => {
    loadBooks();
  }, [loadBooks]);

  const loadProjects = async (customerId) => {
    setProjects([]);

    if (!customerId) return;

    try {
      const result = await manualBookService.getProjects(customerId);
      setProjects(getArray(result));
    } catch (error) {
      Swal.fire('Gagal', 'Tidak dapat mengambil data Project.', 'error');
    }
  };

  const resetEditor = () => {
    setCurrentBook(null);
    setEditorContent(EMPTY_DOC);
    setEditorHTML('<p></p>');
    setProjects([]);
    setForm({
      customer_id: '',
      project_id: '',
      title: '',
      description: '',
      revision_note: '',
    });
    setRevisions([]);
    setShowRevisions(false);
  };

  const openCreate = () => {
    resetEditor();
    setView('editor');
  };

  const openBook = async (id) => {
    try {
      setLoading(true);

      const result = await manualBookService.getById(id);
      const book = result?.manual_book || result;

      if (!book?.manual_book_id) {
        throw new Error('Data Manual Book tidak ditemukan.');
      }

      setCurrentBook(book);

      const customerId = String(book.customer_id || '');
      await loadProjects(customerId);

      setForm({
        customer_id: customerId,
        project_id: String(book.project_id || ''),
        title: book.title || '',
        description: book.description || '',
        revision_note: '',
      });

      setEditorContent(parseJSONContent(book.content_json));
      setEditorHTML(book.content_html || '<p></p>');
      setView('editor');
    } catch (error) {
      Swal.fire('Gagal', getErrorText(error), 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCustomerChange = async (event) => {
    const customerId = event.target.value;

    setForm((prev) => ({
      ...prev,
      customer_id: customerId,
      project_id: '',
    }));

    await loadProjects(customerId);
  };

  const handleEditorChange = ({ json, html }) => {
    setEditorContent(json);
    setEditorHTML(html);
  };

  const handleSave = async () => {
    if (!form.customer_id || !form.project_id || !form.title.trim()) {
      Swal.fire(
        'Periksa data',
        'Customer, Project, dan Judul Manual Book wajib diisi.',
        'warning'
      );
      return;
    }

    const cleanHTML = sanitizeHTML(editorHTML);

    const payload = {
      customer_id: Number(form.customer_id),
      project_id: Number(form.project_id),
      title: form.title.trim(),
      description: form.description.trim(),
      content_json: editorContent,
      content_html: cleanHTML,
      revision_note: form.revision_note.trim(),
    };

    setSaving(true);

    try {
      if (isEditing) {
        const result = await manualBookService.update(
          currentBook.manual_book_id,
          payload
        );

        const revisionNo =
          result?.revision_no ??
          result?.data?.revision_no;

        Swal.fire(
          'Berhasil',
          revisionNo
            ? `Manual Book berhasil diperbarui ke Rev ${revisionNo}.`
            : 'Manual Book berhasil diperbarui.',
          'success'
        );

        await openBook(currentBook.manual_book_id);
      } else {
        const result = await manualBookService.create(payload);
        const newId =
          result?.manual_book_id ??
          result?.id ??
          result?.data?.manual_book_id ??
          result?.data?.id;

        if (!newId) {
          throw new Error(
            'Manual Book tersimpan, tetapi ID dokumen tidak ditemukan pada response backend.'
          );
        }

        Swal.fire(
          'Berhasil',
          'Manual Book berhasil dibuat. Revision pertama adalah Rev 1.',
          'success'
        );

        await openBook(newId);
      }

      loadBooks();
      setForm((prev) => ({ ...prev, revision_note: '' }));
    } catch (error) {
      Swal.fire('Gagal menyimpan', getErrorText(error), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (book) => {
    const result = await Swal.fire({
      title: 'Hapus Manual Book?',
      text: `Dokumen "${book.title}" akan dihapus beserta riwayat revision-nya.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Ya, hapus',
      cancelButtonText: 'Batal',
      confirmButtonColor: '#dc2626',
    });

    if (!result.isConfirmed) return;

    try {
      await manualBookService.remove(book.manual_book_id);
      Swal.fire('Terhapus', 'Manual Book berhasil dihapus.', 'success');
      loadBooks();

      if (currentBook?.manual_book_id === book.manual_book_id) {
        resetEditor();
        setView('list');
      }
    } catch (error) {
      Swal.fire('Gagal', getErrorText(error), 'error');
    }
  };

  const handlePublish = async () => {
    const result = await Swal.fire({
      title: 'Publish Manual Book?',
      text: 'Dokumen yang sudah dipublish tidak dapat diedit lagi melalui endpoint Update saat ini.',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Publish',
      cancelButtonText: 'Batal',
    });

    if (!result.isConfirmed) return;

    try {
      await manualBookService.publish(currentBook.manual_book_id);

      Swal.fire(
        'Berhasil',
        'Manual Book berhasil dipublish.',
        'success'
      );

      await openBook(currentBook.manual_book_id);
      loadBooks();
    } catch (error) {
      Swal.fire('Gagal', getErrorText(error), 'error');
    }
  };

  const handleExport = async (bookId, title) => {
    try {
      const blob = await manualBookService.exportDOCX(bookId);

      const url = window.URL.createObjectURL(
        new Blob([blob], {
          type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        })
      );

      const link = document.createElement('a');
      link.href = url;
      link.download = `${(title || 'Manual-Book')
        .replace(/[\\/:*?"<>|]/g, '-')
        .replace(/\s+/g, '-')}.docx`;

      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      Swal.fire('Gagal', getErrorText(error), 'error');
    }
  };

  const handleRevisions = async () => {
    try {
      const result = await manualBookService.getRevisions(
        currentBook.manual_book_id
      );

      setRevisions(getArray(result));
      setShowRevisions(true);
    } catch (error) {
      Swal.fire('Gagal', getErrorText(error), 'error');
    }
  };

  const selectedCustomer = useMemo(
    () => customers.find(
      (item) => String(getId(item, 'customer_id', 'id')) === String(form.customer_id)
    ),
    [customers, form.customer_id]
  );

  const selectedProject = useMemo(
    () => projects.find(
      (item) => String(getId(item, 'project_id', 'id')) === String(form.project_id)
    ),
    [projects, form.project_id]
  );

  if (view === 'editor') {
    return (
      <div className="manual-page" ref={pageRef}>
        <div className="manual-topbar">
          <button
            className="manual-back"
            onClick={() => {
              setView('list');
              resetEditor();
              loadBooks();
            }}
          >
            <ArrowLeft size={18} />
            Kembali ke daftar
          </button>

          <div className="manual-top-actions">
            {isEditing && (
              <>
                <button
                  className="manual-btn manual-btn-light"
                  onClick={handleRevisions}
                >
                  <History size={16} />
                  Riwayat
                </button>

                <button
                  className="manual-btn manual-btn-light"
                  onClick={() => handleExport(
                    currentBook.manual_book_id,
                    form.title
                  )}
                >
                  <Download size={16} />
                  Download DOCX
                </button>
              </>
            )}

            {!isPublished && (
              <button
                className="manual-btn manual-btn-primary"
                onClick={handleSave}
                disabled={saving}
              >
                <Save size={16} />
                {saving ? 'Menyimpan...' : 'Simpan'}
              </button>
            )}

            {isEditing && !isPublished && (
              <button
                className="manual-btn manual-btn-success"
                onClick={handlePublish}
              >
                <Send size={16} />
                Publish
              </button>
            )}
          </div>
        </div>

        <div className="manual-editor-heading">
          <div>
            <span className="manual-eyebrow">DOCUMENT MANAGEMENT</span>
            <h1>{isEditing ? 'Edit Manual Book' : 'Buat Manual Book Baru'}</h1>
            <p>
              Lengkapi identitas dokumen, lalu susun panduan sistem di editor.
            </p>
          </div>

          {isEditing && (
            <span className={`manual-status ${isPublished ? 'published' : 'draft'}`}>
              {currentBook.status}
            </span>
          )}
        </div>

        <div className="manual-metadata-card">
          <div className="manual-section-title">
            <FileText size={18} />
            Informasi Dokumen
          </div>

          <div className="manual-form-grid">
            <label className="manual-field">
              <span>Customer <b>*</b></span>
              <select
                value={form.customer_id}
                onChange={handleCustomerChange}
                disabled={isPublished}
              >
                <option value="">Pilih Customer</option>
                {customers.map((customer) => {
                  const id = getId(customer, 'customer_id', 'id');
                  const name = getId(
                    customer,
                    'customer_name',
                    'name',
                    'label'
                  );

                  return (
                    <option key={id} value={id}>
                      {name}
                    </option>
                  );
                })}
              </select>
            </label>

            <label className="manual-field">
              <span>Project / System <b>*</b></span>
              <select
                value={form.project_id}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    project_id: event.target.value,
                  }))
                }
                disabled={!form.customer_id || isPublished}
              >
                <option value="">Pilih Project</option>
                {projects.map((project) => {
                  const id = getId(project, 'project_id', 'id');
                  const name = getId(
                    project,
                    'project_name',
                    'name',
                    'label'
                  );

                  return (
                    <option key={id} value={id}>
                      {name}
                    </option>
                  );
                })}
              </select>
            </label>

            <label className="manual-field manual-field-full">
              <span>Judul Manual Book <b>*</b></span>
              <input
                type="text"
                value={form.title}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    title: event.target.value,
                  }))
                }
                placeholder="Contoh: Manual Book Sistem Tamano"
                disabled={isPublished}
              />
            </label>

            <label className="manual-field manual-field-full">
              <span>Deskripsi</span>
              <textarea
                rows="2"
                value={form.description}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    description: event.target.value,
                  }))
                }
                placeholder="Deskripsi singkat dokumen..."
                disabled={isPublished}
              />
            </label>

            {isEditing && !isPublished && (
              <label className="manual-field manual-field-full">
                <span>Catatan Revision</span>
                <input
                  type="text"
                  value={form.revision_note}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      revision_note: event.target.value,
                    }))
                  }
                  placeholder="Contoh: Menambahkan panduan menu laporan"
                />
              </label>
            )}
          </div>
        </div>

                <section className="manual-cover-section">
          <button
            type="button"
            className="manual-section-title manual-section-toggle"
            onClick={() => toggleSection('cover')}
            aria-expanded={!collapsed.cover}
          >
            <Eye size={18} />
            Preview Cover
            <span className="manual-section-right">
              <span className="manual-fixed-label">TEMPLATE TETAP</span>
              <ChevronDown
                size={18}
                className={`manual-chevron ${collapsed.cover ? 'collapsed' : ''}`}
              />
            </span>
          </button>

          <div className="manual-collapse" hidden={collapsed.cover}>
            <div className="manual-cover-stage">
              <div className="manual-cover">
                <div className="manual-cover-top">
                  <div className="manual-cover-brand">
                    <div className="manual-cover-logo">DOIT</div>
                    <div>
                      <strong>DIGITAL OPTIMA INTEGRA</strong>
                      <small>INFORMATION TECHNOLOGY SOLUTION</small>
                    </div>
                  </div>
                </div>

                <div className="manual-cover-center">
                  <div className="manual-cover-line" />
                  <span>USER GUIDE DOCUMENTATION</span>
                  <h2>{form.title.trim() || 'MANUAL BOOK'}</h2>

                  <div className="manual-cover-system">
                    <span>CUSTOMER</span>
                    <strong>
                      {getId(selectedCustomer, 'customer_name', 'name') ||
                        'Nama Customer'}
                    </strong>

                    <span>SYSTEM / PROJECT</span>
                    <strong>
                      {getId(selectedProject, 'project_name', 'name') ||
                        'Nama System'}
                    </strong>
                  </div>
                </div>

                <div className="manual-cover-bottom">
                  <div>
                    <strong>DOCUMENTATION</strong>
                    <span>MANUAL BOOK</span>
                  </div>
                  <div className="manual-cover-rev">REV 1</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="manual-writing-section">
          <button
            type="button"
            className="manual-section-title manual-section-toggle"
            onClick={() => toggleSection('content')}
            aria-expanded={!collapsed.content}
          >
            <Edit3 size={18} />
            Isi Manual Book
            <span className="manual-section-right">
              <ChevronDown
                size={18}
                className={`manual-chevron ${collapsed.content ? 'collapsed' : ''}`}
              />
            </span>
          </button>

          {/* Pakai hidden (bukan unmount) supaya undo/redo editor tidak hilang */}
          <div className="manual-collapse" hidden={collapsed.content}>
            {isPublished ? (
              <div
                className="manual-readonly-content"
                dangerouslySetInnerHTML={{
                  __html: sanitizeHTML(editorHTML),
                }}
              />
            ) : (
              <ManualBookEditor
                key={currentBook?.manual_book_id || 'new-manual-book'}
                initialContent={editorContent}
                onChange={handleEditorChange}
              />
            )}
          </div>
        </section>

        {showRevisions && (
          <div
            className="manual-modal-backdrop"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                setShowRevisions(false);
              }
            }}
          >
            <div className="manual-modal">
              <div className="manual-modal-header">
                <div>
                  <h2>Riwayat Revision</h2>
                  <p>{form.title}</p>
                </div>
                <button onClick={() => setShowRevisions(false)}>
                  <X size={20} />
                </button>
              </div>

              <div className="manual-revision-list">
                {revisions.length === 0 ? (
                  <div className="manual-empty">
                    Belum ada riwayat revision.
                  </div>
                ) : (
                  revisions.map((revision) => (
                    <div
                      className="manual-revision-item"
                      key={revision.revision_id}
                    >
                      <div className="manual-revision-number">
                        Rev {revision.revision_no}
                      </div>
                      <div className="manual-revision-info">
                        <strong>
                          {revision.revision_note || 'Perubahan dokumen'}
                        </strong>
                        <span>
                          {revision.saved_name || `User #${revision.saved_by}`}
                          {' • '}
                          {formatDate(revision.created_at)}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="manual-page" ref={pageRef}>
      <div className="manual-list-heading">
        <div>
          <span className="manual-eyebrow">DOCUMENT MANAGEMENT</span>
          <h1>Manual Book</h1>
          <p>
            Kelola dokumentasi dan panduan penggunaan setiap sistem.
          </p>
        </div>

        <button className="manual-btn manual-btn-primary" onClick={openCreate}>
          <Plus size={18} />
          Buat Manual Book
        </button>
      </div>

      <div className="manual-list-stats">
        <div className="manual-stat-card">
          <div className="manual-stat-icon blue"><BookOpen size={20} /></div>
          <div>
            <span>Total Dokumen</span>
            <strong>{books.length}</strong>
          </div>
        </div>

        <div className="manual-stat-card">
          <div className="manual-stat-icon orange"><Edit3 size={20} /></div>
          <div>
            <span>Draft</span>
            <strong>{books.filter((item) => item.status === 'draft').length}</strong>
          </div>
        </div>

        <div className="manual-stat-card">
          <div className="manual-stat-icon green"><FileText size={20} /></div>
          <div>
            <span>Published</span>
            <strong>{books.filter((item) => item.status === 'published').length}</strong>
          </div>
        </div>
      </div>

      <div className="manual-list-card">
        <div className="manual-list-toolbar">
          <div>
            <h2>Daftar Dokumen</h2>
            <p>Semua Manual Book yang telah dibuat.</p>
          </div>

          <div className="manual-list-filters">
            <div className="manual-search">
              <Search size={17} />
              <input
                type="text"
                placeholder="Cari Manual Book..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              <option value="">Semua Status</option>
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="archived">Archived</option>
            </select>

            <button
              className="manual-icon-button"
              title="Refresh"
              onClick={loadBooks}
            >
              <RefreshCw size={17} />
            </button>
          </div>
        </div>

        {loading ? (
          <div className="manual-empty">Memuat data Manual Book...</div>
        ) : books.length === 0 ? (
          <div className="manual-empty-state">
            <div><FolderOpen size={32} /></div>
            <h3>Belum ada Manual Book</h3>
            <p>Buat dokumen pertama untuk mulai mendokumentasikan sistem.</p>
            <button className="manual-btn manual-btn-primary" onClick={openCreate}>
              <Plus size={17} />
              Buat Manual Book
            </button>
          </div>
        ) : (
          <div className="manual-table-wrap">
            <table className="manual-table">
              <thead>
                <tr>
                  <th>Dokumen</th>
                  <th>Customer</th>
                  <th>Project / System</th>
                  <th>Status</th>
                  <th>Dibuat</th>
                  <th className="text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {books.map((book) => (
                  <tr key={book.manual_book_id}>
                    <td>
                      <div className="manual-document-cell">
                        <div className="manual-document-icon">
                          <FileText size={19} />
                        </div>
                        <div>
                          <strong>{book.title}</strong>
                          <span>{book.description || 'Tidak ada deskripsi'}</span>
                        </div>
                      </div>
                    </td>

                    <td>{book.customer_name || '-'}</td>
                    <td>{book.project_name || '-'}</td>

                    <td>
                      <span className={`manual-status ${book.status}`}>
                        {book.status}
                      </span>
                    </td>

                    <td>
                      <span className="manual-date">
                        <CalendarDays size={14} />
                        {formatDate(book.created_at)}
                      </span>
                    </td>

                    <td>
                      <div className="manual-row-actions">
                        <button
                          title="Buka dokumen"
                          onClick={() => openBook(book.manual_book_id)}
                        >
                          <Eye size={17} />
                        </button>

                        {book.status === 'draft' && (
                          <button
                            title="Hapus"
                            className="danger"
                            onClick={() => handleDelete(book)}
                          >
                            <Trash2 size={17} />
                          </button>
                        )}

                        <button
                          title="Download DOCX"
                          onClick={() => handleExport(
                            book.manual_book_id,
                            book.title
                          )}
                        >
                          <Download size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
