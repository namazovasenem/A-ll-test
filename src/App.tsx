import { useEffect, useMemo, useState } from "react";
import { onAuthStateChanged, type Auth, type User } from "firebase/auth";
import {
  ActiveTab,
  AppNotification,
  AppState,
  Grade,
  MathTopic,
  Question,
  TestAttempt,
  TestPackage,
  UserProfile,
} from "./types";
import { loadAppState, resetAppState, saveAppState } from "./utils/storage";
import { getGoogleAuth, googleSignInConfigured } from "./utils/googleAuth";
import { Navbar } from "./components/Navbar";
import { NotificationDrawer } from "./components/NotificationDrawer";
import { DashboardView } from "./components/DashboardView";
import { QuestionBankView } from "./components/QuestionBankView";
import { CreateTestView } from "./components/CreateTestView";
import { ResultsView } from "./components/ResultsView";
import { ProfileView } from "./components/ProfileView";
import { GoogleAccountControls } from "./components/GoogleAccountControls";
import { TestRunnerModal } from "./components/TestRunnerModal";

export default function App() {
  return googleSignInConfigured ? <GoogleSession /> : <TestApp />;
}

function GoogleSession() {
  const [auth] = useState(() => {
    try {
      return getGoogleAuth();
    } catch (error) {
      console.error("Could not initialize Google sign-in", error);
      return null;
    }
  });
  const [user, setUser] = useState<User | null>();

  useEffect(() => {
    if (auth) return onAuthStateChanged(auth, setUser, () => setUser(null));
  }, [auth]);

  if (!auth) return <TestApp />;
  if (user === undefined) {
    return <main role="status" className="p-6 text-sm text-secondary">Giriş yoxlanılır…</main>;
  }

  return <TestApp key={user ? `google:${user.uid}` : "guest"} auth={auth} user={user} />;
}

function TestApp({ auth, user = null }: { auth?: Auth; user?: User | null }) {
  const uid = user?.uid;
  const accountName = user ? user.displayName?.trim() || "Şagird" : undefined;
  const [state, setState] = useState<AppState>(() => loadAppState(uid, accountName));
  const [activeTab, setActiveTab] = useState<ActiveTab>("testler");
  const [activeTest, setActiveTest] = useState<TestPackage | null>(null);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [creatorPrefill, setCreatorPrefill] = useState<{
    grade?: Grade;
    topic?: MathTopic;
  }>({});

  useEffect(() => {
    saveAppState(state, uid);
  }, [state, uid]);

  const unreadCount = useMemo(
    () => state.notifications.filter((n) => !n.read).length,
    [state.notifications]
  );

  const handleCompleteAttempt = (attempt: TestAttempt) => {
    setState((prev) => ({
      ...prev,
      attempts: [attempt, ...prev.attempts],
      profile: {
        ...prev.profile,
        rating: prev.profile.rating + attempt.ratingDelta,
        lastRatingDelta: attempt.ratingDelta,
        dailyCompleted: prev.profile.dailyCompleted + 1,
      },
      notifications: [
        {
          id: `notif-${Date.now()}`,
          title: `Test tamamlandı: ${attempt.accuracyPercent}%`,
          body: `"${attempt.testTitle}" testindən ${attempt.scorePoints} bal topladın (+${attempt.ratingDelta} reytinq).`,
          timeLabel: "İndi",
          read: false,
          targetTestId: attempt.testId,
        },
        ...prev.notifications,
      ],
    }));
  };

  const handleSaveCustomTest = (
    pkg: TestPackage,
    newlyAddedQuestions: Question[],
    launchImmediately: boolean
  ) => {
    setState((prev) => ({
      ...prev,
      questions:
        newlyAddedQuestions.length > 0
          ? [...newlyAddedQuestions, ...prev.questions]
          : prev.questions,
      tests: [pkg, ...prev.tests],
    }));

    if (launchImmediately) {
      setActiveTest(pkg);
    }
  };

  const handleCreateFromBankSelection = (pkg: TestPackage) => {
    setState((prev) => ({
      ...prev,
      tests: [pkg, ...prev.tests],
    }));
    setActiveTest(pkg);
  };

  const handleUpdateProfile = (nextProfile: UserProfile) => {
    setState((prev) => ({
      ...prev,
      profile: nextProfile,
    }));
  };

  const handleResetAllData = () => {
    const fresh = resetAppState(uid, accountName);
    setState(fresh);
  };

  const handleMarkAllRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  };

  const handleSelectNotification = (notif: AppNotification) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === notif.id ? { ...n, read: true } : n
      ),
    }));
    setIsNotifOpen(false);
    if (notif.targetTestId) {
      const target = state.tests.find((t) => t.id === notif.targetTestId);
      if (target) {
        setActiveTest(target);
      }
    }
  };

  const handleOpenCreateTest = (prefill?: { grade?: Grade; topic?: MathTopic }) => {
    setCreatorPrefill(prefill ?? {});
    setActiveTab("test-yarat");
  };

  return (
    <div className="min-h-screen bg-surface text-on-surface flex flex-col">
      <Navbar
        activeTab={activeTab}
        onSelectTab={(tab) => {
          if (tab !== "test-yarat") {
            setCreatorPrefill({});
          }
          setActiveTab(tab);
        }}
        unreadCount={unreadCount}
        onOpenNotifications={() => setIsNotifOpen(true)}
        studentName={state.profile.name}
        showSignIn={Boolean(auth && !user)}
      />

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 lg:px-8 pt-20 lg:pt-24 pb-24 lg:pb-12">
        {activeTab === "testler" && (
          <DashboardView
            profile={state.profile}
            tests={state.tests}
            attempts={state.attempts}
            onStartTest={(test) => setActiveTest(test)}
            onOpenCreateTest={handleOpenCreateTest}
          />
        )}

        {activeTab === "sual-banki" && (
          <QuestionBankView
            questions={state.questions}
            defaultGrade={state.profile.grade}
            onCreateTestFromSelection={handleCreateFromBankSelection}
            onOpenAiCreator={() => handleOpenCreateTest({ grade: state.profile.grade })}
          />
        )}

        {activeTab === "test-yarat" && (
          <CreateTestView
            key={`${creatorPrefill.grade ?? state.profile.grade}-${creatorPrefill.topic ?? "Cəbr"}`}
            defaultGrade={creatorPrefill.grade ?? state.profile.grade}
            defaultTopic={creatorPrefill.topic}
            allQuestions={state.questions}
            attempts={state.attempts}
            onSaveAndStartTest={(pkg, added) => handleSaveCustomTest(pkg, added, true)}
            onSaveOnlyTest={(pkg, added) => handleSaveCustomTest(pkg, added, false)}
          />
        )}

        {activeTab === "qiymetlendirme" && (
          <ResultsView
            profile={state.profile}
            attempts={state.attempts}
            tests={state.tests}
            allQuestions={state.questions}
            onRetakeTest={(test) => setActiveTest(test)}
            onPracticeWeakTopic={(topic, grade) =>
              handleOpenCreateTest({ topic, grade })
            }
          />
        )}

        {activeTab === "profilim" && (
          <ProfileView
            profile={state.profile}
            attempts={state.attempts}
            onUpdateProfile={handleUpdateProfile}
            onResetAllData={handleResetAllData}
            accountControls={auth && <GoogleAccountControls auth={auth} user={user} />}
          />
        )}
      </main>

      <NotificationDrawer
        isOpen={isNotifOpen}
        notifications={state.notifications}
        onClose={() => setIsNotifOpen(false)}
        onMarkAllRead={handleMarkAllRead}
        onSelectNotification={handleSelectNotification}
      />

      {activeTest && (
        <TestRunnerModal
          test={activeTest}
          allQuestions={state.questions}
          onClose={() => setActiveTest(null)}
          onCompleteAttempt={handleCompleteAttempt}
        />
      )}
    </div>
  );
}
