import { useCallback, useEffect, useState } from "react";
import { projectService, customerService, errorMessage } from "../services/masterDataService";
import {
  cls, PageHeader, Modal, StatusBadge, Toast, FormAlert,
} from "../components/UserManagementUI";

const emptyForm = {
  customer_id: "", project_code: "", project_name: "", description: "", is_active: true,
};

export default function MasterProject() {
  const [rows, setRows] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ search: "", customer_id: "", status: "" });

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
      setRows(await projectService.list(filters));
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
    customerService.options().then(setCustomers).catch((err) => notify(errorMessage(err), "error"));
  }, [notify]);

  const setF = (key) => (e) =>
    setForm((f) => ({ ...f, [key]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));

  const openCreate = () => {
    setEditing(null);
    setForm({ ...emptyForm, customer_id: filters.customer_id || "" });
    setFormError("");
  };

  const openEdit = (r) => {
    setEditing(r);
    setForm({
      customer_id: r.customer_id, project_code: r.project_code, project_name: r.project_name,
      description: r.description || "", is_active: r.is_active,
    });
    setFormError("");
  };

  // Saat edit, customer lama tetap tampil di dropdown walaupun sudah nonaktif
  const customerChoices =
    editing && !customers.some((c) => c.customer_id === editing.customer_id)
      ? [{ customer_id: editing.customer_id, customer_code: editing.customer_code,
           customer_name: `${editing.customer_name} (nonaktif)` }, ...customers]
      : customers;

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError("");
    const payload = { ...form, customer_id: Number(form.customer_id) };
    try {
      if (editing) {
        await projectService.update(editing.project_id, payload);
        notify("Project berhasil diperbarui");
      } else {
        await projectService.create(payload);
        notify("Project berhasil ditambahkan. Tambahkan module-nya di menu Master Module.");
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
    if (!window.confirm(`Yakin ingin ${action} project "${r.project_name}"?`)) return;
    try {
      await projectService.setStatus(r.project_id, !r.is_active);
      notify(r.is_active ? "Project dinonaktifkan" : "Project diaktifkan");
      load();
    } catch (err) {
      notify(errorMessage(err), "error");
    }
  };

  const remove = async (r) => {
    if (!window.confirm(`Hapus project "${r.project_name}"?`)) return;
    try {
      await projectService.remove(r.project_id);
      notify("Project berhasil dihapus");
      load();
    } catch (err) {
      notify(errorMessage(err), "error");
    }
  };

  return (
    <div className={cls.page}>
      <PageHeader section="Master Data" title="Master Project" subtitle="Kelola project milik setiap customer." />

      <section className={cls.card}>
        <div className={cls.toolbar}>
          <input
            type="search"
            className={`${cls.input} min-w-0 flex-1 basis-60`}
            placeholder="Cari kode / nama project atau customer"
            aria-label="Cari project"
            value={filters.search}
            onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
          />
          <select
            className={cls.input}
            aria-label="Filter customer"
            value={filters.customer_id}
            onChange={(e) => setFilters((f) => ({ ...f, customer_id: e.target.value }))}
          >
            <option value="">Semua customer</option>
            {customers.map((c) => (
              <option key={c.customer_id} value={c.customer_id}>{c.customer_name}</option>
            ))}
          </select>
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
          <button type="button" className={cls.btnPrimary} onClick={openCreate}>+ Tambah Project</button>
        </div>

        <div className={cls.tableWrap}>
          <table className={cls.table}>
            <thead>
              <tr>
                <th className={cls.th}>Kode</th>
                <th className={cls.th}>Nama Project</th>
                <th className={cls.th}>Customer</th>
                <th className={cls.th}>Module</th>
                <th className={cls.th}>Status</th>
                <th className={`${cls.th} text-right`}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading && <tr><td colSpan={6} className={cls.empty}>Memuat data…</td></tr>}
              {!loading && rows.length === 0 && (
                <tr><td colSpan={6} className={cls.empty}>Belum ada project.</td></tr>
              )}
              {!loading && rows.map((r) => (
                <tr key={r.project_id} className="hover:bg-slate-50/60">
                  <td className={cls.td}>
                    <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[13px]">{r.project_code}</code>
                  </td>
                  <td className={cls.td}>
                    <div className="font-semibold">{r.project_name}</div>
                    {r.description && <div className={`${cls.hint} max-w-sm truncate`}>{r.description}</div>}
                  </td>
                  <td className={cls.td}>
                    <div>{r.customer_name}</div>
                    <div className={cls.hint}>{r.customer_code}</div>
                  </td>
                  <td className={cls.td}>{r.module_count}</td>
                  <td className={cls.td}><StatusBadge active={r.is_active} /></td>
                  <td className={cls.td}>
                    <div className="flex flex-wrap justify-end gap-1">
                      <button type="button" className={cls.btnGhost} onClick={() => openEdit(r)}>Edit</button>
                      <button type="button" className={cls.btnGhost} onClick={() => toggleStatus(r)}>
                        {r.is_active ? "Nonaktifkan" : "Aktifkan"}
                      </button>
                      <button
                        type="button"
                        className={cls.btnDanger}
                        onClick={() => remove(r)}
                        disabled={r.module_count > 0}
                        title={r.module_count > 0 ? "Project masih memiliki module" : undefined}
                      >
                        Hapus
                      </button>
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
          title={editing ? "Edit Project" : "Tambah Project"}
          onClose={() => setForm(null)}
          footer={
            <>
              <button type="button" className={cls.btn} onClick={() => setForm(null)}>Batal</button>
              <button type="submit" form="md-project-form" className={cls.btnPrimary} disabled={saving}>
                {saving ? "Menyimpan…" : "Simpan"}
              </button>
            </>
          }
        >
          <form id="md-project-form" className="grid grid-cols-1 gap-3.5 sm:grid-cols-2" onSubmit={submit}>
            <FormAlert message={formError} />
            <label className={`${cls.field} sm:col-span-2`}>
              Customer
              <select className={cls.input} required value={form.customer_id} onChange={setF("customer_id")}>
                <option value="">— Pilih customer —</option>
                {customerChoices.map((c) => (
                  <option key={c.customer_id} value={c.customer_id}>
                    {c.customer_name} ({c.customer_code})
                  </option>
                ))}
              </select>
              {customers.length === 0 && (
                <span className={`${cls.hint} font-normal`}>Belum ada customer aktif. Tambahkan di Master Customer.</span>
              )}
            </label>
            <label className={cls.field}>
              Kode Project
              <input className={cls.input} required maxLength={60} placeholder="contoh: PRJ-ERP-01"
                value={form.project_code} onChange={setF("project_code")} />
            </label>
            <label className={cls.field}>
              Nama Project
              <input className={cls.input} required maxLength={200}
                value={form.project_name} onChange={setF("project_name")} />
            </label>
            <label className={`${cls.field} sm:col-span-2`}>
              Deskripsi
              <textarea className={`${cls.input} h-24 py-2`} value={form.description} onChange={setF("description")} />
            </label>
            <label className="flex items-center gap-2 text-sm sm:col-span-2">
              <input type="checkbox" className={cls.checkbox} checked={form.is_active} onChange={setF("is_active")} />
              Project aktif
            </label>
          </form>
        </Modal>
      )}

      <Toast toast={toast} />
    </div>
  );
}