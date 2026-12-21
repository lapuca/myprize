import { FileSpreadsheet, RotateCcw, Settings, TableProperties } from 'lucide-react';
import { AppState } from '../types';

interface TeacherDashboardProps {
  state: AppState;
  onDownloadExcel: () => void;
  onOpenSettings: () => void;
  onOpenReset: () => void;
  onResetStudentPin: (studentName: string) => void;
}

export function TeacherDashboard({
  state,
  onDownloadExcel,
  onOpenSettings,
  onOpenReset,
  onResetStudentPin,
}: TeacherDashboardProps) {
  const total = state.students.length;
  const drawnCount = Object.keys(state.assignments).filter((s) =>
    state.students.includes(s),
  ).length;
  const submittedCount = state.students.filter(
    (s) => state.awards[s]?.status === '제출완료',
  ).length;
  const pendingCount = Math.max(0, total - submittedCount);

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6 space-y-6">
      {/* 교사 대시보드 상단 요약 & 액션 바 */}
      <div className="bg-white rounded-3xl p-6 shadow-md border border-indigo-100 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-700 text-xs font-bold">
              교사 전용
            </span>
            <h2 className="font-display text-3xl text-slate-800">전체 매칭 및 상장 관리</h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            전체 학생의 제비뽑기 결과와 작성된 상장 내용을 한눈에 확인하고 엑셀(.xlsx)로
            다운로드하세요.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onDownloadExcel}
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-sm transition flex items-center gap-2 cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>엑셀(.xlsx) 다운로드</span>
          </button>
          <button
            type="button"
            onClick={onOpenSettings}
            className="px-4 py-2.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 font-bold text-sm transition flex items-center gap-2 cursor-pointer"
          >
            <Settings className="w-4 h-4" />
            <span>명단 / 비밀번호 설정</span>
          </button>
          <button
            type="button"
            onClick={onOpenReset}
            className="px-4 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 font-bold text-sm transition flex items-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>제비뽑기 초기화</span>
          </button>
        </div>
      </div>

      {/* 통계 카드 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
          <p className="text-xs font-bold text-slate-400">전체 학생 수</p>
          <p className="font-display text-3xl text-slate-800 mt-1">{total}명</p>
        </div>
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-sky-100">
          <p className="text-xs font-bold text-sky-500">제비뽑기 완료</p>
          <p className="font-display text-3xl text-sky-600 mt-1">{drawnCount}명</p>
        </div>
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-amber-100">
          <p className="text-xs font-bold text-amber-500">상장 제출 완료</p>
          <p className="font-display text-3xl text-amber-600 mt-1">{submittedCount}장</p>
        </div>
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-emerald-100">
          <p className="text-xs font-bold text-emerald-500">미완료 학생</p>
          <p className="font-display text-3xl text-emerald-600 mt-1">{pendingCount}명</p>
        </div>
      </div>

      {/* 전체 매칭 & 상장 내용 테이블 */}
      <div className="bg-white rounded-3xl shadow-lg border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <h3 className="font-display text-xl text-slate-800 flex items-center gap-2">
            <TableProperties className="w-5 h-5 text-indigo-500" />
            <span>학생별 매칭 및 상장 현황</span>
          </h3>
          <span className="text-xs text-slate-500 font-medium">학생 이름 순 정렬</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[780px]">
            <thead>
              <tr className="bg-slate-100/80 text-slate-600 text-xs font-bold border-b border-slate-200">
                <th className="px-4 py-3 w-24">보내는 친구</th>
                <th className="px-4 py-3 w-24">받는 친구</th>
                <th className="px-4 py-3 w-40">상의 이름</th>
                <th className="px-4 py-3">상장 내용</th>
                <th className="px-4 py-3 w-28 text-center">작성 상태</th>
                <th className="px-4 py-3 w-36 text-center">제출 일시</th>
                <th className="px-4 py-3 w-20 text-center">PIN 관리</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {state.students.map((student) => {
                const receiver = state.assignments[student] || '';
                const award = state.awards[student];
                const title = award?.title || '';
                const content = award?.content || '';
                const status = award?.status || (receiver ? '뽑기완료(미작성)' : '대기중');
                const updatedAt = award?.updatedAt || '-';
                const hasPin = Boolean(state.pins[student]);

                const statusBadgeClass =
                  status === '제출완료'
                    ? 'bg-emerald-100 text-emerald-700'
                    : status === '임시저장'
                      ? 'bg-amber-100 text-amber-700'
                      : status === '뽑기완료(미작성)'
                        ? 'bg-sky-100 text-sky-700'
                        : 'bg-slate-100 text-slate-500';

                return (
                  <tr key={student} className="hover:bg-indigo-50/30 transition">
                    <td className="px-4 py-3 font-bold text-slate-800">{student}</td>
                    <td className="px-4 py-3 font-bold text-indigo-600">
                      {receiver || <span className="text-slate-300 font-normal">-</span>}
                    </td>
                    <td className="px-4 py-3 font-semibold text-amber-700">
                      {title || <span className="text-slate-300 font-normal">-</span>}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600 leading-relaxed whitespace-pre-line">
                      {content || <span className="text-slate-300">-</span>}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span
                        className={`inline-block px-2.5 py-1 rounded-full text-[11px] font-bold whitespace-nowrap ${statusBadgeClass}`}
                      >
                        {status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center text-xs text-slate-500">{updatedAt}</td>
                    <td className="px-4 py-3 text-center">
                      {hasPin ? (
                        <button
                          type="button"
                          onClick={() => onResetStudentPin(student)}
                          className="text-[11px] px-2 py-1 rounded-lg bg-slate-100 hover:bg-rose-100 text-slate-600 hover:text-rose-600 font-bold transition cursor-pointer"
                          title="PIN 초기화"
                        >
                          초기화
                        </button>
                      ) : (
                        <span className="text-[11px] text-slate-300">미설정</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}
