/*
 * Reminders: WhatsApp reminders that bring families back for this session's admission
 * (knowledge-base/family-admission-contract.md, "Reminders")
 */
import { defineMessages } from 'react-intl';

const scope = 'app.domains.reminders';

export default defineMessages({
  title: { id: `${scope}.title`, defaultMessage: 'Reminders' },
  intro: {
    id: `${scope}.intro`,
    defaultMessage:
      'Send a WhatsApp reminder with the family’s personal admission link: tick families and send (paid, through WhatsApp’s API), or open one family’s chat and send it yourself (free). Each number gets at most 3 reminders a session, at least 48 hours apart. Numbers that replied STOP are skipped.',
  },
  tabReturning: { id: `${scope}.tabReturning`, defaultMessage: 'Last year’s students' },
  tabWebsite: { id: `${scope}.tabWebsite`, defaultMessage: 'Left on the website' },
  returningHelp: {
    id: `${scope}.returningHelp`,
    defaultMessage: 'Students of {session} who aren’t admitted this session yet, best result first.',
  },
  websiteHelp: {
    id: `${scope}.websiteHelp`,
    defaultMessage: 'Numbers that signed in, or asked for a code, on the website and have no admission this session.',
  },
  noTemplate: {
    id: `${scope}.noTemplate`,
    defaultMessage:
      'Sending is off: no reminder template is set in core (WHATSAPP_ADMISSION_REMINDER_TEMPLATE). The lists still show.',
  },
  readOnly: {
    id: `${scope}.readOnly`,
    defaultMessage: 'You can see these lists. Sending needs the “families.remind” permission.',
  },

  // Filters
  bands: { id: `${scope}.bands`, defaultMessage: 'Result' },
  bandsGreen: { id: `${scope}.bandsGreen`, defaultMessage: 'Green only' },
  bandsGreenAmber: { id: `${scope}.bandsGreenAmber`, defaultMessage: 'Green and amber' },
  bandsAll: { id: `${scope}.bandsAll`, defaultMessage: 'Everyone' },
  rank: { id: `${scope}.rank`, defaultMessage: 'Rank in class' },
  rankAny: { id: `${scope}.rankAny`, defaultMessage: 'Any' },
  rankTop: { id: `${scope}.rankTop`, defaultMessage: 'Top {n}' },
  onlyRemindable: { id: `${scope}.onlyRemindable`, defaultMessage: 'Only those a reminder can go to now' },
  stage: { id: `${scope}.stage`, defaultMessage: 'How far they got' },
  stageAll: { id: `${scope}.stageAll`, defaultMessage: 'All' },
  stageSIGNED_IN: { id: `${scope}.stageSIGNED_IN`, defaultMessage: 'Signed in' },
  stageCODE_REQUESTED: { id: `${scope}.stageCODE_REQUESTED`, defaultMessage: 'Asked for a code' },
  idle: { id: `${scope}.idle`, defaultMessage: 'Not seen for' },
  idleHours: { id: `${scope}.idleHours`, defaultMessage: '{n} hours' },

  // Columns
  gr: { id: `${scope}.gr`, defaultMessage: 'GR' },
  name: { id: `${scope}.name`, defaultMessage: 'Name' },
  lastClass: { id: `${scope}.lastClass`, defaultMessage: 'Last class' },
  branch: { id: `${scope}.branch`, defaultMessage: 'Branch' },
  result: { id: `${scope}.result`, defaultMessage: 'Result' },
  rankOf: { id: `${scope}.rankOf`, defaultMessage: '{rank} of {of}' },
  phone: { id: `${scope}.phone`, defaultMessage: 'Number' },
  lastSeen: { id: `${scope}.lastSeen`, defaultMessage: 'Last seen' },
  studentsOnRecord: { id: `${scope}.studentsOnRecord`, defaultMessage: 'Students on record' },
  reminders: { id: `${scope}.reminders`, defaultMessage: 'Reminders' },
  status: { id: `${scope}.status`, defaultMessage: 'Status' },

  // Status
  canSend: { id: `${scope}.canSend`, defaultMessage: 'Can send' },
  noMobile: { id: `${scope}.noMobile`, defaultMessage: 'No mobile number' },
  OPTED_OUT: { id: `${scope}.OPTED_OUT`, defaultMessage: 'Replied STOP' },
  LIMIT_REACHED: { id: `${scope}.LIMIT_REACHED`, defaultMessage: '3 sent' },
  TOO_SOON: { id: `${scope}.TOO_SOON`, defaultMessage: 'Next on {date}' },
  bandGREEN: { id: `${scope}.bandGREEN`, defaultMessage: 'Green' },
  bandAMBER: { id: `${scope}.bandAMBER`, defaultMessage: 'Amber' },
  bandRED: { id: `${scope}.bandRED`, defaultMessage: 'Red' },
  bandNO_RECORD: { id: `${scope}.bandNO_RECORD`, defaultMessage: 'No record' },

  // Sending
  selectPage: { id: `${scope}.selectPage`, defaultMessage: 'Select every family on this page that can be sent to' },
  send: {
    id: `${scope}.send`,
    defaultMessage: 'Send reminder to {n, plural, one {# family} other {# families}}',
  },
  confirmTitle: { id: `${scope}.confirmTitle`, defaultMessage: 'Send WhatsApp reminders?' },
  confirmBody: {
    id: `${scope}.confirmBody`,
    defaultMessage:
      '{n, plural, one {# family} other {# families}} will get the admissions message with their own link. This can’t be undone.',
  },
  cancel: { id: `${scope}.cancel`, defaultMessage: 'Cancel' },
  confirm: { id: `${scope}.confirm`, defaultMessage: 'Send' },
  sentResult: {
    id: `${scope}.sentResult`,
    defaultMessage:
      'Sent {sent}. WhatsApp refused {failed}. Skipped {skipped} (already admitted, replied STOP, too soon or 3 sent).',
  },
  empty: { id: `${scope}.empty`, defaultMessage: 'No one to show.' },

  // Free reminder, sent by hand from WhatsApp
  chat: { id: `${scope}.chat`, defaultMessage: 'Free chat' },
  chatOpen: { id: `${scope}.chatOpen`, defaultMessage: 'Open chat' },
  chatTip: {
    id: `${scope}.chatTip`,
    defaultMessage: 'Opens this family’s WhatsApp chat with the message and their link typed. You press send.',
  },
  chatHelp: {
    id: `${scope}.chatHelp`,
    defaultMessage:
      '“Open chat” opens the family’s chat with the message typed, and you press send. It goes from the WhatsApp signed in on this device, and counts as a reminder as soon as you click.',
  },
  openIn: { id: `${scope}.openIn`, defaultMessage: 'Open chats in' },
  openInWeb: { id: `${scope}.openInWeb`, defaultMessage: 'WhatsApp Web' },
  openInApp: { id: `${scope}.openInApp`, defaultMessage: 'WhatsApp app' },
  chatOpened: {
    id: `${scope}.chatOpened`,
    defaultMessage: 'Chat opened for {phone}. Press send in WhatsApp.',
  },
  chatAgain: { id: `${scope}.chatAgain`, defaultMessage: 'Open it again' },
  // A sign-in link to paste into a chat the parent started
  link: { id: `${scope}.link`, defaultMessage: 'Sign-in link' },
  linkOther: { id: `${scope}.linkOther`, defaultMessage: 'Sign-in link for another number' },
  linkTitle: { id: `${scope}.linkTitle`, defaultMessage: 'Family sign-in link' },
  linkHelp: {
    id: `${scope}.linkHelp`,
    defaultMessage:
      'For a parent who messaged us on WhatsApp: paste this link into their chat. It opens the website signed in as their number, with no code, so the reply is free. It is not counted as a reminder.',
  },
  linkWhich: { id: `${scope}.linkWhich`, defaultMessage: 'Which number is the chat with?' },
  linkPhone: { id: `${scope}.linkPhone`, defaultMessage: 'Mobile number of the chat' },
  linkPhoneHelp: {
    id: `${scope}.linkPhoneHelp`,
    defaultMessage: 'The number the parent messaged from, for example 0300 1234567.',
  },
  linkPhoneBad: {
    id: `${scope}.linkPhoneBad`,
    defaultMessage: 'Enter a Pakistani mobile number, like 0300 1234567.',
  },
  linkMake: { id: `${scope}.linkMake`, defaultMessage: 'Make link' },
  linkMaking: { id: `${scope}.linkMaking`, defaultMessage: 'Making the link…' },
  linkRetry: { id: `${scope}.linkRetry`, defaultMessage: 'Try again' },
  linkFailed: { id: `${scope}.linkFailed`, defaultMessage: 'The link could not be made.' },
  linkFor: { id: `${scope}.linkFor`, defaultMessage: 'Link for {phone}' },
  linkOnlyFor: {
    id: `${scope}.linkOnlyFor`,
    defaultMessage:
      'Send it only in the chat with {phone}: whoever opens it is signed in as that family. It works until {date}.',
  },
  linkCopyByHand: {
    id: `${scope}.linkCopyByHand`,
    defaultMessage:
      'This browser did not allow copying. Select the link above and copy it by hand. Send it only in the chat with {phone}.',
  },
  linkCopy: { id: `${scope}.linkCopy`, defaultMessage: 'Copy link' },
  linkCopied: { id: `${scope}.linkCopied`, defaultMessage: 'Link copied. Paste it into the family’s chat.' },
  linkClose: { id: `${scope}.linkClose`, defaultMessage: 'Close' },
});
