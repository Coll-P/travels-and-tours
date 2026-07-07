export type AdminRole =
  | 'super_admin'
  | 'senior_admin'
  | 'content_admin'
  | 'finance_admin'
  | 'support_admin'

/** CMS sections from the Cynophel admin access matrix */
export type AdminModule =
  | 'host_verification'
  | 'host_accounts'
  | 'payments'
  | 'users_cynocash'
  | 'content'
  | 'bookings'
  | 'audit_logs'

export type AdminAccessLevel = 'full' | 'view_only' | 'none'

export interface AdminRoleDefinition {
  key: AdminRole
  labelKey: string
  descriptionKey: string
}

export const ADMIN_ROLES: AdminRoleDefinition[] = [
  {
    key: 'super_admin',
    labelKey: 'admin.roles.superAdmin',
    descriptionKey: 'admin.roles.superAdminDesc',
  },
  {
    key: 'senior_admin',
    labelKey: 'admin.roles.seniorAdmin',
    descriptionKey: 'admin.roles.seniorAdminDesc',
  },
  {
    key: 'content_admin',
    labelKey: 'admin.roles.contentAdmin',
    descriptionKey: 'admin.roles.contentAdminDesc',
  },
  {
    key: 'finance_admin',
    labelKey: 'admin.roles.financeAdmin',
    descriptionKey: 'admin.roles.financeAdminDesc',
  },
  {
    key: 'support_admin',
    labelKey: 'admin.roles.supportAdmin',
    descriptionKey: 'admin.roles.supportAdminDesc',
  },
]

/**
 * Role × module access matrix.
 * Admin login & 2FA is full for all staff (enforced in AdminGate, not listed here).
 */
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

export const ADMIN_MODULE_LABELS: Record<AdminModule, string> = {
  host_verification: 'admin.modules.hostVerification',
  host_accounts: 'admin.modules.hostAccounts',
  payments: 'admin.modules.payments',
  users_cynocash: 'admin.modules.usersCynocash',
  content: 'admin.modules.content',
  bookings: 'admin.modules.bookings',
  audit_logs: 'admin.modules.auditLogs',
}

export const ADMIN_MODULE_ROUTES: Record<AdminModule, string> = {
  host_verification: '/admin/hosts/verification',
  host_accounts: '/admin/hosts/accounts',
  payments: '/admin/payments',
  users_cynocash: '/admin/users',
  content: '/admin/content',
  bookings: '/admin/bookings',
  audit_logs: '/admin/audit',
}

export const ADMIN_NAV_MODULES: AdminModule[] = [
  'host_verification',
  'host_accounts',
  'payments',
  'users_cynocash',
  'content',
  'bookings',
  'audit_logs',
]

export function isAdminStaff(profile: { role?: string; admin_role?: AdminRole | null } | null): boolean {
  return profile?.role === 'admin' && profile.admin_role != null
}

export function getModuleAccess(
  role: AdminRole | null | undefined,
  module: AdminModule,
): AdminAccessLevel {
  if (!role) return 'none'
  return ROLE_PERMISSIONS[role]?.[module] ?? 'none'
}

export function canAccessModule(role: AdminRole | null | undefined, module: AdminModule): boolean {
  return getModuleAccess(role, module) !== 'none'
}

export function canEditModule(role: AdminRole | null | undefined, module: AdminModule): boolean {
  return getModuleAccess(role, module) === 'full'
}

export function isViewOnlyModule(role: AdminRole | null | undefined, module: AdminModule): boolean {
  return getModuleAccess(role, module) === 'view_only'
}

export function isSuperAdmin(role: AdminRole | null | undefined): boolean {
  return role === 'super_admin'
}

export const ADMIN_LOGIN_PATH = '/admin/login'
export const ADMIN_HOME_PATH = '/admin'
