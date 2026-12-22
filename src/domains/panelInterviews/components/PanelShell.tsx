'use client';

import { ReactNode } from 'react';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { Box, Stack, Tab, Tabs } from '@mui/material';

import { PageHeading } from '@/components/PageHeading';
import { RequirePermission } from '@/components/RequirePermission';

import { FormattedMessage } from '@/theme/FormattedMessage';

import { usePermissions } from '@/hooks/usePermissions';

import { routes } from '@/router/routes';

import messages from '../messages';
import { PANEL_MANAGE, PANEL_READ } from '../permissions';
import reportMessages from '../reportMessages';

const TABS = [
  { href: routes.panelInterviews.live, label: messages.tabLive },
  { href: routes.panelInterviews.results, label: messages.tabResults },
  { href: routes.panelInterviews.roster, label: reportMessages.tabRoster },
  { href: routes.panelInterviews.calibration, label: reportMessages.tabCalibration },
  { href: routes.panelInterviews.questionnaire, label: messages.tabQuestionnaire, needs: PANEL_MANAGE },
];

/** Heading, tabs and the read-permission check shared by the panel interview pages */
export function PanelShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { has } = usePermissions();
  const tabs = TABS.filter((tab) => !tab.needs || has(tab.needs));
  const current = tabs.find((tab) => pathname === tab.href || pathname.startsWith(`${tab.href}/`))?.href ?? false;

  return (
    <Stack>
      <PageHeading heading={messages.title} />
      <RequirePermission anyOf={[...PANEL_READ, PANEL_MANAGE]} orAdmin>
        <Box sx={{ mb: 2.5, borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={current} variant="scrollable" scrollButtons="auto">
            {tabs.map((tab) => (
              <Tab
                key={tab.href}
                value={tab.href}
                label={<FormattedMessage {...tab.label} />}
                component={Link}
                href={tab.href}
              />
            ))}
          </Tabs>
        </Box>
        {children}
      </RequirePermission>
    </Stack>
  );
}
