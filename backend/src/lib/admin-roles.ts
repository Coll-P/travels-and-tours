export type AdminRole =
  | 'super_admin'
  | 'senior_admin'
  | 'content_admin'
  | 'finance_admin'
  | 'support_admin'

export type AdminModule =
  | 'host_verification'
  | 'host_accounts'
  | 'payments'
  | 'users_cynocash'
  | 'content'
  | 'bookings'
  | 'audit_logs'

export type AdminAccessLevel = 'full' | 'view_only' | 'none'

export const ROLE_PERMISSIONS: Record<AdminRole, Record<AdminModule, AdminAccessLevel>> = {
  super_admin: {
    host_verification: 'full',
    host_accounts: 'full',
    payments: 'full',
    users_cynocash: 'full',
    content: 'full',
    bookings: 'full',
    audit_logs: 'full',
  },
  senior_admin: {
    host_verification: 'full',
    host_accounts: 'full',
    payments: 'full',
    users_cynocash: 'full',
    content: 'full',
    bookings: 'full',
    audit_logs: 'view_only',
  },
  content_admin: {
    host_verification: 'full',
    host_accounts: 'view_only',
    payments: 'none',
    users_cynocash: 'none',
    content: 'full',
    bookings: 'none',
    audit_logs: 'none',
  },
  finance_admin: {
    host_verification: 'none',
    host_accounts: 'full',
    payments: 'full',
    users_cynocash: 'view_only',
    content: 'none',
    bookings: 'view_only',
    audit_logs: 'none',
  },
  support_admin: {
    host_verification: 'view_only',
    host_accounts: 'view_only',
    payments: 'view_only',
    users_cynocash: 'full',
    content: 'none',
    bookings: 'full',
    audit_logs: 'none',
  },
}

export function getModuleAccess(
  role: AdminRole | null | undefined,
  module: AdminModule,
): AdminAccessLevel {
  if (!role) return 'none'
  return ROLE_PERMISSIONS[role]?.[module] ?? 'none'
}

export function canEditModule(role: AdminRole | null | undefined, module: AdminModule): boolean {
  return getModuleAccess(role, module) === 'full'
}
