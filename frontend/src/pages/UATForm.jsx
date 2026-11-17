import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Plus,
  Trash2,
  Save,
  Send,
  LoaderCircle,
  RefreshCw,
} from 'lucide-react';
import Swal from 'sweetalert2';
import { useAuth } from '../context/AuthContext';

// Sesuaikan path ini dengan lokasi logo doit di project kamu
import logoDoit from '../assets/logo-doit.png';

const API = (import.meta.env.VITE_API_URL || 'http://localhost:2766/api').replace(/\/$/, '');

// =========================================
// HELPERS
// =========================================

function getTodayLocal() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatDateID(value) {
  if (!value) return '-';
  const [y, m, d] = value.split('-').map(Number);
  if (!y || !m || !d) return value;
  return new Date(y, m - 1, d).toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
}

function getItems(json) {
  if (Array.isArray(json)) return json;
  const candidates = [json?.data, json?.data?.items, json?.data?.rows, json?.items, json?.rows];
  return candidates.find(Array.isArray) || [];
}

const ID_FIELDS = {
  customer: ['customer_id', 'id_customer', 'id'],
  project: ['project_id', 'id_project', 'id'],
  employee: ['employee_id', 'id_employee', 'id'],
  module: ['module_id', 'id_module', 'id'],
  feature: ['feature_id', 'id'],
  scenario: ['scenario_id', 'id'],
};

const NAME_FIELDS = {
  customer: ['customer_name', 'company_name', 'name', 'nama'],
  project: ['project_name', 'name', 'title'],
  employee: ['employee_name', 'full_name', 'name', 'nama', 'username'],
  module: ['module_name', 'name_module', 'name'],
  feature: ['feature_name', 'name'],
  scenario: ['scenario_name', 'name'],
};

function pick(item, fields) {
  if (!item) return undefined;
  for (const f of fields) {
    if (item[f] !== undefined && item[f] !== null && item[f] !== '') return item[f];
  }
  return undefined;
}

const getId = (type, item) => pick(item, ID_FIELDS[type]);
const getName = (type, item) => pick(item, NAME_FIELDS[type]) ?? '';

// Steps master -> teks bernomor untuk kolom Test Steps / Expected Result
function stepsToText(steps) {
  const active = steps
    .filter((s) => s.is_active !== false)
    .sort((a, b) => (a.step_no ?? 0) - (b.step_no ?? 0));

  const testSteps =
    active.length === 1
      ? active[0].steps_text
      : active.map((s, i) => `${i + 1}. ${s.steps_text}`).join('\n');

  const withExpected = active
    .map((s, i) => ({ no: i + 1, text: (s.expected_result || '').trim() }))
    .filter((x) => x.text);

  const expected =
    active.length === 1
      ? withExpected[0]?.text || ''
      : withExpected.map((x) => `${x.no}. ${x.text}`).join('\n');

  return { testSteps: testSteps || '', expected };
}

let uidCounter = 0;
function createEmptyDetail() {
  uidCounter += 1;
  return {
    uid: `row-${Date.now()}-${uidCounter}`,
    module_id: '',
    module_name_manual: '',
    feature_id: '',
    feature_name_manual: '', // nama fitur (dari master atau ketik manual)
    scenario_id: '',
    scenario_name: '', // nama scenario (dari master atau ketik manual)
    test_steps: '',
    expected_result: '',
    remark: '',
  };
}

// =========================================
// COMPONENT
// =========================================

export default function UATForm() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();

  const isExternal = /\/external(?:\/|$)/i.test(location.pathname);
  const title = isExternal ? 'External UAT' : 'Internal UAT';

  const [form, setForm] = useState({
    uat_type: isExternal ? 'EXTERNAL' : 'INTERNAL',
    customer_id: '',
    project_id: '',
    pic_employee_id: '',
    document_date: getTodayLocal(),
    notes: '',
  });

  const [customers, setCustomers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [modules, setModules] = useState([]);
  const [features, setFeatures] = useState([]);
  const [scenarios, setScenarios] = useState([]);
  const [loadingMaster, setLoadingMaster] = useState(true);
  const [masterError, setMasterError] = useState('');

  const [details, setDetails] = useState(() => [createEmptyDetail()]);
  const [saving, setSaving] = useState(false);
  const [loadingStepsRow, setLoadingStepsRow] = useState(null); // uid baris yang sedang memuat steps

  const testingBy = user?.employee_name || user?.name || user?.username || 'User';

  // =========================================
  // LOAD MASTER DATA
  // =========================================

  async function fetchOptions(endpoint) {
    const res = await fetch(`${API}${endpoint}`, { credentials: 'include' });
    if (!res.ok) throw new Error(`Gagal mengambil data ${endpoint}`);
    return getItems(await res.json());
  }

  async function loadMaster() {
    setLoadingMaster(true);
    setMasterError('');

    const [c, p, e, m, f, s] = await Promise.allSettled([
      fetchOptions('/customers/options'),
      fetchOptions('/projects/options'),
      fetchOptions('/employees'),
      fetchOptions('/modules'),
      fetchOptions('/features/options'),
      fetchOptions('/scenarios/options'),
    ]);

    const failed = [];
    c.status === 'fulfilled' ? setCustomers(c.value) : failed.push('Customer');
    p.status === 'fulfilled' ? setProjects(p.value) : failed.push('Project');
    e.status === 'fulfilled' ? setEmployees(e.value) : failed.push('Employee');
    m.status === 'fulfilled' ? setModules(m.value) : failed.push('Module');
    f.status === 'fulfilled' ? setFeatures(f.value) : failed.push('Feature');
    s.status === 'fulfilled' ? setScenarios(s.value) : failed.push('Scenario');

    if (failed.length) {
      setMasterError(
        `Sebagian master data tidak berhasil dimuat: ${failed.join(', ')}. Periksa API dan permission.`
      );
    }
    setLoadingMaster(false);
  }

  useEffect(() => {
    loadMaster();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // =========================================
  // FILTER: Project by Customer, Module by Project
  // =========================================

  const filteredProjects = useMemo(() => {
    if (!form.customer_id) return [];
    return projects.filter((project) => {
      const cid = project.customer_id ?? project.customerId ?? project.id_customer;
      if (cid == null) return true; // validasi relasi tetap di backend
      return String(cid) === String(form.customer_id);
    });
  }, [projects, form.customer_id]);

  const filteredModules = useMemo(() => {
    if (!form.project_id) return [];
    return modules
      .filter((mod) => {
        if (mod.is_active === false || mod.is_active === 'f') return false;
        const pid = mod.project_id ?? mod.projectId ?? mod.id_project;
        if (pid == null) return true;
        return String(pid) === String(form.project_id);
      })
      .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
  }, [modules, form.project_id]);

  // =========================================
  // HANDLERS
  // =========================================

  function handleHeaderChange(e) {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
      ...(name === 'customer_id' ? { project_id: '' } : {}),
    }));

    // Module terikat ke project → reset pilihan module kalau project/customer berubah
    if (name === 'customer_id' || name === 'project_id') {
      setDetails((prev) => prev.map((d) => ({ ...d, module_id: '' })));
    }
  }

  function updateDetail(index, patch) {
    setDetails((prev) => prev.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  }

  // dipakai untuk update setelah proses async (index bisa berubah kalau baris dihapus)
  function updateDetailByUid(uid, patch) {
    setDetails((prev) => prev.map((item) => (item.uid === uid ? { ...item, ...patch } : item)));
  }

  function addDetail() {
    setDetails((prev) => [...prev, createEmptyDetail()]);
  }

  function removeDetail(index) {
    if (details.length === 1) {
      Swal.fire('Perhatian', 'Minimal harus ada satu test case.', 'warning');
      return;
    }
    setDetails((prev) => prev.filter((_, i) => i !== index));
  }

  function getModuleNameForRow(item) {
    if (item.module_id) {
      const mod = modules.find((m) => String(getId('module', m)) === String(item.module_id));
      return getName('module', mod);
    }
    return item.module_name_manual || '';
  }

  // ---------- FITUR: pilih dari master / manual ----------
  function handleFeatureSelect(index, value) {
    if (value === 'MANUAL') {
      // nama tetap dipertahankan supaya bisa diedit sebagai teks manual
      updateDetail(index, { feature_id: '' });
      return;
    }
    const feat = features.find((f) => String(getId('feature', f)) === String(value));
    updateDetail(index, { feature_id: value, feature_name_manual: getName('feature', feat) });
  }

  // ---------- SCENARIO: pilih dari master / manual (+ auto isi steps) ----------
  async function handleScenarioSelect(index, value) {
    const row = details[index];

    if (value === 'MANUAL') {
      updateDetail(index, { scenario_id: '' });
      return;
    }

    const scen = scenarios.find((s) => String(getId('scenario', s)) === String(value));
    updateDetail(index, { scenario_id: value, scenario_name: getName('scenario', scen) });

    try {
      setLoadingStepsRow(row.uid);
      const steps = await fetchOptions(`/scenarios/${value}/steps/options`);
      const { testSteps, expected } = stepsToText(steps);

      if (!testSteps) {
        Swal.fire('Info', 'Scenario ini belum punya step di master. Isi Test Steps secara manual.', 'info');
        return;
      }

      const hasContent = row.test_steps.trim() || row.expected_result.trim();
      const isSame = row.test_steps.trim() === testSteps.trim() && row.expected_result.trim() === expected.trim();

      if (hasContent && !isSame) {
        const confirm = await Swal.fire({
          icon: 'question',
          title: 'Ganti Test Steps?',
          text: 'Test Steps / Expected Result di baris ini sudah terisi. Ganti dengan isi dari master scenario?',
          showCancelButton: true,
          confirmButtonText: 'Ya, ganti',
          cancelButtonText: 'Tetap pakai yang lama',
          confirmButtonColor: '#e11d48',
        });
        if (!confirm.isConfirmed) return;
      }

      updateDetailByUid(row.uid, { test_steps: testSteps, expected_result: expected });
    } catch (error) {
      Swal.fire('Gagal memuat steps', error.message, 'error');
    } finally {
      setLoadingStepsRow(null);
    }
  }

  // =========================================
  // VALIDASI
  // =========================================

  function validateForm() {
    if (!form.customer_id) return 'Company wajib dipilih.';
    if (!form.project_id) return 'Project wajib dipilih.';
    if (!form.pic_employee_id) return 'PIC wajib dipilih.';
    if (!form.document_date) return 'Tanggal dokumen wajib diisi.';

    for (let i = 0; i < details.length; i++) {
      const item = details[i];
      const row = i + 1;
      if (!getModuleNameForRow(item).trim()) return `Module / Menu pada baris ${row} wajib diisi.`;
      if (!item.feature_name_manual.trim()) return `Fitur pada baris ${row} wajib diisi.`;
      if (!item.scenario_name.trim()) return `Test Scenario pada baris ${row} wajib diisi.`;
      if (!item.test_steps.trim()) return `Test Steps pada baris ${row} wajib diisi.`;
    }
    return '';
  }

  // =========================================
  // SIMPAN
  // =========================================

  async function saveUAT(saveAsDraft = true) {
    const validation = validateForm();
    if (validation) {
      Swal.fire('Data belum lengkap', validation, 'warning');
      return;
    }

    const selectedCustomer = customers.find((x) => String(getId('customer', x)) === String(form.customer_id));
    const selectedProject = projects.find((x) => String(getId('project', x)) === String(form.project_id));
    const selectedPIC = employees.find((x) => String(getId('employee', x)) === String(form.pic_employee_id));

    const payload = {
      ...form,
      customer_id: Number(form.customer_id),
      project_id: Number(form.project_id),
      pic_employee_id: Number(form.pic_employee_id),
      customer_name: getName('customer', selectedCustomer),
      project_name: getName('project', selectedProject),
      pic_name: getName('employee', selectedPIC),
      status: saveAsDraft ? 'DRAFT' : 'IN_PROGRESS',
      details: details.map((item, index) => ({
        line_no: index + 1,
        module_id: item.module_id ? Number(item.module_id) : null,
        module_name_manual: item.module_id ? null : item.module_name_manual.trim(),
        module_name_snapshot: getModuleNameForRow(item).trim(),
        // feature_name_manual selalu berisi nama fitur (snapshot), feature_id terisi jika dari master
        feature_id: item.feature_id ? Number(item.feature_id) : null,
        feature_name_manual: item.feature_name_manual.trim(),
        // scenario_name_snapshot selalu berisi nama scenario, scenario_id terisi jika dari master
        scenario_id: item.scenario_id ? Number(item.scenario_id) : null,
        scenario_name_snapshot: item.scenario_name.trim(),
        test_steps_snapshot: item.test_steps.trim(),
        expected_result: item.expected_result.trim() || null,
        remark: item.remark.trim() || null,
        status: 'OPEN',
      })),
    };

    const confirmation = await Swal.fire({
      title: saveAsDraft ? 'Simpan Draft UAT?' : 'Submit UAT?',
      text: saveAsDraft ? 'Dokumen akan disimpan sebagai draft.' : 'Dokumen akan masuk ke proses testing.',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: saveAsDraft ? 'Save Draft' : 'Submit UAT',
      cancelButtonText: 'Batal',
      confirmButtonColor: '#e11d48',
    });
    if (!confirmation.isConfirmed) return;

    try {
      setSaving(true);
      const response = await fetch(`${API}/uat`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const text = await response.text();
      let json = {};
      try {
        json = text ? JSON.parse(text) : {};
      } catch {
        throw new Error('Response server bukan JSON yang valid. Periksa log backend.');
      }

      if (!response.ok || json.success === false) {
        throw new Error(json.message || json.error || `Gagal menyimpan dokumen UAT (HTTP ${response.status}).`);
      }

      await Swal.fire({
        icon: 'success',
        title: 'Berhasil',
        text: saveAsDraft ? 'Draft UAT berhasil disimpan.' : 'UAT berhasil disubmit.',
        confirmButtonColor: '#e11d48',
      });
      navigate('/dashboard');
    } catch (error) {
      Swal.fire('Gagal menyimpan', error.message, 'error');
    } finally {
      setSaving(false);
    }
  }

  // =========================================
  // STYLES
  // =========================================

  
const headerSelect =
  'w-full min-w-0 max-w-none bg-transparent px-2 py-1.5 text-sm text-slate-800 outline-none focus:bg-rose-50 disabled:cursor-not-allowed disabled:text-slate-400';

const cell = 'border border-slate-300 align-top';

const cellInput =
  'block box-border w-full min-w-0 min-h-[88px] resize-y bg-transparent px-2 py-2 text-sm leading-5 text-slate-800 outline-none placeholder:text-slate-400 focus:bg-rose-50';

const cellSelect =
  'block box-border w-full min-w-0 bg-transparent px-2 py-2 text-sm text-slate-700 outline-none focus:bg-rose-50 disabled:cursor-not-allowed disabled:text-slate-400';

const manualInput =
  'block box-border w-full min-w-0 min-h-[56px] resize-y border-t border-dashed border-slate-300 bg-transparent px-2 py-2 text-sm leading-5 text-slate-800 outline-none placeholder:text-slate-400 focus:bg-rose-50';

const th =
  'border border-slate-300 bg-slate-100 px-2 py-3 text-center text-xs font-bold text-slate-800';

  const infoRows = [
    {
      label: 'Company Name',
      content: (
        <select
          name="customer_id"
          value={form.customer_id}
          onChange={handleHeaderChange}
          disabled={loadingMaster}
          className={headerSelect}
        >
          <option value="">-- Select Company --</option>
          {customers.map((item) => (
            <option key={getId('customer', item)} value={getId('customer', item)}>
              {getName('customer', item)}
            </option>
          ))}
        </select>
      ),
    },
    {
      label: 'Project Name',
      content: (
        <select
          name="project_id"
          value={form.project_id}
          onChange={handleHeaderChange}
          disabled={!form.customer_id || loadingMaster}
          className={headerSelect}
        >
          <option value="">{form.customer_id ? '-- Select Project --' : '-- Select Company First --'}</option>
          {filteredProjects.map((item) => (
            <option key={getId('project', item)} value={getId('project', item)}>
              {getName('project', item)}
            </option>
          ))}
        </select>
      ),
    },
    {
      label: 'PIC',
      content: (
        <select
          name="pic_employee_id"
          value={form.pic_employee_id}
          onChange={handleHeaderChange}
          disabled={loadingMaster}
          className={headerSelect}
        >
          <option value="">-- Select PIC --</option>
          {employees.map((item) => (
            <option key={getId('employee', item)} value={getId('employee', item)}>
              {getName('employee', item)}
            </option>
          ))}
        </select>
      ),
    },
    {
      label: 'Document Date',
      content: (
        <div className="flex items-center gap-3">
          <input
            type="date"
            name="document_date"
            value={form.document_date}
            onChange={handleHeaderChange}
            className="bg-transparent px-1 py-0.5 text-[15px] text-slate-800 outline-none focus:bg-rose-50"
          />
          <span className="hidden text-xs text-slate-400 sm:inline">({formatDateID(form.document_date)})</span>
        </div>
      ),
    },
  ];

  // =========================================
  // RENDER
  // =========================================

  return (
    <div className="space-y-5 pb-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2 text-sm font-semibold text-rose-600 hover:text-rose-700"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </Link>
        <span className="rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700">{title}</span>
      </div>

      {loadingMaster && (
        <div className="flex items-center gap-2 rounded-xl bg-blue-50 p-4 text-sm text-blue-700">
          <LoaderCircle size={18} className="animate-spin" />
          Loading master data...
        </div>
      )}

      {masterError && (
        <div className="flex items-start justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          <p>{masterError}</p>
          <button type="button" onClick={loadMaster} className="flex shrink-0 items-center gap-1 font-semibold">
            <RefreshCw size={15} />
            Retry
          </button>
        </div>
      )}

      {/* ===== LEMBAR UAT (mirip template Excel) ===== */}
      <div className="w-full max-w-full overflow-x-auto rounded-lg bg-white shadow-sm">
       <div className="min-w-[1660px]">
          {/* HEADER DOKUMEN */}
          <div className="grid grid-cols-[minmax(0,1fr)_240px] border border-slate-300">
            <div>
              <div className="border-b border-slate-800 px-2 py-1.5">
                <h1 className="text-xl font-bold text-slate-900">Documentation User Acceptance Test (UAT)</h1>
              </div>

              {infoRows.map((row) => (
                <div
                  key={row.label}
                 className="grid grid-cols-[160px_14px_minmax(0,1fr)] items-center border-b border-slate-200 px-3 py-2 last:border-b-0"
                >
                  <span className="text-[15px] text-slate-800">{row.label}</span>
                  <span className="text-[15px] text-slate-800">:</span>
                  {row.content}
                </div>
              ))}
            </div>

            <div className="flex items-center justify-center border-l border-slate-800 p-3">
              <img src={logoDoit} alt="PT. Digital Optima Integra" className="max-h-28 w-auto object-contain" />
            </div>
          </div>

          {/* Spacer baris kosong seperti di Excel */}
          <div className="h-5 border-x border-slate-800" />

          {/* TABEL TEST CASE */}
          <table className="w-[1660px] table-fixed border-collapse">
           <colgroup>
              <col style={{ width: '50px' }} />
              <col style={{ width: '180px' }} />
              <col style={{ width: '180px' }} />
              <col style={{ width: '210px' }} />
              <col style={{ width: '260px' }} />
              <col style={{ width: '230px' }} />
              <col style={{ width: '80px' }} />
              <col style={{ width: '130px' }} />
              <col style={{ width: '125px' }} />
              <col style={{ width: '170px' }} />
              <col style={{ width: '45px' }} />
            </colgroup>
            <thead>
              <tr>
                <th className={th}>No</th>
                <th className={th}>Module / Menu</th>
                <th className={th}>Fitur</th>
                <th className={th}>Test Scenario</th>
                <th className={th}>Test Steps</th>
                <th className={th}>Expected Result</th>
                <th className={th}>Status</th>
                <th className={th}>Testing By</th>
                <th className={th}>Date</th>
                <th className={th}>Remark</th>
                <th className={th} aria-label="Aksi" />
              </tr>
            </thead>
            <tbody>
              {details.map((item, index) => {
                const stepsLoading = loadingStepsRow === item.uid;
                return (
                  <tr key={item.uid}>
                    <td className={`${cell} px-2 py-1.5 text-center text-sm`}>{index + 1}</td>

                    {/* MODULE dari mst_module (per project) */}
                    <td className={cell}>
                      <select
                        value={item.module_id || 'MANUAL'}
                        onChange={(e) => {
                          const v = e.target.value;
                          updateDetail(
                            index,
                            v === 'MANUAL' ? { module_id: '' } : { module_id: v, module_name_manual: '' }
                          );
                        }}
                        disabled={!form.project_id}
                        className={cellSelect}
                        title={!form.project_id ? 'Pilih Project dulu' : undefined}
                        aria-label={`Module baris ${index + 1}`}
                      >
                        <option value="MANUAL">{form.project_id ? '+ Input manual' : 'Pilih Project dulu'}</option>
                        {filteredModules.map((mod) => (
                          <option key={getId('module', mod)} value={getId('module', mod)}>
                            {getName('module', mod)}
                          </option>
                        ))}
                      </select>
                      {!item.module_id && form.project_id && (
                        <input
                          type="text"
                          value={item.module_name_manual}
                          onChange={(e) => updateDetail(index, { module_name_manual: e.target.value })}
                          placeholder="Nama module..."
                          className={manualInput}
                        />
                      )}
                    </td>

                    {/* FITUR dari mst_feature (umum) */}
                    <td className={cell}>
                      <select
                        value={item.feature_id || 'MANUAL'}
                        onChange={(e) => handleFeatureSelect(index, e.target.value)}
                        className={cellSelect}
                        aria-label={`Fitur baris ${index + 1}`}
                      >
                        <option value="MANUAL">+ Input manual</option>
                        {features.map((feat) => (
                          <option key={getId('feature', feat)} value={getId('feature', feat)}>
                            {getName('feature', feat)}
                          </option>
                        ))}
                      </select>
                      {!item.feature_id && (
                        <textarea
                          rows={2}
                          value={item.feature_name_manual}
                          onChange={(e) => updateDetail(index, { feature_name_manual: e.target.value })}
                          placeholder="Nama fitur..."
                          className={manualInput}
                        />
                      )}
                    </td>

                    {/* TEST SCENARIO dari mst_test_scenario (umum) -> auto isi steps */}
                    <td className={cell}>
                      <select
                        value={item.scenario_id || 'MANUAL'}
                        onChange={(e) => handleScenarioSelect(index, e.target.value)}
                        disabled={stepsLoading}
                        className={cellSelect}
                        aria-label={`Test scenario baris ${index + 1}`}
                      >
                        <option value="MANUAL">+ Input manual</option>
                        {scenarios.map((scen) => (
                          <option key={getId('scenario', scen)} value={getId('scenario', scen)}>
                            {getName('scenario', scen)}
                          </option>
                        ))}
                      </select>
                      {!item.scenario_id && (
                        <textarea
                          rows={2}
                          value={item.scenario_name}
                          onChange={(e) => updateDetail(index, { scenario_name: e.target.value })}
                          placeholder="Test scenario..."
                          className={manualInput}
                        />
                      )}
                    </td>

                    {/* TEST STEPS (terisi otomatis dari master, tetap bisa diedit) */}
                    <td className={cell}>
                      {stepsLoading && (
                        <div className="flex items-center gap-1.5 px-2 pt-1.5 text-xs text-slate-400">
                          <LoaderCircle size={13} className="animate-spin" />
                          Memuat steps...
                        </div>
                      )}
                      <textarea
                        rows={3}
                        value={item.test_steps}
                        onChange={(e) => updateDetail(index, { test_steps: e.target.value })}
                        placeholder={'1. Buka halaman login\n2. Isi username & password\n3. Klik Login'}
                        className={cellInput}
                      />
                    </td>

                    {/* EXPECTED RESULT */}
                    <td className={cell}>
                      <textarea
                        rows={3}
                        value={item.expected_result}
                        onChange={(e) => updateDetail(index, { expected_result: e.target.value })}
                        placeholder="Hasil yang diharapkan..."
                        className={cellInput}
                      />
                    </td>

                    <td className={`${cell} px-2 py-1.5 text-center`}>
                      <span className="inline-block rounded bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">
                        OPEN
                      </span>
                    </td>

                    <td className={`${cell} px-2 py-3 text-sm text-slate-700 leading-5`}>
                    {formatDateID(form.document_date)}
                    </td>

                    <td className={`${cell} px-2 py-1.5 text-sm text-slate-700`}>
                      {formatDateID(form.document_date)}
                    </td>

                    <td className={cell}>
                      <textarea
                        rows={2}
                        value={item.remark}
                        onChange={(e) => updateDetail(index, { remark: e.target.value })}
                        placeholder="Remark..."
                        className={cellInput}
                      />
                    </td>

                    <td className={`${cell} text-center`}>
                      <button
                        type="button"
                        onClick={() => removeDetail(index)}
                        className="mt-1 rounded p-1.5 text-red-500 hover:bg-red-50"
                        title="Hapus baris"
                        aria-label={`Hapus baris ${index + 1}`}
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <button
            type="button"
            onClick={addDetail}
            className="flex w-full items-center justify-center gap-2 border border-t-0 border-dashed border-slate-400 py-2.5 text-sm font-semibold text-rose-600 hover:bg-rose-50"
          >
            <Plus size={16} />
            Tambah Baris Test Case
          </button>
        </div>
      </div>

      {/* NOTES */}
      <div className="rounded-lg border border-slate-200 bg-white p-4">
        <label className="mb-2 block text-sm font-semibold text-slate-700">Notes</label>
        <textarea
          name="notes"
          rows={2}
          value={form.notes}
          onChange={handleHeaderChange}
          placeholder="Catatan dokumen UAT (opsional)..."
          className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-100"
        />
      </div>

      {/* ACTIONS */}
      <div className="flex flex-wrap justify-end gap-3">
        <button
          type="button"
          onClick={() => navigate('/dashboard')}
          disabled={saving}
          className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={() => saveUAT(true)}
          disabled={saving || loadingMaster}
          className="flex items-center gap-2 rounded-xl border border-rose-200 bg-white px-5 py-3 text-sm font-semibold text-rose-600 hover:bg-rose-50 disabled:opacity-50"
        >
          {saving ? <LoaderCircle size={17} className="animate-spin" /> : <Save size={17} />}
          Save Draft
        </button>
        <button
          type="button"
          onClick={() => saveUAT(false)}
          disabled={saving || loadingMaster}
          className="flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-rose-700 disabled:opacity-50"
        >
          {saving ? <LoaderCircle size={17} className="animate-spin" /> : <Send size={17} />}
          Submit UAT
        </button>
      </div>
    </div>
  );
}