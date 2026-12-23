import { useState } from "react";
import { FirebaseError } from "firebase/app";
import {
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  type Auth,
  type User,
} from "firebase/auth";
import googleLogo from "../assets/images/google-sign-in.png";

interface GoogleAccountControlsProps {
  auth: Auth;
  user: User | null;
}

export function GoogleAccountControls({ auth, user }: GoogleAccountControlsProps) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function handleClick() {
    setPending(true);
    setError("");
    try {
      if (user) {
        await signOut(auth);
      } else {
        const provider = new GoogleAuthProvider();
        provider.setCustomParameters({ prompt: "select_account" });
        await signInWithPopup(auth, provider);
      }
    } catch (cause) {
      const code = cause instanceof FirebaseError ? cause.code : "";
      if (code === "auth/popup-blocked") {
        setError("Brauzer giriş pəncərəsini blokladı. Açılan pəncərələrə icazə verib yenidən cəhd et.");
      } else if (code !== "auth/popup-closed-by-user" && code !== "auth/cancelled-popup-request") {
        setError(user ? "Hesabdan çıxmaq alınmadı. Yenidən cəhd et." : "Google ilə giriş alınmadı. Yenidən cəhd et.");
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <section aria-label="Google hesabı" className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-surface-high bg-surface-lowest p-4 sm:p-5">
      <div>
        <h2 className="font-semibold text-on-surface">{user ? "Google hesabı ilə daxil olmusan" : "Google hesabı"}</h2>
        <p className="mt-1 text-sm text-secondary">
          {user ? "Nəticələrin bu brauzerdə saxlanılır." : "Hesabına daxil ola və ya qonaq kimi məşqə davam edə bilərsən."}
        </p>
      </div>
      <button
        type="button"
        onClick={handleClick}
        disabled={pending}
        className="inline-flex min-h-[44px] items-center gap-2.5 rounded-lg border border-[#747775] bg-white px-3 text-sm font-medium text-[#1f1f1f] hover:bg-[#f8f9fa] focus-visible:outline-2 focus-visible:outline-primary-container disabled:opacity-60"
      >
        {!user && <img src={googleLogo} alt="" width={20} height={20} />}
        {pending ? "Gözlə…" : user ? "Hesabdan çıx" : "Google ilə daxil ol"}
      </button>
      {error && <p role="alert" className="w-full text-sm text-error">{error}</p>}
    </section>
  );
}
