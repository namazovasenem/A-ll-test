import { useMemo, useState } from "react";
import {
  AlertCircle,
  Brain,
  CheckCircle2,
  Loader2,
  Play,
  Sparkles,
  Trash2,
  Wand2,
} from "lucide-react";
import {
  Difficulty,
  Grade,
  MathTopic,
  Question,
  TestAttempt,
  TestPackage,
} from "../types";

interface CreateTestViewProps {
  defaultGrade: Grade;
  defaultTopic?: MathTopic;
  allQuestions: Question[];
  attempts: TestAttempt[];
  onSaveAndStartTest: (test: TestPackage, newlyAddedQuestions: Question[]) => void;
  onSaveOnlyTest: (test: TestPackage, newlyAddedQuestions: Question[]) => void;
}

const GRADES: Grade[] = [5, 6, 7, 8, 9, 10, 11];
const TOPICS: MathTopic[] = ["Cəbr", "Həndəsə", "Statistika", "Ədədlər"];
const DIFFICULTIES: Array<Difficulty | "Qarışıq"> = ["Qarışıq", "Asan", "Orta", "Çətin"];
const OPTION_LETTERS = ["A", "B", "C", "D"];

export function CreateTestView({
  defaultGrade,
  defaultTopic,
  allQuestions,
  attempts,
  onSaveAndStartTest,
  onSaveOnlyTest,
}: CreateTestViewProps) {
  const [mode, setMode] = useState<"ai" | "bank">("ai");
  const [grade, setGrade] = useState<Grade>(defaultGrade);
  const [topic, setTopic] = useState<MathTopic>(defaultTopic ?? "Cəbr");
  const [subtopic, setSubtopic] = useState("");
  const [difficulty, setDifficulty] = useState<Difficulty | "Qarışıq">("Orta");
  const [questionCount, setQuestionCount] = useState<number>(4);
  const [prioritizeWeakTopics, setPrioritizeWeakTopics] = useState(true);

  const [testTitle, setTestTitle] = useState("");
  const [draftQuestions, setDraftQuestions] = useState<Question[]>([]);
  const [newlyGeneratedQuestions, setNewlyGeneratedQuestions] = useState<Question[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [savedSuccessMsg, setSavedSuccessMsg] = useState<string | null>(null);

  // Calculate topic accuracy from past attempts for smart bank selection
  const weakTopicsOrdered = useMemo(() => {
    const map = new Map<MathTopic, { correct: number; total: number }>();
    for (const att of attempts) {
      for (const b of att.topicBreakdown) {
        const cur = map.get(b.topic) ?? { correct: 0, total: 0 };
        cur.correct += b.correct;
        cur.total += b.total;
        map.set(b.topic, cur);
      }
    }
    return [...TOPICS].sort((a, b) => {
      const sa = map.get(a);
      const sb = map.get(b);
      const accA = sa && sa.total > 0 ? sa.correct / sa.total : 0.5;
      const accB = sb && sb.total > 0 ? sb.correct / sb.total : 0.5;
      return accA - accB;
    });
  }, [attempts]);

  const handleBuildFromBank = () => {
    setErrorMsg(null);
    setSavedSuccessMsg(null);

    const pool = allQuestions.filter((q) => {
      if (difficulty !== "Qarışıq" && q.difficulty !== difficulty) return false;
      return true;
    });

    const scoredPool = pool
      .map((q) => {
        let score = 0;
        if (q.grade === grade) score += 50;
        else score += Math.max(0, 20 - Math.abs(q.grade - grade) * 5);

        if (q.topic === topic) score += 30;
        if (prioritizeWeakTopics) {
          const weakRank = weakTopicsOrdered.indexOf(q.topic);
          score += (TOPICS.length - weakRank) * 8;
        }
        return { q, score: score + Math.random() * 5 };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, questionCount)
      .map((item) => item.q);

    if (scoredPool.length === 0) {
      setErrorMsg("Seçilmiş meyarlara uyğun sual tapılmadı. Çətinliyi 'Qarışıq' seçin.");
      return;
    }

    setDraftQuestions(scoredPool);
    setNewlyGeneratedQuestions([]);
    if (!testTitle.trim()) {
      setTestTitle(`${grade}-ci sinif ${topic} Fərdi Məşq`);
    }
  };

  const handleGenerateWithGemini = async () => {
    setIsGenerating(true);
    setErrorMsg(null);
    setSavedSuccessMsg(null);

    const resolvedDiff = difficulty === "Qarışıq" ? "Orta" : difficulty;

    try {
      const res = await fetch("/api/generate-questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          grade,
          topic,
          subtopic: subtopic.trim(),
          difficulty: resolvedDiff,
          count: questionCount,
        }),
      });

      const data = (await res.json()) as { questions?: Question[]; error?: string };
      if (!res.ok || !data.questions) {
        throw new Error(data.error || "Suallar yaradıla bilmədi.");
      }

      setDraftQuestions(data.questions);
      setNewlyGeneratedQuestions(data.questions);
      if (!testTitle.trim()) {
        const label = subtopic.trim() || topic;
        setTestTitle(`AI Test: ${grade}-ci sinif · ${label}`);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Serverlə əlaqə xətası baş verdi.";
      setErrorMsg(msg);
    } finally {
      setIsGenerating(false);
    }
  };

  const buildPackage = (): TestPackage => {
    const resolvedTitle =
      testTitle.trim() || `${grade}-ci sinif ${topic} Fərdi Test`;
    return {
      id: `test-custom-${Date.now()}`,
      title: resolvedTitle,
      description:
        mode === "ai"
          ? `Gemini AI tərəfindən ${grade}-ci sinif ${topic} bölməsi üzrə tərtib edilmiş fərdi test.`
          : `Sual Bankından ağıllı alqoritmlə seçilmiş ${grade}-ci sinif ${topic} testi.`,
      category: "custom",
      grade,
      primaryTopic: topic,
      difficulty: difficulty === "Qarışıq" ? "Orta" : difficulty,
      durationMinutes: Math.max(10, draftQuestions.length * 4),
      maxPoints: 100,
      questionIds: draftQuestions.map((q) => q.id),
      createdAt: new Date().toISOString(),
    };
  };

  const handleSaveAndStart = () => {
    if (draftQuestions.length === 0) return;
    const pkg = buildPackage();
    const added = newlyGeneratedQuestions.filter((nq) =>
      draftQuestions.some((dq) => dq.id === nq.id)
    );
    onSaveAndStartTest(pkg, added);
  };

  const handleSaveOnly = () => {
    if (draftQuestions.length === 0) return;
    const pkg = buildPackage();
    const added = newlyGeneratedQuestions.filter((nq) =>
      draftQuestions.some((dq) => dq.id === nq.id)
    );
    onSaveOnlyTest(pkg, added);
    setSavedSuccessMsg("Test uğurla yadda saxlanıldı və 'Açıq Ümumi Testlər' siyahısına əlavə edildi.");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl lg:text-3xl font-bold text-on-surface">
          Öz Testini Tərtib Et
        </h1>
        <p className="text-sm text-secondary mt-1">
          Zəif mövzularını gücləndirmək üçün Gemini AI ilə yeni suallar yarat və ya Sual Bankından ağıllı seçim et.
        </p>
      </div>

      {/* Mode Switcher */}
      <div className="inline-flex p-1 bg-surface-container rounded-xl gap-1">
        <button
          type="button"
          onClick={() => {
            setMode("ai");
            setErrorMsg(null);
          }}
          className={`px-4 py-2.5 rounded-lg text-sm font-semibold inline-flex items-center gap-2 transition-colors min-h-[44px] ${
            mode === "ai"
              ? "bg-surface-lowest text-on-surface shadow-xs"
              : "text-secondary hover:text-on-surface"
          }`}
        >
          <Sparkles className="w-4 h-4 text-primary-container" />
          <span>Gemini AI ilə Yarat</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setMode("bank");
            setErrorMsg(null);
          }}
          className={`px-4 py-2.5 rounded-lg text-sm font-semibold inline-flex items-center gap-2 transition-colors min-h-[44px] ${
            mode === "bank"
              ? "bg-surface-lowest text-on-surface shadow-xs"
              : "text-secondary hover:text-on-surface"
          }`}
        >
          <Brain className="w-4 h-4 text-secondary" />
          <span>Sual Bankından Seç</span>
        </button>
      </div>

      {/* Configuration Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-5 bg-surface-lowest rounded-2xl p-5 lg:p-6 border border-surface-high shadow-xs space-y-4">
          <h2 className="font-display text-lg font-bold text-on-surface">
            Test Parametrləri
          </h2>

          {/* Grade */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-secondary block">Sinif</label>
            <div className="flex flex-wrap gap-2">
              {GRADES.map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGrade(g)}
                  className={`w-10 h-10 rounded-xl font-semibold text-sm tabular-nums transition-colors ${
                    grade === g
                      ? "bg-primary-container text-on-primary"
                      : "bg-surface-low text-secondary hover:bg-surface-high"
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          {/* Topic */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-secondary block">Əsas bölmə</label>
            <div className="grid grid-cols-2 gap-2">
              {TOPICS.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTopic(t)}
                  className={`px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors min-h-[44px] ${
                    topic === t
                      ? "bg-on-surface text-surface-lowest"
                      : "bg-surface-low text-secondary hover:bg-surface-high"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {mode === "ai" && (
            <div className="space-y-1.5">
              <label htmlFor="ai-subtopic" className="text-xs font-semibold text-secondary block">
                Konkret alt-mövzu (istəyə bağlı)
              </label>
              <input
                id="ai-subtopic"
                type="text"
                value={subtopic}
                onChange={(e) => setSubtopic(e.target.value)}
                placeholder="Məs: Viyet teoremi, Faiz məsələləri, Triqonometriya"
                className="w-full h-11 px-3.5 rounded-xl bg-surface-low border border-surface-high text-sm text-on-surface placeholder:text-secondary/65 focus:outline-2 focus:outline-primary-container"
              />
            </div>
          )}

          {/* Difficulty & Question Count */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="test-diff" className="text-xs font-semibold text-secondary block">
                Çətinlik
              </label>
              <select
                id="test-diff"
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as Difficulty | "Qarışıq")}
                className="w-full h-11 px-3 rounded-xl bg-surface-low border border-surface-high text-sm font-medium text-on-surface"
              >
                {DIFFICULTIES.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="test-count" className="text-xs font-semibold text-secondary block">
                Sual sayı
              </label>
              <select
                id="test-count"
                value={questionCount}
                onChange={(e) => setQuestionCount(Number(e.target.value))}
                className="w-full h-11 px-3 rounded-xl bg-surface-low border border-surface-high text-sm font-medium text-on-surface tabular-nums"
              >
                {[3, 4, 5, 6, 8].map((n) => (
                  <option key={n} value={n}>
                    {n} sual
                  </option>
                ))}
              </select>
            </div>
          </div>

          {mode === "bank" && (
            <label className="flex items-start gap-3 p-3.5 rounded-xl bg-surface-low cursor-pointer">
              <input
                type="checkbox"
                checked={prioritizeWeakTopics}
                onChange={(e) => setPrioritizeWeakTopics(e.target.checked)}
                className="mt-1 w-4 h-4 accent-primary-container"
              />
              <span className="text-xs text-on-surface leading-relaxed">
                <strong>Zəif mövzulara üstünlük ver</strong> — əvvəlki nəticələrə görə ən aşağı göstəricili bölmələrdən ({weakTopicsOrdered[0]}) daha çox sual seç.
              </span>
            </label>
          )}

          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-error-container text-on-error-container text-sm flex items-start gap-2.5">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-medium">{errorMsg}</p>
                {mode === "ai" && (
                  <button
                    type="button"
                    onClick={() => {
                      setMode("bank");
                      setErrorMsg(null);
                    }}
                    className="text-xs font-bold underline"
                  >
                    Sual Bankından dərhal tərtib et
                  </button>
                )}
              </div>
            </div>
          )}

          {mode === "ai" ? (
            <button
              type="button"
              disabled={isGenerating}
              onClick={handleGenerateWithGemini}
              className="w-full py-3.5 px-5 rounded-xl bg-primary-container text-on-primary font-display text-base font-bold hover:bg-primary transition-colors disabled:opacity-60 flex items-center justify-center gap-2 min-h-[48px]"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Suallar hazırlanır...</span>
                </>
              ) : (
                <>
                  <Wand2 className="w-5 h-5" />
                  <span>Gemini AI ilə Sualları Yarat</span>
                </>
              )}
            </button>
          ) : (
            <button
              type="button"
              onClick={handleBuildFromBank}
              className="w-full py-3.5 px-5 rounded-xl bg-on-surface text-surface-lowest font-display text-base font-bold hover:bg-inverse-surface transition-colors flex items-center justify-center gap-2 min-h-[48px]"
            >
              <Brain className="w-5 h-5 text-primary-container" />
              <span>Bankdan Test Tərtib Et</span>
            </button>
          )}
        </section>

        {/* Preview & Launch Area */}
        <section className="lg:col-span-7 space-y-4">
          {draftQuestions.length === 0 ? (
            <div className="bg-surface-lowest rounded-2xl p-8 lg:p-10 border border-surface-high/70 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-surface-low text-primary-container flex items-center justify-center mx-auto">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="font-display text-lg font-bold text-on-surface">
                Test Önizləməsi Burada Görünəcək
              </h3>
              <p className="text-sm text-secondary max-w-md mx-auto">
                Sol paneldən sinif, bölmə və çətinliyi seçib sualları yaratdıqdan sonra burada redaktə edib testə başlaya bilərsən.
              </p>
            </div>
          ) : (
            <div className="bg-surface-lowest rounded-2xl p-5 lg:p-6 border border-surface-high shadow-xs space-y-5">
              <div className="space-y-2">
                <label htmlFor="draft-title" className="text-xs font-semibold text-secondary block">
                  Testin adı
                </label>
                <input
                  id="draft-title"
                  type="text"
                  value={testTitle}
                  onChange={(e) => setTestTitle(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-surface-low border border-surface-high text-base font-semibold text-on-surface focus:outline-2 focus:outline-primary-container"
                />
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs font-semibold text-secondary">
                  <span className="tabular-nums">{draftQuestions.length} sual hazırdır</span>
                  <span>Önizləmə</span>
                </div>

                {draftQuestions.map((q, idx) => (
                  <article
                    key={q.id}
                    className="p-4 rounded-xl bg-surface-low/75 border border-surface-high/60 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs font-semibold text-secondary">
                        {idx + 1}. {q.subtopic} · {q.difficulty}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setDraftQuestions((prev) => prev.filter((item) => item.id !== q.id))
                        }
                        aria-label="Sualı sil"
                        className="p-1.5 rounded-lg text-secondary hover:text-error hover:bg-error-container/40 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-sm font-semibold text-on-surface">{q.text}</p>
                    <div className="grid grid-cols-2 gap-1.5 text-xs text-secondary pt-1">
                      {q.options.map((opt, oIdx) => (
                        <div
                          key={oIdx}
                          className={`px-2.5 py-1.5 rounded-lg ${
                            oIdx === q.correctIndex
                              ? "bg-tertiary-fixed/40 text-on-tertiary-fixed font-semibold"
                              : "bg-surface-lowest"
                          }`}
                        >
                          {OPTION_LETTERS[oIdx]}. {opt}
                        </div>
                      ))}
                    </div>
                  </article>
                ))}
              </div>

              {savedSuccessMsg && (
                <div className="p-3.5 rounded-xl bg-tertiary-fixed/40 text-on-tertiary-fixed text-sm font-medium flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 shrink-0" />
                  <span>{savedSuccessMsg}</span>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleSaveAndStart}
                  className="flex-1 sm:flex-none px-6 py-3.5 rounded-xl bg-primary-container text-on-primary font-display text-sm font-bold hover:bg-primary transition-colors inline-flex items-center justify-center gap-2 min-h-[48px]"
                >
                  <Play className="w-4 h-4" />
                  <span>Yadda Saxla və Testə Başla</span>
                </button>
                <button
                  type="button"
                  onClick={handleSaveOnly}
                  className="px-5 py-3.5 rounded-xl bg-surface-high text-on-surface text-sm font-semibold hover:bg-secondary-container transition-colors min-h-[48px]"
                >
                  Testlərə Əlavə Et
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
