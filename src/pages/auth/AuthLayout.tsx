import { Link } from 'react-router-dom'
import { CheckCircle2, ArrowLeft } from 'lucide-react'
import { type ReactNode } from 'react'

export function AuthLayout({ children, title, subtitle }: { children: ReactNode; title: string; subtitle: string }) {
  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      {/* Left panel — branding */}
      <div className="relative hidden flex-1 flex-col justify-between overflow-hidden bg-primary-700 p-12 text-white lg:flex">
        <div className="absolute inset-0 bg-gradient-to-br from-primary-600 via-primary-700 to-primary-900" />
        <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-white/5" />
        <div className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-white/5" />
        <div className="relative">
          <Link to="/" className="flex items-center gap-2.5 font-bold text-xl">
            <CheckCircle2 className="h-7 w-7" strokeWidth={2.5} />
            TaskAsap
          </Link>
        </div>
        <div className="relative space-y-6">
          <h1 className="text-4xl font-bold leading-tight tracking-tight">
            Your tasks.<br />Their skills.<br />One platform.
          </h1>
          <p className="text-lg text-primary-100">
            Join thousands of Askers and Taskers building the future of digital work.
          </p>
          <div className="flex gap-8 pt-4">
            <div>
              <div className="text-3xl font-bold">10k+</div>
              <div className="text-sm text-primary-200">Tasks completed</div>
            </div>
            <div>
              <div className="text-3xl font-bold">5k+</div>
              <div className="text-sm text-primary-200">Active Taskers</div>
            </div>
            <div>
              <div className="text-3xl font-bold">4.9</div>
              <div className="text-sm text-primary-200">Avg. rating</div>
            </div>
          </div>
        </div>
        <div className="relative text-sm text-primary-200">
          &copy; 2026 TaskAsap. All rights reserved.
        </div>
      </div>

      {/* Right panel — form */}
      <div className="flex flex-1 items-center justify-center bg-ink-50 px-4 py-8">
        <div className="w-full max-w-md">
          <Link to="/" className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-ink-500 transition-colors hover:text-ink-900 lg:hidden">
            <ArrowLeft className="h-4 w-4" />
            Back to home
          </Link>
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-ink-900">{title}</h2>
            <p className="mt-1.5 text-ink-500">{subtitle}</p>
          </div>
          {children}
        </div>
      </div>
    </div>
  )
}
