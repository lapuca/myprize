import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowUp,
  CheckCircle2,
  Eye,
  Lock,
  LogOut,
  PenTool,
  Send,
  Shuffle,
  Sparkles,
  Stamp,
  UserCheck,
} from 'lucide-react';
import { AppState, QUICK_TITLES, ToastType } from '../types';
import {
  fireConfetti,
  getKoreanDate,
  getRemainingReceivers,
  pickSmartWinner,
} from '../utils/storage';

interface StudentWorkspaceProps {
  state: AppState;
  currentStudent: string;
  onAssignWinner: (drawer: string, winner: string) => void;
  onSaveAward: (drawer: string, title: string, content: string, submit: boolean) => void;
  onLogout: () => void;
  showToast: (message: string, type?: ToastType) => void;
}

export function StudentWorkspace({
  state,
  currentStudent,
  onAssignWinner,
  onSaveAward,
  onLogout,
  showToast,
}: StudentWorkspaceProps) {
  const assignedReceiver = state.assignments[currentStudent] || '';
  const savedAward = state.awards[currentStudent];

  const [isSpinning, setIsSpinning] = useState(false);
  const [spinDisplay, setSpinDisplay] = useState('? ? ?');
  const [justWon, setJustWon] = useState(false);

  const [title, setTitle] = useState(savedAward?.title || '');
  const [content, setContent] = useState(savedAward?.content || '');
  const [autoSavedNotice, setAutoSavedNotice] = useState(false);

  const titleInputRef = useRef<HTMLInputElement>(null);
  const contentInputRef = useRef<HTMLTextAreaElement>(null);
  const timerRef = useRef<number | null>(null);
  const autoSaveTimerRef = useRef<number | null>(null);

  const remainingReceivers = useMemo(() => getRemainingReceivers(state), [state]);
  const certDate = useMemo(() => getKoreanDate(), []);

  useEffect(() => {
    setTitle(state.awards[currentStudent]?.title || '');
    setContent(state.awards[currentStudent]?.content || '');
    setJustWon(false);
  }, [currentStudent]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (autoSaveTimerRef.current) window.clearTimeout(autoSaveTimerRef.current);
    };
  }, []);

  const triggerAutoSave = (nextTitle: string, nextContent: string) => {
    if (!assignedReceiver) return;
    onSaveAward(currentStudent, nextTitle, nextContent, false);
    setAutoSavedNotice(true);
    if (autoSaveTimerRef.current) window.clearTimeout(autoSaveTimerRef.current);
    autoSaveTimerRef.current = window.setTimeout(() => {
      setAutoSavedNotice(false);
    }, 1500);
  };

  const handleTitleChange = (value: string) => {
    setTitle(value);
    triggerAutoSave(value, content);
  };

  const handleContentChange = (value: string) => {
    setContent(value);
    triggerAutoSave(title, value);
  };

  const handleQuickTitle = (quickTitle: string) => {
    setTitle(quickTitle);
    triggerAutoSave(quickTitle, content);
  };

  const handleStartLottery = () => {
    if (isSpinning || assignedReceiver) return;

    const candidates = remainingReceivers.filter((name) => name !== currentStudent);
    if (candidates.length === 0) {
      if (remainingReceivers.length === 1 && remainingReceivers[0] === currentStudent) {
        showToast('남은 제비가 자기 자신뿐이에요! 선생님께 말씀드려 주세요.', 'warning');
      } else {
        showToast('남은 제비가 없습니다. 선생님께 초기화를 요청해 주세요.', 'info');
      }
      return;
    }

    const winner = pickSmartWinner(state, currentStudent);
    if (!winner) {
      showToast('뽑을 수 있는 친구가 없습니다. 선생님께 말씀드려 주세요.', 'warning');
      return;
    }

    setIsSpinning(true);
    let ticks = 0;
    timerRef.current = window.setInterval(() => {
      const rand = candidates[Math.floor(Math.random() * candidates.length)];
      setSpinDisplay(rand);
      ticks += 1;
      if (ticks >= 22) {
        if (timerRef.current) {
          window.clearInterval(timerRef.current);
          timerRef.current = null;
        }
        setIsSpinning(false);
        setSpinDisplay(winner);
        setJustWon(true);
        onAssignWinner(currentStudent, winner);
        fireConfetti();
        showToast(`${winner} 친구가 뽑혔어요! 상장을 작성해 볼까요?`, 'success');
      }
    }, 80);
  };

  const handleSubmitAward = () => {
    if (!assignedReceiver) return;
    const trimmedTitle = title.trim();
    const trimmedContent = content.trim();

    if (!trimmedTitle) {
      showToast('상의 이름을 멋지게 지어주세요!', 'warning');
      titleInputRef.current?.focus();
      return;
    }
    if (!trimmedContent) {
      showToast('상장 내용을 따뜻하게 작성해 주세요!', 'warning');
      contentInputRef.current?.focus();
      return;
    }

    onSaveAward(currentStudent, trimmedTitle, trimmedContent, true);
    fireConfetti();
    showToast('상장이 선생님께 안전하게 제출되었어요!', 'success');
  };

  const badgeLabel = isSpinning
    ? '두근두근 뽑는 중...'
    : assignedReceiver
      ? justWon
        ? '축하합니다! 뽑기 완료'
        : '내 비밀 뽑기 결과'
      : '준비 완료!';

  const badgeClass = isSpinning
    ? 'inline-block px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-700 shadow-sm mb-3 animate-pulse'
    : assignedReceiver
      ? 'inline-block px-3 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-600 shadow-sm mb-3'
      : 'inline-block px-3 py-1 rounded-full text-xs font-bold bg-white text-slate-500 shadow-sm mb-3';

  const displayText = isSpinning ? spinDisplay : assignedReceiver || '? ? ?';
  const displayClass = isSpinning
    ? 'font-display text-5xl sm:text-6xl text-indigo-500 tracking-wider my-1 select-none'
    : assignedReceiver
      ? `font-display text-5xl sm:text-6xl text-rose-500 tracking-wider my-1 select-none ${
          justWon ? 'animate-pop' : ''
        }`
      : 'font-display text-5xl sm:text-6xl text-slate-300 tracking-wider my-1 select-none';

  const awardSavedBadge = !assignedReceiver
    ? '작성 대기 중'
    : savedAward?.status === '제출완료'
      ? '제출 완료됨 (수정 가능)'
      : savedAward
        ? '임시 저장됨'
        : '작성 중';

  return (
    <section className="space-y-5">
      {/* 상단 환영 바 & 다음 친구에게 넘기기 */}
      <div className="bg-white rounded-3xl px-5 py-3.5 shadow-sm border border-indigo-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="w-10 h-10 rounded-2xl bg-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
            <UserCheck className="w-5 h-5" />
          </span>
          <div>
            <p className="text-sm sm:text-base font-bold text-slate-800">
              반가워요,{' '}
              <span className="text-indigo-600 font-display text-xl">{currentStudent}</span> 친구!
            </p>
            <p className="text-[11px] text-slate-500">
              이 화면은 본인 PIN 번호로 보호되고 있습니다.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="px-4 py-2.5 rounded-2xl bg-rose-500 hover:bg-rose-600 active:scale-[0.98] text-white font-bold text-sm shadow-md transition flex items-center justify-center gap-2 shrink-0 cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>확인 완료 / 다음 친구에게 넘기기</span>
        </button>
      </div>

      {/* PC/태블릿 좌우 분할 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* 왼쪽 패널: 제비뽑기 / 본인 결과 확인 */}
        <div className="lg:col-span-5 bg-white rounded-3xl shadow-lg border border-sky-100 overflow-hidden">
          <div className="bg-gradient-to-r from-sky-400 to-indigo-400 px-6 py-4 text-white flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Shuffle className="w-5 h-5" />
              <h2 className="font-display text-2xl tracking-wide">1단계. 비밀 제비뽑기</h2>
            </div>
            <span className="bg-white/25 px-3 py-1 rounded-full text-xs font-bold">
              남은 제비: {remainingReceivers.length}명
            </span>
          </div>

          <div className="p-6 space-y-5">
            <div className="relative rounded-3xl bg-gradient-to-b from-slate-50 to-sky-50 border-2 border-dashed border-sky-200 p-6 text-center min-h-[210px] flex flex-col items-center justify-center">
              <span className={badgeClass}>{badgeLabel}</span>
              <div className={displayClass}>{displayText}</div>
              <p className="text-sm font-medium text-slate-500 mt-3">
                {isSpinning ? (
                  '누가 뽑힐까요? 기대해 보세요!'
                ) : assignedReceiver ? (
                  justWon ? (
                    <>
                      <strong className="text-rose-600 text-base">{assignedReceiver}</strong> 친구가
                      뽑혔어요! 오른쪽에서 상장을 작성해 주세요.
                    </>
                  ) : (
                    <>
                      <strong className="text-rose-600">{assignedReceiver}</strong> 친구에게 멋진
                      상장을 만들어 주세요!
                    </>
                  )
                ) : (
                  '아래 버튼을 눌러 상장을 줄 친구를 뽑아보세요!'
                )}
              </p>
            </div>

            <button
              type="button"
              disabled={isSpinning || Boolean(assignedReceiver)}
              onClick={handleStartLottery}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-sky-500 to-indigo-500 hover:from-sky-600 hover:to-indigo-600 active:scale-[0.98] text-white font-display text-2xl tracking-wide shadow-md hover:shadow-lg transition flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              <Sparkles className="w-5 h-5" />
              <span>{assignedReceiver ? '이미 뽑기를 완료했어요' : '제비 뽑기 시작!'}</span>
            </button>

            <div className="bg-sky-50 rounded-2xl p-3.5 text-xs text-sky-800 space-y-1">
              <p className="font-bold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-sky-500" />
                <span>스마트 중복 방지 안내</span>
              </p>
              <p className="leading-relaxed">
                자기 자신과 이미 다른 친구에게 뽑힌 사람은 자동으로 제외됩니다. 뽑힌 친구 이름은
                오른쪽 상장 작성 화면에 자동으로 입력돼요!
              </p>
            </div>
          </div>
        </div>

        {/* 오른쪽 패널: 자체 상장 작성 및 실시간 미리보기 */}
        <div className="lg:col-span-7 bg-white rounded-3xl shadow-lg border border-amber-100 overflow-hidden">
          <div className="bg-gradient-to-r from-amber-400 to-orange-400 px-6 py-4 text-white flex items-center justify-between">
            <div className="flex items-center gap-2">
              <PenTool className="w-5 h-5" />
              <h2 className="font-display text-2xl tracking-wide">2단계. 나만의 상장 작성</h2>
            </div>
            <span className="bg-white/25 px-3 py-1 rounded-full text-xs font-bold">
              {awardSavedBadge}
            </span>
          </div>

          {!assignedReceiver ? (
            <div className="p-8 text-center text-slate-400 space-y-2">
              <ArrowLeft className="w-8 h-8 text-sky-300 hidden lg:inline-block mb-1" />
              <ArrowUp className="w-8 h-8 text-sky-300 lg:hidden mx-auto mb-1" />
              <p className="font-bold text-slate-600">먼저 왼쪽에서 친구를 제비뽑기 해주세요!</p>
              <p className="text-xs">뽑기가 끝나면 이곳에 상장 작성 화면이 열립니다.</p>
            </div>
          ) : (
            <div className="p-6 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1.5">
                    보내는 친구 (나)
                  </label>
                  <input
                    type="text"
                    value={currentStudent}
                    readOnly
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-100 text-sm font-bold text-slate-600 cursor-not-allowed"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-600 mb-1.5 flex items-center justify-between">
                    <span>받는 친구 (뽑힌 친구)</span>
                    <span className="text-[10px] bg-sky-100 text-sky-700 px-2 py-0.5 rounded-full font-bold">
                      자동 연동
                    </span>
                  </label>
                  <input
                    type="text"
                    value={assignedReceiver}
                    readOnly
                    className="w-full px-4 py-2.5 rounded-xl border-2 border-sky-200 bg-sky-50 text-sm font-bold text-sky-800 cursor-not-allowed"
                  />
                </div>
              </div>

              {/* 상 이름 */}
              <div>
                <label
                  htmlFor="awardTitle"
                  className="block text-xs font-bold text-slate-600 mb-1.5"
                >
                  상의 이름 <span className="text-rose-500">*</span>
                </label>
                <input
                  ref={titleInputRef}
                  type="text"
                  id="awardTitle"
                  value={title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="예) 최고의 웃음상, 반짝반짝 배려상, 든든한 해결사상"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:border-amber-400 focus:outline-none text-sm font-semibold transition"
                />
                <div className="flex flex-wrap gap-1.5 mt-2">
                  <span className="text-[11px] text-slate-400 self-center mr-1">추천:</span>
                  {QUICK_TITLES.map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => handleQuickTitle(item.label)}
                      className={`text-[11px] px-2.5 py-1 rounded-full border transition cursor-pointer ${item.className}`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* 상 내용 */}
              <div>
                <label
                  htmlFor="awardContent"
                  className="block text-xs font-bold text-slate-600 mb-1.5"
                >
                  상장 내용 (칭찬과 응원 메시지) <span className="text-rose-500">*</span>
                </label>
                <textarea
                  ref={contentInputRef}
                  id="awardContent"
                  rows={3}
                  value={content}
                  onChange={(e) => handleContentChange(e.target.value)}
                  placeholder="위 친구는 평소 밝은 미소로 우리 반을 행복하게 해주고 친구를 잘 도와주었기에 이 상장을 드립니다."
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:border-amber-400 focus:outline-none text-sm leading-relaxed transition resize-none"
                />
              </div>

              {/* 실시간 상장 미리보기 카드 */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-slate-500 flex items-center gap-1">
                    <Eye className="w-3.5 h-3.5" />
                    <span>실시간 상장 미리보기</span>
                  </span>
                  <span className="text-[11px] text-emerald-600 font-semibold h-4">
                    {autoSavedNotice ? '자동 저장됨' : ''}
                  </span>
                </div>
                <div className="certificate-card rounded-2xl p-6 sm:p-7 text-center">
                  <div className="inline-block mb-2">
                    <span className="px-4 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-bold tracking-widest">
                      ✨ 친구 사랑 상장 ✨
                    </span>
                  </div>
                  <h3 className="font-display text-3xl sm:text-4xl text-amber-700 mt-1 mb-3 break-keep">
                    {title.trim() || '상 이름을 적어주세요'}
                  </h3>
                  <p className="text-base font-bold text-slate-800 mb-3">
                    받는 사람 :{' '}
                    <span className="text-indigo-600 underline decoration-amber-300 decoration-4 underline-offset-4">
                      {assignedReceiver || 'OOO'}
                    </span>
                  </p>
                  <p className="text-sm text-slate-600 leading-relaxed max-w-md mx-auto whitespace-pre-line min-h-[52px]">
                    {content.trim() ||
                      '친구에게 전하고 싶은 칭찬과 응원의 메시지를 작성하면 이곳에 예쁘게 나타납니다.'}
                  </p>
                  <div className="mt-5 pt-3 border-t border-amber-200/70 flex items-center justify-between text-xs font-semibold text-slate-600 gap-2">
                    <span>{certDate}</span>
                    <span className="inline-flex items-center gap-1">
                      주는 친구 : <strong className="text-slate-800">{currentStudent}</strong> 드림
                      <Stamp className="w-3.5 h-3.5 text-rose-500" />
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={handleSubmitAward}
                  className="flex-1 py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 active:scale-[0.99] text-white font-display text-xl tracking-wide shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Send className="w-5 h-5" />
                  <span>선생님께 상장 제출하기</span>
                </button>
                <button
                  type="button"
                  onClick={onLogout}
                  className="py-3.5 px-5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Lock className="w-4 h-4" />
                  <span>잠그고 넘기기</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
