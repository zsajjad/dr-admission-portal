import { redirect } from 'next/navigation';

import { routes } from '@/router/routes';

export default function PanelInterviewsHome() {
  redirect(routes.panelInterviews.live);
}
