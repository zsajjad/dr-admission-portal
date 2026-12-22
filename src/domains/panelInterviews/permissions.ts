import { Permission } from '@/providers/service/app.schemas';

import { usePermissions } from '@/hooks/usePermissions';

/**
 * Core's permission for the panel interview pages. It isn't in the generated Permission enum until the clients are
 * regenerated after core's panel-interview module lands.
 */
export const PANEL_VIEW = 'panel.view' as Permission;

/** Reads need panel.view. Admins see the pages too while core rolls the permission out. */
export const PANEL_READ: Permission[] = [PANEL_VIEW];

/** The questionnaire editor (settings, questions, competencies). Super admins have it. */
export const PANEL_MANAGE = 'panel.manage' as Permission;

/** What the signed-in admin may see in the panel interview pages. The API enforces the same rules. */
export function usePanelAccess() {
  const { has, isAdmin, isLoading } = usePermissions();
  return { isLoading, canRead: has(...PANEL_READ) || isAdmin };
}
