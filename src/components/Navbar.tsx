import {
  Bell,
  BookOpenCheck,
  BarChart3,
  ClipboardList,
  Plus,
  User,
} from "lucide-react";
import { ActiveTab } from "../types";
import { ResilientImage } from "./ResilientImage";

interface NavbarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  unreadCount: number;
  onOpenNotifications: () => void;
  studentName: string;
  showSignIn: boolean;
}

const DESKTOP_LINKS: Array<{ id: ActiveTab; label: string }> = [
  { id: "testler", label: "Testlər" },
  { id: "sual-banki", label: "Sual Bankı" },
  { id: "qiymetlendirme", label: "Nəticələr" },
  { id: "profilim", label: "Profilim" },
];

export function Navbar({
  activeTab,
  onSelectTab,
  unreadCount,
  onOpenNotifications,
  studentName,
  showSignIn,
}: NavbarProps) {
  return (
    <>
      {/* Desktop Top Bar (3-zone contract) + Mobile Compact Header */}
      <header className="fixed top-0 left-0 right-0 z-40 bg-surface-lowest/90 backdrop-blur-xl border-b border-surface-high/70 pt-safe">
        <div className="max-w-7xl mx-auto h-14 lg:h-16 px-4 lg:px-8 flex items-center justify-between gap-4 lg:gap-8">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => onSelectTab("testler")}
            className="flex items-center gap-2.5 shrink-0 min-h-[44px] focus-visible:outline-2 focus-visible:outline-primary-container rounded-lg"
          >
            <div className="w-9 h-9 rounded-xl bg-surface-low flex items-center justify-center overflow-hidden shrink-0">
              <ResilientImage
                src="/src/assets/images/app_logo_mark_1795335008454.jpg"
                alt="Ağıllı Test loqosu"
                className="w-9 h-9 object-cover"
                fallbackLabel="AT"
              />
            </div>
            <span className="font-display text-lg lg:text-xl font-bold tracking-tight text-on-surface whitespace-nowrap shrink-0">
              Ağıllı Test
            </span>
          </button>

          {/* Zone 2: Desktop Single-Line Navigation Links */}
          <nav
            aria-label="Əsas naviqasiya"
            className="hidden lg:flex items-center gap-7 text-sm font-medium"
          >
            {DESKTOP_LINKS.map((link) => {
              const isActive = activeTab === link.id;
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => onSelectTab(link.id)}
                  className={`relative py-2 whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-primary-container rounded ${
                    isActive
                      ? "text-on-surface font-semibold"
                      : "text-secondary hover:text-on-surface"
                  }`}
                >
                  {link.id === "profilim" && showSignIn ? "Giriş" : link.label}
                  {isActive && (
                    <span className="absolute left-0 right-0 -bottom-[1px] h-0.5 bg-primary-container rounded-full" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenNotifications}
              aria-label="Bildirişlər"
              className="relative w-11 h-11 rounded-full flex items-center justify-center text-secondary hover:text-on-surface hover:bg-surface-low transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-primary-container"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-2.5 right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-primary-container text-on-primary text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* Mobile Profile Avatar */}
            <button
              type="button"
              onClick={() => onSelectTab("profilim")}
              aria-label={`${studentName} profili`}
              className="lg:hidden w-11 h-11 flex items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-primary-container"
            >
              <ResilientImage
                src="/src/assets/images/student_avatar_ayan_1795335008181.jpg"
                alt={`${studentName} profil şəkli`}
                className="w-8 h-8 rounded-full object-cover ring-2 ring-surface-high"
                fallbackLabel={studentName.slice(0, 1)}
              />
            </button>

            {/* Desktop Primary CTA */}
            <button
              type="button"
              onClick={() => onSelectTab("test-yarat")}
              className="hidden lg:inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary-container text-on-primary text-sm font-semibold hover:bg-primary transition-colors duration-150 whitespace-nowrap shrink-0 shadow-sm active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-on-surface"
            >
              <Plus className="w-4 h-4" />
              <span>Test Yarat</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Bottom 5-Tab Navigation (Stitch Shell) */}
      <nav
        aria-label="Mobil naviqasiya"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 pb-safe bg-surface-lowest/95 backdrop-blur-xl border-t border-surface-high/70 shadow-[0_-2px_12px_rgba(11,28,48,0.05)]"
      >
        <div className="flex items-center justify-between h-16 px-2 max-w-md mx-auto">
          <button
            type="button"
            onClick={() => onSelectTab("testler")}
            className={`flex-1 flex flex-col items-center justify-center min-h-[44px] min-w-[44px] gap-0.5 transition-colors ${
              activeTab === "testler" ? "text-primary-container font-semibold" : "text-secondary"
            }`}
          >
            <ClipboardList className="w-5 h-5" />
            <span className="text-[11px] leading-tight whitespace-nowrap">Testlər</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectTab("sual-banki")}
            className={`flex-1 flex flex-col items-center justify-center min-h-[44px] min-w-[44px] gap-0.5 transition-colors ${
              activeTab === "sual-banki" ? "text-primary-container font-semibold" : "text-secondary"
            }`}
          >
            <BookOpenCheck className="w-5 h-5" />
            <span className="text-[11px] leading-tight whitespace-nowrap">Sual Bankı</span>
          </button>

          <div className="flex-1 flex items-center justify-center relative">
            <button
              type="button"
              onClick={() => onSelectTab("test-yarat")}
              aria-label="Test Yarat"
              className={`w-13 h-13 -mt-6 rounded-full flex items-center justify-center shadow-[0_4px_16px_rgba(255,122,0,0.36)] active:scale-95 transition-transform min-w-[48px] min-h-[48px] ${
                activeTab === "test-yarat"
                  ? "bg-on-surface text-surface-lowest"
                  : "bg-primary-container text-on-primary"
              }`}
            >
              <Plus className="w-7 h-7" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => onSelectTab("qiymetlendirme")}
            className={`flex-1 flex flex-col items-center justify-center min-h-[44px] min-w-[44px] gap-0.5 transition-colors ${
              activeTab === "qiymetlendirme"
                ? "text-primary-container font-semibold"
                : "text-secondary"
            }`}
          >
            <BarChart3 className="w-5 h-5" />
            <span className="text-[11px] leading-tight whitespace-nowrap">Nəticələr</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectTab("profilim")}
            className={`flex-1 flex flex-col items-center justify-center min-h-[44px] min-w-[44px] gap-0.5 transition-colors ${
              activeTab === "profilim" ? "text-primary-container font-semibold" : "text-secondary"
            }`}
          >
            <User className="w-5 h-5" />
            <span className="text-[11px] leading-tight whitespace-nowrap">{showSignIn ? "Giriş" : "Profilim"}</span>
          </button>
        </div>
      </nav>
    </>
  );
}
