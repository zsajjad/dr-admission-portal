/*
 * Review of staff app work the server flagged on sync
 */
import { defineMessages } from 'react-intl';

const scope = 'app.domains.syncReview';

export default defineMessages({
  title: { id: `${scope}.title`, defaultMessage: 'Flagged staff app work' },
  intro: {
    id: `${scope}.intro`,
    defaultMessage:
      'The staff app flags work for the office: work a phone sent after it was logged out, and attendance marked for an earlier day, which were saved when they arrived; and panel answers or marks the server refused, which were not saved. Check it, then mark it reviewed.',
  },
  toReview: { id: `${scope}.toReview`, defaultMessage: 'To review' },
  reviewed: { id: `${scope}.reviewed`, defaultMessage: 'Reviewed' },
  reasonFilter: { id: `${scope}.reasonFilter`, defaultMessage: 'Why it was flagged' },
  allReasons: { id: `${scope}.allReasons`, defaultMessage: 'All' },
  staffFilter: { id: `${scope}.staffFilter`, defaultMessage: 'Sent by' },
  noRowsToReview: { id: `${scope}.noRowsToReview`, defaultMessage: 'Nothing to review' },
  noRowsReviewed: { id: `${scope}.noRowsReviewed`, defaultMessage: 'Nothing reviewed yet' },

  // Columns
  colReceived: { id: `${scope}.colReceived`, defaultMessage: 'Received' },
  colWhat: { id: `${scope}.colWhat`, defaultMessage: 'What it did' },
  colWhy: { id: `${scope}.colWhy`, defaultMessage: 'Why flagged' },
  colWho: { id: `${scope}.colWho`, defaultMessage: 'Sent by' },
  colPhone: { id: `${scope}.colPhone`, defaultMessage: 'Phone' },
  colMadeAt: { id: `${scope}.colMadeAt`, defaultMessage: 'Made on the phone' },
  colReviewed: { id: `${scope}.colReviewed`, defaultMessage: 'Reviewed' },

  // Reasons
  reasonSENT_AFTER_LOGOUT: { id: `${scope}.reasonSENT_AFTER_LOGOUT`, defaultMessage: 'Sent after logout' },
  reasonLATE_DAY: { id: `${scope}.reasonLATE_DAY`, defaultMessage: 'Earlier day' },
  reasonLATE_GRADE: { id: `${scope}.reasonLATE_GRADE`, defaultMessage: 'Late grade' },
  reasonPANEL_REFUSED: { id: `${scope}.reasonPANEL_REFUSED`, defaultMessage: 'Panel item refused' },
  reasonPANEL_REFUSEDHint: {
    id: `${scope}.reasonPANEL_REFUSEDHint`,
    defaultMessage: 'A panel tablet sent this but the server did not save it. The tablet showed the same note.',
  },
  typePanelAnswers: {
    id: `${scope}.typePanelAnswers`,
    defaultMessage: 'Questionnaire answers: {student} · GR {gr} ({answers} answers)',
  },
  typePanelRate: {
    id: `${scope}.typePanelRate`,
    defaultMessage:
      'Panel marks: {student} · GR {gr}{place, select, none {} other { · {place}}} · seat {position} ({ratings} ratings{pick, select, none {} other {, class {pick}}})',
  },
  unknownStudent: { id: `${scope}.unknownStudent`, defaultMessage: 'unknown student' },
  panelCodeLabel: { id: `${scope}.panelCodeLabel`, defaultMessage: 'Why it was refused' },
  panelCodeALREADY_GROUPED: {
    id: `${scope}.panelCodeALREADY_GROUPED`,
    defaultMessage: 'The student answered again after being put in a group or given a class.',
  },
  panelCodeADMISSION_NOT_FOUND: {
    id: `${scope}.panelCodeADMISSION_NOT_FOUND`,
    defaultMessage: 'No admission with this GR in this session. The GR may have been typed wrong.',
  },
  panelCodeNOT_IN_BAND: {
    id: `${scope}.panelCodeNOT_IN_BAND`,
    defaultMessage: 'The student is not in Muhibaan 9–12 or Nasiran, so has no panel interview.',
  },
  panelCodeGROUP_NOT_FOUND: {
    id: `${scope}.panelCodeGROUP_NOT_FOUND`,
    defaultMessage: 'The group was not found (cancelled, or in another branch).',
  },
  panelCodeNOT_IN_GROUP: {
    id: `${scope}.panelCodeNOT_IN_GROUP`,
    defaultMessage: 'The student was no longer in this group (moved or the group was changed).',
  },
  panelCodeINVALID_CLASS: {
    id: `${scope}.panelCodeINVALID_CLASS`,
    defaultMessage: 'The class picked is not one this student can be given.',
  },
  panelCodeROLE_REQUIRED: {
    id: `${scope}.panelCodeROLE_REQUIRED`,
    defaultMessage: 'This staff login does not have the role for this (questionnaire tablet or panelist).',
  },
  panelCodeDEVICE_REVOKED: {
    id: `${scope}.panelCodeDEVICE_REVOKED`,
    defaultMessage: 'Made after the tablet was logged out.',
  },
  panelCodeCLOCK_WRONG: { id: `${scope}.panelCodeCLOCK_WRONG`, defaultMessage: "The tablet's clock was wrong." },
  panelCodeVALIDATION: {
    id: `${scope}.panelCodeVALIDATION`,
    defaultMessage: 'What the tablet sent was incomplete or did not match the questions. See the note below.',
  },
  panelCodeOTHER: { id: `${scope}.panelCodeOTHER`, defaultMessage: 'See the note below.' },
  firstAnswersKept: {
    id: `${scope}.firstAnswersKept`,
    defaultMessage:
      'The first answers were kept: they are what the panel saw. These later answers were not saved. Nothing to fix unless the first answers were wrong.',
  },
  reasonSENT_AFTER_LOGOUTHint: {
    id: `${scope}.reasonSENT_AFTER_LOGOUTHint`,
    defaultMessage: 'The phone was logged out, then sent work it had made before the logout.',
  },
  reasonLATE_DAYHint: {
    id: `${scope}.reasonLATE_DAYHint`,
    defaultMessage: 'Attendance was marked for a day that had already passed.',
  },
  reasonLATE_GRADEHint: {
    id: `${scope}.reasonLATE_GRADEHint`,
    defaultMessage: 'A training grade sent long after the testing window closed. It was applied; check it.',
  },

  // What it did
  typeAttendance: {
    id: `${scope}.typeAttendance`,
    defaultMessage: 'Attendance for {section}, {date}: {absent} absent',
  },
  typeInterview: { id: `${scope}.typeInterview`, defaultMessage: 'Interview of GR {gr}' },
  unknownSection: { id: `${scope}.unknownSection`, defaultMessage: 'a section' },
  phoneLoggedOut: { id: `${scope}.phoneLoggedOut`, defaultMessage: 'logged out {date}' },
  phoneDiscarded: { id: `${scope}.phoneDiscarded`, defaultMessage: 'unsent work discarded' },
  phoneGone: { id: `${scope}.phoneGone`, defaultMessage: 'Unknown phone' },
  reviewedBy: { id: `${scope}.reviewedBy`, defaultMessage: '{name}, {date}' },

  // Actions
  markReviewed: { id: `${scope}.markReviewed`, defaultMessage: 'Mark reviewed' },
  backToReview: { id: `${scope}.backToReview`, defaultMessage: 'Back to review' },
  selected: { id: `${scope}.selected`, defaultMessage: 'Selected: {count}' },
  reviewTitle: { id: `${scope}.reviewTitle`, defaultMessage: 'Mark {count} items reviewed' },
  reopenTitle: { id: `${scope}.reopenTitle`, defaultMessage: 'Put {count} items back to review' },
  reviewExplain: {
    id: `${scope}.reviewExplain`,
    defaultMessage: 'This records that you checked them. It doesn’t change the attendance or anything else they saved.',
  },
  noteOptional: { id: `${scope}.noteOptional`, defaultMessage: 'Note (optional): what you checked or did' },
  done: { id: `${scope}.done`, defaultMessage: 'Updated: {count}' },
  failed: { id: `${scope}.failed`, defaultMessage: 'Could not update' },

  // Detail
  detailTitle: { id: `${scope}.detailTitle`, defaultMessage: 'Flagged item' },
  itemId: { id: `${scope}.itemId`, defaultMessage: 'Item ID' },
  appVersion: { id: `${scope}.appVersion`, defaultMessage: 'App version' },
  noteToPhone: { id: `${scope}.noteToPhone`, defaultMessage: 'Note sent to the phone' },
  payload: { id: `${scope}.payload`, defaultMessage: 'What the phone sent' },
  close: { id: `${scope}.close`, defaultMessage: 'Close' },
});
