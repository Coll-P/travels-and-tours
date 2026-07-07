'use client'

import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { useAuth } from '@/context/AuthContext'
import { useAdminRole } from '@/components/admin/AdminGate'
import { LoadingState } from '@/components/content/LoadingState'
import { fetchStaff, inviteStaff, toggleStaffActive, updateStaffRole } from '@/lib/admin-staff'
import { ADMIN_ROLES, isSuperAdmin } from '@/lib/admin-roles'
import type { AdminRole } from '@/lib/admin-roles'

export function AdminStaffPage() {
  const { t } = useTranslation()
  const { session } = useAuth()
  const adminRole = useAdminRole()
  const queryClient = useQueryClient()

  const [email, setEmail] = useState('')
  const [fullName, setFullName] = useState('')
  const [role, setRole] = useState<AdminRole>('support_admin')
  const [error, setError] = useState<string | null>(null)
  const [inviting, setInviting] = useState(false)

  const staffQuery = useQuery({
    queryKey: ['admin', 'staff'],
    enabled: Boolean(session?.access_token && isSuperAdmin(adminRole)),
    queryFn: () => fetchStaff(session!.access_token),
  })

  if (!isSuperAdmin(adminRole)) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-800">
        {t('admin.accessDenied')}
      </div>
    )
  }

  const invite = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!session?.access_token) return
    setInviting(true)
    setError(null)
    try {
      await inviteStaff(session.access_token, { email, full_name: fullName, admin_role: role })
      setEmail('')
      setFullName('')
      void queryClient.invalidateQueries({ queryKey: ['admin', 'staff'] })
    } catch (err) {
      setError(err instanceof Error ? err.message : t('admin.staff.inviteError'))
    } finally {
      setInviting(false)
    }
  }

  const items = staffQuery.data?.items ?? []

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-xs font-bold uppercase tracking-widest text-slate-500">{t('admin.staff.module')}</p>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">{t('admin.staff.title')}</h1>
        <p className="mt-1 text-sm text-slate-600">{t('admin.staff.subtitle')}</p>
      </div>

      <form onSubmit={(e) => void invite(e)} className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
        <h2 className="text-lg font-semibold text-slate-900">{t('admin.staff.inviteTitle')}</h2>
        <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder={t('admin.staff.emailPlaceholder')} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" required type="email" />
        <input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder={t('admin.staff.namePlaceholder')} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        <select value={role} onChange={(e) => setRole(e.target.value as AdminRole)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
          {ADMIN_ROLES.filter((r) => r.key !== 'super_admin').map((r) => (
            <option key={r.key} value={r.key}>{t(r.labelKey)}</option>
          ))}
        </select>
        {error ? <p className="text-sm text-red-600">{error}</p> : null}
        <button type="submit" disabled={inviting} className="rounded-lg bg-cynophel-navy px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
          {inviting ? t('admin.staff.inviting') : t('admin.staff.invite')}
        </button>
      </form>

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        {staffQuery.isLoading ? (
          <LoadingState />
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="text-xs uppercase text-slate-500">
                <tr>
                  <th className="py-2">{t('admin.staff.colUser')}</th>
                  <th className="px-4 py-2">{t('admin.staff.colRole')}</th>
                  <th className="py-2">{t('admin.staff.colStatus')}</th>
                  <th className="py-2" />
                </tr>
              </thead>
              <tbody>
                {items.map((member) => (
                  <tr key={member.id} className="border-t border-slate-100">
                    <td className="py-3">
                      <p className="font-medium">{member.full_name ?? member.email}</p>
                      <p className="text-xs text-slate-500">{member.email}</p>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={member.admin_role}
                        disabled={member.admin_role === 'super_admin'}
                        onChange={(e) =>
                          void updateStaffRole(session!.access_token, member.id, e.target.value as AdminRole).then(() =>
                            queryClient.invalidateQueries({ queryKey: ['admin', 'staff'] }),
                          )
                        }
                        className="rounded border border-slate-300 px-2 py-1 text-xs"
                      >
                        {ADMIN_ROLES.map((r) => (
                          <option key={r.key} value={r.key}>{t(r.labelKey)}</option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3">{member.is_active ? t('admin.staff.active') : t('admin.staff.inactive')}</td>
                    <td className="py-3 text-right">
                      {member.admin_role !== 'super_admin' ? (
                        <button
                          type="button"
                          onClick={() =>
                            void toggleStaffActive(session!.access_token, member.id).then(() =>
                              queryClient.invalidateQueries({ queryKey: ['admin', 'staff'] }),
                            )
                          }
                          className="text-xs font-semibold text-slate-700 underline"
                        >
                          {member.is_active ? t('admin.staff.deactivate') : t('admin.staff.reactivate')}
                        </button>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
