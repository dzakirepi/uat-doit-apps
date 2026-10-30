import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Plus,
  Trash2,
  Save,
  Send,
  ClipboardCheck,
  FileText,
  LoaderCircle,
  RefreshCw,
} from 'lucide-react';
import Swal from 'sweetalert2';
import { useAuth } from '../context/AuthContext';

const API = (import.meta.env.VITE_API_URL || 'http://localhost:2766/api').replace(/\/$/, '');

// Gunakan tanggal lokal browser, bukan UTC, agar tidak bergeser sehari.
function getTodayLocal() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// Normalisasi response API
function getItems(json) {
  if (Array.isArray(json)) return json;
  const candidates = [
    json?.data,
    json?.data?.items,
    json?.data?.rows,
    json?.items,
    json?.rows,
  ];
  return candidates.find(Array.isArray) || [];
}

// Mengambil ID dan nama dari berbagai kemungkinan field
function getOptionId(item) {
  return (
    item.id ??
    item.customer_id ??
    item.project_id ??
    item.employee_id ??
    item.module_id ??
    item.id_employee ??
    item.id_module
  );
}

function getOptionName(item) {
  return (
    item.name ??
    item.customer_name ??
    item.project_name ??
    item.employee_name ??
    item.full_name ??
    item.nama ??
    item.module_name ??
    item.name_module ??
    item.feature_name ??
    item.title ??
    ''
  );
}

// Format baris detail UAT
function createEmptyDetail(lineNo = 1) {
  return {
    line_no: lineNo,
    module_id: '',
    module_name_manual: '',
    feature_id: '',
    feature_name_manual: '',
    scenario_id: '',
    scenario_name: '',
    test_steps: '',
    expected_result: '',
  };
}

export default function UATForm() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();

  const isExternal = /\/external(?:\/|$)/i.test(location.pathname);
  const title = isExternal ? 'External UAT' : 'Internal UAT';
  const today = getTodayLocal();

  // =========================================
  // STATE HEADER
  // =========================================

  const [form, setForm] = useState({
    uat_type: isExternal ? 'EXTERNAL' : 'INTERNAL',
    customer_id: '',
    project_id: '',
    pic_employee_id: '',
    document_date: today,
    notes: '',
  });

  // =========================================
  // STATE MASTER DATA
  // =========================================

  const [customers, setCustomers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [modules, setModules] = useState([]);

  const [loadingMaster, setLoadingMaster] = useState(true);
  const [masterError, setMasterError] = useState('');

  // =========================================
  // STATE DETAIL
  // =========================================

  const [details, setDetails] = useState([
    createEmptyDetail(1),
  ]);

  const [saving, setSaving] = useState(false);

  // =========================================
  // USER LOGIN
  // =========================================

  const testingBy =
    user?.employee_name ||
    user?.name ||
    user?.username ||
    'User';

  // =========================================
  // LOAD MASTER DATA
  // =========================================

  async function fetchOptions(endpoint) {
    const response = await fetch(`${API}${endpoint}`, {
      credentials: 'include',
    });

    if (!response.ok) {
      throw new Error(`Gagal mengambil data ${endpoint}`);
    }

    const json = await response.json();
    return getItems(json);
  }

  async function loadMaster() {
    setLoadingMaster(true);
    setMasterError('');

    try {
      const results = await Promise.allSettled([
        fetchOptions('/customers/options'),
        fetchOptions('/projects/options'),
        fetchOptions('/employees'),
        fetchOptions('/modules'),
      ]);

      const [customerResult, projectResult, employeeResult, moduleResult] =
        results;

      const failed = [];

      if (customerResult.status === 'fulfilled') {
        setCustomers(customerResult.value);
      } else {
        failed.push('Customer');
      }

      if (projectResult.status === 'fulfilled') {
        setProjects(projectResult.value);
      } else {
        failed.push('Project');
      }

      if (employeeResult.status === 'fulfilled') {
        setEmployees(employeeResult.value);
      } else {
        failed.push('Employee');
      }

      if (moduleResult.status === 'fulfilled') {
        setModules(moduleResult.value);
      } else {
        failed.push('Module');
      }

      if (failed.length) {
        setMasterError(
          `Sebagian master data tidak berhasil dimuat: ${failed.join(', ')}. Periksa API dan permission.`
        );
      }
    } catch (error) {
      setMasterError(error.message);
    } finally {
      setLoadingMaster(false);
    }
  }

  useEffect(() => {
    loadMaster();
  }, []);

  // =========================================
  // FILTER PROJECT BERDASARKAN CUSTOMER
  // =========================================

  const filteredProjects = useMemo(() => {
    if (!form.customer_id) return [];

    return projects.filter((project) => {
      const projectCustomer =
        project.customer_id ??
        project.customerId ??
        project.id_customer;

      // Jika API project belum mengirim customer_id, tampilkan opsi project.
      // Validasi relasi Customer-Project tetap wajib dilakukan di backend.
      if (projectCustomer == null) return true;
      return String(projectCustomer) === String(form.customer_id);
    });
  }, [projects, form.customer_id]);

  // =========================================
  // HANDLE HEADER
  // =========================================

  function handleHeaderChange(e) {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
      ...(name === 'customer_id' ? { project_id: '' } : {}),
    }));
}

  // =========================================
  // HANDLE DETAIL
  // =========================================

  function handleDetailChange(index, field, value) {
    setDetails((prev) =>
      prev.map((item, i) =>
        i === index
          ? {
              ...item,
              [field]: value,
            }
          : item
      )
    );
  }

  function addDetail() {
    setDetails((prev) => [
      ...prev,
      createEmptyDetail(prev.length + 1),
    ]);
  }

  function removeDetail(index) {
    if (details.length === 1) {
      Swal.fire(
        'Perhatian',
        'Minimal harus ada satu test case.',
        'warning'
      );
      return;
    }

    setDetails((prev) =>
      prev
        .filter((_, i) => i !== index)
        .map((item, i) => ({
          ...item,
          line_no: i + 1,
        }))
    );
  }

  // =========================================
  // VALIDASI FORM
  // =========================================

  function validateForm() {
    if (!form.customer_id) {
      return 'Customer wajib dipilih.';
    }

    if (!form.project_id) {
      return 'Project wajib dipilih.';
    }

    if (!form.pic_employee_id) {
      return 'PIC wajib dipilih.';
    }

    if (!form.document_date) {
      return 'Tanggal dokumen wajib diisi.';
    }

    for (let i = 0; i < details.length; i++) {
      const item = details[i];

      const selectedModule = modules.find(
        (module) => String(getOptionId(module)) === String(item.module_id)
      );
      const moduleName = item.module_id
        ? getOptionName(selectedModule || {})
        : (item.module_name_manual || '');

      if (!moduleName?.trim()) {
        return `Module pada baris ${i + 1} wajib diisi.`;
      }

      if (!(item.feature_name_manual || '').trim()) {
        return `Feature pada baris ${i + 1} wajib diisi.`;
      }

      if (!(item.scenario_name || '').trim()) {
        return `Test Scenario pada baris ${i + 1} wajib diisi.`;
      }

      if (!(item.test_steps || '').trim()) {
        return `Test Steps pada baris ${i + 1} wajib diisi.`;
      }
    }

    return '';
  }

  // =========================================
  // SIMPAN UAT
  // =========================================

  async function saveUAT(saveAsDraft = true) {
    const validation = validateForm();

    if (validation) {
      Swal.fire('Data belum lengkap', validation, 'warning');
      return;
    }

    const selectedCustomer = customers.find(
      (item) =>
        String(getOptionId(item)) === String(form.customer_id)
    );

    const selectedProject = projects.find(
      (item) =>
        String(getOptionId(item)) === String(form.project_id)
    );

    const selectedPIC = employees.find(
      (item) =>
        String(getOptionId(item)) === String(form.pic_employee_id)
    );

    const payload = {
      ...form,

      customer_id: Number(form.customer_id),
      project_id: Number(form.project_id),
      pic_employee_id: Number(form.pic_employee_id),

      customer_name: getOptionName(selectedCustomer),
      project_name: getOptionName(selectedProject),
      pic_name: getOptionName(selectedPIC),

      status: saveAsDraft ? 'DRAFT' : 'IN_PROGRESS',

      details: details.map((item, index) => ({
        line_no: index + 1,

        module_id: item.module_id
          ? Number(item.module_id)
          : null,

        module_name_manual: item.module_id
          ? null
          : item.module_name_manual.trim(),

        feature_id: item.feature_id
          ? Number(item.feature_id)
          : null,

        feature_name_manual: (item.feature_name_manual || '').trim(),

        scenario_id: item.scenario_id
          ? Number(item.scenario_id)
          : null,

        scenario_name_snapshot: (item.scenario_name || '').trim(),

        test_steps_snapshot: (item.test_steps || '').trim(),

        expected_result: (item.expected_result || '').trim() || null,

        status: 'OPEN',
      })),
    };

    const confirmation = await Swal.fire({
      title: saveAsDraft ? 'Simpan Draft UAT?' : 'Submit UAT?',
      text: saveAsDraft
        ? 'Dokumen akan disimpan sebagai draft.'
        : 'Dokumen akan masuk ke proses testing.',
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
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const responseText = await response.text();
      let json = {};

      try {
        json = responseText ? JSON.parse(responseText) : {};
      } catch {
        throw new Error('Response server bukan JSON yang valid. Periksa log backend.');
      }

      if (!response.ok || json.success === false) {
        throw new Error(
          json.message || json.error || `Gagal menyimpan dokumen UAT (HTTP ${response.status}).`
        );
      }

      await Swal.fire({
        icon: 'success',
        title: 'Berhasil',
        text: saveAsDraft
          ? 'Draft UAT berhasil disimpan.'
          : 'UAT berhasil disubmit.',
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
  // REUSABLE INPUT CLASS
  // =========================================

  const inputClass =
    'w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-rose-400 focus:ring-2 focus:ring-rose-100';

  const labelClass =
    'mb-2 block text-sm font-semibold text-slate-700';

  // =========================================
  // RENDER
  // =========================================

  return (
    <div className="space-y-6 pb-10">

      {/* PAGE HEADER */}

      <div>
        <Link
          to="/dashboard"
          className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-rose-600 hover:text-rose-700"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </Link>

        <div className="flex flex-wrap items-center gap-3">
          <div className="rounded-xl bg-rose-50 p-3 text-rose-600">
            {isExternal ? (
              <FileText size={25} />
            ) : (
              <ClipboardCheck size={25} />
            )}
          </div>

          <div>
            <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
              Documentation User Acceptance Test (UAT)
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Create {title}
            </p>
          </div>
        </div>
      </div>

      {/* MASTER LOADING */}

      {loadingMaster && (
        <div className="flex items-center gap-2 rounded-xl bg-blue-50 p-4 text-sm text-blue-700">
          <LoaderCircle size={18} className="animate-spin" />
          Loading master data...
        </div>
      )}

      {masterError && (
        <div className="flex items-start justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          <p>{masterError}</p>

          <button
            type="button"
            onClick={loadMaster}
            className="flex shrink-0 items-center gap-1 font-semibold"
          >
            <RefreshCw size={15} />
            Retry
          </button>
        </div>
      )}

      {/* DOCUMENT INFORMATION */}

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

        <div className="mb-6 border-b border-slate-100 pb-4">
          <h2 className="text-lg font-bold text-slate-800">
            Document Information
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Informasi utama dokumen UAT.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">

          {/* UAT TYPE */}

          <div>
            <label className={labelClass}>UAT Type</label>

            <input
              value={title}
              disabled
              className={`${inputClass} bg-slate-50`}
            />
          </div>

          {/* DOCUMENT DATE */}

          <div>
            <label className={labelClass}>Document Date</label>

            <input
              type="date"
              name="document_date"
              value={form.document_date}
              onChange={handleHeaderChange}
              className={inputClass}
            />
          </div>

          {/* CUSTOMER */}

          <div>
            <label className={labelClass}>
              Customer <span className="text-red-500">*</span>
            </label>

            <select
              name="customer_id"
              value={form.customer_id}
              onChange={handleHeaderChange}
              className={inputClass}
              disabled={loadingMaster}
            >
              <option value="">-- Select Customer --</option>

              {customers.map((item) => (
                <option
                  key={getOptionId(item)}
                  value={getOptionId(item)}
                >
                  {getOptionName(item)}
                </option>
              ))}
            </select>
          </div>

          {/* PROJECT */}

          <div>
            <label className={labelClass}>
              Project <span className="text-red-500">*</span>
            </label>

            <select
              name="project_id"
              value={form.project_id}
              onChange={handleHeaderChange}
              className={inputClass}
              disabled={!form.customer_id || loadingMaster}
            >
              <option value="">
                {form.customer_id
                  ? '-- Select Project --'
                  : '-- Select Customer First --'}
              </option>

              {filteredProjects.map((item) => (
                <option
                  key={getOptionId(item)}
                  value={getOptionId(item)}
                >
                  {getOptionName(item)}
                </option>
              ))}
            </select>

            {form.customer_id && filteredProjects.length === 0 && (
              <p className="mt-1 text-xs text-amber-600">
                Tidak ada project untuk customer ini. Periksa relasi customer-project pada API.
              </p>
            )}
          </div>

          {/* PIC */}

          <div>
            <label className={labelClass}>
              PIC <span className="text-red-500">*</span>
            </label>

            <select
              name="pic_employee_id"
              value={form.pic_employee_id}
              onChange={handleHeaderChange}
              className={inputClass}
              disabled={loadingMaster}
            >
              <option value="">-- Select PIC --</option>

              {employees.map((item) => (
                <option
                  key={getOptionId(item)}
                  value={getOptionId(item)}
                >
                  {getOptionName(item)}
                </option>
              ))}
            </select>
          </div>

          {/* TESTING BY */}

          <div>
            <label className={labelClass}>Created / Testing By</label>

            <input
              value={testingBy}
              disabled
              className={`${inputClass} bg-slate-50`}
            />

            <p className="mt-1 text-xs text-slate-400">
              Mengikuti user yang sedang login.
            </p>
          </div>

          {/* NOTES */}

          <div className="md:col-span-2">
            <label className={labelClass}>Notes</label>

            <textarea
              name="notes"
              rows={3}
              value={form.notes}
              onChange={handleHeaderChange}
              placeholder="Masukkan catatan dokumen UAT..."
              className={inputClass}
            />
          </div>

        </div>
      </section>

      {/* DETAIL TEST CASE */}

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-6">

          <div>
            <h2 className="text-lg font-bold text-slate-800">
              UAT Test Case Details
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Tambahkan module, feature, scenario, dan langkah pengujian.
            </p>
          </div>

          <button
            type="button"
            onClick={addDetail}
            className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700"
          >
            <Plus size={17} />
            Add Test Case
          </button>

        </div>
        <div className="space-y-5 p-5">

          {details.map((item, index) => (

            <div
              key={index}
              className="rounded-xl border border-slate-200 bg-slate-50/70 p-5"
            >

              {/* DETAIL HEADER */}

              <div className="mb-5 flex items-center justify-between">

                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-rose-100 text-sm font-bold text-rose-700">
                    {index + 1}
                  </span>

                  <div>
                    <h3 className="font-bold text-slate-800">
                      Test Case #{index + 1}
                    </h3>

                    <p className="text-xs text-slate-500">
                      Status: OPEN
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => removeDetail(index)}
                  className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                  title="Hapus baris"
                >
                  <Trash2 size={18} />
                </button>

              </div>

              <div className="grid gap-5 md:grid-cols-2">

                {/* MODULE */}

                <div>
                  <label className={labelClass}>
                    Module / Menu
                  </label>

                  <select
                    value={item.module_id ? item.module_id : 'MANUAL'}
                    onChange={(e) => {
                      const value = e.target.value;

                      handleDetailChange(
                        index,
                        'module_id',
                        value === 'MANUAL' ? '' : value
                      );

                      if (value !== 'MANUAL') {
                        handleDetailChange(
                          index,
                          'module_name_manual',
                          ''
                        );
                      }
                    }}
                    className={inputClass}
                  >
                    <option value="MANUAL">
                      + Input Module Manual
                    </option>

                    {modules.map((module) => (
                      <option
                        key={getOptionId(module)}
                        value={getOptionId(module)}
                      >
                        {getOptionName(module)}
                      </option>
                    ))}
                  </select>

                  {!item.module_id && (
                    <input
                      type="text"
                      value={item.module_name_manual}
                      onChange={(e) =>
                        handleDetailChange(
                          index,
                          'module_name_manual',
                          e.target.value
                        )
                      }
                      placeholder="Masukkan nama module..."
                      className={`${inputClass} mt-3`}
                    />
                  )}
                </div>

                {/* FEATURE */}

                <div>
                  <label className={labelClass}>
                    Feature
                  </label>

                  <input
                    type="text"
                    value={item.feature_name_manual}
                    onChange={(e) =>
                      handleDetailChange(
                        index,
                        'feature_name_manual',
                        e.target.value
                      )
                    }
                    placeholder="Masukkan nama feature..."
                    className={inputClass}
                  />
                </div>

                {/* SCENARIO */}

                <div className="md:col-span-2">
                  <label className={labelClass}>
                    Test Scenario
                  </label>

                  <textarea
                    rows={2}
                    value={item.scenario_name}
                    onChange={(e) =>
                      handleDetailChange(
                        index,
                        'scenario_name',
                        e.target.value
                      )
                    }
                    placeholder="Masukkan test scenario..."
                    className={inputClass}
                  />
                </div>

                {/* TEST STEPS */}

                <div className="md:col-span-2">
                  <label className={labelClass}>
                    Test Steps
                  </label>

                  <textarea
                    rows={4}
                    value={item.test_steps}
                    onChange={(e) =>
                      handleDetailChange(
                        index,
                        'test_steps',
                        e.target.value
                      )
                    }
                    placeholder="1. Buka halaman login&#10;2. Masukkan username&#10;3. Masukkan password&#10;4. Klik Login"
                    className={inputClass}
                  />
                </div>

                {/* EXPECTED RESULT */}

                <div className="md:col-span-2">
                  <label className={labelClass}>
                    Expected Result
                  </label>

                  <textarea
                    rows={3}
                    value={item.expected_result}
                    onChange={(e) =>
                      handleDetailChange(
                        index,
                        'expected_result',
                        e.target.value
                      )
                    }
                    placeholder="Masukkan hasil yang diharapkan..."
                    className={inputClass}
                  />
                </div>

              </div>

            </div>

          ))}

        </div>

        {/* ADD ROW BOTTOM */}

        <div className="border-t border-slate-100 bg-slate-50 p-4">
          <button
            type="button"
            onClick={addDetail}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-rose-300 bg-white py-3 text-sm font-semibold text-rose-600 hover:bg-rose-50"
          >
            <Plus size={17} />
            Add Another Test Case
          </button>
        </div>

      </section>
      {/* ACTION BUTTONS */}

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
          {saving ? (
            <LoaderCircle size={17} className="animate-spin" />
          ) : (
            <Save size={17} />
          )}

          Save Draft
        </button>

        <button
          type="button"
          onClick={() => saveUAT(false)}
          disabled={saving || loadingMaster}
          className="flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-rose-700 disabled:opacity-50"
        >
          {saving ? (
            <LoaderCircle size={17} className="animate-spin" />
          ) : (
            <Send size={17} />
          )}

          Submit UAT
        </button>

      </div>

    </div>
  );
}