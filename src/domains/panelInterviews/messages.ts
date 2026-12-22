/*
 * Panel interviews: the live board and the results
 * (knowledge-base/proposals/panel-interviews.md)
 */
import { defineMessages } from 'react-intl';

const scope = 'app.domains.panelInterviews';

export default defineMessages({
  title: { id: `${scope}.title`, defaultMessage: 'Panel interviews' },
  tabLive: { id: `${scope}.tabLive`, defaultMessage: 'Live board' },
  tabResults: { id: `${scope}.tabResults`, defaultMessage: 'Results' },
  tabQuestionnaire: { id: `${scope}.tabQuestionnaire`, defaultMessage: 'Questionnaire' },

  // Shared states
  retry: { id: `${scope}.retry`, defaultMessage: 'Try again' },
  loadError: { id: `${scope}.loadError`, defaultMessage: 'Couldn’t load this: {error}' },
  unknownError: { id: `${scope}.unknownError`, defaultMessage: 'the server didn’t answer' },
  none: { id: `${scope}.none`, defaultMessage: '—' },

  // Class choices
  classMuhibaan: { id: `${scope}.classMuhibaan`, defaultMessage: 'Muhibaan {n}' },
  classNasiran: { id: `${scope}.classNasiran`, defaultMessage: 'Nasiran' },

  // Live board: header
  liveIntro: {
    id: `${scope}.liveIntro`,
    defaultMessage: '{slot} minutes a group · refreshes every 5 seconds',
  },
  updatedAt: { id: `${scope}.updatedAt`, defaultMessage: 'Updated {time}' },
  staleWarning: {
    id: `${scope}.staleWarning`,
    defaultMessage: 'Couldn’t refresh ({error}). Showing the board from {time}.',
  },

  // Live board: totals
  totalInBand: { id: `${scope}.totalInBand`, defaultMessage: 'In band' },
  totalInBandHelp: {
    id: `${scope}.totalInBandHelp`,
    defaultMessage: 'Muhibaan 9–12 and Nasiran admissions this session',
  },
  totalAnswered: { id: `${scope}.totalAnswered`, defaultMessage: 'Answered' },
  totalAnsweredHelp: { id: `${scope}.totalAnsweredHelp`, defaultMessage: 'Finished the questionnaire' },
  totalWaiting: { id: `${scope}.totalWaiting`, defaultMessage: 'Waiting' },
  totalWaitingHelp: { id: `${scope}.totalWaitingHelp`, defaultMessage: 'Answered, not in a group yet' },
  totalInGroups: { id: `${scope}.totalInGroups`, defaultMessage: 'In groups' },
  totalInGroupsHelp: { id: `${scope}.totalInGroupsHelp`, defaultMessage: 'On a bench or in a room' },
  totalDecided: { id: `${scope}.totalDecided`, defaultMessage: 'Decided' },
  totalDecidedHelp: { id: `${scope}.totalDecidedHelp`, defaultMessage: 'Class confirmed by a panel' },

  // Live board: panels (rooms in the contract)
  rooms: { id: `${scope}.rooms`, defaultMessage: 'Panels' },
  noRooms: {
    id: `${scope}.noRooms`,
    defaultMessage: 'No panels are set up for this session yet.',
  },
  roomBusy: { id: `${scope}.roomBusy`, defaultMessage: 'In session' },
  roomFree: { id: `${scope}.roomFree`, defaultMessage: 'Free' },
  groupSeats: { id: `${scope}.groupSeats`, defaultMessage: '{label} · {seats} seats' },
  timeLeft: { id: `${scope}.timeLeft`, defaultMessage: 'left' },
  overTime: { id: `${scope}.overTime`, defaultMessage: 'over time' },
  startedAt: { id: `${scope}.startedAt`, defaultMessage: 'Started {time}, ends {end}' },
  noGroupIn: { id: `${scope}.noGroupIn`, defaultMessage: 'No group in the room' },
  bench: { id: `${scope}.bench`, defaultMessage: 'On the bench' },
  benchEmpty: { id: `${scope}.benchEmpty`, defaultMessage: 'Bench empty' },
  decidedGroups: {
    id: `${scope}.decidedGroups`,
    defaultMessage: '{groups, plural, one {# group} other {# groups}} · {students} students decided',
  },
  avgPerGroup: { id: `${scope}.avgPerGroup`, defaultMessage: 'Average {minutes} min a group' },
  avgNone: { id: `${scope}.avgNone`, defaultMessage: 'No group finished yet' },

  // Live board: pace
  pace: { id: `${scope}.pace`, defaultMessage: 'Pace' },
  throughput: { id: `${scope}.throughput`, defaultMessage: 'Students an hour' },
  throughputHelp: { id: `${scope}.throughputHelp`, defaultMessage: 'Decided in the last 60 minutes' },
  projectedFinish: { id: `${scope}.projectedFinish`, defaultMessage: 'Projected finish' },
  projectedFinishHelp: {
    id: `${scope}.projectedFinishHelp`,
    defaultMessage: 'When everyone answered so far should be through',
  },
  projectedNone: { id: `${scope}.projectedNone`, defaultMessage: 'Not yet' },
  limit: { id: `${scope}.limit`, defaultMessage: '3-hour limit' },
  limitFromFirstAnswer: { id: `${scope}.limitFromFirstAnswer`, defaultMessage: 'From the first answer at {time}' },
  limitFromStartTime: { id: `${scope}.limitFromStartTime`, defaultMessage: 'From the start time {time}' },
  limitNoStart: {
    id: `${scope}.limitNoStart`,
    defaultMessage: 'Enter the evening’s start time to see the limit.',
  },
  limitNotSet: { id: `${scope}.limitNotSet`, defaultMessage: 'Starts at the first answer' },
  onTrack: { id: `${scope}.onTrack`, defaultMessage: 'On track: {minutes} min to spare' },
  overLimit: { id: `${scope}.overLimit`, defaultMessage: 'Over the limit by {minutes} min' },
  allThrough: { id: `${scope}.allThrough`, defaultMessage: 'Everyone answered so far is through' },
  cantProject: {
    id: `${scope}.cantProject`,
    defaultMessage: 'Not enough decided yet to project a finish',
  },
  barElapsed: { id: `${scope}.barElapsed`, defaultMessage: 'Time so far' },
  barProjected: { id: `${scope}.barProjected`, defaultMessage: 'Projected' },
  barNow: { id: `${scope}.barNow`, defaultMessage: 'Now' },
  barLimit: { id: `${scope}.barLimit`, defaultMessage: 'Limit {time}' },
  paceAria: {
    id: `${scope}.paceAria`,
    defaultMessage: 'Started {start}, now {now}, projected finish {finish}, limit {limit}',
  },
  startTime: { id: `${scope}.startTime`, defaultMessage: 'Start time' },
  startTimeHelp: {
    id: `${scope}.startTimeHelp`,
    defaultMessage: 'Kept on this computer until tomorrow',
  },
  startTimeClear: { id: `${scope}.startTimeClear`, defaultMessage: 'Use the first answer' },

  // Results
  search: { id: `${scope}.search`, defaultMessage: 'Search by name or GR' },
  colName: { id: `${scope}.colName`, defaultMessage: 'Name' },
  colGr: { id: `${scope}.colGr`, defaultMessage: 'GR' },
  colAge: { id: `${scope}.colAge`, defaultMessage: 'Age' },
  colClassByAge: { id: `${scope}.colClassByAge`, defaultMessage: 'Class by age' },
  colDecision: { id: `${scope}.colDecision`, defaultMessage: 'Decision' },
  colRoomGroup: { id: `${scope}.colRoomGroup`, defaultMessage: 'Panel · group' },
  colOverall: { id: `${scope}.colOverall`, defaultMessage: 'Overall' },
  colDecidedAt: { id: `${scope}.colDecidedAt`, defaultMessage: 'Decided at' },
  roomGroup: { id: `${scope}.roomGroup`, defaultMessage: '{room} · {label}' },
  notDecided: { id: `${scope}.notDecided`, defaultMessage: 'Not decided' },
  competencyHelp: { id: `${scope}.competencyHelp`, defaultMessage: '1: {low}. 4: {high}' },
  emptyResults: { id: `${scope}.emptyResults`, defaultMessage: 'No students in the band yet.' },
  emptySearch: { id: `${scope}.emptySearch`, defaultMessage: 'No student matches “{q}”.' },
  rowHint: { id: `${scope}.rowHint`, defaultMessage: 'Click a student to see the answers and each panelist’s marks.' },

  // Result drawer
  close: { id: `${scope}.close`, defaultMessage: 'Close' },
  ageYears: { id: `${scope}.ageYears`, defaultMessage: '{age} years' },
  decidedOn: { id: `${scope}.decidedOn`, defaultMessage: 'Decided {time}' },
  marks: { id: `${scope}.marks`, defaultMessage: 'Panel’s marks' },
  marksEmpty: { id: `${scope}.marksEmpty`, defaultMessage: 'No ratings yet.' },
  competency: { id: `${scope}.competency`, defaultMessage: 'Competency' },
  position: { id: `${scope}.position`, defaultMessage: 'Panelist {position}' },
  average: { id: `${scope}.average`, defaultMessage: 'Average' },
  classPick: { id: `${scope}.classPick`, defaultMessage: 'Class pick' },
  group: { id: `${scope}.group`, defaultMessage: 'Group' },
  groupNone: { id: `${scope}.groupNone`, defaultMessage: 'Not in a group yet.' },
  seatsHelp: { id: `${scope}.seatsHelp`, defaultMessage: 'Seat 1 is on the panel’s left.' },
  sheetPhotos: {
    id: `${scope}.sheetPhotos`,
    defaultMessage: '{n, plural, one {# photo} other {# photos}} of the panel sheets',
  },
  sheetPhotosNone: { id: `${scope}.sheetPhotosNone`, defaultMessage: 'No photos of the panel sheets yet.' },
  sheetPhotosBy: { id: `${scope}.sheetPhotosBy`, defaultMessage: 'Taken by {name}' },
  sheetPhotosTitle: { id: `${scope}.sheetPhotosTitle`, defaultMessage: 'Panel sheet' },
  sheetPhotoAlt: { id: `${scope}.sheetPhotoAlt`, defaultMessage: 'Panel sheet photo {n}' },
  sheetPhotoOpen: { id: `${scope}.sheetPhotoOpen`, defaultMessage: 'Open panel sheet photo {n}' },
  thisStudent: { id: `${scope}.thisStudent`, defaultMessage: 'this student' },
  answers: { id: `${scope}.answers`, defaultMessage: 'Answers' },
  answersNone: { id: `${scope}.answersNone`, defaultMessage: 'The answers haven’t arrived yet.' },
  kindCHOOSE: { id: `${scope}.kindCHOOSE`, defaultMessage: 'Choose' },
  kindRANK: { id: `${scope}.kindRANK`, defaultMessage: 'Rank' },
  kindABOUT: { id: `${scope}.kindABOUT`, defaultMessage: 'About' },
});
