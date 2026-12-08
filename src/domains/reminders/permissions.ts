import { Permission } from '@/providers/service/app.schemas';

import { usePermissions } from '@/hooks/usePermissions';

/** The lists open with families.remind, or with families.read / families.manage (read only). */
export const REMINDERS_READ: Permission[] = [
  Permission.familiesremind,
  Permission.familiesread,
  Permission.familiesmanage,
];

/** What the signed-in admin may do on the reminders page. The API enforces the same rules. */
export function useRemindersAccess() {
  const { has, isLoading } = usePermissions();
  return { isLoading, canRead: has(...REMINDERS_READ), canSend: has(Permission.familiesremind) };
}
