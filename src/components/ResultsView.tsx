import { useMemo, useState } from "react";
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Sparkles,
  Target,
  TrendingUp,
  Trophy,
  XCircle,
} from "lucide-react";
import {
  Grade,
  MathTopic,
  Question,
  TestAttempt,
  TestPackage,
  UserProfile,
} from "../types";

interface ResultsViewProps {
  profile: UserProfile;
  attempts: TestAttempt[];
  tests: TestPackage[];
  allQuestions: Question[];
  onRetakeTest: (test: TestPackage) => void;
  onPracticeWeakTopic: (topic: MathTopic, grade: Grade) => void;
}

const TOPICS: MathTopic[] = ["Cəbr", "Həndəsə", "Statistika", "Ədədlər"];
const OPTION_LETTERS = ["A", "B", "C", "D"];

export function ResultsView({
  profile,
  attempts,
  tests,
  allQuestions,
  onRetakeTest,
  onPracticeWeakTopic,
}: ResultsViewProps) {
  const [expandedAttemptId, setExpandedAttemptId] = useState<string | null>(null);

  const avgAccuracy = useMemo(() => {
    if (attempts.length === 0) return 0;
    const sum = attempts.reduce((acc, a) => acc + a.accuracyPercent, 0);
    return Math.round(sum / attempts.length);
  }, [attempts]);

  const topicStats = useMemo(() => {
    const map = new Map<MathTopic, { correct: number; total: number }>();
    for (const t of TOPICS) map.set(t, { correct: 0, total: 0 });

    for (const att of attempts) {
      for (const b of att.topicBreakdown) {
        const cur = map.get(b.topic) ?? { correct: 0, total: 0 };
        cur.correct += b.correct;
        cur.total += b.total;
        map.set(b.topic, cur);
      }
    }

    return TOPICS.map((topic) => {
      const stat = map.get(topic)!;
      const percent = stat.total > 0 ? Math.round((stat.correct / stat.total) * 100) : null;
      return { topic, ...stat, percent };
    });
  }, [attempts]);

  const weakestTopic = useMemo(() => {
    const practiced = topicStats.filter((s) => s.percent !== null);
    if (practiced.length === 0) return null;
    return [...practiced].sort((a, b) => (a.percent ?? 100) - (b.percent ?? 100))[0];
  }, [topicStats]);

  const questionsById = useMemo(
    () => new Map(allQuestions.map((q) => [q.id, q])),
    [allQuestions]
  );

  const testsById = useMemo(() => new Map(tests.map((t) => [t.id, t])), [tests]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl lg:text-3xl font-bold text-on-surface">
          Nəticələr və Analitika
        </h1>
        <p className="text-sm text-secondary mt-1">
          Test göstəricilərini izlə, mövzular üzrə güclü və zəif tərəflərini müəyyənləşdir.
        </p>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
        <div className="bg-surface-lowest rounded-2xl p-4 lg:p-5 border border-surface-high/70 shadow-xs">
          <div className="flex items-center justify-between text-secondary mb-2">
            <span className="text-xs font-semibold">Tamamlanan Test</span>
            <CheckCircle2 className="w-4 h-4 text-tertiary" />
          </div>
          <p className="font-display text-2xl font-bold text-on-surface tabular-nums">
            {attempts.length}
          </p>
        </div>

        <div className="bg-surface-lowest rounded-2xl p-4 lg:p-5 border border-surface-high/70 shadow-xs">
          <div className="flex items-center justify-between text-secondary mb-2">
            <span className="text-xs font-semibold">Orta Dəqiqlik</span>
            <Target className="w-4 h-4 text-primary-container" />
          </div>
          <p className="font-display text-2xl font-bold text-on-surface tabular-nums">
            {avgAccuracy}%
          </p>
        </div>

        <div className="bg-surface-lowest rounded-2xl p-4 lg:p-5 border border-surface-high/70 shadow-xs">
          <div className="flex items-center justify-between text-secondary mb-2">
            <span className="text-xs font-semibold">Cari Reytinq</span>
            <TrendingUp className="w-4 h-4 text-tertiary" />
          </div>
          <p className="font-display text-2xl font-bold text-on-surface tabular-nums">
            {profile.rating}
          </p>
        </div>

        <div className="bg-surface-lowest rounded-2xl p-4 lg:p-5 border border-surface-high/70 shadow-xs">
          <div className="flex items-center justify-between text-secondary mb-2">
            <span className="text-xs font-semibold">Gündəlik Hədəf</span>
            <Trophy className="w-4 h-4 text-primary-container" />
          </div>
          <p className="font-display text-2xl font-bold text-on-surface tabular-nums">
            {profile.dailyCompleted} / {profile.dailyGoal}
          </p>
        </div>
      </div>

      {/* Topic Mastery Breakdown + Weak Topic Recommendation */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <section className="lg:col-span-7 bg-surface-lowest rounded-2xl p-5 lg:p-6 border border-surface-high/70 shadow-xs space-y-4">
          <h2 className="font-display text-lg font-bold text-on-surface">
            Bölmələr üzrə Mənimsəmə
          </h2>
          <div className="space-y-3.5">
            {topicStats.map((stat) => (
              <div key={stat.topic} className="space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold text-on-surface">{stat.topic}</span>
                  <span className="text-xs font-semibold text-secondary tabular-nums">
                    {stat.percent !== null
                      ? `${stat.percent}% (${stat.correct}/${stat.total})`
                      : "Hələ işlənməyib"}
                  </span>
                </div>
                <div className="w-full h-2.5 bg-surface-low rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      stat.percent === null
                        ? "bg-surface-high"
                        : stat.percent >= 80
                        ? "bg-tertiary-container"
                        : "bg-primary-container"
                    }`}
                    style={{ width: `${stat.percent ?? 0}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="lg:col-span-5 bg-surface-container rounded-2xl p-5 lg:p-6 border border-surface-high flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-primary uppercase tracking-wide">
              Fərdi Tövsiyə
            </p>
            <h3 className="font-display text-xl font-bold text-on-surface">
              {weakestTopic
                ? `${weakestTopic.topic} bölməsini gücləndir`
                : "Yeni mövzu sınağı başlat"}
            </h3>
            <p className="text-sm text-secondary leading-relaxed">
              {weakestTopic
                ? `Son testlərdə ${weakestTopic.topic} üzrə nəticən ${weakestTopic.percent}% olub. Bu mövzu üzrə hədəfli məşq testi yaradaraq reytinqini artıra bilərsən.`
                : "Testləri həll etdikcə burada avtomatik olaraq zəif mövzularına uyğun fərdi məşq tövsiyəsi görünəcək."}
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              onPracticeWeakTopic(weakestTopic ? weakestTopic.topic : "Cəbr", profile.grade)
            }
            className="w-full py-3 px-4 rounded-xl bg-primary-container text-on-primary text-sm font-bold hover:bg-primary transition-colors inline-flex items-center justify-center gap-2 min-h-[48px]"
          >
            <Sparkles className="w-4 h-4" />
            <span>
              {weakestTopic
                ? `${weakestTopic.topic} üzrə Test Yarat`
                : "Fərdi Test Yarat"}
            </span>
          </button>
        </section>
      </div>

      {/* Attempt History */}
      <section className="space-y-3">
        <h2 className="font-display text-lg font-bold text-on-surface">
          Test Tarixçəsi və Səhv Təhlili
        </h2>

        {attempts.length === 0 ? (
          <div className="bg-surface-lowest rounded-2xl p-8 text-center border border-surface-high/70 text-sm text-secondary">
            Hələ tamamlanmış test yoxdur. İlk testini həll etdikdən sonra nəticələr burada görünəcək.
          </div>
        ) : (
          <div className="space-y-3">
            {attempts.map((att) => {
              const isExpanded = expandedAttemptId === att.id;
              const linkedTest = testsById.get(att.testId);
              const dateLabel = new Date(att.completedAt).toLocaleDateString("az-AZ", {
                day: "numeric",
                month: "short",
                hour: "2-digit",
                minute: "2-digit",
              });

              return (
                <article
                  key={att.id}
                  className="bg-surface-lowest rounded-2xl p-5 border border-surface-high/70 shadow-xs space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <p className="text-xs text-secondary tabular-nums">
                        {att.grade}-ci sinif <span aria-hidden="true">·</span> {dateLabel}{" "}
                        <span aria-hidden="true">·</span> +{att.ratingDelta} reytinq
                      </p>
                      <h3 className="font-display text-base lg:text-lg font-bold text-on-surface">
                        {att.testTitle}
                      </h3>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold tabular-nums ${
                          att.accuracyPercent >= 75
                            ? "bg-tertiary-fixed/40 text-on-tertiary-fixed"
                            : "bg-primary-fixed text-on-primary-fixed-variant"
                        }`}
                      >
                        {att.scorePoints} / {att.maxPoints} bal ({att.accuracyPercent}%)
                      </span>

                      <button
                        type="button"
                        onClick={() =>
                          setExpandedAttemptId(isExpanded ? null : att.id)
                        }
                        className="px-3.5 py-2 rounded-xl bg-surface-low text-on-surface text-xs font-semibold hover:bg-surface-high inline-flex items-center gap-1 min-h-[40px]"
                      >
                        <span>{isExpanded ? "Bağla" : "Cavablara bax"}</span>
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </button>

                      {linkedTest && (
                        <button
                          type="button"
                          onClick={() => onRetakeTest(linkedTest)}
                          className="px-3.5 py-2 rounded-xl bg-surface-high text-on-surface text-xs font-semibold hover:bg-primary-container hover:text-on-primary transition-colors inline-flex items-center gap-1 min-h-[40px]"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Yenidən</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="pt-3 border-t border-surface-low space-y-3">
                      {Object.entries(att.answers).map(([qId, chosenIdx], index) => {
                        const q = questionsById.get(qId);
                        if (!q) return null;
                        const isRight = chosenIdx === q.correctIndex;
                        return (
                          <div
                            key={qId}
                            className="p-3.5 rounded-xl bg-surface-low/80 space-y-1.5 text-sm"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <span className="font-semibold text-on-surface">
                                {index + 1}. {q.text}
                              </span>
                              {isRight ? (
                                <CheckCircle2 className="w-4 h-4 text-tertiary shrink-0 mt-0.5" />
                              ) : (
                                <XCircle className="w-4 h-4 text-error shrink-0 mt-0.5" />
                              )}
                            </div>
                            <p className="text-xs text-secondary">
                              Sənin cavabın:{" "}
                              <strong className={isRight ? "text-tertiary" : "text-error"}>
                                {OPTION_LETTERS[chosenIdx]}. {q.options[chosenIdx]}
                              </strong>
                              {!isRight && (
                                <>
                                  {" "}
                                  · Düzgün cavab:{" "}
                                  <strong className="text-tertiary">
                                    {OPTION_LETTERS[q.correctIndex]}. {q.options[q.correctIndex]}
                                  </strong>
                                </>
                              )}
                            </p>
                            <p className="text-xs text-secondary leading-relaxed">
                              İzah: {q.explanation}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
