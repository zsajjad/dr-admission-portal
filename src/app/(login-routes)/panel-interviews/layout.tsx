import { ReactNode } from 'react';

import { PanelShell } from '@/domains/panelInterviews/components/PanelShell';

export default function PanelInterviewsLayout({ children }: Readonly<{ children: ReactNode }>) {
  return <PanelShell>{children}</PanelShell>;
}
