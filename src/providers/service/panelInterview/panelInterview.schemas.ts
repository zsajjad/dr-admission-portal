/**
 * Hand-typed from the panel interviews contract v0 and v0.2
 * (knowledge-base/proposals/panel-interviews.md, "Admin routes" and "Contract v0.2"), in the shape orval generates.
 * The v0.2 group labels are optional until core sends them: show them with groupLabel() in domains/panelInterviews/utils.
 * Replace with the generated types in app.schemas.ts once core publishes the panel-interview module in its OpenAPI.
 */

export type PanelPosition = (typeof PanelPosition)[keyof typeof PanelPosition];

export const PanelPosition = {
  A: 'A',
  B: 'B',
  C: 'C',
} as const;

/** 9–12 are Muhibaan 9–12; N is Nasiran */
export type PanelClassChoice = (typeof PanelClassChoice)[keyof typeof PanelClassChoice];

export const PanelClassChoice = {
  NUMBER_9: '9',
  NUMBER_10: '10',
  NUMBER_11: '11',
  NUMBER_12: '12',
  N: 'N',
} as const;

export type PanelQuestionKind = (typeof PanelQuestionKind)[keyof typeof PanelQuestionKind];

export const PanelQuestionKind = {
  CHOOSE: 'CHOOSE',
  RANK: 'RANK',
  ABOUT: 'ABOUT',
} as const;

export type PanelGender = (typeof PanelGender)[keyof typeof PanelGender];

export const PanelGender = {
  MALE: 'MALE',
  FEMALE: 'FEMALE',
} as const;

export interface PanelCompetency {
  id: string;
  name: string;
  nameUr: string;
  /** What a 1 looks like */
  low: string;
  /** What a 4 looks like */
  high: string;
  order: number;
}

export interface PanelLiveRoomCurrent {
  groupNo: number;
  /** v0.2: groupTitle + groupNo, e.g. "G17" */
  label?: string;
  seats: number;
  startedAt: string;
  endsAt: string;
}

export interface PanelLiveRoomBench {
  groupNo: number;
  /** v0.2: groupTitle + groupNo, e.g. "G17" */
  label?: string;
  seats: number;
}

export interface PanelLiveRoom {
  id: string;
  /** "Panel 1" to "Panel 4" (v0.2) */
  name: string;
  /** The group in the room (IN_ROOM) */
  current: PanelLiveRoomCurrent | null;
  /** The group on the bench (BENCH), next in */
  bench: PanelLiveRoomBench | null;
  decidedGroups: number;
  decidedStudents: number;
  avgMinutesPerGroup: number | null;
}

export interface PanelLiveTotals {
  /** Admissions this session whose class level is Muhibaan 9–12 or any Nasiran */
  inBand: number;
  /** Finished the questionnaire */
  answered: number;
  /** Answered and not in a live group */
  waiting: number;
  /** On a bench or in a room */
  inGroups: number;
  /** Class confirmed by a panel */
  decided: number;
}

/** GET /panel-interview/live */
export interface PanelLive {
  serverTime: string;
  sessionName: string;
  slotMinutes: number;
  rooms: PanelLiveRoom[];
  totals: PanelLiveTotals;
  /** Students decided in the last 60 minutes */
  throughputPerHour: number;
  /** When the students answered but not yet decided should be through */
  projectedFinishAt: string | null;
  /**
   * The first questionnaire answer of the evening. Not in contract v0: asked of core so the board can start the
   * 3-hour limit on its own. Until then the admin enters the start time.
   */
  firstAnswerAt?: string | null;
}

export interface PanelResultRow {
  admissionId: string;
  grNumber: string;
  name: string;
  age: number;
  gender: PanelGender;
  classByAge: PanelClassChoice;
  decision: PanelClassChoice | null;
  classLevelCode: string | null;
  room: string | null;
  groupNo: number | null;
  /** v0.2: groupTitle + groupNo, e.g. "G17" */
  groupLabel?: string | null;
  /** competencyId -> average of the panel's ratings */
  averages: Record<string, number | null>;
  overall: number | null;
  decidedAt: string | null;
}

/** GET /panel-interview/results */
export interface PanelResults {
  total: number;
  rows: PanelResultRow[];
  competencies: PanelCompetency[];
}

export interface PanelInterviewControllerResultsParams {
  /** Name or GR */
  q?: string;
  /** From 1 */
  page?: number;
  pageSize?: number;
}

export interface PanelResultAnswer {
  questionId: string;
  order: number;
  shortLabel: string;
  kind: PanelQuestionKind;
  /** One option key (CHOOSE, ABOUT), or every key best first (RANK) */
  value: string;
  valueText: string;
}

export interface PanelResultRating {
  position: PanelPosition;
  staffName: string;
  competencyId: string;
  rating: number;
}

export interface PanelResultPick {
  position: PanelPosition;
  staffName: string;
  choice: PanelClassChoice;
}

export interface PanelResultGroupSeat {
  seatNo: number;
  admissionId?: string;
  name: string;
}

export interface PanelResultGroup {
  room: string;
  groupNo: number;
  /** v0.2: groupTitle + groupNo, e.g. "G17" */
  label?: string;
  /** Seat 1 is on the panel's left */
  seats: PanelResultGroupSeat[];
  /** Photos of the panelists' paper sheets, oldest first (url is relative to the API, needs the admin headers) */
  photos?: { id: string; url: string; takenAt: string; staffName: string; position?: 'A' | 'B' | 'C' | null }[];
}

/** GET /panel-interview/results/:admissionId */
export interface PanelResultDetail {
  row: PanelResultRow;
  answers: PanelResultAnswer[];
  ratings: PanelResultRating[];
  picks: PanelResultPick[];
  group: PanelResultGroup | null;
}
