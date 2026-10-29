import { useCallback, useEffect, useMemo, useState } from "react";
import { employeeService, errorMessage } from "../services/masterDataService";
import {
  cls, PageHeader, Modal, StatusBadge, Toast, FormAlert,
} from "../components/UserManagementUI";

const emptyForm = { employee_code: "", employee_name: "", email: "", is_active: true };

export default function MasterEmployee() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ search: "", status: "", account: "" });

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
      setRows(await employeeService.list(filters));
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

  const stats = useMemo(() => {
    const active = rows.filter((r) => r.is_active).length;
    const withAccount = rows.filter((r) => r.user_id != null).length;
    return { total: rows.length, active, withAccount, withoutAccount: rows.length - withAccount };
  }, [rows]);

  const setF = (key) => (e) =>
    setForm((f) => ({ ...f, [key]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));

  const openCreate = () => { setEditing(null); setForm(emptyForm); setFormError(""); };

  const openEdit = (r) => {
    setEditing(r);
    setForm({
      employee_code: r.employee_code, employee_name: r.employee_name,
      email: r.email || "", is_active: r.is_active,
    });
    setFormError("");
  };

  const submit = async (e) => {
    e.preventDefault();
    if (editing && editing.user_id != null && editing.is_active && !form.is_active) {
      const ok = window.confirm(
        `${editing.employee_name} punya akun "${editing.username}". Karyawan nonaktif tidak bisa login. Lanjutkan?`
      );
      if (!ok) return;
    }
    setSaving(true);
    setFormError("");
    try {
      if (editing) {
        await employeeService.update(editing.employee_id, form);
        notify("Karyawan berhasil diperbarui");
      } else {
        await employeeService.create(form);
        notify("Karyawan berhasil ditambahkan. Buat akun login-nya di Master User.");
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
    let message = r.is_active
      ? `Yakin ingin menonaktifkan karyawan "${r.employee_name}"?`
      : `Yakin ingin mengaktifkan karyawan "${r.employee_name}"?`;
    if (r.is_active && r.user_id != null) {
      message += `\n\nKaryawan ini punya akun "${r.username}" dan tidak akan bisa login selama nonaktif.`;
    }
    if (!window.confirm(message)) return;
    try {
      await employeeService.setStatus(r.employee_id, !r.is_active);
      notify(r.is_active ? "Karyawan dinonaktifkan" : "Karyawan diaktifkan");
      load();
    } catch (err) {
      notify(errorMessage(err), "error");
    }
  };

  const remove = async (r) => {
    if (!window.confirm(`Hapus karyawan "${r.employee_name}"?`)) return;
    try {
      await employeeService.remove(r.employee_id);
      notify("Karyawan berhasil dihapus");
      load();
    } catch (err) {
      notify(errorMessage(err), "error");
    }
  };

  const statCard = "flex flex-col gap-0.5 rounded-xl border border-slate-200 bg-white px-4 py-3.5";

  return (
    <div className={cls.page}>
      <PageHeader section="Master Data" title="Master Employee" subtitle="Kelola data karyawan yang dapat diberi akun login." />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className={statCard}>
          <span className="text-[13px] text-slate-500">Total Karyawan</span>
          <strong className="text-2xl font-semibold">{stats.total}</strong>
        </div>
        <div className={statCard}>
          <span className="text-[13px] text-slate-500">Aktif</span>
          <strong className="text-2xl font-semibold text-green-700">{stats.active}</strong>
        </div>
        <div className={statCard}>
          <span className="text-[13px] text-slate-500">Punya Akun</span>
          <strong className="text-2xl font-semibold text-blue-600">{stats.withAccount}</strong>
        </div>
        <div className={statCard}>
          <span className="text-[13px] text-slate-500">Belum Punya Akun</span>
          <strong className="text-2xl font-semibold text-slate-500">{stats.withoutAccount}</strong>
        </div>
      </div>

      <section className={cls.card}>
        <div className={cls.toolbar}>
          <input
            type="search"
            className={`${cls.input} min-w-0 flex-1 basis-60`}
            placeholder="Cari kode, nama, email, atau username"
            aria-label="Cari karyawan"
            value={filters.search}
            onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
          />
          <select
            className={cls.input}
            aria-label="Filter akun"
            value={filters.account}
            onChange={(e) => setFilters((f) => ({ ...f, account: e.target.value }))}
          >
            <option value="">Semua akun</option>
            <option value="with">Punya akun</option>
            <option value="without">Belum punya akun</option>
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
          <button type="button" className={cls.btnPrimary} onClick={openCreate}>+ Tambah Karyawan</button>
        </div>

        <div className={cls.tableWrap}>
          <table className={cls.table}>
            <thead>
              <tr>
                <th className={cls.th}>Kode</th>
                <th className={cls.th}>Nama Karyawan</th>
                <th className={cls.th}>Email</th>
                <th className={cls.th}>Akun User</th>
                <th className={cls.th}>Status</th>
                <th className={`${cls.th} text-right`}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading && <tr><td colSpan={6} className={cls.empty}>Memuat data…</td></tr>}
              {!loading && rows.length === 0 && (
                <tr><td colSpan={6} className={cls.empty}>Tidak ada karyawan yang cocok dengan filter.</td></tr>
              )}
              {!loading && rows.map((r) => (
                <tr key={r.employee_id} className="hover:bg-slate-50/60">
                  <td className={cls.td}>
                    <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[13px]">{r.employee_code}</code>
                  </td>
                  <td className={`${cls.td} font-semibold`}>{r.employee_name}</td>
                  <td className={cls.td}>{r.email || <span className="text-slate-400">—</span>}</td>
                  <td className={cls.td}>
                    {r.user_id != null ? (
                      <div>
                        <div className="font-medium">{r.username}</div>
                        <div className={cls.hint}>
                          {r.role_name}{r.user_active === false ? " · akun nonaktif" : ""}
                        </div>
                      </div>
                    ) : (
                      <span className="inline-block rounded-full bg-amber-50 px-2.5 py-0.5 text-[13px] font-medium text-amber-700">
                        Belum ada akun
                      </span>
                    )}
                  </td>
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
                        disabled={r.user_id != null}
                        title={r.user_id != null ? "Karyawan sudah punya akun user" : undefined}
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
          title={editing ? "Edit Karyawan" : "Tambah Karyawan"}
          onClose={() => setForm(null)}
          footer={
            <>
              <button type="button" className={cls.btn} onClick={() => setForm(null)}>Batal</button>
              <button type="submit" form="md-employee-form" className={cls.btnPrimary} disabled={saving}>
                {saving ? "Menyimpan…" : "Simpan"}
              </button>
            </>
          }
        >
          <form id="md-employee-form" className="grid grid-cols-1 gap-3.5 sm:grid-cols-2" onSubmit={submit}>
            <FormAlert message={formError} />
            <label className={cls.field}>
              Kode Karyawan
              <input className={cls.input} required maxLength={50} placeholder="contoh: repi / NIK"
                value={form.employee_code} onChange={setF("employee_code")} />
            </label>
            <label className={cls.field}>
              Nama Karyawan
              <input className={cls.input} required maxLength={150}
                value={form.employee_name} onChange={setF("employee_name")} />
            </label>
            <label className={`${cls.field} sm:col-span-2`}>
              Email
              <input className={cls.input} type="email" maxLength={200} placeholder="opsional"
                value={form.email} onChange={setF("email")} />
            </label>
            <label className="flex flex-wrap items-center gap-2 text-sm sm:col-span-2">
              <input type="checkbox" className={cls.checkbox} checked={form.is_active} onChange={setF("is_active")} />
              Karyawan aktif
              {editing?.user_id != null && (
                <span className={cls.hint}>— jika nonaktif, akun "{editing.username}" tidak bisa login</span>
              )}
            </label>
          </form>
        </Modal>
      )}

      <Toast toast={toast} />
    </div>
  );
}