export type AwardStatus = '임시저장' | '제출완료';

export interface AwardEntry {
  title: string;
  content: string;
  status: AwardStatus;
  updatedAt: string;
}

export interface AppState {
  teacherPassword: string;
  students: string[];
  pins: Record<string, string>;
  assignments: Record<string, string>;
  awards: Record<string, AwardEntry>;
}

export type ToastType = 'success' | 'warning' | 'error' | 'info';

export interface ToastMessage {
  id: number;
  message: string;
  type: ToastType;
  exiting?: boolean;
}

export const LEGACY_DEFAULT_STUDENTS: string[] = [
  '김연재',
  '신은재',
  '신준우',
  '심백경',
  '안유현',
  '정건우',
  '조규민',
  '최민준',
  '황이찬',
  '김소율',
  '김지윤',
  '박하윤',
  '손리안',
  '이윤솔',
  '조아영',
  '함소민',
];

export const DEFAULT_STUDENTS: string[] = Array.from({ length: 16 }, (_, i) =>
  String(i + 1),
);

export const STORAGE_KEY = 'secret_award_lottery_v2';

export const QUICK_TITLES: { label: string; className: string }[] = [
  {
    label: '최고의 웃음상',
    className: 'bg-amber-50 hover:bg-amber-100 text-amber-700 border-amber-200',
  },
  {
    label: '반짝반짝 배려상',
    className: 'bg-pink-50 hover:bg-pink-100 text-pink-700 border-pink-200',
  },
  {
    label: '든든한 친구상',
    className: 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-200',
  },
  {
    label: '열정 만점 노력상',
    className: 'bg-sky-50 hover:bg-sky-100 text-sky-700 border-sky-200',
  },
  {
    label: '따뜻한 마음상',
    className: 'bg-purple-50 hover:bg-purple-100 text-purple-700 border-purple-200',
  },
];
