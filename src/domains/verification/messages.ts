/*
 * The verification queue: check each birth date against the uploaded document
 */
import { defineMessages } from 'react-intl';

const scope = 'app.domains.verification';

export default defineMessages({
  title: { id: `${scope}.title`, defaultMessage: 'Verification' },
  intro: {
    id: `${scope}.intro`,
    defaultMessage:
      "Open each application and compare the birth date on the form with the B-form or birth certificate. If they match, verify it. If they don't, type the date from the document and you'll see both dates before you correct it.",
  },
  tabTO_VERIFY: { id: `${scope}.tabTO_VERIFY`, defaultMessage: 'To verify' },
  tabMANUAL: { id: `${scope}.tabMANUAL`, defaultMessage: 'Manual check' },
  tabNO_DOCUMENT: { id: `${scope}.tabNO_DOCUMENT`, defaultMessage: 'No document' },
  noDocumentHint: {
    id: `${scope}.noDocumentHint`,
    defaultMessage:
      "These families haven't uploaded a document yet. Open the student to add one, or ask at the fee desk.",
  },
  manualHint: {
    id: `${scope}.manualHint`,
    defaultMessage:
      'Sent here because the document was unclear, from the admission list, or as a likely duplicate. A new document can be checked again here.',
  },
  branch: { id: `${scope}.branch`, defaultMessage: 'Branch' },
  allBranches: { id: `${scope}.allBranches`, defaultMessage: 'All branches' },
  search: { id: `${scope}.search`, defaultMessage: 'GR, name or father’s name' },
  start: { id: `${scope}.start`, defaultMessage: 'Start verifying' },
  noRows: { id: `${scope}.noRows`, defaultMessage: 'Nothing here. Well done.' },

  colDob: { id: `${scope}.colDob`, defaultMessage: 'Birth date (form)' },
  loadFailed: { id: `${scope}.loadFailed`, defaultMessage: "Couldn't load the list. See the error above." },
  colApplied: { id: `${scope}.colApplied`, defaultMessage: 'Applied' },
  colStudent: { id: `${scope}.colStudent`, defaultMessage: 'Student' },
  colGr: { id: `${scope}.colGr`, defaultMessage: 'GR' },
  colClass: { id: `${scope}.colClass`, defaultMessage: 'Class' },
  colNote: { id: `${scope}.colNote`, defaultMessage: 'Note' },
  openStudent: { id: `${scope}.openStudent`, defaultMessage: 'Open student' },
  feePaid: { id: `${scope}.feePaid`, defaultMessage: 'Fee paid' },

  // The dialog
  progress: { id: `${scope}.progress`, defaultMessage: '{at} of {total}' },
  document: { id: `${scope}.document`, defaultMessage: 'Document' },
  zoomHint: { id: `${scope}.zoomHint`, defaultMessage: 'Click the document to zoom' },
  noDocument: { id: `${scope}.noDocument`, defaultMessage: 'No document uploaded' },
  fatherName: { id: `${scope}.fatherName`, defaultMessage: 'Father' },
  dobOnDocument: { id: `${scope}.dobOnDocument`, defaultMessage: 'Birth date on the document' },
  dobOnForm: { id: `${scope}.dobOnForm`, defaultMessage: 'Birth date on the form' },
  compareHint: {
    id: `${scope}.compareHint`,
    defaultMessage: 'Check it against the date on the document: day, month and year.',
  },
  matches: { id: `${scope}.matches`, defaultMessage: 'Matches the document' },
  doesNotMatch: { id: `${scope}.doesNotMatch`, defaultMessage: "Doesn't match" },
  back: { id: `${scope}.back`, defaultMessage: 'Back' },
  day: { id: `${scope}.day`, defaultMessage: 'Day' },
  month: { id: `${scope}.month`, defaultMessage: 'Month' },
  year: { id: `${scope}.year`, defaultMessage: 'Year' },
  check: { id: `${scope}.check`, defaultMessage: 'Check' },
  skip: { id: `${scope}.skip`, defaultMessage: 'Skip' },
  unclear: { id: `${scope}.unclear`, defaultMessage: 'Document unclear' },
  problemIncomplete: {
    id: `${scope}.problemIncomplete`,
    defaultMessage: 'Type the day, the month and the full year (e.g. 2016).',
  },
  problemNotADate: {
    id: `${scope}.problemNotADate`,
    defaultMessage: "That day doesn't exist. Check the document again.",
  },
  problemFuture: { id: `${scope}.problemFuture`, defaultMessage: "That date hasn't happened yet." },
  problemTooOld: {
    id: `${scope}.problemTooOld`,
    defaultMessage: 'That year is too early for this program. Check it again.',
  },

  verified: { id: `${scope}.verified`, defaultMessage: 'Matches. {name} is verified.' },
  corrected: { id: `${scope}.corrected`, defaultMessage: 'Birth date corrected. {name} is verified.' },
  correctedMoved: {
    id: `${scope}.correctedMoved`,
    defaultMessage: 'Birth date corrected and {name} moved to {className}. Verified.',
  },

  mismatchTitle: { id: `${scope}.mismatchTitle`, defaultMessage: "The dates don't match" },
  onRecord: { id: `${scope}.onRecord`, defaultMessage: 'On record' },
  youTyped: { id: `${scope}.youTyped`, defaultMessage: 'You typed (document)' },
  classMoves: {
    id: `${scope}.classMoves`,
    defaultMessage: 'Correcting it moves the student from {from} to {to}.',
  },
  groupMoves: {
    id: `${scope}.groupMoves`,
    defaultMessage: 'That is a different group: {from} to {to}.',
  },
  leavesSection: {
    id: `${scope}.leavesSection`,
    defaultMessage: 'They also leave their section, and need placing again.',
  },
  classStays: { id: `${scope}.classStays`, defaultMessage: 'The class stays {name}.' },
  classOverridden: {
    id: `${scope}.classOverridden`,
    defaultMessage: 'The class stays {name}: an admin chose it by hand.',
  },
  groupTIFLAN: { id: `${scope}.groupTIFLAN`, defaultMessage: 'Tiflan' },
  groupMUHIBAN: { id: `${scope}.groupMUHIBAN`, defaultMessage: 'Muhibaan' },
  groupNASIRAN: { id: `${scope}.groupNASIRAN`, defaultMessage: 'Nasiran' },
  correctAndVerify: { id: `${scope}.correctAndVerify`, defaultMessage: 'Correct and verify' },
  retype: { id: `${scope}.retype`, defaultMessage: 'Type it again' },

  unclearTitle: { id: `${scope}.unclearTitle`, defaultMessage: 'What is wrong with the document?' },
  unclearBlurred: { id: `${scope}.unclearBlurred`, defaultMessage: 'Blurred or cut off' },
  unclearNoDob: { id: `${scope}.unclearNoDob`, defaultMessage: 'Birth date not visible' },
  unclearWrongDoc: { id: `${scope}.unclearWrongDoc`, defaultMessage: 'Not a B-form or birth certificate' },
  unclearOtherChild: { id: `${scope}.unclearOtherChild`, defaultMessage: "Another child's document" },
  unclearNote: { id: `${scope}.unclearNote`, defaultMessage: 'Note' },
  sendToManual: { id: `${scope}.sendToManual`, defaultMessage: 'Send to manual check' },
  sentToManual: { id: `${scope}.sentToManual`, defaultMessage: '{name} sent to manual check.' },
  cancel: { id: `${scope}.cancel`, defaultMessage: 'Cancel' },

  alreadyDecided: {
    id: `${scope}.alreadyDecided`,
    defaultMessage: 'Someone else already dealt with this one. Moving on.',
  },
  finalizedClassChange: {
    id: `${scope}.finalizedClassChange`,
    defaultMessage:
      'This admission is finalized and the corrected date would move its class. Change it from the admission page instead.',
  },
  done: { id: `${scope}.done`, defaultMessage: 'That was the last one on this page.' },
  close: { id: `${scope}.close`, defaultMessage: 'Close' },
});
