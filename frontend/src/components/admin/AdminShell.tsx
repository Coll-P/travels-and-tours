'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useTranslation } from 'react-i18next'
import { useAuth } from '@/context/AuthContext'
import {
  ADMIN_MODULE_LABELS,
  ADMIN_MODULE_ROUTES,
  ADMIN_NAV_MODULES,
  ADMIN_ROLES,
  canAccessModule,
  getModuleAccess,
  isSuperAdmin,
} from '@/lib/admin-roles'
import { useAdminRole } from '@/components/admin/AdminGate'

export function AdminShell({ children }: { children: React.ReactNode }) {
  const { t } = useTranslation()
  const pathname = usePathname()
  const { profile, signOut } = useAuth()
  const adminRole = useAdminRole()

  const roleDef = ADMIN_ROLES.find((r) => r.key === adminRole)
  const visibleNav = ADMIN_NAV_MODULES.filter((module) => canAccessModule(adminRole, module))

  return (
    <div className="flex min-h-screen bg-slate-100">
      <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white lg:flex lg:flex-col">
        <div className="border-b border-slate-200 px-5 py-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-sm font-bold text-white">
            C
          </div>
          <p className="mt-3 text-xs font-bold uppercase tracking-widest text-slate-500">Cynophel</p>
          <p className="text-sm font-semibold text-slate-900">{t('admin.login.portalLabel')}</p>
          {roleDef ? (
            <p className="mt-1 text-xs text-slate-500">{t(roleDef.labelKey)}</p>
          ) : null}
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          <Link
            href="/admin"
            className={`block rounded-lg px-3 py-2 text-sm font-medium ${
              pathname === '/admin'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            {t('admin.modules.dashboard')}
          </Link>

          {visibleNav.map((module) => {
            const href = ADMIN_MODULE_ROUTES[module]
            const active = pathname === href || pathname?.startsWith(`${href}/`)
            const access = getModuleAccess(adminRole, module)
            return (
              <Link
                key={module}
                href={href}
                className={`flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm font-medium ${
                  active
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <span>{t(ADMIN_MODULE_LABELS[module])}</span>
                {access === 'view_only' ? (
                  <span
                    className={`shrink-0 text-[10px] font-bold uppercase ${
                      active ? 'text-slate-300' : 'text-amber-600'
                    }`}
                  >
                    {t('admin.viewOnlyShort')}
                  </span>
                ) : null}
              </Link>
            )
          })}

          {isSuperAdmin(adminRole) ? (
            <Link
              href="/admin/staff"
              className={`block rounded-lg px-3 py-2 text-sm font-medium ${
                pathname === '/admin/staff'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              {t('admin.staff.nav')}
            </Link>
          ) : null}
        </nav>

        <div className="border-t border-slate-200 p-4">
          <p className="truncate text-sm font-medium text-slate-900">
            {profile?.full_name ?? profile?.email}
          </p>
          <button
            type="button"
            onClick={() => void signOut()}
            className="mt-2 text-xs font-semibold text-slate-500 hover:text-slate-800"
          >
            {t('admin.signOut')}
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex flex-col gap-3 border-b border-slate-200 bg-white px-4 py-3 lg:px-6">
          <div className="flex items-center justify-between">
            <div className="lg:hidden">
              <p className="text-xs font-bold uppercase tracking-widest text-slate-500">Admin</p>
            </div>
            <p className="text-sm text-slate-500">{t('admin.internalSystem')}</p>
          </div>

          <nav className="flex gap-2 overflow-x-auto pb-1 lg:hidden">
            <Link
              href="/admin"
              className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold ${
                pathname === '/admin'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-700'
              }`}
            >
              {t('admin.modules.dashboard')}
            </Link>
            {visibleNav.map((module) => {
              const href = ADMIN_MODULE_ROUTES[module]
              const active = pathname === href || pathname?.startsWith(`${href}/`)
              return (
                <Link
                  key={module}
                  href={href}
                  className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold ${
                    active ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {t(ADMIN_MODULE_LABELS[module])}
                </Link>
              )
            })}
          </nav>
        </header>
        <main className="flex-1 p-4 lg:p-6">{children}</main>
      </div>
    </div>
  )
}
