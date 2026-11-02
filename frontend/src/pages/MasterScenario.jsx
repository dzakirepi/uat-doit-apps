import { useCallback, useEffect, useState } from "react";
import {
  featureService, scenarioService, stepService, errorMessage,
} from "../services/masterDataService";
import {
  cls, PageHeader, Modal, StatusBadge, Toast, FormAlert,
} from "../components/UserManagementUI";

// ---------- komponen kecil ----------

function InactiveTag() {
  return (
    <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500">
      Nonaktif
    </span>
  );
}

function Panel({ title, action, children, footer, className = "" }) {
  return (
    <section className={`${cls.card} flex min-h-[460px] flex-col ${className}`}>
      <div className="flex items-center justify-between gap-2 border-b border-slate-200 px-4 py-3">
        <h2 className="min-w-0 truncate text-sm font-semibold">{title}</h2>
        {action}
      </div>
      <div className="flex-1 overflow-y-auto">{children}</div>
      {footer && (
        <div className="flex flex-wrap items-center gap-1 border-t border-slate-200 px-3 py-2">{footer}</div>
      )}
    </section>
  );
}

function Chevron({ up }) {
  return (
    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d={up ? "M6 15l6-6 6 6" : "M6 9l6 6 6-6"} />
    </svg>
  );
}

const iconBtn =
  "flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 " +
  "disabled:cursor-not-allowed disabled:opacity-30";

const tabCls = (active) =>
  `-mb-px h-11 border-b-2 px-4 text-sm ${
    active ? "border-blue-600 font-semibold text-blue-600" : "border-transparent text-slate-500 hover:text-slate-900"
  }`;

function SaveFooter({ formId, saving, onCancel }) {
  return (
    <>
      <button type="button" className={cls.btn} onClick={onCancel}>Batal</button>
      <button type="submit" form={formId} className={cls.btnPrimary} disabled={saving}>
        {saving ? "Menyimpan…" : "Simpan"}
      </button>
    </>
  );
}

const onField = (setForm) => (key) => (e) =>
  setForm((f) => ({ ...f, [key]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));

// ============================================================
// TAB SCENARIO & STEPS
// ============================================================

function ScenarioTab({ notify }) {
  const [scenarios, setScenarios] = useState([]);
  const [filters, setFilters] = useState({ search: "", status: "" });
  const [scenarioId, setScenarioId] = useState(null);
  const [loadingScenarios, setLoadingScenarios] = useState(true);

  const [steps, setSteps] = useState([]);
  const [loadingSteps, setLoadingSteps] = useState(false);

  const scenario = scenarios.find((s) => s.scenario_id === scenarioId) || null;

  const loadScenarios = useCallback(async () => {
    setLoadingScenarios(true);
    try {
      setScenarios(await scenarioService.list(filters));
    } catch (err) {
      notify(errorMessage(err), "error");
    } finally {
      setLoadingScenarios(false);
    }
  }, [filters, notify]);

  const loadSteps = useCallback(async () => {
    if (!scenarioId) { setSteps([]); return; }
    setLoadingSteps(true);
    try {
      setSteps(await stepService.list(scenarioId));
    } catch (err) {
      notify(errorMessage(err), "error");
    } finally {
      setLoadingSteps(false);
    }
  }, [scenarioId, notify]);

  useEffect(() => {
    const t = setTimeout(loadScenarios, 250);
    return () => clearTimeout(t);
  }, [loadScenarios]);

  useEffect(() => { loadSteps(); }, [loadSteps]);

  // ---------- form scenario / step ----------
  const [modal, setModal] = useState(null); // { type: "scenario"|"step", data: row|null }
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const setF = onField(setForm);

  const openScenarioForm = (row = null) => {
    setModal({ type: "scenario", data: row });
    setForm({
      scenario_name: row?.scenario_name || "",
      description: row?.description || "",
      is_active: row ? row.is_active : true,
    });
    setFormError("");
  };

  const openStepForm = (row = null) => {
    setModal({ type: "step", data: row });
    setForm({
      steps_text: row?.steps_text || "",
      expected_result: row?.expected_result || "",
      is_active: row ? row.is_active : true,
    });
    setFormError("");
  };

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError("");
    const { type, data } = modal;
    try {
      if (type === "scenario") {
        const saved = data
          ? await scenarioService.update(data.scenario_id, form)
          : await scenarioService.create(form);
        notify(data ? "Scenario diperbarui" : "Scenario ditambahkan. Lanjut tambahkan step-nya.");
        await loadScenarios();
        setScenarioId(saved.scenario_id);
      } else {
        if (data) {
          await stepService.update(data.step_id, form);
          notify("Step diperbarui");
        } else {
          await stepService.create(scenarioId, form);
          notify("Step ditambahkan");
        }
        await loadSteps();
        loadScenarios(); // jumlah step per scenario
      }
      setModal(null);
    } catch (err) {
      setFormError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  // ---------- aksi ----------
  const run = async (fn, message, after) => {
    try {
      await fn();
      notify(message);
      await after();
    } catch (err) {
      notify(errorMessage(err), "error");
    }
  };

  const toggleScenario = (s) => {
    if (!window.confirm(`${s.is_active ? "Nonaktifkan" : "Aktifkan"} scenario "${s.scenario_name}"?`)) return;
    run(() => scenarioService.setStatus(s.scenario_id, !s.is_active),
      s.is_active ? "Scenario dinonaktifkan" : "Scenario diaktifkan", loadScenarios);
  };

  const removeScenario = (s) => {
    const extra = s.step_count > 0 ? ` beserta ${s.step_count} step-nya` : "";
    if (!window.confirm(`Hapus scenario "${s.scenario_name}"${extra}?`)) return;
    run(() => scenarioService.remove(s.scenario_id), "Scenario dihapus", async () => {
      setScenarioId(null);
      await loadScenarios();
    });
  };

  const removeStep = (t) => {
    if (!window.confirm(`Hapus step ${t.step_no}?`)) return;
    run(() => stepService.remove(t.step_id), "Step dihapus", async () => {
      await loadSteps();
      loadScenarios();
    });
  };

  const moveStep = async (index, dir) => {
    const target = index + dir;
    if (target < 0 || target >= steps.length) return;
    const reordered = [...steps];
    [reordered[index], reordered[target]] = [reordered[target], reordered[index]];
    setSteps(reordered.map((t, i) => ({ ...t, step_no: i + 1 })));
    try {
      setSteps(await stepService.reorder(scenarioId, reordered.map((t) => t.step_id)));
    } catch (err) {
      notify(errorMessage(err), "error");
      loadSteps();
    }
  };

  return (
    <>
      <div className="flex flex-wrap items-stretch gap-4">
        {/* ==================== SCENARIO ==================== */}
        <Panel
          className="flex-[1_1_320px]"
          title={`Scenario / Problem (${scenarios.length})`}
          action={
            <button type="button" className={cls.btnGhost} onClick={() => openScenarioForm()}>+ Scenario</button>
          }
          footer={scenario && (
            <>
              <span className="mr-auto min-w-0 truncate text-xs text-slate-500">{scenario.scenario_name}</span>
              <button type="button" className={cls.btnGhost} onClick={() => openScenarioForm(scenario)}>Edit</button>
              <button type="button" className={cls.btnGhost} onClick={() => toggleScenario(scenario)}>
                {scenario.is_active ? "Nonaktifkan" : "Aktifkan"}
              </button>
              <button type="button" className={cls.btnDanger} onClick={() => removeScenario(scenario)}>Hapus</button>
            </>
          )}
        >
          <div className="flex gap-2 border-b border-slate-100 p-3">
            <input
              type="search"
              className={`${cls.input} min-w-0 flex-1`}
              placeholder="Cari scenario atau isi step"
              aria-label="Cari scenario"
              value={filters.search}
              onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
            />
            <select
              className={cls.input}
              aria-label="Filter status"
              value={filters.status}
              onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value }))}
            >
              <option value="">Semua</option>
              <option value="active">Aktif</option>
              <option value="inactive">Nonaktif</option>
            </select>
          </div>
          {loadingScenarios && <div className={cls.empty}>Memuat…</div>}
          {!loadingScenarios && scenarios.length === 0 && <div className={cls.empty}>Belum ada scenario.</div>}
          {!loadingScenarios && scenarios.map((s) => {
            const active = s.scenario_id === scenarioId;
            return (
              <button
                key={s.scenario_id}
                type="button"
                aria-current={active ? "true" : undefined}
                onClick={() => setScenarioId(s.scenario_id)}
                className={`flex w-full flex-col gap-1 border-b border-slate-100 px-4 py-3 text-left text-sm ${
                  active ? "bg-blue-50" : "hover:bg-slate-50"
                }`}
              >
                <span className="flex items-start gap-2">
                  <span className={`min-w-0 flex-1 font-semibold ${active ? "text-blue-600" : ""}`}>
                    {s.scenario_name}
                  </span>
                  {!s.is_active && <InactiveTag />}
                  <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                    {s.step_count} step
                  </span>
                </span>
                {s.description && <span className={`${cls.hint} line-clamp-2`}>{s.description}</span>}
              </button>
            );
          })}
        </Panel>

        {/* ==================== STEPS ==================== */}
        <Panel
          className="flex-[1.6_1_420px]"
          title={scenario ? `Steps — ${scenario.scenario_name}` : "Steps / Checking"}
          action={
            <button type="button" className={cls.btnGhost} onClick={() => openStepForm()} disabled={!scenario}>
              + Step
            </button>
          }
        >
          {!scenario && <div className={cls.empty}>Pilih scenario untuk melihat langkah pengujiannya.</div>}
          {scenario && loadingSteps && <div className={cls.empty}>Memuat…</div>}
          {scenario && !loadingSteps && steps.length === 0 && (
            <div className={cls.empty}>
              Belum ada step.{" "}
              <button type="button" className="font-medium text-blue-600 hover:underline" onClick={() => openStepForm()}>
                Tambah step pertama
              </button>
            </div>
          )}
          {scenario && !loadingSteps && steps.length > 0 && (
            <ol className="divide-y divide-slate-100">
              {steps.map((t, i) => (
                <li key={t.step_id} className={`flex gap-3 px-4 py-3 ${t.is_active ? "" : "bg-slate-50"}`}>
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-50 text-xs font-semibold text-blue-600">
                    {t.step_no}
                  </span>
                  <div className="min-w-0 flex-1 text-sm">
                    <div className="flex items-start gap-2">
                      <p className="min-w-0 flex-1 whitespace-pre-line">{t.steps_text}</p>
                      {!t.is_active && <InactiveTag />}
                    </div>
                    {t.expected_result && (
                      <p className="mt-1.5 whitespace-pre-line rounded-lg bg-green-50 px-2.5 py-1.5 text-[13px] text-green-800">
                        <span className="font-semibold">Hasil diharapkan: </span>
                        {t.expected_result}
                      </p>
                    )}
                  </div>
                  <div className="flex shrink-0 items-start">
                    <button type="button" className={iconBtn} aria-label={`Naikkan step ${t.step_no}`}
                      onClick={() => moveStep(i, -1)} disabled={i === 0}>
                      <Chevron up />
                    </button>
                    <button type="button" className={iconBtn} aria-label={`Turunkan step ${t.step_no}`}
                      onClick={() => moveStep(i, 1)} disabled={i === steps.length - 1}>
                      <Chevron />
                    </button>
                    <button type="button" className={cls.btnGhost} onClick={() => openStepForm(t)}>Edit</button>
                    <button type="button" className={cls.btnDanger} onClick={() => removeStep(t)}>Hapus</button>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </Panel>
      </div>

      {modal && (
        <Modal
          title={`${modal.data ? "Edit" : "Tambah"} ${modal.type === "scenario" ? "Scenario" : "Step"}`}
          onClose={() => setModal(null)}
          footer={<SaveFooter formId="ts-form" saving={saving} onCancel={() => setModal(null)} />}
        >
          <form id="ts-form" className="grid gap-3.5" onSubmit={submit}>
            <FormAlert message={formError} />
            {modal.type === "scenario" ? (
              <>
                <label className={cls.field}>
                  Scenario / Problem
                  <input className={cls.input} required maxLength={250} placeholder="contoh: Validasi @ atau domain"
                    value={form.scenario_name} onChange={setF("scenario_name")} />
                </label>
                <label className={cls.field}>
                  Deskripsi
                  <textarea className={`${cls.input} h-20 py-2`} placeholder="opsional"
                    value={form.description} onChange={setF("description")} />
                </label>
              </>
            ) : (
              <>
                <label className={cls.field}>
                  Langkah Pengujian (Checking)
                  <textarea className={`${cls.input} h-24 py-2`} required
                    placeholder="contoh: Uji validasi simbol @ dan domain pada input email."
                    value={form.steps_text} onChange={setF("steps_text")} />
                </label>
                <label className={cls.field}>
                  Hasil yang Diharapkan
                  <textarea className={`${cls.input} h-20 py-2`} placeholder="opsional"
                    value={form.expected_result} onChange={setF("expected_result")} />
                </label>
              </>
            )}
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" className={cls.checkbox} checked={form.is_active} onChange={setF("is_active")} />
              Aktif
            </label>
          </form>
        </Modal>
      )}
    </>
  );
}

// ============================================================
// TAB FEATURE
// ============================================================

function FeatureTab({ notify }) {
  const [rows, setRows] = useState([]);
  const [filters, setFilters] = useState({ search: "", status: "" });
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const setF = onField(setForm);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setRows(await featureService.list(filters));
    } catch (err) {
      notify(errorMessage(err), "error");
    } finally {
      setLoading(false);
    }
  }, [filters, notify]);

  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [load]);

  const openForm = (row = null) => {
    setEditingId(row?.feature_id || null);
    setForm({
      feature_name: row?.feature_name || "",
      description: row?.description || "",
      is_active: row ? row.is_active : true,
    });
    setFormError("");
  };

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError("");
    try {
      if (editingId) {
        await featureService.update(editingId, form);
        notify("Feature diperbarui");
      } else {
        await featureService.create(form);
        notify("Feature ditambahkan");
      }
      setForm(null);
      load();
    } catch (err) {
      setFormError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const toggle = async (r) => {
    if (!window.confirm(`${r.is_active ? "Nonaktifkan" : "Aktifkan"} feature "${r.feature_name}"?`)) return;
    try {
      await featureService.setStatus(r.feature_id, !r.is_active);
      notify(r.is_active ? "Feature dinonaktifkan" : "Feature diaktifkan");
      load();
    } catch (err) {
      notify(errorMessage(err), "error");
    }
  };

  const remove = async (r) => {
    if (!window.confirm(`Hapus feature "${r.feature_name}"?`)) return;
    try {
      await featureService.remove(r.feature_id);
      notify("Feature dihapus");
      load();
    } catch (err) {
      notify(errorMessage(err), "error");
    }
  };

  return (
    <>
      <section className={cls.card}>
        <div className={cls.toolbar}>
          <input
            type="search"
            className={`${cls.input} min-w-0 flex-1 basis-60`}
            placeholder="Cari feature"
            aria-label="Cari feature"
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
          <button type="button" className={cls.btnPrimary} onClick={() => openForm()}>+ Tambah Feature</button>
        </div>

        <div className={cls.tableWrap}>
          <table className={cls.table}>
            <thead>
              <tr>
                <th className={cls.th}>Nama Feature</th>
                <th className={cls.th}>Deskripsi</th>
                <th className={cls.th}>Status</th>
                <th className={`${cls.th} text-right`}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading && <tr><td colSpan={4} className={cls.empty}>Memuat data…</td></tr>}
              {!loading && rows.length === 0 && <tr><td colSpan={4} className={cls.empty}>Belum ada feature.</td></tr>}
              {!loading && rows.map((r) => (
                <tr key={r.feature_id} className="hover:bg-slate-50/60">
                  <td className={`${cls.td} font-semibold`}>{r.feature_name}</td>
                  <td className={cls.td}>
                    <span className="line-clamp-2 max-w-md text-slate-600">{r.description || "—"}</span>
                  </td>
                  <td className={cls.td}><StatusBadge active={r.is_active} /></td>
                  <td className={cls.td}>
                    <div className="flex flex-wrap justify-end gap-1">
                      <button type="button" className={cls.btnGhost} onClick={() => openForm(r)}>Edit</button>
                      <button type="button" className={cls.btnGhost} onClick={() => toggle(r)}>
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
          title={editingId ? "Edit Feature" : "Tambah Feature"}
          onClose={() => setForm(null)}
          footer={<SaveFooter formId="ft-form" saving={saving} onCancel={() => setForm(null)} />}
        >
          <form id="ft-form" className="grid gap-3.5" onSubmit={submit}>
            <FormAlert message={formError} />
            <label className={cls.field}>
              Nama Feature
              <input className={cls.input} required maxLength={200} placeholder="contoh: Login"
                value={form.feature_name} onChange={setF("feature_name")} />
            </label>
            <label className={cls.field}>
              Deskripsi
              <textarea className={`${cls.input} h-20 py-2`} placeholder="opsional"
                value={form.description} onChange={setF("description")} />
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" className={cls.checkbox} checked={form.is_active} onChange={setF("is_active")} />
              Aktif
            </label>
          </form>
        </Modal>
      )}
    </>
  );
}

// ============================================================
// HALAMAN
// ============================================================

export default function MasterScenario() {
  const [tab, setTab] = useState("scenario");
  const [toast, setToast] = useState(null);

  const notify = useCallback((message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  }, []);

  return (
    <div className={cls.page}>
      <PageHeader
        section="Master Data"
        title="Master Test Scenario"
        subtitle="Library scenario, langkah pengujian, dan feature yang bisa dipakai di semua project UAT."
      />

      <div className="flex gap-1 border-b border-slate-200" role="tablist">
        <button type="button" role="tab" aria-selected={tab === "scenario"}
          className={tabCls(tab === "scenario")} onClick={() => setTab("scenario")}>
          Scenario & Steps
        </button>
        <button type="button" role="tab" aria-selected={tab === "feature"}
          className={tabCls(tab === "feature")} onClick={() => setTab("feature")}>
          Feature
        </button>
      </div>

      {tab === "scenario" ? <ScenarioTab notify={notify} /> : <FeatureTab notify={notify} />}

      <Toast toast={toast} />
    </div>
  );
}