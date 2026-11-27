import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Flag,
  Pause,
  Play,
  RotateCcw,
  X,
  XCircle,
} from "lucide-react";
import { Question, TestAttempt, TestPackage, TopicBreakdown } from "../types";
import { MathDiagram } from "./MathDiagram";

interface TestRunnerModalProps {
  test: TestPackage;
  allQuestions: Question[];
  onClose: () => void;
  onCompleteAttempt: (attempt: TestAttempt) => void;
}

const OPTION_LETTERS = ["A", "B", "C", "D"];

function formatSeconds(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function TestRunnerModal({
  test,
  allQuestions,
  onClose,
  onCompleteAttempt,
}: TestRunnerModalProps) {
  const questions = useMemo(() => {
    const byId = new Map(allQuestions.map((q) => [q.id, q]));
    return test.questionIds
      .map((id) => byId.get(id))
      .filter((q): q is Question => Boolean(q));
  }, [test.questionIds, allQuestions]);

  const initialSeconds = Math.max(60, test.durationMinutes * 60);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [flaggedIds, setFlaggedIds] = useState<Set<string>>(new Set());
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);
  const [isPaused, setIsPaused] = useState(false);
  const [confirmExit, setConfirmExit] = useState(false);
  const [submittedAttempt, setSubmittedAttempt] = useState<TestAttempt | null>(null);

  useEffect(() => {
    if (submittedAttempt || isPaused) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [submittedAttempt, isPaused]);

  const handleSubmitTest = () => {
    if (submittedAttempt || questions.length === 0) return;

    let correctCount = 0;
    const topicMap = new Map<string, { correct: number; total: number }>();

    for (const q of questions) {
      const chosen = answers[q.id];
      const isRight = chosen === q.correctIndex;
      if (isRight) correctCount += 1;

      const currentTopic = topicMap.get(q.topic) ?? { correct: 0, total: 0 };
      currentTopic.total += 1;
      if (isRight) currentTopic.correct += 1;
      topicMap.set(q.topic, currentTopic);
    }

    const totalCount = questions.length;
    const accuracyPercent = Math.round((correctCount / totalCount) * 100);
    const scorePoints = Math.round((correctCount / totalCount) * test.maxPoints);
    const difficultyMultiplier =
      test.difficulty === "Çətin" ? 1.3 : test.difficulty === "Orta" ? 1.1 : 1.0;
    const ratingDelta = Math.max(
      5,
      Math.round((accuracyPercent / 100) * 35 * difficultyMultiplier)
    );

    const topicBreakdown: TopicBreakdown[] = Array.from(topicMap.entries()).map(
      ([topic, stat]) => ({
        topic: topic as TopicBreakdown["topic"],
        correct: stat.correct,
        total: stat.total,
      })
    );

    const attempt: TestAttempt = {
      id: `att-${Date.now()}`,
      testId: test.id,
      testTitle: test.title,
      grade: test.grade,
      completedAt: new Date().toISOString(),
      durationSeconds: Math.max(1, initialSeconds - secondsLeft),
      answers,
      correctCount,
      totalCount,
      scorePoints,
      maxPoints: test.maxPoints,
      accuracyPercent,
      ratingDelta,
      topicBreakdown,
    };

    setSubmittedAttempt(attempt);
    onCompleteAttempt(attempt);
  };

  // Auto-submit if countdown reaches 0
  useEffect(() => {
    if (secondsLeft === 0 && !submittedAttempt) {
      handleSubmitTest();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secondsLeft, submittedAttempt]);

  const handleRetry = () => {
    setAnswers({});
    setFlaggedIds(new Set());
    setCurrentIndex(0);
    setSecondsLeft(initialSeconds);
    setIsPaused(false);
    setSubmittedAttempt(null);
  };

  if (questions.length === 0) {
    return (
      <div className="fixed inset-0 z-50 bg-surface flex items-center justify-center p-6">
        <div className="bg-surface-lowest rounded-2xl p-6 max-w-md w-full text-center space-y-4 border border-surface-high">
          <p className="font-display text-lg font-bold text-on-surface">
            Bu testdə sual tapılmadı.
          </p>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-primary-container text-on-primary text-sm font-semibold min-h-[44px]"
          >
            Geri qayıt
          </button>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentIndex];
  const answeredCount = Object.keys(answers).length;

  return (
    <div
      className="fixed inset-0 z-50 bg-surface flex flex-col overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label={test.title}
    >
      {/* Runner Header */}
      <header className="bg-surface-lowest border-b border-surface-high px-4 lg:px-8 h-16 flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => (submittedAttempt ? onClose() : setConfirmExit(true))}
            aria-label="Testdən çıx"
            className="w-11 h-11 rounded-xl bg-surface-low text-on-surface flex items-center justify-center hover:bg-surface-high transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <h2 className="font-display text-base lg:text-lg font-bold text-on-surface truncate">
              {test.title}
            </h2>
            <p className="text-xs text-secondary truncate">
              {test.grade}-ci sinif <span aria-hidden="true">·</span> {test.primaryTopic}
            </p>
          </div>
        </div>

        {!submittedAttempt && (
          <div className="flex items-center gap-2 shrink-0">
            <div
              className={`px-3 py-2 rounded-xl font-mono text-sm font-semibold tabular-nums flex items-center gap-1.5 ${
                secondsLeft < 120
                  ? "bg-error-container text-on-error-container"
                  : "bg-surface-low text-on-surface"
              }`}
            >
              <Clock className="w-4 h-4" />
              <span>{formatSeconds(secondsLeft)}</span>
            </div>
            <button
              type="button"
              onClick={() => setIsPaused((p) => !p)}
              aria-label={isPaused ? "Davam et" : "Dayandır"}
              className="w-11 h-11 rounded-xl bg-surface-low text-secondary hover:text-on-surface flex items-center justify-center transition-colors"
            >
              {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
            </button>
          </div>
        )}
      </header>

      {/* Inline Exit Confirmation Banner */}
      {confirmExit && !submittedAttempt && (
        <div className="bg-primary-fixed px-4 lg:px-8 py-3 border-b border-outline-variant flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-medium text-on-primary-fixed">
            Testi tamamlamadan çıxmaq istədiyinə əminsən? Cavabların yadda saxlanılmayacaq.
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setConfirmExit(false)}
              className="px-4 py-2 rounded-xl bg-surface-lowest text-on-surface text-xs font-semibold min-h-[40px]"
            >
              Testə qayıt
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-error text-on-primary text-xs font-semibold min-h-[40px]"
            >
              Bəli, çıx
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto">
        {submittedAttempt ? (
          <div className="max-w-4xl mx-auto p-4 lg:p-8 space-y-6">
            {/* Summary Score Card */}
            <section className="bg-surface-lowest rounded-2xl p-6 lg:p-8 shadow-sm border border-surface-high space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold text-tertiary uppercase tracking-wide">
                    Test Tamamlandı
                  </p>
                  <h3 className="font-display text-2xl lg:text-3xl font-bold text-on-surface mt-1">
                    Nəticə: {submittedAttempt.scorePoints} / {submittedAttempt.maxPoints} bal
                  </h3>
                  <p className="text-sm text-secondary mt-1">
                    {submittedAttempt.correctCount} düzgün cavab ({submittedAttempt.totalCount} sualdan) · Sərf olunan vaxt: {formatSeconds(submittedAttempt.durationSeconds)}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <div className="px-4 py-3 rounded-xl bg-surface-low text-center">
                    <span className="text-xs text-secondary block">Dəqiqlik</span>
                    <span className="font-display text-xl font-bold text-on-surface tabular-nums">
                      {submittedAttempt.accuracyPercent}%
                    </span>
                  </div>
                  <div className="px-4 py-3 rounded-xl bg-tertiary-fixed/40 text-center">
                    <span className="text-xs text-on-tertiary-fixed block">Reytinq</span>
                    <span className="font-display text-xl font-bold text-tertiary tabular-nums">
                      +{submittedAttempt.ratingDelta}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleRetry}
                  className="px-5 py-3 rounded-xl bg-surface-low text-on-surface text-sm font-semibold hover:bg-surface-high transition-colors inline-flex items-center gap-2 min-h-[44px]"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Yenidən işlə</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-6 py-3 rounded-xl bg-primary-container text-on-primary text-sm font-semibold hover:bg-primary transition-colors min-h-[44px]"
                >
                  Testlərə qayıt
                </button>
              </div>
            </section>

            {/* Detailed Question-by-Question Review */}
            <section className="space-y-4">
              <h4 className="font-display text-lg font-bold text-on-surface">
                Sualların İzahlı Təhlili
              </h4>
              {questions.map((q, idx) => {
                const userAnswer = submittedAttempt.answers[q.id];
                const isCorrect = userAnswer === q.correctIndex;
                return (
                  <article
                    key={q.id}
                    className="bg-surface-lowest rounded-2xl p-5 border border-surface-high space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <span className="text-xs font-semibold text-secondary">
                          Sual {idx + 1} · {q.subtopic}
                        </span>
                        <h5 className="text-base font-semibold text-on-surface">{q.text}</h5>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-bold shrink-0 px-2.5 py-1 rounded-lg ${
                          isCorrect
                            ? "bg-tertiary-fixed/50 text-on-tertiary-fixed"
                            : "bg-error-container text-on-error-container"
                        }`}
                      >
                        {isCorrect ? (
                          <>
                            <CheckCircle2 className="w-4 h-4" />
                            <span>Düzgün</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="w-4 h-4" />
                            <span>Səhv</span>
                          </>
                        )}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {q.options.map((opt, optIdx) => {
                        const isChosen = userAnswer === optIdx;
                        const isRightOption = q.correctIndex === optIdx;
                        let style = "bg-surface-low text-on-surface border-transparent";
                        if (isRightOption) {
                          style = "bg-tertiary-fixed/40 text-on-tertiary-fixed border-tertiary";
                        } else if (isChosen && !isRightOption) {
                          style = "bg-error-container/70 text-on-error-container border-error";
                        }
                        return (
                          <div
                            key={optIdx}
                            className={`px-3.5 py-2.5 rounded-xl border text-sm font-medium flex items-center gap-2 ${style}`}
                          >
                            <span className="font-mono font-bold">
                              {OPTION_LETTERS[optIdx]}.
                            </span>
                            <span>{opt}</span>
                          </div>
                        );
                      })}
                    </div>

                    <div className="bg-surface-low rounded-xl p-3.5 text-sm text-on-surface">
                      <strong className="font-semibold">Həll yolu: </strong>
                      <span className="text-secondary">{q.explanation}</span>
                    </div>
                  </article>
                );
              })}
            </section>
          </div>
        ) : isPaused ? (
          <div className="h-full flex items-center justify-center p-6">
            <div className="bg-surface-lowest rounded-2xl p-8 max-w-md w-full text-center space-y-4 border border-surface-high shadow-sm">
              <h3 className="font-display text-2xl font-bold text-on-surface">
                Test dayandırıldı
              </h3>
              <p className="text-sm text-secondary">
                Hazır olduqda davam et düyməsinə klikləyərək qaldığın sualdan davam edə bilərsən.
              </p>
              <button
                type="button"
                onClick={() => setIsPaused(false)}
                className="w-full py-3 rounded-xl bg-primary-container text-on-primary font-semibold text-sm min-h-[48px]"
              >
                Testə Davam Et
              </button>
            </div>
          </div>
        ) : (
          <div className="max-w-4xl mx-auto p-4 lg:p-8 space-y-5">
            {/* Progress & Question Navigator */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-semibold text-secondary tabular-nums">
                <span>
                  Sual {currentIndex + 1} / {questions.length}
                </span>
                <span>
                  Cavablanıb: {answeredCount} / {questions.length}
                </span>
              </div>
              <div className="w-full h-2 bg-surface-high rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary-container rounded-full transition-all duration-200"
                  style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
                />
              </div>

              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
                {questions.map((q, idx) => {
                  const isCurrent = idx === currentIndex;
                  const isAnswered = answers[q.id] !== undefined;
                  const isFlagged = flaggedIds.has(q.id);
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => setCurrentIndex(idx)}
                      className={`relative w-10 h-10 rounded-xl font-mono text-sm font-semibold shrink-0 transition-colors tabular-nums ${
                        isCurrent
                          ? "bg-on-surface text-surface-lowest"
                          : isAnswered
                          ? "bg-primary-fixed text-on-primary-fixed-variant"
                          : "bg-surface-lowest text-secondary border border-surface-high"
                      }`}
                    >
                      {idx + 1}
                      {isFlagged && (
                        <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-primary-container" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active Question Card */}
            <article className="bg-surface-lowest rounded-2xl p-5 lg:p-8 shadow-sm border border-surface-high space-y-5">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-semibold text-secondary">
                  {currentQuestion.topic} · {currentQuestion.subtopic} · {currentQuestion.difficulty}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setFlaggedIds((prev) => {
                      const next = new Set(prev);
                      if (next.has(currentQuestion.id)) next.delete(currentQuestion.id);
                      else next.add(currentQuestion.id);
                      return next;
                    })
                  }
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold min-h-[36px] transition-colors ${
                    flaggedIds.has(currentQuestion.id)
                      ? "bg-primary-fixed text-on-primary-fixed-variant"
                      : "bg-surface-low text-secondary hover:text-on-surface"
                  }`}
                >
                  <Flag className="w-3.5 h-3.5" />
                  <span>{flaggedIds.has(currentQuestion.id) ? "İşarələnib" : "Sonra bax"}</span>
                </button>
              </div>

              <h3 className="font-display text-xl lg:text-2xl font-bold text-on-surface leading-snug">
                {currentQuestion.text}
              </h3>

              <MathDiagram type={currentQuestion.diagramType} />

              <div className="space-y-3">
                {currentQuestion.options.map((option, optIdx) => {
                  const selected = answers[currentQuestion.id] === optIdx;
                  return (
                    <button
                      key={optIdx}
                      type="button"
                      onClick={() =>
                        setAnswers((prev) => ({
                          ...prev,
                          [currentQuestion.id]: optIdx,
                        }))
                      }
                      className={`w-full text-left px-4 py-3.5 rounded-xl border-2 transition-all flex items-center gap-3.5 min-h-[54px] active:scale-[0.99] ${
                        selected
                          ? "bg-primary-fixed/50 border-primary-container text-on-surface shadow-xs"
                          : "bg-surface-low/60 border-transparent hover:border-surface-high text-on-surface"
                      }`}
                    >
                      <span
                        className={`w-8 h-8 rounded-lg font-mono text-sm font-bold flex items-center justify-center shrink-0 ${
                          selected
                            ? "bg-primary-container text-on-primary"
                            : "bg-surface-lowest text-secondary"
                        }`}
                      >
                        {OPTION_LETTERS[optIdx]}
                      </span>
                      <span className="text-base font-medium">{option}</span>
                    </button>
                  );
                })}
              </div>
            </article>

            {/* Footer Controls */}
            <div className="flex items-center justify-between gap-3 pt-1">
              <button
                type="button"
                disabled={currentIndex === 0}
                onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                className="px-4 py-3 rounded-xl bg-surface-lowest border border-surface-high text-on-surface text-sm font-semibold disabled:opacity-40 inline-flex items-center gap-2 min-h-[48px]"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Əvvəlki</span>
              </button>

              {currentIndex < questions.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentIndex((i) => Math.min(questions.length - 1, i + 1))}
                  className="px-6 py-3 rounded-xl bg-on-surface text-surface-lowest text-sm font-semibold inline-flex items-center gap-2 min-h-[48px] hover:bg-inverse-surface transition-colors"
                >
                  <span>Növbəti</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSubmitTest}
                  className="px-6 py-3 rounded-xl bg-primary-container text-on-primary text-sm font-bold inline-flex items-center gap-2 min-h-[48px] hover:bg-primary transition-colors shadow-sm"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Testi Bitir ({answeredCount}/{questions.length})</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
