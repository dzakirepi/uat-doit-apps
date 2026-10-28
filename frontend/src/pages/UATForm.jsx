import { Link, useLocation } from 'react-router-dom'
import {
  ArrowLeft,
  ClipboardCheck,
  FileText,
} from 'lucide-react'

export default function UATForm() {
  const location = useLocation()

  const isExternal = location.pathname.includes('/external/')

  const title = isExternal ? 'External UAT' : 'Internal UAT'

  return (
    <div className="space-y-6">

      <Link
        to="/dashboard"
        className="inline-flex items-center gap-2 text-sm font-semibold text-rose-600"
      >
        <ArrowLeft size={18} />
        Back to Dashboard
      </Link>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

        <div className="flex items-center gap-3">

          <div className="rounded-xl bg-rose-50 p-3 text-rose-600">
            {isExternal ? <FileText /> : <ClipboardCheck />}
          </div>

          <div>
            <h1 className="text-xl font-bold text-slate-800">
              Documentation User Acceptance Test (UAT)
            </h1>

            <p className="text-sm text-slate-500">
              Create {title}
            </p>
          </div>

        </div>

        <div className="mt-8 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center">

          <h2 className="font-semibold text-slate-700">
            Form {title}
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Form pengujian akan mengikuti template Excel UAT,
            lengkap dengan header dan detail test case.
          </p>

          <p className="mt-3 text-xs text-amber-600">
            Penyimpanan belum tersedia pada tahap ini.
          </p>

        </div>

      </div>

    </div>
  )
}