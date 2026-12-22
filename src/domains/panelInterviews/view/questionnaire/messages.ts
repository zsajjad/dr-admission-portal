/*
 * Panel interviews: the questionnaire editor (permission panel.manage)
 * (knowledge-base/proposals/panel-interviews.md)
 */
import { defineMessages } from 'react-intl';

const scope = 'app.domains.panelInterviews.questionnaire';

export default defineMessages({
  intro: {
    id: `${scope}.intro`,
    defaultMessage: 'What WR1 tablets ask and what panels rate. Tablets pick up changes at their next student.',
  },
  locked: {
    id: `${scope}.locked`,
    defaultMessage:
      'Locked: {n, plural, one {# student has} other {# students have}} answered. Text edits still allowed.',
  },
  lockedDetail: {
    id: `${scope}.lockedDetail`,
    defaultMessage:
      'Adding, deleting or reordering questions, changing a kind, and adding, removing or re-keying options would change what earlier answers mean, so the server refuses them.',
  },
  noQuestionnaire: {
    id: `${scope}.noQuestionnaire`,
    defaultMessage: 'This session has no panel questionnaire yet. Save the settings to start one.',
  },
  saved: { id: `${scope}.saved`, defaultMessage: 'Saved' },
  saveError: { id: `${scope}.saveError`, defaultMessage: 'Not saved: {error}' },
  save: { id: `${scope}.save`, defaultMessage: 'Save' },
  saving: { id: `${scope}.saving`, defaultMessage: 'Saving…' },
  cancel: { id: `${scope}.cancel`, defaultMessage: 'Cancel' },
  edit: { id: `${scope}.edit`, defaultMessage: 'Edit' },
  add: { id: `${scope}.add`, defaultMessage: 'Add' },
  moveUp: { id: `${scope}.moveUp`, defaultMessage: 'Move {name} up' },
  moveDown: { id: `${scope}.moveDown`, defaultMessage: 'Move {name} down' },
  dragHandle: { id: `${scope}.dragHandle`, defaultMessage: 'Drag {name} to reorder' },
  inactive: { id: `${scope}.inactive`, defaultMessage: 'Inactive' },
  active: { id: `${scope}.active`, defaultMessage: 'Active' },
  charCount: { id: `${scope}.charCount`, defaultMessage: '{n}/{max}' },

  // Settings
  settingsTitle: { id: `${scope}.settingsTitle`, defaultMessage: 'Settings' },
  title: { id: `${scope}.title`, defaultMessage: 'Title' },
  slotMinutes: { id: `${scope}.slotMinutes`, defaultMessage: 'Minutes per group' },
  slotMinutesHelp: {
    id: `${scope}.slotMinutesHelp`,
    defaultMessage: '{min}–{max}, everything included. New groups get the new time.',
  },
  groupTitle: { id: `${scope}.groupTitle`, defaultMessage: 'Group title' },
  groupTitleHelp: {
    id: `${scope}.groupTitleHelp`,
    defaultMessage: 'Printed before the number on the chits, e.g. {example}',
  },
  maxGroupSize: { id: `${scope}.maxGroupSize`, defaultMessage: 'Largest group' },
  maxGroupSizeHelp: { id: `${scope}.maxGroupSizeHelp`, defaultMessage: '{min}–{max} students' },

  // Questions
  questionsTitle: { id: `${scope}.questionsTitle`, defaultMessage: 'Questions' },
  questionsCount: {
    id: `${scope}.questionsCount`,
    defaultMessage: '{active} asked{inactive, plural, =0 {} other {, # inactive}}',
  },
  addQuestion: { id: `${scope}.addQuestion`, defaultMessage: 'Add question' },
  addQuestionLocked: {
    id: `${scope}.addQuestionLocked`,
    defaultMessage: 'Questions can’t be added once students have answered',
  },
  noQuestions: { id: `${scope}.noQuestions`, defaultMessage: 'No questions yet.' },
  optionsCount: { id: `${scope}.optionsCount`, defaultMessage: '{n} options' },
  preview: { id: `${scope}.preview`, defaultMessage: 'Preview' },
  deactivate: { id: `${scope}.deactivate`, defaultMessage: 'Deactivate' },
  activate: { id: `${scope}.activate`, defaultMessage: 'Activate' },
  delete: { id: `${scope}.delete`, defaultMessage: 'Delete' },
  deleteLocked: {
    id: `${scope}.deleteLocked`,
    defaultMessage: 'Students have answered: deactivate instead',
  },
  reorderLocked: { id: `${scope}.reorderLocked`, defaultMessage: 'Locked: the order can’t change' },

  kindCHOOSE: { id: `${scope}.kindCHOOSE`, defaultMessage: 'Choose' },
  kindRANK: { id: `${scope}.kindRANK`, defaultMessage: 'Rank' },
  kindABOUT: { id: `${scope}.kindABOUT`, defaultMessage: 'About me' },
  kindHelpCHOOSE: { id: `${scope}.kindHelpCHOOSE`, defaultMessage: 'Pick the best one; no right answer' },
  kindHelpRANK: { id: `${scope}.kindHelpRANK`, defaultMessage: 'Tap every option in order, best first' },
  kindHelpABOUT: { id: `${scope}.kindHelpABOUT`, defaultMessage: 'About themselves: pick one' },

  // Question form
  newQuestion: { id: `${scope}.newQuestion`, defaultMessage: 'New question' },
  editQuestion: { id: `${scope}.editQuestion`, defaultMessage: 'Question {n}' },
  kind: { id: `${scope}.kind`, defaultMessage: 'Kind' },
  promptUr: { id: `${scope}.promptUr`, defaultMessage: 'Urdu prompt (shown first)' },
  promptEn: { id: `${scope}.promptEn`, defaultMessage: 'English prompt' },
  shortLabel: { id: `${scope}.shortLabel`, defaultMessage: 'Short label for the panel grid' },
  shortLabelHelp: { id: `${scope}.shortLabelHelp`, defaultMessage: 'e.g. “Viral rumour” · {n}/{max}' },
  options: { id: `${scope}.options`, defaultMessage: 'Options' },
  optionsHelp: {
    id: `${scope}.optionsHelp`,
    defaultMessage:
      '{min}–{max} options (a RANK needs at least {rankMin}). The kiosk shows them as large buttons in two columns.',
  },
  optionKey: { id: `${scope}.optionKey`, defaultMessage: 'Key' },
  optionTextUr: { id: `${scope}.optionTextUr`, defaultMessage: 'Urdu text' },
  optionTextEn: { id: `${scope}.optionTextEn`, defaultMessage: 'English text' },
  optionShort: { id: `${scope}.optionShort`, defaultMessage: 'Short label' },
  optionShortLong: {
    id: `${scope}.optionShortLong`,
    defaultMessage: '{n}/{max}: may be cut off on the panel grid',
  },
  addOption: { id: `${scope}.addOption`, defaultMessage: 'Add option' },
  removeOption: { id: `${scope}.removeOption`, defaultMessage: 'Remove option {key}' },
  structureLocked: {
    id: `${scope}.structureLocked`,
    defaultMessage: 'Kind and options are locked: {n, plural, one {# student has} other {# students have}} answered.',
  },
  previewTitle: { id: `${scope}.previewTitle`, defaultMessage: 'What students see' },
  previewNote: { id: `${scope}.previewNote`, defaultMessage: 'The WR1 tablet, as of these edits' },

  // Kiosk preview (the kiosk's own words)
  kioskQuestionOf: { id: `${scope}.kioskQuestionOf`, defaultMessage: 'Question {n} of {total}' },
  kioskHintCHOOSE: { id: `${scope}.kioskHintCHOOSE`, defaultMessage: 'Choose one' },
  kioskHintRANK: { id: `${scope}.kioskHintRANK`, defaultMessage: 'Tap in order, most important first' },
  kioskHintABOUT: { id: `${scope}.kioskHintABOUT`, defaultMessage: 'About you: choose one' },
  kioskEmpty: { id: `${scope}.kioskEmpty`, defaultMessage: '(empty)' },
  previous: { id: `${scope}.previous`, defaultMessage: 'Previous' },
  next: { id: `${scope}.next`, defaultMessage: 'Next' },
  close: { id: `${scope}.close`, defaultMessage: 'Close' },

  // Validation
  required: { id: `${scope}.required`, defaultMessage: 'Needed' },
  tooLong: { id: `${scope}.tooLong`, defaultMessage: '{max} characters or fewer' },
  wholeNumber: { id: `${scope}.wholeNumber`, defaultMessage: 'A whole number from {min} to {max}' },
  noSpaces: { id: `${scope}.noSpaces`, defaultMessage: '1 to {max} characters, no spaces' },
  keyLetter: { id: `${scope}.keyLetter`, defaultMessage: 'One letter, A–Z' },
  keyTwice: { id: `${scope}.keyTwice`, defaultMessage: 'Used twice' },
  optionCount: { id: `${scope}.optionCount`, defaultMessage: '{min} to {max} options' },
  fixErrors: { id: `${scope}.fixErrors`, defaultMessage: 'Check the highlighted fields' },

  // Competencies
  competenciesTitle: { id: `${scope}.competenciesTitle`, defaultMessage: 'Competencies' },
  competenciesHelp: {
    id: `${scope}.competenciesHelp`,
    defaultMessage:
      'Panelists rate each active one from 1 to 4. Panel tablets pick up changes when their screen next opens.',
  },
  addCompetency: { id: `${scope}.addCompetency`, defaultMessage: 'Add competency' },
  newCompetency: { id: `${scope}.newCompetency`, defaultMessage: 'New competency' },
  editCompetency: { id: `${scope}.editCompetency`, defaultMessage: 'Edit {name}' },
  name: { id: `${scope}.name`, defaultMessage: 'Name (English)' },
  nameUr: { id: `${scope}.nameUr`, defaultMessage: 'Name (Urdu)' },
  low: { id: `${scope}.low`, defaultMessage: 'What a 1 looks like' },
  high: { id: `${scope}.high`, defaultMessage: 'What a 4 looks like' },
  ratingsCount: {
    id: `${scope}.ratingsCount`,
    defaultMessage: '{n, plural, =0 {No ratings yet} one {# rating} other {# ratings}}',
  },
  activeToggle: { id: `${scope}.activeToggle`, defaultMessage: 'Rate {name}' },

  // Confirmations
  confirmDeleteTitle: { id: `${scope}.confirmDeleteTitle`, defaultMessage: 'Delete “{name}”?' },
  confirmDeleteBody: {
    id: `${scope}.confirmDeleteBody`,
    defaultMessage: 'The question is removed for good. Nobody has answered it yet.',
  },
  confirmDeactivateQuestionTitle: {
    id: `${scope}.confirmDeactivateQuestionTitle`,
    defaultMessage: 'Stop asking “{name}”?',
  },
  confirmDeactivateQuestionBody: {
    id: `${scope}.confirmDeactivateQuestionBody`,
    defaultMessage:
      'Tablets skip it from their next student. {n, plural, =0 {} one {The # student who answered keeps their answer, but panels won’t see it.} other {The # students who answered keep their answers, but panels won’t see them.}}',
  },
  confirmActivateQuestionTitle: {
    id: `${scope}.confirmActivateQuestionTitle`,
    defaultMessage: 'Ask “{name}” again?',
  },
  confirmActivateQuestionBody: {
    id: `${scope}.confirmActivateQuestionBody`,
    defaultMessage:
      'Tablets ask it from their next student. Students who answered while it was off won’t have an answer to it, like a skipped question.',
  },
  confirmDeactivateCompetencyTitle: {
    id: `${scope}.confirmDeactivateCompetencyTitle`,
    defaultMessage: 'Stop rating “{name}”?',
  },
  confirmDeactivateCompetencyBody: {
    id: `${scope}.confirmDeactivateCompetencyBody`,
    defaultMessage:
      'Students have answered, so the evening has started: panel tablets stop showing it when their screen next opens. Students already rated keep it; the rest won’t have it. {n, plural, =0 {} one {The # rating given stays.} other {The # ratings given stay.}}',
  },
  confirm: { id: `${scope}.confirm`, defaultMessage: 'Yes, go ahead' },
});
