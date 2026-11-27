import { useMemo, useState } from "react";
import {
  ArrowRight,
  Brain,
  Calculator,
  CheckCircle2,
  Clock,
  Compass,
  Dices,
  GraduationCap,
  HelpCircle,
  Play,
  RotateCcw,
  Search,
  Sparkles,
  Star,
  TrendingUp,
  Trophy,
} from "lucide-react";
import {
  Grade,
  MathTopic,
  TestAttempt,
  TestPackage,
  UserProfile,
} from "../types";
import { ResilientImage } from "./ResilientImage";

interface DashboardViewProps {
  profile: UserProfile;
  tests: TestPackage[];
  attempts: TestAttempt[];
  onStartTest: (test: TestPackage) => void;
  onOpenCreateTest: (prefill?: { grade?: Grade; topic?: MathTopic }) => void;
}

type CategoryTab = "all" | "assigned" | "public" | "completed";

const GRADES: Grade[] = [5, 6, 7, 8, 9, 10, 11];

function TopicIcon({ topic }: { topic: MathTopic }) {
  switch (topic) {
    case "Həndəsə":
      return <Compass className="w-5 h-5" />;
    case "Statistika":
      return <Dices className="w-5 h-5" />;
    case "Ədədlər":
      return <Calculator className="w-5 h-5" />;
    default:
      return <TrendingUp className="w-5 h-5" />;
  }
}

export function DashboardView({
  profile,
  tests,
  attempts,
  onStartTest,
  onOpenCreateTest,
}: DashboardViewProps) {
  const [categoryTab, setCategoryTab] = useState<CategoryTab>("all");
  const [selectedGrade, setSelectedGrade] = useState<Grade | "all">(profile.grade);
  const [searchQuery, setSearchQuery] = useState("");
  const [showAllTests, setShowAllTests] = useState(false);

  const completedTestIds = useMemo(
    () => new Set(attempts.map((a) => a.testId)),
    [attempts]
  );

  const bestScoreByTest = useMemo(() => {
    const map = new Map<string, number>();
    for (const att of attempts) {
      const prev = map.get(att.testId) ?? -1;
      if (att.accuracyPercent > prev) {
        map.set(att.testId, att.accuracyPercent);
      }
    }
    return map;
  }, [attempts]);

  const urgentTest = useMemo(() => {
    const gradeMatch = tests.find((t) => t.isUrgent && (selectedGrade === "all" || t.grade === selectedGrade));
    return gradeMatch ?? tests.find((t) => t.isUrgent) ?? tests[0];
  }, [tests, selectedGrade]);

  const filteredTests = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tests.filter((test) => {
      if (selectedGrade !== "all" && test.grade !== selectedGrade) {
        return false;
      }
      if (categoryTab === "assigned" && test.category !== "assigned") {
        return false;
      }
      if (categoryTab === "public" && test.category !== "public" && test.category !== "custom") {
        return false;
      }
      if (categoryTab === "completed" && !completedTestIds.has(test.id)) {
        return false;
      }
      if (q) {
        const hay = `${test.title} ${test.primaryTopic} ${test.description} ${test.teacherName ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [tests, selectedGrade, categoryTab, searchQuery, completedTestIds]);

  const catalogTests = useMemo(() => {
    const withoutUrgent = filteredTests.filter((t) =>
      urgentTest && categoryTab === "all" && !searchQuery ? t.id !== urgentTest.id : true
    );
    return showAllTests ? withoutUrgent : withoutUrgent.slice(0, 6);
  }, [filteredTests, urgentTest, categoryTab, searchQuery, showAllTests]);

  const goalProgressPercent = Math.min(
    100,
    Math.round((profile.dailyCompleted / Math.max(1, profile.dailyGoal)) * 100)
  );

  return (
    <div className="space-y-6">
      {/* Top Bento Row: Greeting + Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <section className="lg:col-span-7 bg-surface-lowest rounded-2xl p-5 lg:p-6 shadow-sm border border-surface-high/60 flex flex-col justify-between">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-secondary tracking-wide">
                {profile.grade}-ci sinif <span aria-hidden="true">·</span> Riyaziyyat proqramı
              </p>
              <h1 className="font-display text-2xl lg:text-3xl font-bold text-on-surface tracking-tight">
                Salam, {profile.name}!
              </h1>
              <p className="text-sm text-secondary max-w-md leading-relaxed">
                Riyaziyyat hədəflərinə çatmağa bu gün bir addım da yaxınlaş. Təyin edilmiş tapşırıqları və ya mövzu sınaqlarını seç.
              </p>
            </div>
            <div className="w-14 h-14 lg:w-16 lg:h-16 rounded-2xl bg-surface-low overflow-hidden shrink-0 shadow-xs border border-surface-high">
              <ResilientImage
                src="/src/assets/images/student_avatar_ayan_1795335008181.jpg"
                alt={`${profile.name} şagird avatarı`}
                className="w-full h-full object-cover"
                fallbackLabel={profile.name}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 mt-5">
            <div className="bg-surface-low rounded-xl p-3.5 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary-container/15 text-primary-container flex items-center justify-center shrink-0">
                <Star className="w-5 h-5 fill-primary-container/30" />
              </div>
              <div className="min-w-0">
                <span className="text-xs text-secondary block">Cari Reytinq</span>
                <div className="flex items-baseline gap-1.5">
                  <span className="font-display text-xl font-bold text-on-surface tabular-nums">
                    {profile.rating}
                  </span>
                  <span className="text-xs font-semibold text-tertiary tabular-nums">
                    +{profile.lastRatingDelta}
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-surface-low rounded-xl p-3.5 flex flex-col justify-center">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-secondary">Gündəlik Hədəf</span>
                <span className="text-xs font-bold text-primary-container tabular-nums">
                  {profile.dailyCompleted} / {profile.dailyGoal}
                </span>
              </div>
              <div className="w-full h-2 bg-surface-high rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary-container rounded-full transition-all duration-300"
                  style={{ width: `${goalProgressPercent}%` }}
                />
              </div>
            </div>
          </div>
        </section>

        {/* Smart Test Quick Card on Desktop / Banner */}
        <section className="lg:col-span-5 bg-surface-container rounded-2xl p-5 lg:p-6 border border-surface-high flex flex-col justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-surface-lowest text-primary-container flex items-center justify-center shrink-0 shadow-xs">
              <Brain className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h2 className="font-display text-lg font-bold text-on-surface">
                Öz testini tərtib et
              </h2>
              <p className="text-sm text-secondary leading-relaxed">
                Ağıllı alqoritm və Gemini AI ilə zəif mövzularına uyğun fərdi riyaziyyat sual toplusu hazırla.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() =>
                onOpenCreateTest({
                  grade: selectedGrade === "all" ? profile.grade : selectedGrade,
                })
              }
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-on-surface text-surface-lowest text-sm font-semibold hover:bg-inverse-surface transition-colors min-h-[44px] active:scale-[0.98]"
            >
              <Sparkles className="w-4 h-4 text-primary-container" />
              <span>AI və Bank ilə Test Yarat</span>
            </button>
          </div>
        </section>
      </div>

      {/* Filters & Grade Selector */}
      <section className="space-y-3">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          {/* Category Segmented Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
            {(
              [
                { id: "all", label: "Bütün Testlər" },
                { id: "assigned", label: "Müəllimin Təyin Etdikləri" },
                { id: "public", label: "Açıq Ümumi Testlər" },
                { id: "completed", label: "Bitirdiklərim" },
              ] as const
            ).map((tab) => {
              const active = categoryTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCategoryTab(tab.id)}
                  className={`px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0 transition-colors min-h-[44px] ${
                    active
                      ? "bg-on-surface text-surface-lowest shadow-xs"
                      : "bg-surface-lowest text-secondary hover:bg-surface-low hover:text-on-surface border border-surface-high/60"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Search Input */}
          <div className="relative w-full md:w-72 shrink-0">
            <Search className="w-4 h-4 text-secondary absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Mövzu və ya test axtar..."
              aria-label="Test axtar"
              className="w-full h-11 pl-10 pr-4 rounded-xl bg-surface-lowest border border-surface-high text-sm text-on-surface placeholder:text-secondary/70 focus:outline-2 focus:outline-primary-container"
            />
          </div>
        </div>

        {/* Grade Chips */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
          <span className="text-xs font-semibold text-secondary shrink-0 pr-1">Sinif:</span>
          <button
            type="button"
            onClick={() => setSelectedGrade("all")}
            className={`px-3.5 h-10 rounded-full text-xs font-semibold shrink-0 transition-colors ${
              selectedGrade === "all"
                ? "bg-primary-container text-on-primary shadow-xs"
                : "bg-surface-lowest text-secondary hover:bg-surface-low border border-surface-high/60"
            }`}
          >
            Hamısı
          </button>
          {GRADES.map((grade) => {
            const active = selectedGrade === grade;
            return (
              <button
                key={grade}
                type="button"
                onClick={() => setSelectedGrade(grade)}
                className={`w-10 h-10 rounded-full text-sm font-semibold shrink-0 flex items-center justify-center transition-colors tabular-nums ${
                  active
                    ? "bg-primary-container text-on-primary shadow-xs ring-2 ring-primary-container/25"
                    : "bg-surface-lowest text-secondary hover:bg-surface-low border border-surface-high/60"
                }`}
              >
                {grade}
              </button>
            );
          })}
        </div>
      </section>

      {/* Hero Urgent Assignment Card (Shown on All/Assigned when matching) */}
      {urgentTest &&
        (categoryTab === "all" || categoryTab === "assigned") &&
        (selectedGrade === "all" || selectedGrade === urgentTest.grade) &&
        !searchQuery && (
          <section className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 px-0.5">
              <h2 className="font-display text-lg lg:text-xl font-bold text-on-surface">
                Təcili Tapşırıq
              </h2>
              {urgentTest.deadlineLabel && (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-error">
                  <Clock className="w-4 h-4" />
                  <span>Son tarix: {urgentTest.deadlineLabel}</span>
                </span>
              )}
            </div>

            <div className="bg-surface-lowest rounded-2xl p-5 lg:p-6 shadow-sm border border-surface-high/80 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              <div className="lg:col-span-8 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-secondary">
                    Riyaziyyat <span aria-hidden="true">·</span> {urgentTest.grade}-ci sinif{" "}
                    <span aria-hidden="true">·</span> {urgentTest.difficulty} çətinlik
                  </p>
                  <h3 className="font-display text-xl lg:text-2xl font-bold text-on-surface tracking-tight">
                    {urgentTest.title}
                  </h3>
                  <p className="text-sm text-secondary leading-relaxed">
                    {urgentTest.description}
                  </p>
                  {urgentTest.teacherName && (
                    <div className="flex items-center gap-1.5 text-sm text-secondary pt-1">
                      <GraduationCap className="w-4 h-4 text-secondary" />
                      <span>
                        Müəllim: <strong className="text-on-surface">{urgentTest.teacherName}</strong>
                      </span>
                    </div>
                  )}
                </div>

                {/* Specs Strip */}
                <div className="grid grid-cols-3 gap-3 bg-surface-low rounded-xl p-3.5">
                  <div className="flex items-center gap-2">
                    <HelpCircle className="w-4 h-4 text-secondary shrink-0" />
                    <div>
                      <span className="text-[11px] text-secondary block">Sual</span>
                      <span className="text-sm font-bold text-on-surface tabular-nums">
                        {urgentTest.questionIds.length} sual
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-secondary shrink-0" />
                    <div>
                      <span className="text-[11px] text-secondary block">Müddət</span>
                      <span className="text-sm font-bold text-on-surface tabular-nums">
                        {urgentTest.durationMinutes} dəqiqə
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Trophy className="w-4 h-4 text-secondary shrink-0" />
                    <div>
                      <span className="text-[11px] text-secondary block">Qiymət</span>
                      <span className="text-sm font-bold text-on-surface tabular-nums">
                        {urgentTest.maxPoints} bal
                      </span>
                    </div>
                  </div>
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() => onStartTest(urgentTest)}
                    className="w-full sm:w-auto sm:min-w-[240px] py-3.5 px-6 rounded-xl bg-primary-container text-on-primary font-display text-base font-bold shadow-sm hover:bg-primary transition-colors flex items-center justify-center gap-2 min-h-[48px] active:scale-[0.99]"
                  >
                    <span>Testə Başla</span>
                    <ArrowRight className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="hidden lg:block lg:col-span-4 rounded-xl overflow-hidden bg-surface-low border border-surface-high">
                <ResilientImage
                  src="/src/assets/images/math_hero_illustration_1795335007850.jpg"
                  alt="Kvadrat funksiya parabolası və həndəsi qurma sxemi"
                  className="w-full h-full object-cover"
                  fallbackLabel="Riyaziyyat"
                />
              </div>
            </div>
          </section>
        )}

      {/* Popular & Filtered Topic Tests Catalog */}
      <section className="space-y-3">
        <div className="flex items-center justify-between px-0.5">
          <h2 className="font-display text-lg lg:text-xl font-bold text-on-surface">
            {categoryTab === "completed"
              ? "Bitirdiyim Testlər"
              : categoryTab === "assigned"
              ? "Təyin Edilmiş Testlər"
              : "Populyar Mövzu Testləri"}
          </h2>
          {filteredTests.length > 6 && (
            <button
              type="button"
              onClick={() => setShowAllTests((prev) => !prev)}
              className="text-sm font-semibold text-primary-container hover:text-primary transition-colors min-h-[40px] px-2"
            >
              {showAllTests ? "Daha az göstər" : "Hamısına bax"}
            </button>
          )}
        </div>

        {catalogTests.length === 0 ? (
          <div className="bg-surface-lowest rounded-2xl p-8 text-center border border-surface-high/60 space-y-3">
            <p className="text-base font-semibold text-on-surface">
              Seçilmiş filtr üzrə test tapılmadı.
            </p>
            <p className="text-sm text-secondary max-w-md mx-auto">
              Bütün sinifləri göstərə və ya dərhal öz sinfinə uyğun yeni fərdi test yarada bilərsən.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setCategoryTab("all");
                  setSelectedGrade("all");
                  setSearchQuery("");
                }}
                className="px-4 py-2.5 rounded-xl bg-surface-low text-on-surface text-sm font-semibold hover:bg-surface-high transition-colors min-h-[44px]"
              >
                Filtrləri sıfırla
              </button>
              <button
                type="button"
                onClick={() =>
                  onOpenCreateTest({
                    grade: selectedGrade === "all" ? profile.grade : selectedGrade,
                  })
                }
                className="px-4 py-2.5 rounded-xl bg-primary-container text-on-primary text-sm font-semibold hover:bg-primary transition-colors min-h-[44px]"
              >
                Yeni Test Yarat
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {catalogTests.map((test) => {
              const bestScore = bestScoreByTest.get(test.id);
              const isDone = bestScore !== undefined;
              return (
                <article
                  key={test.id}
                  className="bg-surface-lowest rounded-2xl p-5 shadow-xs border border-surface-high/60 hover:border-primary-container/40 transition-colors flex flex-col justify-between gap-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1.5 min-w-0">
                      <p className="text-xs font-semibold text-secondary truncate">
                        {test.difficulty} <span aria-hidden="true">·</span> {test.primaryTopic}{" "}
                        <span aria-hidden="true">·</span> {test.grade}-ci sinif
                        {test.averageScorePercent ? (
                          <>
                            {" "}
                            <span aria-hidden="true">·</span>{" "}
                            <span className="text-tertiary tabular-nums">
                              {test.averageScorePercent}% orta nəticə
                            </span>
                          </>
                        ) : null}
                      </p>
                      <h3 className="font-display text-lg font-bold text-on-surface leading-snug">
                        {test.title}
                      </h3>
                      <p className="text-sm text-secondary line-clamp-2">{test.description}</p>
                    </div>
                    <div className="w-11 h-11 rounded-xl bg-surface-low text-secondary flex items-center justify-center shrink-0">
                      <TopicIcon topic={test.primaryTopic} />
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-2 border-t border-surface-low">
                    <div className="flex items-center gap-4 text-xs font-medium text-secondary tabular-nums">
                      <span className="inline-flex items-center gap-1">
                        <HelpCircle className="w-4 h-4" />
                        {test.questionIds.length} sual
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {test.durationMinutes} dəq
                      </span>
                      {isDone && (
                        <span className="inline-flex items-center gap-1 text-tertiary font-semibold">
                          <CheckCircle2 className="w-4 h-4" />
                          {bestScore}%
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => onStartTest(test)}
                      className="px-4 py-2 rounded-xl bg-surface-high text-on-surface text-sm font-semibold hover:bg-primary-container hover:text-on-primary transition-colors inline-flex items-center gap-1.5 min-h-[44px] shrink-0 active:scale-95"
                    >
                      {isDone ? (
                        <>
                          <RotateCcw className="w-4 h-4" />
                          <span>Yenidən</span>
                        </>
                      ) : (
                        <>
                          <span>Başla</span>
                          <Play className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
