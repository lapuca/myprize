import { useRef, useState } from 'react';
import { DoorOpen, KeyRound, Lock, ShieldCheck, Smile } from 'lucide-react';
import { ToastType } from '../types';

interface StudentLockScreenProps {
  students: string[];
  pins: Record<string, string>;
  onLoginSuccess: (studentName: string, newPin?: string) => void;
  showToast: (message: string, type?: ToastType) => void;
}

export function StudentLockScreen({
  students,
  pins,
  onLoginSuccess,
  showToast,
}: StudentLockScreenProps) {
  const [selectedName, setSelectedName] = useState('');
  const [pin, setPin] = useState('');
  const pinInputRef = useRef<HTMLInputElement>(null);

  const hasPin = Boolean(selectedName && pins[selectedName]);

  const hintText = !selectedName
    ? '처음 입장하는 친구는 원하는 숫자 4자리를 설정하세요!'
    : hasPin
      ? '이미 PIN이 설정되어 있어요. 내 4자리 PIN을 입력하세요.'
      : '첫 입장이에요! 나만의 숫자 4자리 PIN을 새로 정해주세요.';

  const hintClass = !selectedName
    ? 'text-xs text-slate-500 mt-2 text-center font-medium'
    : hasPin
      ? 'text-xs text-indigo-600 mt-2 text-center font-bold'
      : 'text-xs text-emerald-600 mt-2 text-center font-bold';

  const handleSubmit = () => {
    const trimmedPin = pin.trim();
    if (!selectedName) {
      showToast('먼저 내 출석번호를 선택해 주세요!', 'warning');
      return;
    }
    if (!/^\d{4}$/.test(trimmedPin)) {
      showToast('PIN 번호는 숫자 4자리로 입력해 주세요!', 'warning');
      return;
    }

    if (!pins[selectedName]) {
      setPin('');
      onLoginSuccess(selectedName, trimmedPin);
      return;
    }

    if (pins[selectedName] !== trimmedPin) {
      showToast('PIN 번호가 일치하지 않아요! 다시 확인해 주세요.', 'error');
      setPin('');
      pinInputRef.current?.focus();
      return;
    }

    setPin('');
    onLoginSuccess(selectedName);
  };

  return (
    <section className="max-w-md mx-auto mt-6 sm:mt-12 bg-white rounded-3xl shadow-xl border border-indigo-100 overflow-hidden animate-pop">
      <div className="bg-gradient-to-r from-indigo-400 via-sky-400 to-teal-400 px-6 py-6 text-white text-center">
        <div className="w-16 h-16 bg-white/25 backdrop-blur-sm rounded-3xl flex items-center justify-center mx-auto mb-3 shadow-inner">
          <Lock className="w-8 h-8" />
        </div>
        <h2 className="font-display text-3xl tracking-wide">나만의 비밀 입장</h2>
        <p className="text-xs sm:text-sm text-white/90 mt-1">
          내 출석번호를 고르고 4자리 PIN 번호를 입력해 입장하세요.
        </p>
      </div>

      <div className="p-6 space-y-5">
        <div>
          <label
            htmlFor="loginStudentSelect"
            className="flex items-center gap-1.5 text-sm font-bold text-slate-700 mb-2"
          >
            <Smile className="w-4 h-4 text-sky-500" />
            <span>내 출석번호 선택</span>
          </label>
          <select
            id="loginStudentSelect"
            value={selectedName}
            onChange={(e) => setSelectedName(e.target.value)}
            className="w-full px-4 py-3 rounded-2xl border-2 border-sky-200 bg-sky-50/40 focus:border-indigo-500 focus:bg-white focus:outline-none text-base font-bold text-slate-700 transition cursor-pointer"
          >
            <option value="">-- 내 출석번호 선택하기 --</option>
            {students.map((name) => (
              <option key={name} value={name}>
                {pins[name] ? `${name} (PIN 설정됨)` : name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="loginPinInput"
            className="flex items-center gap-1.5 text-sm font-bold text-slate-700 mb-2"
          >
            <KeyRound className="w-4 h-4 text-amber-500" />
            <span>개인 4자리 PIN 번호</span>
          </label>
          <input
            ref={pinInputRef}
            type="password"
            id="loginPinInput"
            maxLength={4}
            inputMode="numeric"
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
            placeholder="숫자 4자리 (예: 0712)"
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSubmit();
            }}
            className="w-full px-4 py-3 rounded-2xl border-2 border-slate-200 focus:border-indigo-500 focus:outline-none text-center text-2xl font-bold tracking-[0.5em] text-slate-800 placeholder:text-sm placeholder:font-medium placeholder:tracking-normal placeholder:text-slate-400 transition"
          />
          <p className={hintClass}>{hintText}</p>
        </div>

        <button
          type="button"
          onClick={handleSubmit}
          className="w-full py-4 rounded-2xl bg-gradient-to-r from-indigo-500 to-sky-500 hover:from-indigo-600 hover:to-sky-600 active:scale-[0.98] text-white font-display text-2xl tracking-wide shadow-md hover:shadow-lg transition flex items-center justify-center gap-2 cursor-pointer"
        >
          <DoorOpen className="w-6 h-6" />
          <span>비밀 입장하기</span>
        </button>

        <div className="bg-amber-50 border border-amber-200/80 rounded-2xl p-3 text-xs text-amber-800 flex items-start gap-2">
          <ShieldCheck className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
          <p className="leading-relaxed">
            다른 친구가 뽑은 결과나 작성한 상장은 절대 보이지 않아요. 본인 디벗에서 안심하고 참여해 주세요!
          </p>
        </div>
      </div>
    </section>
  );
}
