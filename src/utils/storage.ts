import confetti from 'canvas-confetti';
import * as XLSX from 'xlsx';
import {
  AppState,
  DEFAULT_STUDENTS,
  LEGACY_DEFAULT_STUDENTS,
  STORAGE_KEY,
} from '../types';

function isLegacyDefaultList(list: string[]): boolean {
  return (
    list.length === LEGACY_DEFAULT_STUDENTS.length &&
    list.every((name, idx) => name === LEGACY_DEFAULT_STUDENTS[idx])
  );
}

export function createInitialState(): AppState {
  return {
    teacherPassword: '1234',
    students: [...DEFAULT_STUDENTS],
    pins: {},
    assignments: {},
    awards: {},
  };
}

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<AppState>;
    const pins = parsed.pins && typeof parsed.pins === 'object' ? parsed.pins : {};
    const assignments =
      parsed.assignments && typeof parsed.assignments === 'object'
        ? parsed.assignments
        : {};
    const awards =
      parsed.awards && typeof parsed.awards === 'object' ? parsed.awards : {};
    const hasActivity =
      Object.keys(pins).length > 0 ||
      Object.keys(assignments).length > 0 ||
      Object.keys(awards).length > 0;
    const savedStudents =
      Array.isArray(parsed.students) && parsed.students.length >= 2
        ? parsed.students
        : null;
    const students =
      savedStudents && !(isLegacyDefaultList(savedStudents) && !hasActivity)
        ? savedStudents
        : [...DEFAULT_STUDENTS];

    return {
      teacherPassword:
        typeof parsed.teacherPassword === 'string' && parsed.teacherPassword
          ? parsed.teacherPassword
          : '1234',
      students,
      pins,
      assignments,
      awards,
    };
  } catch (e) {
    console.error('상태 불러오기 오류:', e);
    return createInitialState();
  }
}

export function saveState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.error('상태 저장 오류:', e);
  }
}

export function getKoreanDate(): string {
  const d = new Date();
  return `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일`;
}

export function getTimestamp(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function getRemainingReceivers(state: AppState): string[] {
  const alreadyDrawn = new Set(Object.values(state.assignments));
  return state.students.filter((name) => !alreadyDrawn.has(name));
}

/**
 * Prevents self-draw, duplicates, and the classic 2-remaining deadlock where
 * the second-to-last drawer picks the wrong person and leaves the last drawer
 * with only themselves remaining.
 */
export function pickSmartWinner(state: AppState, currentStudent: string): string | null {
  const remaining = getRemainingReceivers(state);
  const candidates = remaining.filter((name) => name !== currentStudent);
  if (candidates.length === 0) return null;

  const undrawnStudents = state.students.filter((name) => !state.assignments[name]);
  if (undrawnStudents.length === 2) {
    const otherDrawer = undrawnStudents.find((name) => name !== currentStudent);
    if (otherDrawer && candidates.includes(otherDrawer)) {
      return otherDrawer;
    }
  }

  return candidates[Math.floor(Math.random() * candidates.length)];
}

export function fireConfetti(): void {
  confetti({
    particleCount: 85,
    spread: 75,
    origin: { y: 0.6 },
    colors: ['#f59e0b', '#38bdf8', '#f472b6', '#34d399', '#818cf8'],
  });
}

export function downloadAwardsExcel(state: AppState): void {
  const rows = state.students.map((student) => {
    const receiver = state.assignments[student] || '';
    const award = state.awards[student];
    const status = award?.status || (receiver ? '뽑기완료(미작성)' : '대기중');
    return {
      '작성자(보내는 친구)': student,
      '받는 친구': receiver,
      '상의 이름': award?.title || '',
      '상장 내용': award?.content || '',
      '작성 상태': status,
      '제출 일시': award?.updatedAt || '',
    };
  });

  const worksheet = XLSX.utils.json_to_sheet(rows);
  worksheet['!cols'] = [
    { wch: 18 },
    { wch: 14 },
    { wch: 24 },
    { wch: 52 },
    { wch: 16 },
    { wch: 18 },
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, '상장모음');

  const today = new Date().toISOString().slice(0, 10);
  XLSX.writeFile(workbook, `우리반_비밀상장_모음_${today}.xlsx`);
}
