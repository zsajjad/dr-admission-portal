/* Panel interviews: the roster and the calibration report (knowledge-base/proposals/panel-interviews.md) */
import { defineMessages } from 'react-intl';

const scope = 'app.domains.panelInterviews.reports';

export default defineMessages({
  tabRoster: { id: `${scope}.tabRoster`, defaultMessage: 'Roster' },
  tabCalibration: { id: `${scope}.tabCalibration`, defaultMessage: 'Calibration' },
  allPanels: { id: `${scope}.allPanels`, defaultMessage: 'All panels' },
  panel: { id: `${scope}.panel`, defaultMessage: 'Panel' },
  evening: { id: `${scope}.evening`, defaultMessage: 'Evening' },
  allEvenings: { id: `${scope}.allEvenings`, defaultMessage: 'All evenings' },
  print: { id: `${scope}.print`, defaultMessage: 'Print' },
  downloadCsv: { id: `${scope}.downloadCsv`, defaultMessage: 'Download CSV' },
  downloadFailed: { id: `${scope}.downloadFailed`, defaultMessage: 'Couldn’t download the CSV. Try again.' },
  rosterIntro: {
    id: `${scope}.rosterIntro`,
    defaultMessage: 'Who sat where: every group in the order it was formed, seat 1 on the panel’s left.',
  },
  noGroups: { id: `${scope}.noGroups`, defaultMessage: 'No groups yet.' },
  groupTimes: { id: `${scope}.groupTimes`, defaultMessage: 'Formed {formed} · started {started} · ended {ended}' },
  stateBENCH: { id: `${scope}.stateBENCH`, defaultMessage: 'On the bench' },
  stateIN_ROOM: { id: `${scope}.stateIN_ROOM`, defaultMessage: 'In the room' },
  stateDECIDED: { id: `${scope}.stateDECIDED`, defaultMessage: 'Decided' },
  stateCANCELLED: { id: `${scope}.stateCANCELLED`, defaultMessage: 'Cancelled' },
  colSeat: { id: `${scope}.colSeat`, defaultMessage: 'Seat' },
  colName: { id: `${scope}.colName`, defaultMessage: 'Name' },
  colGr: { id: `${scope}.colGr`, defaultMessage: 'GR' },
  colAge: { id: `${scope}.colAge`, defaultMessage: 'Age' },
  colClassByAge: { id: `${scope}.colClassByAge`, defaultMessage: 'Class by age' },
  colDecision: { id: `${scope}.colDecision`, defaultMessage: 'Decision' },

  calIntro: {
    id: `${scope}.calIntro`,
    defaultMessage:
      'How each panelist marks compared with the other two on the same students. Use it to talk with a panelist, not to judge them. Flags show from {min} students.',
  },
  panelistsHeading: { id: `${scope}.panelistsHeading`, defaultMessage: 'Panelists' },
  panelsHeading: { id: `${scope}.panelsHeading`, defaultMessage: 'Panels' },
  colPanelist: { id: `${scope}.colPanelist`, defaultMessage: 'Panelist' },
  colGroups: { id: `${scope}.colGroups`, defaultMessage: 'Groups' },
  colStudents: { id: `${scope}.colStudents`, defaultMessage: 'Students' },
  colOverall: { id: `${scope}.colOverall`, defaultMessage: 'Mean' },
  colLeniency: { id: `${scope}.colLeniency`, defaultMessage: 'Leniency' },
  colSpread: { id: `${scope}.colSpread`, defaultMessage: 'Spread' },
  colOnesFours: { id: `${scope}.colOnesFours`, defaultMessage: '1s / 4s' },
  colAgreement: { id: `${scope}.colAgreement`, defaultMessage: 'Agrees' },
  colAboveBelow: { id: `${scope}.colAboveBelow`, defaultMessage: 'Above / below age' },
  colFlags: { id: `${scope}.colFlags`, defaultMessage: 'Flags' },
  helpOverall: { id: `${scope}.helpOverall`, defaultMessage: 'Their average rating, 1 to 4.' },
  helpLeniency: {
    id: `${scope}.helpLeniency`,
    defaultMessage:
      'Their average minus the other two panelists’ average on the same students. Plus is generous, minus is strict. Flagged at ±{n} or more.',
  },
  helpSpread: {
    id: `${scope}.helpSpread`,
    defaultMessage: 'How much their ratings vary. Near 0 means they give everyone the same mark.',
  },
  helpOnesFours: {
    id: `${scope}.helpOnesFours`,
    defaultMessage: 'Share of their ratings that are 1 or 4. Flagged when together they are {n}% or more.',
  },
  helpAgreement: {
    id: `${scope}.helpAgreement`,
    defaultMessage: 'How often their class pick matched the final decision. Flagged under {n}%.',
  },
  helpAboveBelow: {
    id: `${scope}.helpAboveBelow`,
    defaultMessage: 'Picks above and below the class the student’s age gives.',
  },
  helpCompetency: { id: `${scope}.helpCompetency`, defaultMessage: 'Their average for {name}.' },
  flagLENIENT: { id: `${scope}.flagLENIENT`, defaultMessage: 'Generous' },
  flagHARSH: { id: `${scope}.flagHARSH`, defaultMessage: 'Strict' },
  flagLOW_AGREEMENT: { id: `${scope}.flagLOW_AGREEMENT`, defaultMessage: 'Low agreement' },
  flagEXTREMES: { id: `${scope}.flagEXTREMES`, defaultMessage: 'Many 1s and 4s' },
  noPanelists: { id: `${scope}.noPanelists`, defaultMessage: 'No ratings yet.' },
  colDecided: { id: `${scope}.colDecided`, defaultMessage: 'Decided' },
  colMinutes: { id: `${scope}.colMinutes`, defaultMessage: 'Minutes a group' },
  colOverrides: { id: `${scope}.colOverrides`, defaultMessage: 'Helper changed' },
  colMixUnder18: { id: `${scope}.colMixUnder18`, defaultMessage: 'Under 18: 9 · 10 · 11 · 12' },
  colMix18: { id: `${scope}.colMix18`, defaultMessage: '18+: 9 · 10 · 11 · 12 · N' },
  helpDecided: { id: `${scope}.helpDecided`, defaultMessage: 'Students decided, in this many groups.' },
  helpMinutes: { id: `${scope}.helpMinutes`, defaultMessage: 'Average minutes from start to decision.' },
  helpOverrides: {
    id: `${scope}.helpOverrides`,
    defaultMessage: 'Decisions that differ from the class two of the three panelists agreed on.',
  },
  helpMix: { id: `${scope}.helpMix`, defaultMessage: 'How many students went to each class.' },
  decidedInGroups: { id: `${scope}.decidedInGroups`, defaultMessage: '{students} in {groups}' },
  overridesOf: { id: `${scope}.overridesOf`, defaultMessage: '{n} of {of}' },
  percent: { id: `${scope}.percent`, defaultMessage: '{n}%' },
});
