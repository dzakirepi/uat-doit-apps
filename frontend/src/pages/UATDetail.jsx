import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  RefreshCw,
  FileText,
  ClipboardCheck,
  Pencil,
  Trash2,
  PlayCircle,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Send,
  ShieldCheck,
  Clock3,
  UserRound,
  CalendarDays,
  Building2,
  FolderKanban,
  X,
  History,
  MessageSquare,
  Loader2,
  Printer,
  Plus,
  PenLine,
} from 'lucide-react';
import Swal from 'sweetalert2';

// Sesuaikan path dengan lokasi asset di project kamu
import logoDoit from '../assets/logo-doit.png';
// Stempel APPROVED: tampil di semua kolom pengesahan setelah dokumen APPROVED
import stampApproved from '../assets/stamp-approved.png';

// ============================================
// API CONFIG
// ============================================

const API_URL =
  import.meta.env.VITE_API_URL ||
  'http://localhost:2766/api';

// ============================================
// STATUS CONFIG
// ============================================

const DOCUMENT_STATUS = {
  DRAFT: {
    label: 'Draft',
    className: 'bg-slate-100 text-slate-700',
  },
  IN_PROGRESS: {
    label: 'In Progress',
    className: 'bg-blue-100 text-blue-700',
  },
  WAITING_APPROVAL: {
    label: 'Waiting Approval',
    className: 'bg-amber-100 text-amber-700',
  },
  APPROVED: {
    label: 'Approved',
    className: 'bg-emerald-100 text-emerald-700',
  },
  REJECTED: {
    label: 'Rejected',
    className: 'bg-red-100 text-red-700',
  },
  REVISION_REQUESTED: {
    label: 'Revision Requested',
    className: 'bg-orange-100 text-orange-700',
  },
  // Dipakai di Approval History (aksi submit)
  SUBMITTED: {
    label: 'Submitted',
    className: 'bg-sky-100 text-sky-700',
  },
};

// Status dokumen yang masih boleh testing & submit approval
const TESTABLE_STATUSES = ['IN_PROGRESS', 'REVISION_REQUESTED'];

const TEST_STATUS = {
  OPEN: {
    label: 'OPEN',
    className: 'bg-amber-100 text-amber-700',
  },
  CLOSED: {
    label: 'CLOSED',
    className: 'bg-emerald-100 text-emerald-700',
  },
};

const RESULT_CONFIG = {
  PASS: {
    label: 'PASS',
    className: 'bg-emerald-100 text-emerald-700',
  },
  FAIL: {
    label: 'FAIL',
    className: 'bg-red-100 text-red-700',
  },
  BLOCKED: {
    label: 'BLOCKED',
    className: 'bg-orange-100 text-orange-700',
  },
};

// ============================================
// HELPERS
// ============================================

function formatDate(value) {
  if (!value) return '-';

  const text = String(value);

  const datePart = text.slice(0, 10);

  const [year, month, day] = datePart.split('-');

  if (!year || !month || !day) return text;

  return `${day}/${month}/${year}`;
}

function formatDateTime(value) {
  if (!value) return '-';

  const text = String(value);

  if (text.includes('T')) {
    const date = new Date(text);

    if (!Number.isNaN(date.getTime())) {
      return date.toLocaleString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    }
  }

  return text;
}

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

// Path asset Vite -> URL absolut (dibutuhkan di jendela print)
function absoluteUrl(path) {
  return new URL(path, window.location.origin).href;
}

// ============================================
// PRINT / PDF
// Lembar UAT mirip template Excel + kolom pengesahan.
// Stempel APPROVED dicetak di semua kolom hanya bila dokumen APPROVED.
// ============================================

function printUATDocument({ header, details, approvedEntry, signatories = [] }) {
  const isApproved = header.status === 'APPROVED';

  const stamp = isApproved
    ? `<img src="${absoluteUrl(stampApproved)}" alt="Approved" />`
    : '';

  const manualSignBoxes = signatories
    .map(
      (s) => `
    <div class="sign-box">
      <div>Mengetahui,</div>
      <div class="sign-space">${stamp}</div>
      <div class="sign-name">${escapeHtml(s.name)}</div>
      <div class="muted">${escapeHtml(s.position)}</div>
    </div>`
    )
    .join('');

  const rows = details
    .map(
      (d) => `
      <tr>
        <td class="c">${escapeHtml(d.line_no)}</td>
        <td>${escapeHtml(d.module_name || '-')}</td>
        <td>${escapeHtml(d.feature_name || '-')}</td>
        <td>${escapeHtml(d.scenario_name || '-')}</td>
        <td class="pre">${escapeHtml(d.test_steps || '-')}</td>
        <td class="pre">${escapeHtml(d.expected_result || '-')}</td>
        <td class="c">${escapeHtml(d.status)}</td>
        <td>${escapeHtml(d.testing_name || '-')}</td>
        <td class="c">${escapeHtml(formatDate(d.testing_date))}</td>
        <td class="pre">${escapeHtml(d.remark || '-')}</td>
      </tr>`
    )
    .join('');

  const html = `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="utf-8" />
<title>${escapeHtml(header.uat_no)}</title>
<style>
  @page { size: A4 landscape; margin: 12mm; }
  * { box-sizing: border-box; }
  body { font-family: Arial, Helvetica, sans-serif; color: #0f172a; font-size: 11px; margin: 0; }
  .head { display: grid; grid-template-columns: 1fr 200px; border: 1px solid #334155; }
  .head h1 { font-size: 16px; margin: 0; padding: 6px 8px; border-bottom: 1px solid #334155; }
  .info { display: grid; grid-template-columns: 120px 10px 1fr; padding: 4px 8px; font-size: 12px; }
  .logo { border-left: 1px solid #334155; display: flex; align-items: center; justify-content: center; padding: 8px; }
  .logo img { max-height: 80px; max-width: 100%; }
  table { width: 100%; border-collapse: collapse; margin-top: 14px; }
  th, td { border: 1px solid #64748b; padding: 4px 5px; vertical-align: top; }
  th { background: #f1f5f9; font-size: 10.5px; }
  tr { page-break-inside: avoid; }
  .c { text-align: center; }
  .pre { white-space: pre-wrap; }
  .sign { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 24px 40px; margin-top: 24px; page-break-inside: avoid; }
  .sign-box { width: 200px; text-align: center; font-size: 12px; page-break-inside: avoid; }
  .sign-space { height: 80px; display: flex; align-items: center; justify-content: center; }
  .sign-space img { max-height: 76px; max-width: 120px; }
  .sign-name { border-top: 1px solid #0f172a; padding-top: 4px; font-weight: bold; }
  .muted { color: #64748b; font-size: 10.5px; }
  .stamp { margin-top: 8px; font-size: 11px; font-weight: bold; color: ${isApproved ? '#047857' : '#b45309'}; }
</style>
</head>
<body>
  <div class="head">
    <div>
      <h1>Documentation User Acceptance Test (UAT)</h1>
      <div class="info"><span>UAT No</span><span>:</span><span>${escapeHtml(header.uat_no)}</span></div>
      <div class="info"><span>Company Name</span><span>:</span><span>${escapeHtml(header.customer_name)}</span></div>
      <div class="info"><span>Project Name</span><span>:</span><span>${escapeHtml(header.project_name)}</span></div>
      <div class="info"><span>PIC</span><span>:</span><span>${escapeHtml(header.pic_name)}</span></div>
      <div class="info"><span>Document Date</span><span>:</span><span>${escapeHtml(formatDate(header.document_date))}</span></div>
    </div>
    <div class="logo"><img src="${absoluteUrl(logoDoit)}" alt="Logo" /></div>
  </div>

  <table>
    <thead>
      <tr>
        <th style="width:30px">No</th>
        <th>Module / Menu</th>
        <th>Fitur</th>
        <th>Test Scenario</th>
        <th>Test Steps</th>
        <th>Expected Result</th>
        <th style="width:55px">Status</th>
        <th>Testing By</th>
        <th style="width:70px">Date</th>
        <th>Remark</th>
      </tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>

  <div class="stamp">Status Dokumen: ${escapeHtml(DOCUMENT_STATUS[header.status]?.label || header.status)}</div>

  <div class="sign">
    <div class="sign-box">
      <div>Dibuat oleh,</div>
      <div class="sign-space">${stamp}</div>
      <div class="sign-name">${escapeHtml(header.created_by_name || '-')}</div>
      <div class="muted">Pembuat Dokumen</div>
    </div>
    <div class="sign-box">
      <div>Disetujui oleh,</div>
      <div class="sign-space">${stamp}</div>
      <div class="sign-name">${escapeHtml(header.pic_name || '-')}</div>
      <div class="muted">${isApproved && approvedEntry?.decided_at ? `PIC · ${escapeHtml(formatDate(approvedEntry.decided_at))}` : 'PIC (Approver)'}</div>
    </div>
    ${manualSignBoxes}
  </div>
</body>
</html>`;

  const win = window.open('', '_blank');

  if (!win) {
    Swal.fire({
      icon: 'warning',
      title: 'Pop-up diblokir',
      text: 'Izinkan pop-up untuk halaman ini agar bisa mencetak dokumen.',
    });
    return;
  }

  win.document.open();
  win.document.write(html);
  win.document.close();

  // Tunggu semua gambar (logo & stempel) termuat sebelum print
  const images = Array.from(win.document.images);
  Promise.all(
    images.map((img) =>
      img.complete
        ? Promise.resolve()
        : new Promise((resolve) => {
            img.onload = resolve;
            img.onerror = resolve;
          })
    )
  ).then(() => {
    win.focus();
    win.print();
  });
}

// Area tanda tangan: stempel APPROVED bila dokumen sudah disetujui
function SignSpace({ approved, placeholder }) {
  return (
    <div className="flex h-24 items-center justify-center">
      {approved ? (
        <img
          src={stampApproved}
          alt="Approved"
          className="max-h-20 w-auto object-contain"
          draggable={false}
        />
      ) : (
        <span className="text-xs italic text-slate-300">
          {placeholder}
        </span>
      )}
    </div>
  );
}

function StatusBadge({ status, type = 'document' }) {
  const config =
    type === 'test'
      ? TEST_STATUS[status]
      : type === 'result'
        ? RESULT_CONFIG[status]
        : DOCUMENT_STATUS[status];

  return (
    <span
      className={`
        inline-flex items-center rounded-full
        px-3 py-1 text-xs font-bold
        ${config?.className || 'bg-slate-100 text-slate-600'}
      `}
    >
      {config?.label || status || '-'}
    </span>
  );
}

function InfoItem({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-50 text-slate-500">
        <Icon size={18} />
      </div>

      <div className="min-w-0">
        <p className="text-xs font-medium text-slate-400">
          {label}
        </p>

        <p className="mt-1 break-words text-sm font-semibold text-slate-800">
          {value || '-'}
        </p>
      </div>
    </div>
  );
}

// ============================================
// API HELPER
// ============================================

async function apiRequest(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    credentials: 'include',
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
  });

  const contentType = response.headers.get('content-type') || '';

  let json = null;

  if (contentType.includes('application/json')) {
    json = await response.json();
  }

  if (!response.ok || json?.success === false) {
    throw new Error(
      json?.message ||
      json?.error ||
      `Request gagal (${response.status})`
    );
  }

  return json;
}

// ============================================
// MAIN COMPONENT
// ============================================

export default function UATDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  // ============================================
  // STATE
  // ============================================

  const [data, setData] = useState(null);

  const [approvalHistory, setApprovalHistory] = useState([]);

  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);

  const [error, setError] = useState('');

  const [refreshKey, setRefreshKey] = useState(0);

  // TESTING MODAL
  const [testingModal, setTestingModal] = useState(false);
  const [selectedTestCase, setSelectedTestCase] = useState(null);

  const [testingResult, setTestingResult] = useState('PASS');
  const [testingRemark, setTestingRemark] = useState('');

  // APPROVAL MODAL
  const [approvalModal, setApprovalModal] = useState(false);
  const [approvalDecision, setApprovalDecision] = useState('');
  const [approvalNotes, setApprovalNotes] = useState('');
  const [reopenIds, setReopenIds] = useState([]);

  // PENANDATANGAN MANUAL
  const [signName, setSignName] = useState('');
  const [signPosition, setSignPosition] = useState('');

  // ============================================
  // LOAD UAT DETAIL
  // ============================================

  const loadUAT = useCallback(
    async (signal) => {
      setLoading(true);
      setError('');

      try {
        const json = await apiRequest(`/uat/${id}`, {
          method: 'GET',
          signal,
        });

        if (signal.aborted) return;

        setData(json.data);
      } catch (err) {
        if (err.name === 'AbortError') return;

        console.error('Load UAT Error:', err);

        if (!signal.aborted) {
          setError(
            err.message || 'Gagal mengambil detail UAT'
          );
        }
      } finally {
        if (!signal.aborted) {
          setLoading(false);
        }
      }
    },
    [id]
  );

  // ============================================
  // LOAD APPROVAL HISTORY
  // ============================================

  const loadApprovalHistory = useCallback(
    async (signal) => {
      try {
        const json = await apiRequest(
          `/uat/${id}/approval-history`,
          {
            method: 'GET',
            signal,
          }
        );

        if (signal.aborted) return;

        setApprovalHistory(
          Array.isArray(json.data) ? json.data : []
        );
      } catch (err) {
        if (err.name === 'AbortError') return;

        console.error('Load Approval History:', err);

        if (!signal.aborted) {
          setApprovalHistory([]);
        }
      }
    },
    [id]
  );

  // ============================================
  // INITIAL FETCH
  // ============================================

  useEffect(() => {
    const controller = new AbortController();

    loadUAT(controller.signal);
    loadApprovalHistory(controller.signal);

    return () => controller.abort();
  }, [loadUAT, loadApprovalHistory, refreshKey]);

  // ============================================
  // DERIVED DATA
  // ============================================

  const header = data?.header || null;

  // Peran user login terhadap dokumen ini (dihitung backend):
  // - Pembuat dokumen : edit/hapus draft, testing, submit
  // - PIC dokumen     : approver (Approve / Reject / Request Revision)
  const isCreator = header?.is_creator === true;
  const isApprover = header?.is_approver === true;

  const isTestable = TESTABLE_STATUSES.includes(header?.status);

  const canTest = isTestable && isCreator;
  const canDecide = header?.status === 'WAITING_APPROVAL' && isApprover;

  // Catatan revisi terakhir dari approver
  const lastRevision = approvalHistory.find(
    (item) => item.decision === 'REVISION_REQUESTED'
  );

  const lastRejection = approvalHistory.find(
    (item) => item.decision === 'REJECTED'
  );

  // Keputusan APPROVED terakhir -> tanggal di pengesahan
  const approvedEntry = approvalHistory.find(
    (item) => item.decision === 'APPROVED'
  );

  const details = useMemo(() => {
    return Array.isArray(data?.details)
      ? data.details
      : [];
  }, [data]);

  // Penandatangan manual (nama + jabatan)
  const signatories = useMemo(() => {
    return Array.isArray(data?.signatories)
      ? data.signatories
      : [];
  }, [data]);

  // Pembuat boleh ubah penandatangan selama belum Approved / Rejected
  const canEditSignatories =
    isCreator &&
    header?.status !== 'APPROVED' &&
    header?.status !== 'REJECTED';

  const isLegacyType =
    header?.uat_type === 'INTERNAL' || header?.uat_type === 'EXTERNAL';

  const statistics = useMemo(() => {
    const total = details.length;

    const closed = details.filter(
      (item) => item.status === 'CLOSED'
    ).length;

    const open = total - closed;

    const progress =
      total > 0
        ? Math.round((closed / total) * 100)
        : 0;

    return {
      total,
      open,
      closed,
      progress,
      allClosed: total > 0 && open === 0,
    };
  }, [details]);

  // ============================================
  // OPEN TESTING MODAL
  // ============================================

  function openTesting(item) {
    setSelectedTestCase(item);

    setTestingResult('PASS');
    setTestingRemark(item.remark || '');

    setTestingModal(true);
  }

  // ============================================
  // CLOSE TESTING MODAL
  // ============================================

  function closeTesting() {
    if (processing) return;

    setTestingModal(false);
    setSelectedTestCase(null);

    setTestingResult('PASS');
    setTestingRemark('');
  }

  // ============================================
  // SAVE TEST EXECUTION
  // ============================================

  async function saveTesting() {
    if (!selectedTestCase) return;

    if (
      testingResult !== 'PASS' &&
      testingResult !== 'FAIL' &&
      testingResult !== 'BLOCKED'
    ) {
      Swal.fire({
        icon: 'warning',
        title: 'Validasi',
        text: 'Pilih hasil testing yang valid.',
      });

      return;
    }

    if (
      (testingResult === 'FAIL' ||
        testingResult === 'BLOCKED') &&
      !testingRemark.trim()
    ) {
      Swal.fire({
        icon: 'warning',
        title: 'Remark wajib diisi',
        text: 'Jelaskan alasan testing gagal atau blocked.',
      });

      return;
    }

    try {
      setProcessing(true);

      const json = await apiRequest(
        `/uat/test-cases/${selectedTestCase.detail_id}/execute`,
        {
          method: 'POST',
          body: JSON.stringify({
            result: testingResult,
            remark: testingRemark.trim(),
          }),
        }
      );

      setTestingModal(false);
      setSelectedTestCase(null);

      setRefreshKey((prev) => prev + 1);

      await Swal.fire({
        icon: 'success',
        title: 'Testing berhasil',
        text:
          json.message ||
          'Hasil testing berhasil disimpan.',
        timer: 1700,
        showConfirmButton: false,
      });
    } catch (err) {
      console.error('Save Testing Error:', err);

      Swal.fire({
        icon: 'error',
        title: 'Gagal menyimpan testing',
        text: err.message,
      });
    } finally {
      setProcessing(false);
    }
  }

  // ============================================
  // DELETE DRAFT
  // ============================================

  async function deleteDraft() {
    if (header?.status !== 'DRAFT') return;

    const result = await Swal.fire({
      icon: 'warning',
      title: 'Hapus Draft UAT?',
      text: 'Dokumen beserta seluruh test case akan dihapus.',
      showCancelButton: true,
      confirmButtonText: 'Ya, Hapus',
      cancelButtonText: 'Batal',
      confirmButtonColor: '#e11d48',
    });

    if (!result.isConfirmed) return;

    try {
      setProcessing(true);

      await apiRequest(`/uat/${id}`, {
        method: 'DELETE',
      });

      await Swal.fire({
        icon: 'success',
        title: 'Berhasil',
        text: 'Draft UAT berhasil dihapus.',
      });

      navigate('/dashboard', {
        replace: true,
      });
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Gagal menghapus UAT',
        text: err.message,
      });
    } finally {
      setProcessing(false);
    }
  }

  // ============================================
  // SUBMIT FOR APPROVAL
  // ============================================

  async function submitForApproval() {
    if (!statistics.allClosed) {
      Swal.fire({
        icon: 'warning',
        title: 'Belum bisa submit',
        text: 'Seluruh test case harus CLOSED.',
      });

      return;
    }

    const isResubmit = header?.status === 'REVISION_REQUESTED';

    const result = await Swal.fire({
      icon: 'question',
      title: isResubmit
        ? 'Submit Ulang for Approval?'
        : 'Submit for Approval?',
      text: `Dokumen akan dikirim ke ${header?.pic_name || 'PIC'} (PIC) untuk approval.`,
      input: 'textarea',
      inputLabel: 'Catatan untuk approver (opsional)',
      inputPlaceholder: isResubmit
        ? 'Jelaskan perbaikan yang sudah dilakukan...'
        : 'Catatan...',
      showCancelButton: true,
      confirmButtonText: 'Ya, Submit',
      cancelButtonText: 'Batal',
      confirmButtonColor: '#e11d48',
    });

    if (!result.isConfirmed) return;

    try {
      setProcessing(true);

      await apiRequest(
        `/uat/${id}/submit-approval`,
        {
          method: 'POST',
          body: JSON.stringify({
            notes: String(result.value || '').trim(),
          }),
        }
      );

      setRefreshKey((prev) => prev + 1);

      await Swal.fire({
        icon: 'success',
        title: 'Berhasil',
        text: 'UAT berhasil dikirim untuk approval.',
      });
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Gagal submit approval',
        text: err.message,
      });
    } finally {
      setProcessing(false);
    }
  }

  // ============================================
  // OPEN APPROVAL MODAL
  // ============================================

  function openApproval(decision) {
    if (!canDecide) return;

    setApprovalDecision(decision);
    setApprovalNotes('');
    setReopenIds([]);
    setApprovalModal(true);
  }

  function toggleReopen(detailId) {
    setReopenIds((prev) =>
      prev.includes(detailId)
        ? prev.filter((x) => x !== detailId)
        : [...prev, detailId]
    );
  }

  // ============================================
  // CLOSE APPROVAL MODAL
  // ============================================

  function closeApproval() {
    if (processing) return;

    setApprovalModal(false);
    setApprovalDecision('');
    setApprovalNotes('');
    setReopenIds([]);
  }

  // ============================================
  // SAVE APPROVAL DECISION
  // ============================================

  async function saveApproval() {
    if (!canDecide) return;

    if (!approvalDecision) return;

    const confirmText = {
      APPROVED: 'Dokumen akan di-approve dan tidak bisa diubah lagi.',
      REJECTED: 'Dokumen akan ditolak permanen.',
      REVISION_REQUESTED:
        reopenIds.length > 0
          ? `Dokumen dikembalikan untuk revisi. ${reopenIds.length} test case akan dibuka ulang (OPEN).`
          : 'Dokumen dikembalikan ke tim untuk revisi.',
    }[approvalDecision];

    if (
      approvalDecision !== 'APPROVED' &&
      !approvalNotes.trim()
    ) {
      Swal.fire({
        icon: 'warning',
        title: 'Notes wajib diisi',
        text: 'Masukkan alasan Reject atau Request Revision.',
      });

      return;
    }

    const confirmation = await Swal.fire({
      icon: approvalDecision === 'APPROVED' ? 'question' : 'warning',
      title: 'Konfirmasi keputusan',
      text: confirmText,
      showCancelButton: true,
      confirmButtonText: 'Ya, lanjutkan',
      cancelButtonText: 'Batal',
      confirmButtonColor: '#e11d48',
    });

    if (!confirmation.isConfirmed) return;

    try {
      setProcessing(true);

      const json = await apiRequest(
        `/uat/${id}/decision`,
        {
          method: 'POST',
          body: JSON.stringify({
            decision: approvalDecision,
            notes: approvalNotes.trim(),
            ...(approvalDecision === 'REVISION_REQUESTED' &&
            reopenIds.length > 0
              ? { reopen_detail_ids: reopenIds }
              : {}),
          }),
        }
      );

      setApprovalModal(false);
      setApprovalDecision('');
      setApprovalNotes('');
      setReopenIds([]);

      setRefreshKey((prev) => prev + 1);

      await Swal.fire({
        icon: 'success',
        title: 'Berhasil',
        text:
          json.message ||
          'Keputusan approval berhasil disimpan.',
      });
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Gagal menyimpan approval',
        text: err.message,
      });
    } finally {
      setProcessing(false);
    }
  }

  // ============================================
  // PENANDATANGAN MANUAL: TAMBAH / HAPUS
  // ============================================

  async function addSignatory(event) {
    event.preventDefault();

    const name = signName.trim();
    const position = signPosition.trim();

    if (!name || !position) {
      Swal.fire({
        icon: 'warning',
        title: 'Data belum lengkap',
        text: 'Nama dan jabatan wajib diisi.',
      });
      return;
    }

    try {
      setProcessing(true);

      await apiRequest(`/uat/${id}/signatories`, {
        method: 'POST',
        body: JSON.stringify({ name, position }),
      });

      setSignName('');
      setSignPosition('');
      setRefreshKey((prev) => prev + 1);
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Gagal menambah penandatangan',
        text: err.message,
      });
    } finally {
      setProcessing(false);
    }
  }

  async function deleteSignatory(item) {
    const result = await Swal.fire({
      icon: 'warning',
      title: 'Hapus penandatangan?',
      text: `${item.name} (${item.position}) akan dihapus dari pengesahan.`,
      showCancelButton: true,
      confirmButtonText: 'Ya, Hapus',
      cancelButtonText: 'Batal',
      confirmButtonColor: '#e11d48',
    });

    if (!result.isConfirmed) return;

    try {
      setProcessing(true);

      await apiRequest(`/uat/${id}/signatories/${item.signatory_id}`, {
        method: 'DELETE',
      });

      setRefreshKey((prev) => prev + 1);
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Gagal menghapus penandatangan',
        text: err.message,
      });
    } finally {
      setProcessing(false);
    }
  }

  // ============================================
  // LOADING
  // ============================================

  if (loading && !data) {
    return (
      <div className="flex min-h-[450px] items-center justify-center">
        <div className="text-center">
          <Loader2
            size={36}
            className="mx-auto animate-spin text-rose-600"
          />

          <p className="mt-4 text-sm text-slate-500">
            Memuat dokumen UAT...
          </p>
        </div>
      </div>
    );
  }

  // ============================================
  // ERROR
  // ============================================

  if (error && !data) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-8">
        <h3 className="font-bold text-red-700">
          Gagal mengambil dokumen UAT
        </h3>

        <p className="mt-2 text-sm text-red-600">
          {error}
        </p>

        <button
          onClick={() => navigate('/dashboard')}
          className="mt-5 rounded-xl bg-white px-4 py-2 text-sm font-semibold text-red-700"
        >
          Kembali ke Dashboard
        </button>
      </div>
    );
  }

  if (!header) {
    return null;
  }

  // ============================================
  // RENDER
  // ============================================

  return (
    <div className="space-y-6 pb-10">

      {/* ========================================
          PAGE HEADER
      ======================================== */}

      <div className="flex flex-wrap items-start justify-between gap-4">

        <div className="flex items-start gap-4">

          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="rounded-xl border border-slate-200 bg-white p-3 text-slate-600 transition hover:bg-slate-50"
          >
            <ArrowLeft size={19} />
          </button>

          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-rose-600">
              UAT Management System
            </p>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              {header.uat_no}
            </h1>

            <div className="mt-3 flex flex-wrap items-center gap-2">

              {/* Badge tipe hanya untuk dokumen lama (INTERNAL / EXTERNAL) */}
              {isLegacyType && (
                <span
                  className={`
                    rounded-lg px-3 py-1 text-xs font-bold
                    ${
                      header.uat_type === 'INTERNAL'
                        ? 'bg-blue-50 text-blue-700'
                        : 'bg-rose-50 text-rose-700'
                    }
                  `}
                >
                  {header.uat_type} UAT
                </span>
              )}

              <StatusBadge status={header.status} />

            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">

          <button
            type="button"
            onClick={() => setRefreshKey((prev) => prev + 1)}
            disabled={loading || processing}
            title="Refresh"
            className="rounded-xl border border-slate-200 bg-white p-3 text-slate-600 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={18}
              className={loading ? 'animate-spin' : ''}
            />
          </button>

          {/* PRINT / PDF */}

          {header.status !== 'DRAFT' && (
            <button
              type="button"
              onClick={() =>
                printUATDocument({ header, details, approvedEntry, signatories })
              }
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              <Printer size={16} />
              Print / PDF
            </button>
          )}

          {/* EDIT & DELETE DRAFT (hanya pembuat) */}

          {header.status === 'DRAFT' && isCreator && (
            <>
              <button
                type="button"
                onClick={() => navigate(`/uat/${id}/edit`)}
                disabled={processing}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                <Pencil size={16} />
                Edit
              </button>

              <button
                type="button"
                onClick={deleteDraft}
                disabled={processing}
                className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-600 hover:bg-red-100 disabled:opacity-50"
              >
                <Trash2 size={16} />
                Delete
              </button>
            </>
          )}

          {/* SUBMIT FOR APPROVAL (hanya pembuat) */}

          {canTest && (
            <button
              type="button"
              onClick={submitForApproval}
              disabled={
                processing ||
                loading ||
                !statistics.allClosed
              }
              title={
                statistics.allClosed
                  ? 'Submit UAT for Approval'
                  : 'Seluruh test case harus CLOSED'
              }
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Send size={16} />
              {header.status === 'REVISION_REQUESTED'
                ? 'Submit Ulang'
                : 'Submit for Approval'}
            </button>
          )}

        </div>
      </div>

      {/* ========================================
          ERROR ALERT
      ======================================== */}

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* ========================================
          BANNER STATUS APPROVAL
      ======================================== */}

      {header.status === 'REVISION_REQUESTED' && (
        <div className="flex items-start gap-3 rounded-xl border border-orange-200 bg-orange-50 p-4">
          <AlertTriangle size={22} className="shrink-0 text-orange-600" />
          <div>
            <p className="text-sm font-bold text-orange-800">
              Approver meminta revisi
              {lastRevision?.username ? ` (oleh ${lastRevision.username})` : ''}
            </p>
            {lastRevision?.notes && (
              <p className="mt-1 whitespace-pre-wrap text-sm text-orange-700">
                {lastRevision.notes}
              </p>
            )}
            <p className="mt-2 text-xs text-orange-600">
              {isCreator
                ? 'Lakukan testing ulang pada test case yang OPEN, lalu klik “Submit Ulang”.'
                : `Menunggu ${header.created_by_name || 'pembuat dokumen'} melakukan perbaikan dan submit ulang.`}
            </p>
          </div>
        </div>
      )}

      {header.status === 'WAITING_APPROVAL' && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <Clock3 size={22} className="shrink-0 text-amber-600" />
          <div>
            <p className="text-sm font-bold text-amber-800">
              {isApprover
                ? 'Dokumen ini menunggu keputusan Anda sebagai PIC'
                : `Menunggu keputusan ${header.pic_name || 'PIC'} (PIC)`}
            </p>
            <p className="mt-1 text-xs text-amber-700">
              Disubmit oleh {header.submitted_by_name || '-'}
              {header.submitted_at ? ` pada ${header.submitted_at}` : ''}
            </p>
          </div>
        </div>
      )}

      {header.status === 'APPROVED' && (
        <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
          <CheckCircle2 size={22} className="shrink-0 text-emerald-600" />
          <p className="text-sm font-bold text-emerald-800">
            Dokumen UAT telah disetujui.
          </p>
        </div>
      )}

      {header.status === 'REJECTED' && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
          <XCircle size={22} className="shrink-0 text-red-600" />
          <div>
            <p className="text-sm font-bold text-red-800">
              Dokumen UAT ditolak
            </p>
            {lastRejection?.notes && (
              <p className="mt-1 whitespace-pre-wrap text-sm text-red-700">
                {lastRejection.notes}
              </p>
            )}
          </div>
        </div>
      )}

      {/* ========================================
          DOCUMENT INFORMATION
      ======================================== */}

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

        <div className="mb-6 flex items-center gap-3">

          <div className="rounded-xl bg-rose-50 p-3 text-rose-600">
            <FileText size={22} />
          </div>

          <div>
            <h2 className="text-lg font-bold text-slate-800">
              Document Information
            </h2>

            <p className="text-sm text-slate-400">
              Informasi utama dokumen User Acceptance Test
            </p>
          </div>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">

          <InfoItem
            icon={ClipboardCheck}
            label="UAT Number"
            value={header.uat_no}
          />

          <InfoItem
            icon={Building2}
            label="Customer"
            value={header.customer_name}
          />

          <InfoItem
            icon={FolderKanban}
            label="Project"
            value={header.project_name}
          />

          <InfoItem
            icon={UserRound}
            label="PIC (Approver)"
            value={header.pic_name}
          />

          <InfoItem
            icon={Pencil}
            label="Dibuat oleh"
            value={header.created_by_name}
          />

          <InfoItem
            icon={CalendarDays}
            label="Document Date"
            value={formatDate(header.document_date)}
          />

          <InfoItem
            icon={ShieldCheck}
            label="Document Status"
            value={
              DOCUMENT_STATUS[header.status]?.label ||
              header.status
            }
          />

        </div>

        {header.notes && (
          <div className="mt-6 border-t border-slate-100 pt-5">

            <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
              <MessageSquare size={16} />
              Notes
            </div>

            <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-600">
              {header.notes}
            </p>

          </div>
        )}

      </section>

      {/* ========================================
          TESTING PROGRESS
      ======================================== */}

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

        <div className="mb-5 flex flex-wrap items-center justify-between gap-4">

          <div>
            <h2 className="text-lg font-bold text-slate-800">
              Testing Progress
            </h2>

            <p className="mt-1 text-sm text-slate-400">
              Progress berdasarkan test case CLOSED
            </p>
          </div>

          <span className="text-3xl font-bold text-rose-600">
            {statistics.progress}%
          </span>

        </div>

        <div className="h-3 overflow-hidden rounded-full bg-slate-100">

          <div
            className="h-full rounded-full bg-rose-500 transition-all duration-300"
            style={{
              width: `${statistics.progress}%`,
            }}
          />

        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">

          <div className="rounded-xl bg-slate-50 p-4">

            <p className="text-xs font-semibold text-slate-400">
              Total Test Cases
            </p>

            <p className="mt-2 text-2xl font-bold text-slate-800">
              {statistics.total}
            </p>

          </div>

          <div className="rounded-xl bg-emerald-50 p-4">

            <p className="text-xs font-semibold text-emerald-600">
              CLOSED
            </p>

            <p className="mt-2 text-2xl font-bold text-emerald-700">
              {statistics.closed}
            </p>

          </div>

          <div className="rounded-xl bg-amber-50 p-4">

            <p className="text-xs font-semibold text-amber-600">
              OPEN
            </p>

            <p className="mt-2 text-2xl font-bold text-amber-700">
              {statistics.open}
            </p>

          </div>

        </div>

        {canTest &&
          statistics.allClosed && (
            <div className="mt-5 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4">

              <CheckCircle2
                size={22}
                className="shrink-0 text-emerald-600"
              />

              <div>
                <p className="text-sm font-bold text-emerald-700">
                  Semua test case selesai
                </p>

                <p className="mt-1 text-xs text-emerald-600">
                  Dokumen siap dikirim untuk approval.
                </p>
              </div>

            </div>
          )}

      </section>

      {/* ========================================
          TEST CASE TABLE
      ======================================== */}

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">

          <div>
            <h2 className="text-lg font-bold text-slate-800">
              UAT Test Cases
            </h2>

            <p className="mt-1 text-sm text-slate-400">
              Daftar skenario dan hasil pengujian
            </p>
          </div>

          <span className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-bold text-slate-600">
            {statistics.total} Test Cases
          </span>

        </div>

        <div className="overflow-x-auto">

          <table className="w-full min-w-[1550px] text-left text-sm">

            <thead className="bg-slate-50">

              <tr className="text-xs uppercase tracking-wide text-slate-500">

                <th className="px-4 py-4">No</th>
                <th className="px-4 py-4">Module / Menu</th>
                <th className="px-4 py-4">Feature</th>
                <th className="px-4 py-4">Test Scenario</th>
                <th className="px-4 py-4">Test Steps</th>
                <th className="px-4 py-4">Expected Result</th>
                <th className="px-4 py-4">Status</th>
                <th className="px-4 py-4">Testing By</th>
                <th className="px-4 py-4">Date</th>
                <th className="px-4 py-4">Remark</th>
                <th className="px-4 py-4 text-center">Action</th>

              </tr>

            </thead>

            <tbody className="divide-y divide-slate-100">

              {details.length === 0 && (
                <tr>
                  <td
                    colSpan={11}
                    className="px-5 py-16 text-center text-slate-400"
                  >
                    Belum ada test case.
                  </td>
                </tr>
              )}

              {details.map((item) => (
                <tr
                  key={item.detail_id}
                  className="align-top transition hover:bg-slate-50"
                >

                  <td className="px-4 py-4 text-slate-500">
                    {item.line_no}
                  </td>

                  <td className="px-4 py-4 font-semibold text-slate-800">
                    {item.module_name || '-'}
                  </td>

                  <td className="px-4 py-4 text-slate-600">
                    {item.feature_name || '-'}
                  </td>

                  <td className="min-w-[180px] px-4 py-4 text-slate-700">
                    {item.scenario_name || '-'}
                  </td>

                  <td className="min-w-[220px] whitespace-pre-wrap px-4 py-4 leading-relaxed text-slate-600">
                    {item.test_steps || '-'}
                  </td>

                  <td className="min-w-[200px] whitespace-pre-wrap px-4 py-4 text-slate-600">
                    {item.expected_result || '-'}
                  </td>

                  <td className="px-4 py-4">
                    <StatusBadge
                      status={item.status}
                      type="test"
                    />
                  </td>

                  <td className="whitespace-nowrap px-4 py-4 text-slate-600">
                    {item.testing_name || '-'}
                  </td>

                  <td className="whitespace-nowrap px-4 py-4 text-slate-600">
                    {formatDate(item.testing_date)}
                  </td>

                  <td className="min-w-[200px] whitespace-pre-wrap px-4 py-4 text-slate-600">
                    {item.remark || '-'}
                  </td>

                  <td className="px-4 py-4 text-center">

                    {canTest ? (
                      <button
                        type="button"
                        onClick={() => openTesting(item)}
                        disabled={processing}
                        className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50"
                      >
                        <PlayCircle size={15} />

                        {item.testing_date
                          ? 'Retest'
                          : 'Testing'}
                      </button>
                    ) : (
                      <span className="text-xs text-slate-400">
                        -
                      </span>
                    )}

                  </td>

                </tr>
              ))}

            </tbody>

          </table>

        </div>

      </section>

      {/* ========================================
          APPROVAL ACTIONS (hanya PIC)
      ======================================== */}

      {canDecide && (
          <section className="rounded-2xl border border-amber-200 bg-amber-50 p-6">

            <div className="mb-5 flex items-start gap-3">

              <ShieldCheck
                size={24}
                className="shrink-0 text-amber-600"
              />

              <div>
                <h2 className="text-lg font-bold text-amber-900">
                  UAT Approval
                </h2>

                <p className="mt-1 text-sm text-amber-700">
                  Anda adalah PIC dokumen ini. Berikan keputusan approval.
                </p>
              </div>

            </div>

            <div className="flex flex-wrap gap-3">

              <button
                type="button"
                onClick={() => openApproval('APPROVED')}
                disabled={processing || !statistics.allClosed}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-40"
              >
                <CheckCircle2 size={18} />
                Approve
              </button>

              <button
                type="button"
                onClick={() => openApproval('REJECTED')}
                disabled={processing}
                className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-40"
              >
                <XCircle size={18} />
                Reject
              </button>

              <button
                type="button"
                onClick={() => openApproval('REVISION_REQUESTED')}
                disabled={processing}
                className="inline-flex items-center gap-2 rounded-xl bg-orange-600 px-5 py-3 text-sm font-semibold text-white hover:bg-orange-700 disabled:opacity-40"
              >
                <AlertTriangle size={18} />
                Request Revision
              </button>

            </div>

          </section>
        )}

      {/* ========================================
          PENGESAHAN
          - Dibuat oleh  : pembuat dokumen
          - Disetujui oleh: PIC
          - Mengetahui    : penandatangan manual (nama + jabatan)
          Stempel APPROVED muncul di semua kolom setelah APPROVED.
      ======================================== */}

      <section
        className={`rounded-2xl border bg-white p-6 shadow-sm ${
          header.status === 'APPROVED' ? 'border-emerald-200' : 'border-slate-200'
        }`}
      >

        <div className="mb-6 flex items-center gap-3">
          <div
            className={`rounded-xl p-3 ${
              header.status === 'APPROVED'
                ? 'bg-emerald-50 text-emerald-600'
                : 'bg-slate-50 text-slate-500'
            }`}
          >
            <ShieldCheck size={21} />
          </div>

          <div>
            <h2 className="text-lg font-bold text-slate-800">
              Pengesahan
            </h2>
            <p className="text-sm text-slate-400">
              {header.status === 'APPROVED'
                ? 'Dokumen UAT telah disetujui'
                : 'Stempel APPROVED muncul setelah dokumen di-approve PIC'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap justify-end gap-x-10 gap-y-8">

          {/* DIBUAT OLEH */}
          <div className="w-52 text-center">
            <p className="text-sm text-slate-600">Dibuat oleh,</p>
            <SignSpace
              approved={header.status === 'APPROVED'}
              placeholder="Menunggu approval"
            />
            <p className="border-t border-slate-800 pt-1 text-sm font-bold text-slate-800">
              {header.created_by_name || '-'}
            </p>
            <p className="text-xs text-slate-400">Pembuat Dokumen</p>
          </div>

          {/* DISETUJUI OLEH (PIC) */}
          <div className="w-52 text-center">
            <p className="text-sm text-slate-600">Disetujui oleh,</p>
            <SignSpace
              approved={header.status === 'APPROVED'}
              placeholder="Menunggu approval"
            />
            <p className="border-t border-slate-800 pt-1 text-sm font-bold text-slate-800">
              {header.pic_name || '-'}
            </p>
            <p className="text-xs text-slate-400">
              {header.status === 'APPROVED' && approvedEntry?.decided_at
                ? `PIC · ${formatDate(approvedEntry.decided_at)}`
                : 'PIC (Approver)'}
            </p>
          </div>

          {/* PENANDATANGAN MANUAL */}
          {signatories.map((item) => (
            <div key={item.signatory_id} className="group relative w-52 text-center">
              {canEditSignatories && (
                <button
                  type="button"
                  onClick={() => deleteSignatory(item)}
                  disabled={processing}
                  title="Hapus penandatangan"
                  className="absolute -right-2 -top-2 rounded-full bg-white p-1 text-red-500 shadow ring-1 ring-red-100 hover:bg-red-50 disabled:opacity-50"
                >
                  <X size={14} />
                </button>
              )}
              <p className="text-sm text-slate-600">Mengetahui,</p>
              <SignSpace
                approved={header.status === 'APPROVED'}
                placeholder="Menunggu approval"
              />
              <p className="border-t border-slate-800 pt-1 text-sm font-bold text-slate-800">
                {item.name}
              </p>
              <p className="text-xs text-slate-400">{item.position}</p>
            </div>
          ))}

        </div>

        {/* FORM TAMBAH PENANDATANGAN (hanya pembuat) */}

        {canEditSignatories && (
          <form
            onSubmit={addSignatory}
            className="mt-8 flex flex-wrap items-end gap-3 border-t border-slate-100 pt-5"
          >
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-700 sm:w-full">
              <PenLine size={16} />
              Tambah penandatangan manual
              <span className="font-normal text-slate-400">
                (mis. perwakilan customer)
              </span>
            </div>

            <div className="min-w-[200px] flex-1">
              <label className="mb-1 block text-xs font-medium text-slate-500">
                Nama
              </label>
              <input
                type="text"
                value={signName}
                onChange={(e) => setSignName(e.target.value)}
                maxLength={150}
                disabled={processing}
                placeholder="Nama penandatangan"
                className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-rose-400"
              />
            </div>

            <div className="min-w-[200px] flex-1">
              <label className="mb-1 block text-xs font-medium text-slate-500">
                Jabatan
              </label>
              <input
                type="text"
                value={signPosition}
                onChange={(e) => setSignPosition(e.target.value)}
                maxLength={150}
                disabled={processing}
                placeholder="mis. IT Manager PT ABC"
                className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-rose-400"
              />
            </div>

            <button
              type="submit"
              disabled={processing}
              className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
            >
              <Plus size={16} />
              Tambah
            </button>
          </form>
        )}

      </section>

      {/* ========================================
          APPROVAL HISTORY
      ======================================== */}

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

        <div className="mb-5 flex items-center gap-3">

          <div className="rounded-xl bg-violet-50 p-3 text-violet-600">
            <History size={21} />
          </div>

          <div>
            <h2 className="text-lg font-bold text-slate-800">
              Approval History
            </h2>

            <p className="text-sm text-slate-400">
              Riwayat keputusan approval dokumen
            </p>
          </div>

        </div>

        {approvalHistory.length === 0 ? (
          <div className="rounded-xl bg-slate-50 p-8 text-center">

            <Clock3
              size={28}
              className="mx-auto text-slate-300"
            />

            <p className="mt-3 text-sm text-slate-400">
              Belum ada riwayat approval.
            </p>

          </div>
        ) : (
          <div className="space-y-4">

            {approvalHistory.map((item) => (
              <div
                key={item.approval_id}
                className="rounded-xl border border-slate-100 p-4"
              >

                <div className="flex flex-wrap items-center justify-between gap-3">

                  <div className="flex items-center gap-3">

                    <StatusBadge status={item.decision} />

                    <span className="text-sm font-semibold text-slate-700">
                      {item.username}
                    </span>

                  </div>

                  <span className="text-xs text-slate-400">
                    {formatDateTime(item.decided_at)}
                  </span>

                </div>

                {item.notes && (
                  <p className="mt-3 whitespace-pre-wrap text-sm text-slate-600">
                    {item.notes}
                  </p>
                )}

              </div>
            ))}

          </div>
        )}

      </section>

      {/* ========================================
          TESTING MODAL
      ======================================== */}

      {testingModal && selectedTestCase && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">

          <div className="w-full max-w-xl rounded-2xl bg-white shadow-2xl">

            <div className="flex items-start justify-between border-b border-slate-100 p-6">

              <div>
                <h3 className="text-xl font-bold text-slate-900">
                  Test Execution
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  {selectedTestCase.scenario_name}
                </p>
              </div>

              <button
                type="button"
                onClick={closeTesting}
                disabled={processing}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={20} />
              </button>

            </div>

            <div className="space-y-5 p-6">

              {/* TEST CASE INFO */}

              <div className="rounded-xl bg-slate-50 p-4">

                <p className="text-xs font-semibold text-slate-400">
                  Test Steps
                </p>

                <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
                  {selectedTestCase.test_steps || '-'}
                </p>

                <p className="mt-4 text-xs font-semibold text-slate-400">
                  Expected Result
                </p>

                <p className="mt-2 whitespace-pre-wrap text-sm text-slate-700">
                  {selectedTestCase.expected_result || '-'}
                </p>

              </div>

              {/* RESULT */}

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Testing Result
                </label>

                <select
                  value={testingResult}
                  onChange={(e) => setTestingResult(e.target.value)}
                  disabled={processing}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-rose-400"
                >
                  <option value="PASS">PASS</option>
                  <option value="FAIL">FAIL</option>
                  <option value="BLOCKED">BLOCKED</option>
                </select>
              </div>

              {/* REMARK */}

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Remark
                  {testingResult !== 'PASS' && (
                    <span className="ml-1 text-red-500">*</span>
                  )}
                </label>

                <textarea
                  rows={4}
                  value={testingRemark}
                  onChange={(e) => setTestingRemark(e.target.value)}
                  disabled={processing}
                  placeholder="Tuliskan hasil testing..."
                  className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-rose-400"
                />

                <p className="mt-2 text-xs text-slate-400">
                  Remark wajib untuk hasil FAIL atau BLOCKED.
                </p>
              </div>

              {/* STATUS PREVIEW */}

              <div
                className={`
                  flex items-center gap-3 rounded-xl p-4
                  ${
                    testingResult === 'PASS'
                      ? 'bg-emerald-50'
                      : 'bg-amber-50'
                  }
                `}
              >

                {testingResult === 'PASS' ? (
                  <CheckCircle2
                    size={21}
                    className="text-emerald-600"
                  />
                ) : (
                  <AlertTriangle
                    size={21}
                    className="text-amber-600"
                  />
                )}

                <div>
                  <p className="text-sm font-semibold text-slate-700">
                    Status setelah testing
                  </p>

                  <p className="mt-1 text-sm font-bold">
                    {testingResult === 'PASS'
                      ? 'CLOSED'
                      : 'OPEN'}
                  </p>
                </div>

              </div>

            </div>

            <div className="flex justify-end gap-3 border-t border-slate-100 p-6">

              <button
                type="button"
                onClick={closeTesting}
                disabled={processing}
                className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={saveTesting}
                disabled={processing}
                className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-3 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
              >
                {processing ? (
                  <Loader2
                    size={17}
                    className="animate-spin"
                  />
                ) : (
                  <CheckCircle2 size={17} />
                )}

                {processing ? 'Saving...' : 'Save Testing'}
              </button>

            </div>

          </div>

        </div>
      )}

      {/* ========================================
          APPROVAL MODAL
      ======================================== */}

      {approvalModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">

          <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl">

            <div className="flex items-start justify-between border-b border-slate-100 p-6">

              <div>
                <h3 className="text-xl font-bold text-slate-900">
                  Approval Decision
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  {approvalDecision.replaceAll('_', ' ')}
                </p>
              </div>

              <button
                type="button"
                onClick={closeApproval}
                disabled={processing}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={20} />
              </button>

            </div>

            <div className="space-y-5 p-6">

              <div>
                <p className="text-sm font-semibold text-slate-700">
                  Decision
                </p>

                <div className="mt-2">
                  <StatusBadge status={approvalDecision} />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Approval Notes

                  {approvalDecision !== 'APPROVED' && (
                    <span className="ml-1 text-red-500">*</span>
                  )}
                </label>

                <textarea
                  rows={5}
                  value={approvalNotes}
                  onChange={(e) => setApprovalNotes(e.target.value)}
                  disabled={processing}
                  placeholder="Masukkan catatan approval..."
                  className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-rose-400"
                />
              </div>

              {/* PILIH TEST CASE YANG HARUS DI-TESTING ULANG */}

              {approvalDecision === 'REVISION_REQUESTED' &&
                details.length > 0 && (
                  <div>
                    <p className="mb-2 text-sm font-semibold text-slate-700">
                      Test case yang perlu di-testing ulang
                      <span className="ml-1 font-normal text-slate-400">
                        (opsional)
                      </span>
                    </p>

                    <div className="max-h-48 space-y-1 overflow-y-auto rounded-xl border border-slate-200 p-2">
                      {details.map((item) => (
                        <label
                          key={item.detail_id}
                          className="flex cursor-pointer items-start gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-slate-50"
                        >
                          <input
                            type="checkbox"
                            checked={reopenIds.includes(item.detail_id)}
                            onChange={() => toggleReopen(item.detail_id)}
                            disabled={processing}
                            className="mt-0.5 accent-rose-600"
                          />
                          <span className="text-slate-700">
                            <span className="font-semibold">
                              #{item.line_no}
                            </span>{' '}
                            {item.scenario_name || item.feature_name || '-'}
                          </span>
                        </label>
                      ))}
                    </div>

                    <p className="mt-2 text-xs text-slate-400">
                      Test case yang dicentang akan kembali ke status OPEN.
                    </p>
                  </div>
                )}

            </div>

            <div className="flex justify-end gap-3 border-t border-slate-100 p-6">

              <button
                type="button"
                onClick={closeApproval}
                disabled={processing}
                className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={saveApproval}
                disabled={processing}
                className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-3 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
              >
                {processing ? (
                  <Loader2
                    size={17}
                    className="animate-spin"
                  />
                ) : (
                  <ShieldCheck size={17} />
                )}

                {processing ? 'Saving...' : 'Confirm Decision'}
              </button>

            </div>

          </div>

        </div>
      )}

    </div>
  );
}