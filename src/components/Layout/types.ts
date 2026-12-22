import { ReactNode } from 'react';

import { Permission } from '@/providers/service/app.schemas';

import { navIcons } from './NavIcons';

export interface NavItemConfig {
  key: string;
  title?: string | ReactNode;
  disabled?: boolean;
  external?: boolean;
  label?: string;
  icon?: keyof typeof navIcons;
  href: string;
  items?: NavItemConfig[];
  /** Shown only to admins with at least one of these */
  permissions?: Permission[];
  /** With permissions: shown to admins without them too (while core rolls a new permission out) */
  orAdmin?: boolean;
  /** Shown only to super admins */
  superAdminOnly?: boolean;
  /** Shown only to super admins and admins (not teachers) */
  adminOnly?: boolean;
  // Matcher cannot be a function in order
  // to be able to use it on the server.
  // If you need to match multiple paths,
  // can extend it to accept multiple matchers.
  matcher?: { type: 'startsWith' | 'equals'; href: string };
}
