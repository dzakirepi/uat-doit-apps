import { useCallback, useEffect, useState } from "react";
import { moduleService, projectService, errorMessage } from "../services/masterDataService";
import {
  cls, PageHeader, Modal, StatusBadge, Toast, FormAlert,
} from "../components/UserManagementUI";

const emptyForm = {
  project_id: "", module_code: "", module_name: "", description: "", sort_order: "", is_active: true,
};

export default function MasterModule() {
  const [rows, setRows] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ project_id: "", search: "", status: "" });

  const [form, setForm] = useState(null);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [toast, setToast] = useState(null);

  const notify = useCallback((message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setRows(await moduleService.list(filters));
    } catch (err) {
      notify(errorMessage(err), "error");
    } finally {
      setLoading(false);
    }
  }, [filters, notify]);

  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
  }, [load]);

  useEffect(() => {
    projectService.options().then(setProjects).catch((err) => notify(errorMessage(err), "error"));
  }, [notify]);

  const setF = (key) => (e) =>
    setForm((f) => ({ ...f, [key]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));

  const openCreate = () => {
    setEditing(null);
    setForm({ ...emptyForm, project_id: filters.project_id || "" });
    setFormError("");
  };

  const openEdit = (r) => {
    setEditing(r);
    setForm({
      project_id: r.project_id, module_code: r.module_code, module_name: r.module_name,
      description: r.description || "", sort_order: String(r.sort_order), is_active: r.is_active,
    });
    setFormError("");
  };

  // Saat edit, project lama tetap tampil di dropdown walaupun sudah nonaktif
  const projectChoices =
    editing && !projects.some((p) => p.project_id === editing.project_id)
      ? [{ project_id: editing.project_id, project_code: editing.project_code,
           project_name: `${editing.project_name} (nonaktif)`, customer_name: editing.customer_name }, ...projects]
      : projects;

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError("");
    const payload = {
      ...form,
      project_id: Number(form.project_id),
      sort_order: Number(form.sort_order) || 0, // 0 = otomatis urutan terakhir
    };
    try {
      if (editing) {
        await moduleService.update(editing.module_id, payload);
        notify("Module berhasil diperbarui");
      } else {
        await moduleService.create(payload);
        notify("Module berhasil ditambahkan");
      }
      setForm(null);
      load();
    } catch (err) {
      setFormError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (r) => {
    const action = r.is_active ? "menonaktifkan" : "mengaktifkan";
    if (!window.confirm(`Yakin ingin ${action} module "${r.module_name}"?`)) return;
    try {
      await moduleService.setStatus(r.module_id, !r.is_active);
      notify(r.is_active ? "Module dinonaktifkan" : "Module diaktifkan");
      load();
    } catch (err) {
      notify(errorMessage(err), "error");
    }
  };

  const remove = async (r) => {
    if (!window.confirm(`Hapus module "${r.module_name}"?`)) return;
    try {
      await moduleService.remove(r.module_id);
      notify("Module berhasil dihapus");
      load();
    } catch (err) {
      notify(errorMessage(err), "error");
    }
  };

  const showProjectCol = !filters.project_id;
  const colSpan = showProjectCol ? 6 : 5;

  return (
    <div className={cls.page}>
      <PageHeader section="Master Data" title="Master Module" subtitle="Kelola module (fitur) di setiap project." />

      <section className={cls.card}>
        <div className={cls.toolbar}>
          <select
            className={`${cls.input} min-w-0 flex-1 basis-60`}
            aria-label="Pilih project"
            value={filters.project_id}
            onChange={(e) => setFilters((f) => ({ ...f, project_id: e.target.value }))}
          >
            <option value="">Semua project</option>
            {projects.map((p) => (
              <option key={p.project_id} value={p.project_id}>
                {p.project_name} — {p.customer_name}
              </option>
            ))}
          </select>
          <input
            type="search"
            className={`${cls.input} min-w-0 flex-1 basis-48`}
            placeholder="Cari kode / nama module"
            aria-label="Cari module"
            value={filters.search}
            onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
          />
          <select
            className={cls.input}
            aria-label="Filter status"
            value={filters.status}
            onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value }))}
          >
            <option value="">Semua status</option>
            <option value="active">Aktif</option>
            <option value="inactive">Nonaktif</option>
          </select>
          <button type="button" className={cls.btnPrimary} onClick={openCreate}>+ Tambah Module</button>
        </div>

        <div className={cls.tableWrap}>
          <table className={cls.table}>
            <thead>
              <tr>
                <th className={`${cls.th} w-16`}>Urutan</th>
                <th className={cls.th}>Kode</th>
                <th className={cls.th}>Nama Module</th>
                {showProjectCol && <th className={cls.th}>Project</th>}
                <th className={cls.th}>Status</th>
                <th className={`${cls.th} text-right`}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading && <tr><td colSpan={colSpan} className={cls.empty}>Memuat data…</td></tr>}
              {!loading && rows.length === 0 && (
                <tr>
                  <td colSpan={colSpan} className={cls.empty}>
                    {filters.project_id ? "Project ini belum punya module." : "Belum ada module."}
                  </td>
                </tr>
              )}
              {!loading && rows.map((r) => (
                <tr key={r.module_id} className="hover:bg-slate-50/60">
                  <td className={`${cls.td} text-slate-500`}>{r.sort_order}</td>
                  <td className={cls.td}>
                    <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[13px]">{r.module_code}</code>
                  </td>
                  <td className={cls.td}>
                    <div className="font-semibold">{r.module_name}</div>
                    {r.description && <div className={`${cls.hint} max-w-sm truncate`}>{r.description}</div>}
                  </td>
                  {showProjectCol && (
                    <td className={cls.td}>
                      <div>{r.project_name}</div>
                      <div className={cls.hint}>{r.customer_name}</div>
                    </td>
                  )}
                  <td className={cls.td}><StatusBadge active={r.is_active} /></td>
                  <td className={cls.td}>
                    <div className="flex flex-wrap justify-end gap-1">
                      <button type="button" className={cls.btnGhost} onClick={() => openEdit(r)}>Edit</button>
                      <button type="button" className={cls.btnGhost} onClick={() => toggleStatus(r)}>
                        {r.is_active ? "Nonaktifkan" : "Aktifkan"}
                      </button>
                      <button type="button" className={cls.btnDanger} onClick={() => remove(r)}>Hapus</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {form && (
        <Modal
          title={editing ? "Edit Module" : "Tambah Module"}
          onClose={() => setForm(null)}
          footer={
            <>
              <button type="button" className={cls.btn} onClick={() => setForm(null)}>Batal</button>
              <button type="submit" form="md-module-form" className={cls.btnPrimary} disabled={saving}>
                {saving ? "Menyimpan…" : "Simpan"}
              </button>
            </>
          }
        >
          <form id="md-module-form" className="grid grid-cols-1 gap-3.5 sm:grid-cols-2" onSubmit={submit}>
            <FormAlert message={formError} />
            <label className={`${cls.field} sm:col-span-2`}>
              Project
              <select className={cls.input} required value={form.project_id} onChange={setF("project_id")}>
                <option value="">— Pilih project —</option>
                {projectChoices.map((p) => (
                  <option key={p.project_id} value={p.project_id}>
                    {p.project_name} — {p.customer_name}
                  </option>
                ))}
              </select>
              {projects.length === 0 && (
                <span className={`${cls.hint} font-normal`}>Belum ada project aktif. Tambahkan di Master Project.</span>
              )}
            </label>
            <label className={cls.field}>
              Kode Module
              <input className={cls.input} required maxLength={60} placeholder="contoh: LOGIN"
                value={form.module_code} onChange={setF("module_code")} />
            </label>
            <label className={cls.field}>
              Nama Module
              <input className={cls.input} required maxLength={200}
                value={form.module_name} onChange={setF("module_name")} />
            </label>
            <label className={`${cls.field} sm:col-span-2`}>
              Deskripsi
              <textarea className={`${cls.input} h-20 py-2`} value={form.description} onChange={setF("description")} />
            </label>
            <label className={cls.field}>
              Urutan
              <input className={cls.input} type="number" min={0} placeholder="Kosongkan = paling akhir"
                value={form.sort_order} onChange={setF("sort_order")} />
            </label>
            <label className="flex items-center gap-2 self-end pb-2 text-sm">
              <input type="checkbox" className={cls.checkbox} checked={form.is_active} onChange={setF("is_active")} />
              Module aktif
            </label>
          </form>
        </Modal>
      )}

      <Toast toast={toast} />
    </div>
  );
}