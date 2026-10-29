import { useCallback, useEffect, useMemo, useState } from "react";
import { roleService, privilegeService, errorMessage } from "../services/userManagementService";
import { cls, PageHeader, Toast } from "../components/UserManagementUI";

const ACTIONS = [
  { key: "can_view", label: "View" },
  { key: "can_create", label: "Create" },
  { key: "can_update", label: "Update" },
  { key: "can_delete", label: "Delete" },
  { key: "can_approve", label: "Approve" },
  { key: "can_reject", label: "Reject" },
  { key: "can_request_revision", label: "Request Revision" },
];

const EMPTY = ACTIONS.reduce((acc, a) => ({ ...acc, [a.key]: false }), {});

// Centang aksi apa pun -> View ikut tercentang; hilangkan View -> semua hilang.
function applyToggle(row, key, value) {
  if (key === "can_view" && !value) return { ...row, ...EMPTY };
  const next = { ...row, [key]: value };
  if (value && key !== "can_view") next.can_view = true;
  return next;
}

const snapshot = (rows) =>
  JSON.stringify(rows.map((r) => [r.menu_id, ...ACTIONS.map((a) => r[a.key])]));

export default function UserPrivilege() {
  const [roles, setRoles] = useState([]);
  const [roleId, setRoleId] = useState(null);
  const [rows, setRows] = useState([]);
  const [original, setOriginal] = useState("[]");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [toast, setToast] = useState(null);

  const notify = useCallback((message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  }, []);

  useEffect(() => {
    roleService
      .list()
      .then((list) => {
        setRoles(list);
        if (list.length) setRoleId(list[0].role_id);
      })
      .catch((err) => notify(errorMessage(err), "error"));
  }, [notify]);

  useEffect(() => {
    if (!roleId) return;
    setLoading(true);
    privilegeService
      .get(roleId)
      .then((data) => {
        setRows(data);
        setOriginal(snapshot(data));
      })
      .catch((err) => notify(errorMessage(err), "error"))
      .finally(() => setLoading(false));
  }, [roleId, notify]);

  const dirty = useMemo(() => snapshot(rows) !== original, [rows, original]);
  const role = roles.find((r) => r.role_id === roleId);

  const visibleRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter(
      (r) => r.menu_name.toLowerCase().includes(q) || (r.parent_name || "").toLowerCase().includes(q)
    );
  }, [rows, search]);

  const selectRole = (id) => {
    if (id === roleId) return;
    if (dirty && !window.confirm("Perubahan belum disimpan. Pindah role dan buang perubahan?")) return;
    setRoleId(id);
  };

  const toggle = (menuId, key, value) =>
    setRows((list) => list.map((r) => (r.menu_id === menuId ? applyToggle(r, key, value) : r)));

  const toggleRowAll = (menuId, value) =>
    setRows((list) =>
      list.map((r) =>
        r.menu_id === menuId
          ? { ...r, ...ACTIONS.reduce((acc, a) => ({ ...acc, [a.key]: value }), {}) }
          : r
      )
    );

  const toggleColumn = (key) => {
    const ids = new Set(visibleRows.map((r) => r.menu_id));
    const allOn = visibleRows.length > 0 && visibleRows.every((r) => r[key]);
    setRows((list) => list.map((r) => (ids.has(r.menu_id) ? applyToggle(r, key, !allOn) : r)));
  };

  const rowsFromOriginal = () => {
    const byId = new Map(JSON.parse(original).map(([id, ...flags]) => [id, flags]));
    return rows.map((r) => {
      const flags = byId.get(r.menu_id) || [];
      const next = { ...r };
      ACTIONS.forEach((a, i) => { next[a.key] = !!flags[i]; });
      return next;
    });
  };

  const save = async () => {
    setSaving(true);
    try {
      const payload = rows.map((r) => {
        const item = { menu_id: r.menu_id };
        ACTIONS.forEach((a) => { item[a.key] = r[a.key]; });
        return item;
      });
      const data = await privilegeService.save(roleId, payload);
      setRows(data);
      setOriginal(snapshot(data));
      notify(`Hak akses role ${role?.role_name ?? ""} berhasil disimpan`);
    } catch (err) {
      notify(errorMessage(err), "error");
    } finally {
      setSaving(false);
    }
  };

  const colSpan = ACTIONS.length + 2;

  return (
    <div className={cls.page}>
      <PageHeader
        title="User Privilege"
        subtitle="Atur hak akses setiap role terhadap menu di UAT Management System."
      />

      <div className="flex flex-wrap items-start gap-5">
        <aside aria-label="Daftar role" className={`${cls.card} flex max-w-full flex-[1_1_220px] flex-col gap-0.5 p-2`}>
          <div className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-slate-500">Role</div>
          {roles.map((r) => {
            const active = r.role_id === roleId;
            return (
              <button
                key={r.role_id}
                type="button"
                aria-current={active ? "true" : undefined}
                onClick={() => selectRole(r.role_id)}
                className={`flex min-h-[52px] flex-col items-start gap-0.5 rounded-lg px-3 py-2 text-left text-sm ${
                  active ? "bg-blue-50" : "hover:bg-slate-50"
                }`}
              >
                <span className={`font-semibold ${active ? "text-blue-600" : ""}`}>{r.role_name}</span>
                <span className={cls.hint}>
                  {r.role_code} · {r.user_count} user{!r.is_active ? " · nonaktif" : ""}
                </span>
              </button>
            );
          })}
          {roles.length === 0 && <div className={cls.empty}>Belum ada role.</div>}
        </aside>

        <section className={`${cls.card} flex flex-[999_1_560px] flex-col`}>
          <div className={cls.toolbar}>
            <div className="min-w-0 flex-1 basis-60">
              <div className="font-semibold">{role ? role.role_name : "—"}</div>
              {role && (
                <div className={cls.hint}>
                  Self approval: {role.allow_self_approval ? "diizinkan" : "tidak diizinkan"}
                  {" · "}ubah di Master User › tab Role
                </div>
              )}
            </div>
            <input
              type="search"
              className={cls.input}
              placeholder="Cari menu"
              aria-label="Cari menu"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className={cls.tableWrap}>
            <table className={cls.table}>
              <thead>
                <tr>
                  <th className={cls.th}>Menu</th>
                  <th className={`${cls.th} text-center`}>Semua</th>
                  {ACTIONS.map((a) => (
                    <th key={a.key} className={`${cls.th} text-center`}>
                      <button
                        type="button"
                        onClick={() => toggleColumn(a.key)}
                        title={`Centang/hapus ${a.label} untuk semua menu`}
                        className="rounded-md px-1.5 py-1 font-semibold uppercase tracking-wide hover:bg-blue-50 hover:text-blue-600"
                      >
                        {a.label}
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading && (
                  <tr><td colSpan={colSpan} className={cls.empty}>Memuat hak akses…</td></tr>
                )}
                {!loading && visibleRows.length === 0 && (
                  <tr><td colSpan={colSpan} className={cls.empty}>Menu tidak ditemukan.</td></tr>
                )}
                {!loading && visibleRows.map((r) => {
                  const all = ACTIONS.every((a) => r[a.key]);
                  const isChild = r.parent_id != null;
                  const cell = `${cls.td} ${isChild ? "" : "bg-slate-50"}`;
                  return (
                    <tr key={r.menu_id}>
                      <td className={`${cell} ${isChild ? "pl-8" : "font-semibold"}`}>{r.menu_name}</td>
                      <td className={`${cell} text-center`}>
                        <input
                          type="checkbox"
                          className={cls.checkbox}
                          checked={all}
                          aria-label={`Semua akses ${r.menu_name}`}
                          onChange={(e) => toggleRowAll(r.menu_id, e.target.checked)}
                        />
                      </td>
                      {ACTIONS.map((a) => (
                        <td key={a.key} className={`${cell} text-center`}>
                          <input
                            type="checkbox"
                            className={cls.checkbox}
                            checked={!!r[a.key]}
                            aria-label={`${a.label} ${r.menu_name}`}
                            onChange={(e) => toggle(r.menu_id, a.key, e.target.checked)}
                          />
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="sticky bottom-0 flex flex-wrap items-center justify-between gap-3 rounded-b-xl border-t border-slate-200 bg-white px-4 py-3">
            <span className={dirty ? "text-[13px] font-medium text-amber-700" : cls.hint}>
              {dirty ? "Ada perubahan yang belum disimpan" : "Semua perubahan tersimpan"}
            </span>
            <div className="flex gap-2">
              <button type="button" className={cls.btn}
                onClick={() => setRows(rowsFromOriginal())} disabled={!dirty || saving}>
                Batalkan
              </button>
              <button type="button" className={cls.btnPrimary}
                onClick={save} disabled={!dirty || saving || !roleId}>
                {saving ? "Menyimpan…" : "Simpan Hak Akses"}
              </button>
            </div>
          </div>
        </section>
      </div>

      <Toast toast={toast} />
    </div>
  );
}