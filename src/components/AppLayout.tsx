import { type ReactNode } from 'react'
import { Header } from '@/components/Header'

export function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 pb-20 lg:pb-0">{children}</main>
      <footer className="hidden border-t border-ink-100 bg-white py-8 lg:block">
        <div className="container-app flex flex-col items-center justify-between gap-4 text-sm text-ink-500 sm:flex-row">
          <p>&copy; 2026 TaskAsap. Your tasks. Their skills. One platform.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-ink-900">About</a>
            <a href="#" className="hover:text-ink-900">Privacy</a>
            <a href="#" className="hover:text-ink-900">Terms</a>
            <a href="#" className="hover:text-ink-900">Help</a>
          </div>
        </div>
      </footer>
    </div>
  )
}
