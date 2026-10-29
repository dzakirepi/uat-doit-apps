import { useCallback, useEffect, useState } from "react";
import { customerService, errorMessage } from "../services/masterDataService";
import {
  cls, PageHeader, Modal, StatusBadge, Toast, FormAlert,
} from "../components/UserManagementUI";

const emptyForm = {
  customer_code: "", customer_name: "", address: "",
  pic_name: "", email: "", pic_phone: "", is_active: true,
};

export default function MasterCustomer() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ search: "", status: "" });

  const [form, setForm] = useState(null);
  const [editingId, setEditingId] = useState(null);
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
      setRows(await customerService.list(filters));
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

  const setF = (key) => (e) =>
    setForm((f) => ({ ...f, [key]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));

  const openCreate = () => { setEditingId(null); setForm(emptyForm); setFormError(""); };

  const openEdit = (r) => {
    setEditingId(r.customer_id);
    setForm({
      customer_code: r.customer_code, customer_name: r.customer_name,
      address: r.address || "", pic_name: r.pic_name || "", email: r.email || "",
      pic_phone: r.pic_phone || "", is_active: r.is_active,
    });
    setFormError("");
  };

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError("");
    try {
      if (editingId) {
        await customerService.update(editingId, form);
        notify("Customer berhasil diperbarui");
      } else {
        await customerService.create(form);
        notify("Customer berhasil ditambahkan");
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
    if (!window.confirm(`Yakin ingin ${action} customer "${r.customer_name}"?`)) return;
    try {
      await customerService.setStatus(r.customer_id, !r.is_active);
      notify(r.is_active ? "Customer dinonaktifkan" : "Customer diaktifkan");
      load();
    } catch (err) {
      notify(errorMessage(err), "error");
    }
  };

  const remove = async (r) => {
    if (!window.confirm(`Hapus customer "${r.customer_name}"?`)) return;
    try {
      await customerService.remove(r.customer_id);
      notify("Customer berhasil dihapus");
      load();
    } catch (err) {
      notify(errorMessage(err), "error");
    }
  };

  return (
    <div className={cls.page}>
      <PageHeader section="Master Data" title="Master Customer" subtitle="Kelola data customer pemilik project UAT." />

      <section className={cls.card}>
        <div className={cls.toolbar}>
          <input
            type="search"
            className={`${cls.input} min-w-0 flex-1 basis-60`}
            placeholder="Cari kode, nama customer, PIC, atau email"
            aria-label="Cari customer"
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
          <button type="button" className={cls.btnPrimary} onClick={openCreate}>+ Tambah Customer</button>
        </div>

        <div className={cls.tableWrap}>
          <table className={cls.table}>
            <thead>
              <tr>
                <th className={cls.th}>Kode</th>
                <th className={cls.th}>Nama Customer</th>
                <th className={cls.th}>PIC</th>
                <th className={cls.th}>Kontak</th>
                <th className={cls.th}>Project</th>
                <th className={cls.th}>Status</th>
                <th className={`${cls.th} text-right`}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading && <tr><td colSpan={7} className={cls.empty}>Memuat data…</td></tr>}
              {!loading && rows.length === 0 && (
                <tr><td colSpan={7} className={cls.empty}>Belum ada customer.</td></tr>
              )}
              {!loading && rows.map((r) => (
                <tr key={r.customer_id} className="hover:bg-slate-50/60">
                  <td className={cls.td}>
                    <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[13px]">{r.customer_code}</code>
                  </td>
                  <td className={cls.td}>
                    <div className="font-semibold">{r.customer_name}</div>
                    {r.address && <div className={`${cls.hint} max-w-xs truncate`}>{r.address}</div>}
                  </td>
                  <td className={cls.td}>{r.pic_name || "—"}</td>
                  <td className={cls.td}>
                    <div>{r.email || "—"}</div>
                    {r.pic_phone && <div className={cls.hint}>{r.pic_phone}</div>}
                  </td>
                  <td className={cls.td}>{r.project_count}</td>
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
                        disabled={r.project_count > 0}
                        title={r.project_count > 0 ? "Customer masih memiliki project" : undefined}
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
          title={editingId ? "Edit Customer" : "Tambah Customer"}
          onClose={() => setForm(null)}
          footer={
            <>
              <button type="button" className={cls.btn} onClick={() => setForm(null)}>Batal</button>
              <button type="submit" form="md-customer-form" className={cls.btnPrimary} disabled={saving}>
                {saving ? "Menyimpan…" : "Simpan"}
              </button>
            </>
          }
        >
          <form id="md-customer-form" className="grid grid-cols-1 gap-3.5 sm:grid-cols-2" onSubmit={submit}>
            <FormAlert message={formError} />
            <label className={cls.field}>
              Kode Customer
              <input className={cls.input} required maxLength={50} placeholder="contoh: CUST-001"
                value={form.customer_code} onChange={setF("customer_code")} />
            </label>
            <label className={cls.field}>
              Nama Customer
              <input className={cls.input} required maxLength={200}
                value={form.customer_name} onChange={setF("customer_name")} />
            </label>
            <label className={`${cls.field} sm:col-span-2`}>
              Alamat
              <textarea className={`${cls.input} h-20 py-2`} value={form.address} onChange={setF("address")} />
            </label>
            <label className={`${cls.field} sm:col-span-2`}>
              Nama PIC
              <input className={cls.input} maxLength={150} value={form.pic_name} onChange={setF("pic_name")} />
            </label>
            <label className={cls.field}>
              Email
              <input className={cls.input} type="email" maxLength={200} value={form.email} onChange={setF("email")} />
            </label>
            <label className={cls.field}>
              Telepon PIC
              <input className={cls.input} type="tel" maxLength={30} value={form.pic_phone} onChange={setF("pic_phone")} />
            </label>
            <label className="flex items-center gap-2 text-sm sm:col-span-2">
              <input type="checkbox" className={cls.checkbox} checked={form.is_active} onChange={setF("is_active")} />
              Customer aktif
            </label>
          </form>
        </Modal>
      )}

      <Toast toast={toast} />
    </div>
  );
}