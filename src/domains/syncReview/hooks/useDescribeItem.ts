import { useCallback } from 'react';

import { useIntl } from 'react-intl';

import { StaffSyncReviewItem } from '@/providers/service/app.schemas';

import messages from '../messages';

/** What core sends for panel items (StaffSyncReviewPanel); read loosely until the clients are regenerated */
export interface PanelReviewInfo {
  reasonCode: string;
  studentName?: string;
  grNumber?: string;
  panelName?: string;
  groupLabel?: string;
  position?: string;
  answers?: number;
  ratings?: number;
  classPick?: string;
  firstAnswersKept: boolean;
}

export const panelOf = (item: StaffSyncReviewItem) => (item as { panel?: PanelReviewInfo }).panel;

/** One line saying what a sync item did, from its type and payload */
export function useDescribeItem() {
  const intl = useIntl();
  return useCallback(
    (item: StaffSyncReviewItem) => {
      const p = item.payload as Record<string, unknown>;
      if (item.type === 'attendance.mark') {
        return intl.formatMessage(messages.typeAttendance, {
          section: item.section?.displayName ?? intl.formatMessage(messages.unknownSection),
          date: typeof p.date === 'string' ? p.date : '?',
          absent: Array.isArray(p.absentAdmissionIds) ? p.absentAdmissionIds.length : 0,
        });
      }
      if (item.type === 'interview.submit') {
        return intl.formatMessage(messages.typeInterview, { gr: typeof p.grNumber === 'string' ? p.grNumber : '?' });
      }
      const panel = panelOf(item);
      if (panel) {
        const student = panel.studentName ?? intl.formatMessage(messages.unknownStudent);
        if (item.type === 'panel.answers') {
          return intl.formatMessage(messages.typePanelAnswers, {
            student,
            gr: panel.grNumber ?? '?',
            answers: panel.answers ?? 0,
          });
        }
        return intl.formatMessage(messages.typePanelRate, {
          student,
          gr: panel.grNumber ?? '?',
          place: [panel.panelName, panel.groupLabel].filter(Boolean).join(' ') || 'none',
          position: panel.position ?? '?',
          ratings: panel.ratings ?? 0,
          pick: panel.classPick ?? 'none',
        });
      }
      return item.type;
    },
    [intl],
  );
}
