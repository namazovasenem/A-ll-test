import { useMemo, useState } from "react";
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Plus,
  Search,
  Sparkles,
  XCircle,
} from "lucide-react";
import { Difficulty, Grade, MathTopic, Question, TestPackage } from "../types";
import { MathDiagram } from "./MathDiagram";

interface QuestionBankViewProps {
  questions: Question[];
  defaultGrade: Grade;
  onCreateTestFromSelection: (test: TestPackage) => void;
  onOpenAiCreator: () => void;
}

const GRADES: Grade[] = [5, 6, 7, 8, 9, 10, 11];
const TOPICS: MathTopic[] = ["Cəbr", "Həndəsə", "Statistika", "Ədədlər"];
const DIFFICULTIES: Difficulty[] = ["Asan", "Orta", "Çətin"];
const OPTION_LETTERS = ["A", "B", "C", "D"];

export function QuestionBankView({
  questions,
  defaultGrade,
  onCreateTestFromSelection,
  onOpenAiCreator,
}: QuestionBankViewProps) {
  const [gradeFilter, setGradeFilter] = useState<Grade | "all">(defaultGrade);
  const [topicFilter, setTopicFilter] = useState<MathTopic | "all">("all");
  const [diffFilter, setDiffFilter] = useState<Difficulty | "all">("all");
  const [sourceFilter, setSourceFilter] = useState<"all" | "curated" | "ai">("all");
  const [searchQuery, setSearchQuery] = useState("");

  const [practiceAnswers, setPracticeAnswers] = useState<Record<string, number>>({});
  const [expandedExplanations, setExpandedExplanations] = useState<Set<string>>(new Set());
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const filteredQuestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return questions.filter((item) => {
      if (gradeFilter !== "all" && item.grade !== gradeFilter) return false;
      if (topicFilter !== "all" && item.topic !== topicFilter) return false;
      if (diffFilter !== "all" && item.difficulty !== diffFilter) return false;
      if (sourceFilter !== "all" && item.source !== sourceFilter) return false;
      if (q) {
        const hay = `${item.text} ${item.subtopic} ${item.topic}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [questions, gradeFilter, topicFilter, diffFilter, sourceFilter, searchQuery]);

  const toggleExplanation = (id: string) => {
    setExpandedExplanations((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectQuestion = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleLaunchSelected = () => {
    const picked = questions.filter((q) => selectedIds.has(q.id));
    if (picked.length === 0) return;

    const primaryTopic = picked[0].topic;
    const targetGrade = gradeFilter === "all" ? picked[0].grade : gradeFilter;
    const customTest: TestPackage = {
      id: `test-bank-${Date.now()}`,
      title: `Sual Bankından Seçmə Test (${picked.length} sual)`,
      description: "Sual Bankından fərdi olaraq seçilmiş riyaziyyat sualları toplusu.",
      category: "custom",
      grade: targetGrade,
      primaryTopic,
      difficulty: diffFilter === "all" ? "Orta" : diffFilter,
      durationMinutes: Math.max(10, picked.length * 3),
      maxPoints: 100,
      questionIds: picked.map((q) => q.id),
      createdAt: new Date().toISOString(),
    };
    setSelectedIds(new Set());
    onCreateTestFromSelection(customTest);
  };

  return (
    <div className="space-y-6 pb-16">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl lg:text-3xl font-bold text-on-surface">
            Sual Bankı
          </h1>
          <p className="text-sm text-secondary mt-1">
            Mövzular üzrə məşq et, addım-addım həll yollarını yoxla və ya seçdiyin suallardan öz testini yarat.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenAiCreator}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-surface-container text-on-surface text-sm font-semibold hover:bg-surface-high transition-colors min-h-[44px] shrink-0"
        >
          <Sparkles className="w-4 h-4 text-primary-container" />
          <span>Gemini AI ilə Yeni Suallar Əlavə Et</span>
        </button>
      </div>

      {/* Filters Panel */}
      <section className="bg-surface-lowest rounded-2xl p-4 lg:p-5 border border-surface-high/70 shadow-xs space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-secondary absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Sual və ya alt-mövzu axtar (məs. Pifaqor, loqarifm)..."
              className="w-full h-11 pl-10 pr-4 rounded-xl bg-surface-low border border-surface-high text-sm text-on-surface placeholder:text-secondary/70 focus:outline-2 focus:outline-primary-container"
            />
          </div>

          <div className="md:col-span-7 flex flex-wrap items-center gap-2">
            <select
              aria-label="Sinif filtri"
              value={gradeFilter}
              onChange={(e) =>
                setGradeFilter(e.target.value === "all" ? "all" : (Number(e.target.value) as Grade))
              }
              className="h-11 px-3.5 rounded-xl bg-surface-low border border-surface-high text-sm font-medium text-on-surface focus:outline-2 focus:outline-primary-container"
            >
              <option value="all">Bütün siniflər</option>
              {GRADES.map((g) => (
                <option key={g} value={g}>
                  {g}-ci sinif
                </option>
              ))}
            </select>

            <select
              aria-label="Bölmə filtri"
              value={topicFilter}
              onChange={(e) => setTopicFilter(e.target.value as MathTopic | "all")}
              className="h-11 px-3.5 rounded-xl bg-surface-low border border-surface-high text-sm font-medium text-on-surface focus:outline-2 focus:outline-primary-container"
            >
              <option value="all">Bütün bölmələr</option>
              {TOPICS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>

            <select
              aria-label="Çətinlik filtri"
              value={diffFilter}
              onChange={(e) => setDiffFilter(e.target.value as Difficulty | "all")}
              className="h-11 px-3.5 rounded-xl bg-surface-low border border-surface-high text-sm font-medium text-on-surface focus:outline-2 focus:outline-primary-container"
            >
              <option value="all">Bütün çətinliklər</option>
              {DIFFICULTIES.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>

            <select
              aria-label="Mənbə filtri"
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value as "all" | "curated" | "ai")}
              className="h-11 px-3.5 rounded-xl bg-surface-low border border-surface-high text-sm font-medium text-on-surface focus:outline-2 focus:outline-primary-container"
            >
              <option value="all">Bütün mənbələr</option>
              <option value="curated">Kurikulum bazası</option>
              <option value="ai">Gemini AI sualları</option>
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-secondary pt-1">
          <span className="tabular-nums font-medium">
            {filteredQuestions.length} sual tapıldı
          </span>
          {(gradeFilter !== "all" ||
            topicFilter !== "all" ||
            diffFilter !== "all" ||
            sourceFilter !== "all" ||
            searchQuery) && (
            <button
              type="button"
              onClick={() => {
                setGradeFilter("all");
                setTopicFilter("all");
                setDiffFilter("all");
                setSourceFilter("all");
                setSearchQuery("");
              }}
              className="text-primary-container font-semibold hover:underline"
            >
              Filtrləri təmizlə
            </button>
          )}
        </div>
      </section>

      {/* Questions List */}
      {filteredQuestions.length === 0 ? (
        <div className="bg-surface-lowest rounded-2xl p-8 text-center border border-surface-high/60 space-y-3">
          <p className="text-base font-semibold text-on-surface">
            Bu meyarlara uyğun sual tapılmadı.
          </p>
          <p className="text-sm text-secondary">
            Filtrləri dəyişin və ya Gemini AI bölməsindən yeni suallar yaradın.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredQuestions.map((q) => {
            const chosen = practiceAnswers[q.id];
            const isAnswered = chosen !== undefined;
            const isCorrect = chosen === q.correctIndex;
            const showExp = expandedExplanations.has(q.id);
            const isSelected = selectedIds.has(q.id);

            return (
              <article
                key={q.id}
                className={`bg-surface-lowest rounded-2xl p-5 border transition-colors flex flex-col justify-between gap-4 ${
                  isSelected
                    ? "border-primary-container shadow-sm"
                    : "border-surface-high/70 shadow-xs"
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-xs font-semibold text-secondary">
                      {q.grade}-ci sinif <span aria-hidden="true">·</span> {q.topic}{" "}
                      <span aria-hidden="true">·</span> {q.subtopic}{" "}
                      <span aria-hidden="true">·</span> {q.difficulty}
                      {q.source === "ai" ? (
                        <>
                          {" "}
                          <span aria-hidden="true">·</span>{" "}
                          <span className="text-primary-container">AI Sualı</span>
                        </>
                      ) : null}
                    </p>
                    <button
                      type="button"
                      onClick={() => toggleSelectQuestion(q.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 min-h-[34px] transition-colors ${
                        isSelected
                          ? "bg-primary-container text-on-primary"
                          : "bg-surface-low text-secondary hover:text-on-surface"
                      }`}
                    >
                      {isSelected ? "Seçilib" : "+ Testə seç"}
                    </button>
                  </div>

                  <h3 className="font-display text-base font-bold text-on-surface leading-snug">
                    {q.text}
                  </h3>

                  <MathDiagram type={q.diagramType} />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.options.map((opt, idx) => {
                      const pickedThis = chosen === idx;
                      const isRight = q.correctIndex === idx;
                      let optionStyle =
                        "bg-surface-low/80 text-on-surface border-transparent hover:border-surface-high";
                      if (isAnswered) {
                        if (isRight) {
                          optionStyle =
                            "bg-tertiary-fixed/45 text-on-tertiary-fixed border-tertiary";
                        } else if (pickedThis) {
                          optionStyle =
                            "bg-error-container/70 text-on-error-container border-error";
                        }
                      }

                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() =>
                            setPracticeAnswers((prev) => ({
                              ...prev,
                              [q.id]: idx,
                            }))
                          }
                          className={`text-left px-3 py-2.5 rounded-xl border text-sm font-medium flex items-center gap-2 min-h-[44px] transition-colors ${optionStyle}`}
                        >
                          <span className="font-mono text-xs font-bold shrink-0">
                            {OPTION_LETTERS[idx]}.
                          </span>
                          <span>{opt}</span>
                        </button>
                      );
                    })}
                  </div>

                  {isAnswered && (
                    <div
                      className={`flex items-center gap-2 text-xs font-semibold ${
                        isCorrect ? "text-tertiary" : "text-error"
                      }`}
                    >
                      {isCorrect ? (
                        <>
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Düzgün cavab!</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-4 h-4" />
                          <span>
                            Yanlış seçim. Düzgün variant: {OPTION_LETTERS[q.correctIndex]}
                          </span>
                        </>
                      )}
                    </div>
                  )}
                </div>

                <div className="pt-2 border-t border-surface-low">
                  <button
                    type="button"
                    onClick={() => toggleExplanation(q.id)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-secondary hover:text-on-surface min-h-[36px]"
                  >
                    <span>{showExp ? "İzahı gizlət" : "Həll yolunu göstər"}</span>
                    {showExp ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </button>

                  {showExp && (
                    <p className="mt-2 p-3 rounded-xl bg-surface-low text-sm text-secondary leading-relaxed">
                      {q.explanation}
                    </p>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Floating Selection Action Bar */}
      {selectedIds.size > 0 && (
        <div className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-30 w-[calc(100%-2rem)] max-w-lg bg-on-surface text-surface-lowest rounded-2xl px-5 py-3.5 shadow-xl flex items-center justify-between gap-4">
          <div className="text-sm font-medium">
            <strong className="font-bold tabular-nums">{selectedIds.size}</strong> sual seçildi
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedIds(new Set())}
              className="px-3 py-2 rounded-xl text-xs font-semibold text-surface-high hover:text-surface-lowest min-h-[40px]"
            >
              Ləğv et
            </button>
            <button
              type="button"
              onClick={handleLaunchSelected}
              className="px-4 py-2 rounded-xl bg-primary-container text-on-primary text-xs font-bold inline-flex items-center gap-1.5 hover:bg-primary transition-colors min-h-[40px]"
            >
              <Plus className="w-4 h-4" />
              <span>Testə Başla</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
