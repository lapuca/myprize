import { useCallback, useEffect, useRef, useState } from 'react';
import { GraduationCap, HeartHandshake, UserLock } from 'lucide-react';
import { StudentLockScreen } from './components/StudentLockScreen';
import { StudentWorkspace } from './components/StudentWorkspace';
import { TeacherDashboard } from './components/TeacherDashboard';
import {
  ResetConfirmModal,
  TeacherAuthModal,
  TeacherSettingsModal,
} from './components/TeacherModals';
import { ToastContainer } from './components/ToastContainer';
import { AppState, ToastMessage, ToastType } from './types';
import {
  downloadAwardsExcel,
  getTimestamp,
  loadState,
  saveState,
} from './utils/storage';

export default function App() {
  const [appState, setAppState] = useState<AppState>(() => loadState());
  const [mode, setMode] = useState<'student' | 'teacher'>('student');
  const [currentStudent, setCurrentStudent] = useState<string | null>(null);
  const [isTeacherAuthenticated, setIsTeacherAuthenticated] = useState(false);

  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showResetModal, setShowResetModal] = useState(false);

  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const toastIdRef = useRef(0);

  useEffect(() => {
    saveState(appState);
  }, [appState]);

  const showToast = useCallback((message: string, type: ToastType = 'info') => {
    const id = ++toastIdRef.current;
    setToasts((prev) => [...prev, { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.map((t) => (t.id === id ? { ...t, exiting: true } : t)));
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 260);
    }, 2600);
  }, []);

  const handleStudentLogin = (studentName: string, newPin?: string) => {
    if (newPin) {
      setAppState((prev) => ({
        ...prev,
        pins: { ...prev.pins, [studentName]: newPin },
      }));
      showToast(`${studentName} 친구의 PIN 번호가 설정되었어요!`, 'success');
    }
    setCurrentStudent(studentName);
  };

  const handleLogoutAndPass = () => {
    setCurrentStudent(null);
    showToast('화면이 안전하게 잠겼어요! 다음 친구에게 넘겨주세요.', 'info');
  };

  const handleAssignWinner = (drawer: string, winner: string) => {
    setAppState((prev) => ({
      ...prev,
      assignments: { ...prev.assignments, [drawer]: winner },
    }));
  };

  const handleSaveAward = (
    drawer: string,
    title: string,
    content: string,
    submit: boolean,
  ) => {
    setAppState((prev) => {
      const prevStatus = prev.awards[drawer]?.status;
      return {
        ...prev,
        awards: {
          ...prev.awards,
          [drawer]: {
            title,
            content,
            status: submit ? '제출완료' : prevStatus === '제출완료' ? '제출완료' : '임시저장',
            updatedAt: getTimestamp(),
          },
        },
      };
    });
  };

  const handleSwitchToStudentMode = () => {
    setIsTeacherAuthenticated(false);
    setMode('student');
  };

  const handleRequestTeacherMode = () => {
    if (isTeacherAuthenticated) {
      setMode('teacher');
      return;
    }
    setShowAuthModal(true);
  };

  const handleVerifyTeacherPassword = (password: string) => {
    if (password === appState.teacherPassword) {
      setIsTeacherAuthenticated(true);
      setShowAuthModal(false);
      setMode('teacher');
      showToast('교사 모드로 입장했습니다.', 'success');
    } else {
      showToast('비밀번호가 올바르지 않습니다.', 'error');
    }
  };

  const handleResetStudentPin = (studentName: string) => {
    setAppState((prev) => {
      const nextPins = { ...prev.pins };
      delete nextPins[studentName];
      return { ...prev, pins: nextPins };
    });
    showToast(`${studentName} 학생의 PIN 번호가 초기화되었습니다.`, 'info');
  };

  const handleDownloadExcel = () => {
    try {
      downloadAwardsExcel(appState);
      showToast('엑셀(.xlsx) 파일이 다운로드되었습니다!', 'success');
    } catch (e) {
      console.error(e);
      showToast('엑셀 파일 생성 중 오류가 발생했습니다.', 'error');
    }
  };

  const handleSaveSettings = (students: string[], newPassword: string) => {
    setAppState((prev) => ({
      ...prev,
      students,
      teacherPassword: newPassword || prev.teacherPassword,
    }));
    if (currentStudent && !students.includes(currentStudent)) {
      setCurrentStudent(null);
    }
    setShowSettingsModal(false);
    showToast('명단 및 설정이 저장되었습니다!', 'success');
  };

  const handleConfirmResetAll = () => {
    setAppState((prev) => ({
      ...prev,
      pins: {},
      assignments: {},
      awards: {},
    }));
    setCurrentStudent(null);
    setShowResetModal(false);
    showToast('전체 제비뽑기 및 상장 데이터가 초기화되었습니다.', 'success');
  };

  return (
    <div className="min-h-screen pb-14">
      {/* 상단 헤더 */}
      <header className="bg-white/85 backdrop-blur-md border-b border-amber-100 sticky top-0 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-400 text-white flex items-center justify-center shadow-md shrink-0">
              <HeartHandshake className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h1 className="font-display text-xl sm:text-3xl text-slate-800 tracking-wide leading-none truncate">
                우리 반 비밀 상장 제비뽑기
              </h1>
              <p className="text-[11px] sm:text-xs text-slate-500 font-medium hidden sm:block mt-0.5">
                내가 뽑은 친구와 상장 내용은 나와 선생님만 볼 수 있어요!
              </p>
            </div>
          </div>

          <div className="bg-slate-100 p-1 rounded-2xl flex items-center gap-1 border border-slate-200 shrink-0">
            <button
              type="button"
              onClick={handleSwitchToStudentMode}
              className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl text-xs sm:text-sm font-bold transition flex items-center gap-1.5 cursor-pointer ${
                mode === 'student'
                  ? 'bg-white text-indigo-600 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <UserLock className="w-4 h-4" />
              <span>학생 모드</span>
            </button>
            <button
              type="button"
              onClick={handleRequestTeacherMode}
              className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl text-xs sm:text-sm font-bold transition flex items-center gap-1.5 cursor-pointer ${
                mode === 'teacher'
                  ? 'bg-white text-indigo-600 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <GraduationCap className="w-4 h-4" />
              <span>교사 모드</span>
            </button>
          </div>
        </div>
      </header>

      <ToastContainer toasts={toasts} />

      {mode === 'student' ? (
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
          {!currentStudent ? (
            <StudentLockScreen
              students={appState.students}
              pins={appState.pins}
              onLoginSuccess={handleStudentLogin}
              showToast={showToast}
            />
          ) : (
            <StudentWorkspace
              state={appState}
              currentStudent={currentStudent}
              onAssignWinner={handleAssignWinner}
              onSaveAward={handleSaveAward}
              onLogout={handleLogoutAndPass}
              showToast={showToast}
            />
          )}
        </main>
      ) : (
        <TeacherDashboard
          state={appState}
          onDownloadExcel={handleDownloadExcel}
          onOpenSettings={() => setShowSettingsModal(true)}
          onOpenReset={() => setShowResetModal(true)}
          onResetStudentPin={handleResetStudentPin}
        />
      )}

      {showAuthModal && (
        <TeacherAuthModal
          onClose={() => setShowAuthModal(false)}
          onVerify={handleVerifyTeacherPassword}
        />
      )}

      {showSettingsModal && (
        <TeacherSettingsModal
          students={appState.students}
          onClose={() => setShowSettingsModal(false)}
          onSave={handleSaveSettings}
          showToast={showToast}
        />
      )}

      {showResetModal && (
        <ResetConfirmModal
          onClose={() => setShowResetModal(false)}
          onConfirm={handleConfirmResetAll}
        />
      )}
    </div>
  );
}
