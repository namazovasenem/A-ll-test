import { useState, type ReactNode } from "react";
import { Award, Check, RotateCcw, Save, Star, Trophy } from "lucide-react";
import { Grade, TestAttempt, UserProfile } from "../types";
import { ResilientImage } from "./ResilientImage";

interface ProfileViewProps {
  profile: UserProfile;
  attempts: TestAttempt[];
  onUpdateProfile: (next: UserProfile) => void;
  onResetAllData: () => void;
  accountControls?: ReactNode;
}

const GRADES: Grade[] = [5, 6, 7, 8, 9, 10, 11];

export function ProfileView({
  profile,
  attempts,
  onUpdateProfile,
  onResetAllData,
  accountControls,
}: ProfileViewProps) {
  const [name, setName] = useState(profile.name);
  const [grade, setGrade] = useState<Grade>(profile.grade);
  const [dailyGoal, setDailyGoal] = useState(profile.dailyGoal);
  const [savedToast, setSavedToast] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedName = name.trim() || "Şagird";
    onUpdateProfile({
      ...profile,
      name: cleanedName,
      grade,
      dailyGoal,
    });
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 2500);
  };

  const milestones = [
    {
      title: "İlk Test Tamamlandı",
      desc: "İlk riyaziyyat testini uğurla bitir.",
      unlocked: attempts.length >= 1,
      icon: Trophy,
    },
    {
      title: "Reytinq 1400+",
      desc: "Ümumi şagird reytinqində 1400 balı keç.",
      unlocked: profile.rating >= 1400,
      icon: Star,
    },
    {
      title: "Yüksək Dəqiqlik",
      desc: "İstənilən testdə 90%+ nəticə əldə et.",
      unlocked: attempts.some((a) => a.accuracyPercent >= 90),
      icon: Award,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl lg:text-3xl font-bold text-on-surface">
          Şagird Profilim
        </h1>
        <p className="text-sm text-secondary mt-1">
          Şəxsi məlumatlarını, sinfini və gündəlik test hədəfini tənzimlə.
        </p>
      </div>

      {accountControls}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSave}
          className="lg:col-span-7 bg-surface-lowest rounded-2xl p-5 lg:p-6 border border-surface-high shadow-xs space-y-5"
        >
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl overflow-hidden bg-surface-low border border-surface-high shrink-0">
              <ResilientImage
                src="/src/assets/images/student_avatar_ayan_1795335008181.jpg"
                alt={`${profile.name} profil şəkli`}
                className="w-full h-full object-cover"
                fallbackLabel={profile.name}
              />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-on-surface">
                {profile.name}
              </h2>
              <p className="text-sm text-secondary tabular-nums">
                {profile.grade}-ci sinif <span aria-hidden="true">·</span> Reytinq: {profile.rating} bal
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="profile-name" className="text-xs font-semibold text-secondary block">
              Ad və Soyad
            </label>
            <input
              id="profile-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl bg-surface-low border border-surface-high text-sm font-medium text-on-surface focus:outline-2 focus:outline-primary-container"
            />
          </div>

          <div className="space-y-2">
            <span className="text-xs font-semibold text-secondary block">Cari Sinif</span>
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

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label htmlFor="daily-goal" className="text-xs font-semibold text-secondary">
                Gündəlik Test Hədəfi
              </label>
              <span className="text-sm font-bold text-primary-container tabular-nums">
                {dailyGoal} test / gün
              </span>
            </div>
            <input
              id="daily-goal"
              type="range"
              min={1}
              max={10}
              value={dailyGoal}
              onChange={(e) => setDailyGoal(Number(e.target.value))}
              className="w-full accent-primary-container cursor-pointer"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="submit"
              className="px-6 py-3 rounded-xl bg-primary-container text-on-primary text-sm font-bold hover:bg-primary transition-colors inline-flex items-center gap-2 min-h-[44px]"
            >
              {savedToast ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
              <span>{savedToast ? "Yadda saxlanıldı" : "Dəyişiklikləri Saxla"}</span>
            </button>

            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="px-4 py-2.5 rounded-xl text-xs font-semibold text-secondary hover:text-error hover:bg-error-container/30 transition-colors inline-flex items-center gap-1.5 min-h-[44px]"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Məlumatları sıfırla</span>
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-3 py-2 rounded-xl bg-surface-low text-xs font-semibold text-on-surface min-h-[36px]"
                >
                  Ləğv et
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onResetAllData();
                    setConfirmReset(false);
                  }}
                  className="px-3 py-2 rounded-xl bg-error text-on-primary text-xs font-semibold min-h-[36px]"
                >
                  Bəli, sıfırla
                </button>
              </div>
            )}
          </div>
        </form>

        {/* Achievements */}
        <section className="lg:col-span-5 bg-surface-lowest rounded-2xl p-5 lg:p-6 border border-surface-high shadow-xs space-y-4">
          <h2 className="font-display text-lg font-bold text-on-surface">
            Nailiyyətlər
          </h2>
          <div className="space-y-3">
            {milestones.map((m) => {
              const Icon = m.icon;
              return (
                <div
                  key={m.title}
                  className={`p-4 rounded-xl border flex items-start gap-3.5 ${
                    m.unlocked
                      ? "bg-surface-low border-surface-high"
                      : "bg-surface-low/40 border-transparent opacity-60"
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      m.unlocked
                        ? "bg-primary-container/15 text-primary-container"
                        : "bg-surface-high text-secondary"
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-on-surface">{m.title}</h3>
                    <p className="text-xs text-secondary mt-0.5">{m.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
