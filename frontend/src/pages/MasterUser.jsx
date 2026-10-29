import { useCallback, useEffect, useMemo, useState } from "react";
import { userService, roleService, errorMessage } from "../services/userManagementService";
import {
  cls, PageHeader, Modal, StatusBadge, Toast, FormAlert,
} from "../components/UserManagementUI";

const formatDate = (v) =>
  v
    ? new Date(v).toLocaleString("id-ID", {
        day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit",
      })
    : "—";

const inputChange = (setForm, key) => (e) =>
  setForm((f) => ({ ...f, [key]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));

// ============================================================
// TAB USER
// ============================================================

const emptyUserForm = {
  employee_id: "", role_id: "", username: "", password: "", is_active: true,
};

function UserTab({ notify }) {
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ search: "", role_id: "", status: "" });

  const [form, setForm] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const [resetUser, setResetUser] = useState(null);
  const [newPassword, setNewPassword] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setUsers(await userService.list(filters));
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
    roleService.list().then(setRoles).catch((err) => notify(errorMessage(err), "error"));
  }, [notify]);

  const stats = useMemo(() => {
    const active = users.filter((u) => u.is_active).length;
    return { total: users.length, active, inactive: users.length - active };
  }, [users]);

  const activeRoles = roles.filter((r) => r.is_active);

  const openCreate = async () => {
    setEditingId(null);
    setForm(emptyUserForm);
    setFormError("");
    try {
      setEmployees(await userService.availableEmployees());
    } catch (err) {
      notify(errorMessage(err), "error");
    }
  };

  const openEdit = (u) => {
    setEditingId(u.user_id);
    setForm({
      ...emptyUserForm, employee_id: u.employee_id, role_id: u.role_id,
      username: u.username, is_active: u.is_active, employee_name: u.employee_name,
    });
    setFormError("");
  };

  const submitUser = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError("");
    try {
      if (editingId) {
        await userService.update(editingId, {
          role_id: Number(form.role_id), username: form.username, is_active: form.is_active,
        });
        notify("User berhasil diperbarui");
      } else {
        await userService.create({
          employee_id: Number(form.employee_id), role_id: Number(form.role_id),
          username: form.username, password: form.password, is_active: form.is_active,
        });
        notify("User berhasil ditambahkan");
      }
      setForm(null);
      load();
    } catch (err) {
      setFormError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (u) => {
    const action = u.is_active ? "menonaktifkan" : "mengaktifkan";
    if (!window.confirm(`Yakin ingin ${action} user "${u.username}"?`)) return;
    try {
      await userService.setStatus(u.user_id, !u.is_active);
      notify(u.is_active ? "User dinonaktifkan" : "User diaktifkan");
      load();
    } catch (err) {
      notify(errorMessage(err), "error");
    }
  };

  const closeReset = () => { setResetUser(null); setNewPassword(""); };

  const submitReset = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await userService.resetPassword(resetUser.user_id, newPassword);
      notify(`Password ${resetUser.username} direset. User wajib ganti password saat login.`);
      closeReset();
    } catch (err) {
      notify(errorMessage(err), "error");
    } finally {
      setSaving(false);
    }
  };

  const setF = (key) => inputChange(setForm, key);
  const statCard = "flex flex-col gap-0.5 rounded-xl border border-slate-200 bg-white px-4 py-3.5";

  return (
    <>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className={statCard}>
          <span className="text-[13px] text-slate-500">Total User</span>
          <strong className="text-2xl font-semibold">{stats.total}</strong>
        </div>
        <div className={statCard}>
          <span className="text-[13px] text-slate-500">Aktif</span>
          <strong className="text-2xl font-semibold text-green-700">{stats.active}</strong>
        </div>
        <div className={statCard}>
          <span className="text-[13px] text-slate-500">Nonaktif</span>
          <strong className="text-2xl font-semibold text-slate-500">{stats.inactive}</strong>
        </div>
        <div className={statCard}>
          <span className="text-[13px] text-slate-500">Jumlah Role</span>
          <strong className="text-2xl font-semibold">{activeRoles.length}</strong>
        </div>
      </div>

      <section className={cls.card}>
        <div className={cls.toolbar}>
          <input
            type="search"
            className={`${cls.input} min-w-0 flex-1 basis-60`}
            placeholder="Cari username, nama, atau email"
            aria-label="Cari user"
            value={filters.search}
            onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
          />
          <select
            className={cls.input}
            aria-label="Filter role"
            value={filters.role_id}
            onChange={(e) => setFilters((f) => ({ ...f, role_id: e.target.value }))}
          >
            <option value="">Semua role</option>
            {roles.map((r) => (
              <option key={r.role_id} value={r.role_id}>{r.role_name}</option>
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
          <button type="button" className={cls.btnPrimary} onClick={openCreate}>
            + Tambah User
          </button>
        </div>

        <div className={cls.tableWrap}>
          <table className={cls.table}>
            <thead>
              <tr>
                <th className={cls.th}>Username</th>
                <th className={cls.th}>Nama Karyawan</th>
                <th className={cls.th}>Role</th>
                <th className={cls.th}>Status</th>
                <th className={cls.th}>Login Terakhir</th>
                <th className={`${cls.th} text-right`}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr><td colSpan={6} className={cls.empty}>Memuat data…</td></tr>
              )}
              {!loading && users.length === 0 && (
                <tr><td colSpan={6} className={cls.empty}>Tidak ada user yang cocok dengan filter.</td></tr>
              )}
              {!loading && users.map((u) => (
                <tr key={u.user_id} className="hover:bg-slate-50/60">
                  <td className={cls.td}>
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full bg-blue-50 text-xs font-semibold text-blue-600">
                        {(u.employee_name || u.username).slice(0, 2).toUpperCase()}
                      </span>
                      <div>
                        <div className="font-semibold">{u.username}</div>
                        {u.must_change_password && <div className={cls.hint}>Wajib ganti password</div>}
                      </div>
                    </div>
                  </td>
                  <td className={cls.td}>
                    <div>{u.employee_name || "—"}</div>
                    {u.email && <div className={cls.hint}>{u.email}</div>}
                  </td>
                  <td className={cls.td}>
                    <span className="inline-block rounded-full bg-slate-100 px-2.5 py-0.5 text-[13px] font-medium">
                      {u.role_name}
                    </span>
                  </td>
                  <td className={cls.td}><StatusBadge active={u.is_active} /></td>
                  <td className={cls.td}>{formatDate(u.last_login_at)}</td>
                  <td className={cls.td}>
                    <div className="flex flex-wrap justify-end gap-1">
                      <button type="button" className={cls.btnGhost} onClick={() => openEdit(u)}>Edit</button>
                      <button type="button" className={cls.btnGhost} onClick={() => setResetUser(u)}>Reset Password</button>
                      <button type="button" className={cls.btnGhost} onClick={() => toggleStatus(u)}>
                        {u.is_active ? "Nonaktifkan" : "Aktifkan"}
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
          title={editingId ? "Edit User" : "Tambah User"}
          onClose={() => setForm(null)}
          footer={
            <>
              <button type="button" className={cls.btn} onClick={() => setForm(null)}>Batal</button>
              <button type="submit" form="um-user-form" className={cls.btnPrimary} disabled={saving}>
                {saving ? "Menyimpan…" : "Simpan"}
              </button>
            </>
          }
        >
          <form id="um-user-form" className="grid grid-cols-1 gap-3.5 sm:grid-cols-2" onSubmit={submitUser}>
            <FormAlert message={formError} />
            <label className={`${cls.field} sm:col-span-2`}>
              Karyawan
              {editingId ? (
                <input className={cls.input} value={form.employee_name || "—"} disabled />
              ) : (
                <select className={cls.input} required value={form.employee_id} onChange={setF("employee_id")}>
                  <option value="">— Pilih karyawan —</option>
                  {employees.map((e) => (
                    <option key={e.employee_id} value={e.employee_id}>
                      {e.employee_name}{e.email ? ` (${e.email})` : ""}
                    </option>
                  ))}
                </select>
              )}
              {!editingId && employees.length === 0 && (
                <span className={`${cls.hint} font-normal`}>Semua karyawan sudah memiliki akun.</span>
              )}
            </label>
            <label className={cls.field}>
              Username
              <input className={cls.input} required minLength={3} maxLength={50}
                value={form.username} onChange={setF("username")} />
            </label>
            <label className={cls.field}>
              Role
              <select className={cls.input} required value={form.role_id} onChange={setF("role_id")}>
                <option value="">— Pilih role —</option>
                {activeRoles.map((r) => (
                  <option key={r.role_id} value={r.role_id}>{r.role_name}</option>
                ))}
              </select>
            </label>
            {!editingId && (
              <label className={`${cls.field} sm:col-span-2`}>
                Password awal
                <input className={cls.input} type="password" required minLength={8}
                  autoComplete="new-password" value={form.password} onChange={setF("password")} />
                <span className={`${cls.hint} font-normal`}>
                  Minimal 8 karakter. User wajib menggantinya saat login pertama.
                </span>
              </label>
            )}
            <label className="flex items-center gap-2 text-sm sm:col-span-2">
              <input type="checkbox" className={cls.checkbox} checked={form.is_active} onChange={setF("is_active")} />
              User aktif
            </label>
          </form>
        </Modal>
      )}

      {resetUser && (
        <Modal
          title={`Reset Password — ${resetUser.username}`}
          onClose={closeReset}
          footer={
            <>
              <button type="button" className={cls.btn} onClick={closeReset}>Batal</button>
              <button type="submit" form="um-reset-form" className={cls.btnPrimary} disabled={saving}>
                {saving ? "Menyimpan…" : "Reset Password"}
              </button>
            </>
          }
        >
          <form id="um-reset-form" className="grid gap-3.5" onSubmit={submitReset}>
            <label className={cls.field}>
              Password baru
              <input className={cls.input} type="password" required minLength={8} autoComplete="new-password"
                value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
              <span className={`${cls.hint} font-normal`}>
                User akan diminta mengganti password ini saat login berikutnya.
              </span>
            </label>
          </form>
        </Modal>
      )}
    </>
  );
}

// ============================================================
// TAB ROLE
// ============================================================

const emptyRoleForm = { role_code: "", role_name: "", allow_self_approval: false, is_active: true };

function RoleTab({ notify }) {
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setRoles(await roleService.list());
    } catch (err) {
      notify(errorMessage(err), "error");
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => { load(); }, [load]);

  const openCreate = () => { setEditingId(null); setForm(emptyRoleForm); setFormError(""); };
  const openEdit = (r) => {
    setEditingId(r.role_id);
    setForm({
      role_code: r.role_code, role_name: r.role_name,
      allow_self_approval: r.allow_self_approval, is_active: r.is_active, user_count: r.user_count,
    });
    setFormError("");
  };

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError("");
    const payload = {
      role_code: form.role_code.trim().toUpperCase(), role_name: form.role_name.trim(),
      allow_self_approval: form.allow_self_approval, is_active: form.is_active,
    };
    try {
      if (editingId) {
        await roleService.update(editingId, payload);
        notify("Role berhasil diperbarui");
      } else {
        await roleService.create(payload);
        notify("Role berhasil ditambahkan. Atur hak aksesnya di menu User Privilege.");
      }
      setForm(null);
      load();
    } catch (err) {
      setFormError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const remove = async (r) => {
    if (!window.confirm(`Hapus role "${r.role_name}"? Hak akses role ini juga akan dihapus.`)) return;
    try {
      await roleService.remove(r.role_id);
      notify("Role berhasil dihapus");
      load();
    } catch (err) {
      notify(errorMessage(err), "error");
    }
  };

  const setF = (key) => inputChange(setForm, key);
  const lockActive = Boolean(editingId && form?.user_count > 0 && form?.is_active);

  return (
    <>
      <section className={cls.card}>
        <div className={cls.toolbar}>
          <p className="min-w-0 flex-1 basis-60 text-sm text-slate-500">
            Role menentukan hak akses user. Hak akses per menu diatur di halaman{" "}
            <strong className="text-slate-900">User Privilege</strong>.
          </p>
          <button type="button" className={cls.btnPrimary} onClick={openCreate}>+ Tambah Role</button>
        </div>
        <div className={cls.tableWrap}>
          <table className={cls.table}>
            <thead>
              <tr>
                <th className={cls.th}>Kode</th>
                <th className={cls.th}>Nama Role</th>
                <th className={cls.th}>Self Approval</th>
                <th className={cls.th}>Jumlah User</th>
                <th className={cls.th}>Status</th>
                <th className={`${cls.th} text-right`}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading && <tr><td colSpan={6} className={cls.empty}>Memuat data…</td></tr>}
              {!loading && roles.length === 0 && (
                <tr><td colSpan={6} className={cls.empty}>Belum ada role.</td></tr>
              )}
              {!loading && roles.map((r) => (
                <tr key={r.role_id} className="hover:bg-slate-50/60">
                  <td className={cls.td}>
                    <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[13px]">{r.role_code}</code>
                  </td>
                  <td className={`${cls.td} font-semibold`}>{r.role_name}</td>
                  <td className={cls.td}>{r.allow_self_approval ? "Diizinkan" : "Tidak"}</td>
                  <td className={cls.td}>{r.user_count}</td>
                  <td className={cls.td}><StatusBadge active={r.is_active} /></td>
                  <td className={cls.td}>
                    <div className="flex flex-wrap justify-end gap-1">
                      <button type="button" className={cls.btnGhost} onClick={() => openEdit(r)}>Edit</button>
                      <button
                        type="button"
                        className={cls.btnDanger}
                        onClick={() => remove(r)}
                        disabled={r.user_count > 0}
                        title={r.user_count > 0 ? "Role masih dipakai user" : undefined}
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
          title={editingId ? "Edit Role" : "Tambah Role"}
          onClose={() => setForm(null)}
          footer={
            <>
              <button type="button" className={cls.btn} onClick={() => setForm(null)}>Batal</button>
              <button type="submit" form="um-role-form" className={cls.btnPrimary} disabled={saving}>
                {saving ? "Menyimpan…" : "Simpan"}
              </button>
            </>
          }
        >
          <form id="um-role-form" className="grid grid-cols-1 gap-3.5 sm:grid-cols-2" onSubmit={submit}>
            <FormAlert message={formError} />
            <label className={cls.field}>
              Kode Role
              <input className={cls.input} required maxLength={30} placeholder="contoh: TESTER"
                value={form.role_code} onChange={setF("role_code")} />
            </label>
            <label className={cls.field}>
              Nama Role
              <input className={cls.input} required maxLength={100}
                value={form.role_name} onChange={setF("role_name")} />
            </label>
            <label className="flex items-center gap-2 text-sm sm:col-span-2">
              <input type="checkbox" className={cls.checkbox}
                checked={form.allow_self_approval} onChange={setF("allow_self_approval")} />
              Izinkan menyetujui (approve) UAT yang dibuat sendiri
            </label>
            <label className="flex flex-wrap items-center gap-2 text-sm sm:col-span-2">
              <input type="checkbox" className={cls.checkbox}
                checked={form.is_active} onChange={setF("is_active")} disabled={lockActive} />
              Role aktif
              {lockActive && (
                <span className={cls.hint}>
                  — masih dipakai {form.user_count} user, tidak bisa dinonaktifkan
                </span>
              )}
            </label>
          </form>
        </Modal>
      )}
    </>
  );
}

// ============================================================
// HALAMAN MASTER USER
// ============================================================

export default function MasterUser() {
  const [tab, setTab] = useState("user");
  const [toast, setToast] = useState(null);

  const notify = useCallback((message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  }, []);

  const tabCls = (active) =>
    `-mb-px h-11 border-b-2 px-4 text-sm ${
      active
        ? "border-blue-600 font-semibold text-blue-600"
        : "border-transparent text-slate-500 hover:text-slate-900"
    }`;

  return (
    <div className={cls.page}>
      <PageHeader title="Master User" subtitle="Kelola akun pengguna dan role UAT Management System." />

      <div className="flex gap-1 border-b border-slate-200" role="tablist">
        <button type="button" role="tab" aria-selected={tab === "user"}
          className={tabCls(tab === "user")} onClick={() => setTab("user")}>
          User
        </button>
        <button type="button" role="tab" aria-selected={tab === "role"}
          className={tabCls(tab === "role")} onClick={() => setTab("role")}>
          Role
        </button>
      </div>

      {tab === "user" ? <UserTab notify={notify} /> : <RoleTab notify={notify} />}

      <Toast toast={toast} />
    </div>
  );
}