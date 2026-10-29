import { useEffect } from "react";

// Class Tailwind yang dipakai berulang. Ganti "blue-600" dsb. agar sesuai tema aplikasi.
export const cls = {
  page: "flex min-w-0 flex-col gap-5 p-4 text-slate-900 sm:p-6",
  card: "min-w-0 rounded-xl border border-slate-200 bg-white",
  toolbar: "flex flex-wrap items-center gap-3 border-b border-slate-200 px-4 py-3.5",
  input:
    "h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 " +
    "focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100 " +
    "disabled:bg-slate-50 disabled:text-slate-500",
  btn:
    "inline-flex h-10 items-center justify-center whitespace-nowrap rounded-lg border border-slate-300 " +
    "bg-white px-4 text-sm font-medium text-slate-900 hover:bg-slate-50 " +
    "disabled:cursor-not-allowed disabled:opacity-50",
  btnPrimary:
    "inline-flex h-10 items-center justify-center whitespace-nowrap rounded-lg bg-blue-600 px-4 " +
    "text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50",
  btnGhost:
    "inline-flex h-9 items-center whitespace-nowrap rounded-lg px-2.5 text-sm font-medium text-blue-600 " +
    "hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-40",
  btnDanger:
    "inline-flex h-9 items-center whitespace-nowrap rounded-lg px-2.5 text-sm font-medium text-red-700 " +
    "hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40",
  tableWrap: "overflow-x-auto",
  table: "w-full min-w-[760px] border-collapse text-sm",
  th:
    "whitespace-nowrap bg-slate-50 px-4 py-2.5 text-left text-xs font-semibold uppercase " +
    "tracking-wide text-slate-500",
  td: "border-t border-slate-100 px-4 py-2.5 align-middle",
  empty: "px-4 py-9 text-center text-slate-500",
  hint: "text-xs text-slate-500",
  field: "flex flex-col gap-1.5 text-[13px] font-medium",
  checkbox: "h-[18px] w-[18px] cursor-pointer accent-blue-600",
};

export function PageHeader({ title, subtitle, section = "User Management" }) {
  return (
    <div>
      <div className="text-[13px] text-slate-500">
        {section} / <span className="text-slate-900">{title}</span>
      </div>
      <h1 className="mt-1 text-2xl font-semibold">{title}</h1>
      <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
    </div>
  );
}

export function Modal({ title, onClose, children, footer }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-center justify-center bg-slate-900/45 p-4"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="max-h-[calc(100vh-32px)] w-full max-w-[540px] overflow-auto rounded-2xl bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between px-6 pt-5">
          <h2 className="text-lg font-semibold">{title}</h2>
          <button
            type="button"
            aria-label="Tutup"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
          >
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
        <div className="px-6 py-4">{children}</div>
        {footer && <div className="flex justify-end gap-2 px-6 pb-5">{footer}</div>}
      </div>
    </div>
  );
}

export function StatusBadge({ active }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[13px] font-medium ${
        active ? "bg-green-50 text-green-700" : "bg-slate-100 text-slate-500"
      }`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {active ? "Aktif" : "Nonaktif"}
    </span>
  );
}

export function Toast({ toast }) {
  if (!toast) return null;
  return (
    <div
      role="status"
      className={`fixed bottom-6 right-6 z-[1100] max-w-[420px] rounded-xl px-4 py-3 text-sm text-white shadow-xl ${
        toast.type === "error" ? "bg-red-700" : "bg-slate-900"
      }`}
    >
      {toast.message}
    </div>
  );
}

export function FormAlert({ message }) {
  if (!message) return null;
  return (
    <div className="col-span-full rounded-lg bg-red-50 px-3 py-2.5 text-[13px] text-red-700">
      {message}
    </div>
  );
}