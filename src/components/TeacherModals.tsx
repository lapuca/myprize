import { useEffect, useRef, useState } from 'react';
import { AlertTriangle, Lock, UsersRound, X } from 'lucide-react';
import { DEFAULT_STUDENTS, ToastType } from '../types';

interface TeacherAuthModalProps {
  onClose: () => void;
  onVerify: (password: string) => void;
}

export function TeacherAuthModal({ onClose, onVerify }: TeacherAuthModalProps) {
  const [password, setPassword] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const t = window.setTimeout(() => inputRef.current?.focus(), 80);
    return () => window.clearTimeout(t);
  }, []);

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl max-w-sm w-full overflow-hidden animate-pop">
        <div className="bg-slate-800 px-6 py-4 text-white flex items-center justify-between">
          <h3 className="font-display text-xl flex items-center gap-2">
            <Lock className="w-5 h-5 text-amber-400" />
            <span>교사 모드 인증</span>
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-6 space-y-4">
          <p className="text-xs text-slate-500">선생님 비밀번호를 입력해 주세요.</p>
          <input
            ref={inputRef}
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') onVerify(password);
            }}
            placeholder="비밀번호를 입력하세요"
            className="w-full px-4 py-3 rounded-2xl border-2 border-slate-200 focus:border-indigo-500 focus:outline-none text-center text-xl font-bold tracking-widest"
          />
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-bold cursor-pointer"
            >
              취소
            </button>
            <button
              type="button"
              onClick={() => onVerify(password)}
              className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold cursor-pointer"
            >
              확인
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface TeacherSettingsModalProps {
  students: string[];
  onClose: () => void;
  onSave: (students: string[], newPassword: string) => void;
  showToast: (message: string, type?: ToastType) => void;
}

export function TeacherSettingsModal({
  students,
  onClose,
  onSave,
  showToast,
}: TeacherSettingsModalProps) {
  const [listText, setListText] = useState(students.join(', '));
  const [newPassword, setNewPassword] = useState('');

  const handleRestoreDefaults = () => {
    setListText(DEFAULT_STUDENTS.join(', '));
    showToast('기본 출석번호(1~16)가 입력되었습니다. [설정 저장]을 눌러 적용하세요.', 'info');
  };

  const handleSave = () => {
    const parsed = Array.from(
      new Set(
        listText
          .split(/[\n,]+/)
          .map((s) => s.trim())
          .filter(Boolean),
      ),
    );
    if (parsed.length < 2) {
      showToast('최소 2명 이상의 학생이 필요합니다.', 'warning');
      return;
    }
    onSave(parsed, newPassword.trim());
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden animate-pop">
        <div className="bg-indigo-600 px-6 py-4 text-white flex items-center justify-between">
          <h3 className="font-display text-2xl flex items-center gap-2">
            <UsersRound className="w-6 h-6" />
            <span>명단 및 비밀번호 설정</span>
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-6 space-y-5">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-sm font-bold text-slate-700">
                출석번호 명단 (쉼표 또는 줄바꿈 구분)
              </label>
              <button
                type="button"
                onClick={handleRestoreDefaults}
                className="text-xs font-bold text-indigo-600 hover:underline cursor-pointer"
              >
                기본 출석번호(1~16) 복원
              </button>
            </div>
            <textarea
              rows={5}
              value={listText}
              onChange={(e) => setListText(e.target.value)}
              className="w-full p-3.5 rounded-2xl border-2 border-slate-200 focus:border-indigo-500 focus:outline-none text-sm font-medium leading-relaxed"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1.5">
              교사 모드 비밀번호 변경
            </label>
            <input
              type="text"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="변경할 비밀번호 입력 (비워두면 유지)"
              className="w-full px-4 py-2.5 rounded-xl border-2 border-slate-200 focus:border-indigo-500 focus:outline-none text-sm font-bold"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-bold cursor-pointer"
            >
              취소
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold shadow-sm cursor-pointer"
            >
              설정 저장
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface ResetConfirmModalProps {
  onClose: () => void;
  onConfirm: () => void;
}

export function ResetConfirmModal({ onClose, onConfirm }: ResetConfirmModalProps) {
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl max-w-sm w-full overflow-hidden animate-pop p-6 text-center space-y-4">
        <div className="w-14 h-14 rounded-full bg-rose-100 text-rose-500 flex items-center justify-center mx-auto">
          <AlertTriangle className="w-7 h-7" />
        </div>
        <div>
          <h3 className="font-display text-2xl text-slate-800">전체 제비뽑기를 초기화할까요?</h3>
          <p className="text-xs text-slate-500 mt-2 leading-relaxed">
            모든 제비뽑기 매칭 결과, 학생 PIN 번호, 작성된 상장 내용이 초기화됩니다. 초기화 전에
            필요하시면 <strong>엑셀(.xlsx) 다운로드</strong>를 먼저 해주세요!
          </p>
        </div>
        <div className="flex gap-2 justify-center pt-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-bold cursor-pointer"
          >
            취소
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="flex-1 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white text-sm font-bold cursor-pointer"
          >
            초기화 실행
          </button>
        </div>
      </div>
    </div>
  );
}
