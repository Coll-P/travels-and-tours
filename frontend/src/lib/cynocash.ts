/** Tourists and hosts can earn Cynocash; admin staff cannot. */
export function isCynocashEligibleRole(role: string | null | undefined): boolean {
  return role !== 'admin'
}
