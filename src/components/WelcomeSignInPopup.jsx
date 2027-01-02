import { useEffect, useState } from "react";
import { ArrowRight, Mail, MessageCircle, X } from "lucide-react";
import { useStore } from "../context/StoreContext";
import { apiClient, setInMemoryAuthToken } from "../services/apiClient";
import { AmbientDhoopSmoke } from "./AmbientDhoopSmoke";
import { DhoopSticksCorner } from "./DhoopSticksCorner";
import { CornerMandala, StarSparkle } from "./ShopByRashiBanner";
import { GoogleGLogo, StickArt3DScene } from "./StickArt3DScene";

const WELCOME_SESSION_KEY = "als_welcome_popup_seen_v2";
const POST_AUTH_REDIRECT_KEY = "als_post_auth_redirect";

/**
 * Compact, non-scrollable royal welcome popup with ornate gold corner mandalas
 * (matching Shop by Rashi / Shop by Purpose) and interactive 3D story stick art.
 */
const WelcomeSignInPopup = ({ blocked = false }) => {
  const { profile, route, updateProfile, signInWithGoogle, signInWithOtp, navigate } = useStore();
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState("welcome"); // "welcome" | "email" | "whatsapp"
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("+91 ");
  const [otpSent, setOtpSent] = useState(false);
  const [challengeId, setChallengeId] = useState("");
  const [otpHint, setOtpHint] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [authContext, setAuthContext] = useState(null);
  const [forceOpen, setForceOpen] = useState(false);

  useEffect(() => {
    if (profile.isSignedIn) {
      setOpen(false);
      setForceOpen(false);
      return;
    }
    if (blocked) {
      setOpen(false);
      return;
    }
    if (typeof window === "undefined") return;
    try {
      if (window.sessionStorage.getItem(WELCOME_SESSION_KEY) === "1") return;
    } catch {
      return;
    }
    if (route === "home") {
      // Wait until the visitor scrolls completely past the Mount Kailash 4-chapter story
      const maybeOpen = () => {
        const story = document.querySelector('section[aria-label="Sacred Ascent to Mount Kailash"]');
        const passedStory = story
          ? story.getBoundingClientRect().bottom <= (document.querySelector("header")?.getBoundingClientRect().height || 130) + 20
          : window.scrollY > window.innerHeight * 4.2;
        if (passedStory) {
          setOpen(true);
          window.removeEventListener("scroll", maybeOpen);
        }
      };
      window.addEventListener("scroll", maybeOpen, { passive: true });
      return () => window.removeEventListener("scroll", maybeOpen);
    }
    setOpen(true);
  }, [blocked, profile.isSignedIn, route]);

  useEffect(() => {
    const handleOpenAuth = (e) => {
      if (profile.isSignedIn) return;
      const detail = e?.detail && typeof e.detail === "object" ? e.detail : null;
      setAuthContext(detail);
      setMode("welcome");
      setOtpSent(false);
      setOtpCode("");
      setError("");
      setForceOpen(true);
      setOpen(true);
    };
    window.addEventListener("als-open-auth-popup", handleOpenAuth);
    return () => window.removeEventListener("als-open-auth-popup", handleOpenAuth);
  }, [profile.isSignedIn]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") handleClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const handleClose = () => {
    setOpen(false);
    setForceOpen(false);
    try {
      window.sessionStorage.setItem(WELCOME_SESSION_KEY, "1");
    } catch {
    }
  };

  const completeAuthRedirect = () => {
    const ctx = authContext;
    setAuthContext(null);
    setOpen(false);
    setForceOpen(false);
    try {
      window.sessionStorage.setItem(WELCOME_SESSION_KEY, "1");
      window.sessionStorage.removeItem(POST_AUTH_REDIRECT_KEY);
    } catch {
    }
    if (ctx) {
      if (ctx.redirectRoute && route !== ctx.redirectRoute) {
        navigate(ctx.redirectRoute);
      }
      window.setTimeout(() => {
        window.dispatchEvent(new CustomEvent("als-auth-success", { detail: ctx }));
        if (ctx.scrollTarget) {
          document.getElementById(ctx.scrollTarget)?.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }, 120);
    }
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setError("");
    if (mode === "email") {
      const cleanEmail = email.trim();
      if (!cleanEmail || !cleanEmail.includes("@")) {
        setError("Enter a valid email address.");
        return;
      }
      setSubmitting(true);
      const res = await apiClient.sendOtp({ email: cleanEmail });
      setSubmitting(false);
      if (!res.ok || !res.data) {
        setError(res.message || "Could not send Email OTP.");
        return;
      }
      setChallengeId(res.data.challengeId);
      setOtpHint(
        res.data.delivery === "preview" && res.data.devOtp
          ? `OTP: ${res.data.devOtp}`
          : `Sent to ${cleanEmail}`
      );
      setOtpSent(true);
      return;
    }
    const digits = phone.replace(/\D/g, "");
    if (digits.length < 10) {
      setError("Enter a valid 10-digit WhatsApp number.");
      return;
    }
    setSubmitting(true);
    const res = await apiClient.sendOtp({ phone: phone.trim() });
    setSubmitting(false);
    if (!res.ok || !res.data) {
      setError(res.message || "Could not send WhatsApp OTP.");
      return;
    }
    setChallengeId(res.data.challengeId);
    setOtpHint(
      res.data.delivery === "preview" && res.data.devOtp
        ? `OTP: ${res.data.devOtp}`
        : "Sent via WhatsApp"
    );
    setOtpSent(true);
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    const cleanOtp = otpCode.replace(/\D/g, "");
    if (cleanOtp.length !== 6) {
      setError("Enter the 6-digit OTP.");
      return;
    }
    const target = mode === "email" ? email.trim() : phone.trim();
    setError("");
    setSubmitting(true);
    const res = await apiClient.verifyOtp({
      challengeId: challengeId || void 0,
      target,
      otp: cleanOtp,
      email: mode === "email" ? email.trim() : void 0
    });
    setSubmitting(false);
    if (!res.ok || !res.data) {
      setError(res.message || "Invalid or expired OTP.");
      return;
    }
    setInMemoryAuthToken(res.data.token);
    if (mode === "email") {
      updateProfile({
        ...profile,
        fullName: res.data.fullName || profile.fullName,
        email: res.data.email || email.trim(),
        isSignedIn: true,
        authProvider: "Email OTP",
        sessions: [
          { id: `sess-${Date.now()}`, device: "Email OTP Verified · Browser", location: "India", lastActive: "Just now", current: true },
          ...profile.sessions.map((s) => ({ ...s, current: false }))
        ]
      });
    } else {
      signInWithOtp(res.data.phone || phone, res.data.fullName || "");
    }
    completeAuthRedirect();
  };

  const handleGoogleSignIn = async () => {
    setError("");
    setSubmitting(true);
    const result = await signInWithGoogle();
    setSubmitting(false);
    if (!result.ok) {
      setError(result.message || "Unable to sign in with Google.");
      return;
    }
    completeAuthRedirect();
  };

  if (!open || (!forceOpen && blocked) || profile.isSignedIn) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-popup-title"
      className="fixed inset-0 z-[70] flex justify-center overflow-y-auto overscroll-contain p-3 sm:p-4 bg-[#120D0A]/58 backdrop-blur-[4px]"
      onClick={handleClose}
    >
      <AmbientDhoopSmoke variant="dark" zClass="z-0" />
      {/* Royal Ivory Card — centered when it fits, inner content scrolls cleanly on short screens */}
      <div
        className="animate-popup-3d-in relative z-10 my-auto shrink-0 w-full max-w-[430px] max-h-[calc(100dvh-1.5rem)] sm:max-h-[calc(100dvh-2rem)] flex flex-col overflow-hidden rounded-[22px] border-[1.5px] border-[#C3A362] bg-[radial-gradient(ellipse_at_top,#FFFDF8_0%,#FBF5EA_64%,#F3E6D1_100%)] shadow-[0_30px_80px_-20px_rgba(12,8,5,0.58)] text-center"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Stationary decorative border & ornate gold corner mandalas */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-[21px]">
          <div className="absolute inset-[7px] rounded-[16px] border border-[#C3A362]/45" />
          <CornerMandala className="absolute -top-20 -left-20 w-[180px] h-[180px] opacity-85" />
          <CornerMandala className="absolute -top-20 -right-20 w-[180px] h-[180px] -scale-x-100 opacity-85" />
          <CornerMandala className="absolute -bottom-24 -left-20 w-[165px] h-[165px] -scale-y-100 opacity-55" />
          <CornerMandala className="absolute -bottom-24 -right-20 w-[165px] h-[165px] -scale-x-100 -scale-y-100 opacity-55" />
          <StarSparkle size={14} className="absolute top-12 left-7 opacity-80" />
          <StarSparkle size={14} className="absolute top-14 right-7 opacity-80" />
          <DhoopSticksCorner className="absolute bottom-1 left-2 sm:left-3 w-[68px] h-[70px] sm:w-[82px] sm:h-[84px] opacity-90" />
        </div>

        {/* Fixed Close Button */}
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close welcome popup"
          className="absolute top-3.5 right-3.5 z-20 w-8 h-8 rounded-full bg-white/95 hover:bg-[#F5EFE4] border border-[#DFCEB0] text-[#221C18] flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Scrollable Content Stack */}
        <div className="relative z-10 flex-1 min-h-0 overflow-y-auto overscroll-contain px-5 sm:px-7 pt-6 pb-5 flex flex-col items-center gap-3">
          {/* Interactive 3D Animated Story Stick-Art Diorama */}
          <StickArt3DScene variant="story-light" compact />

          {/* Clean Refined Typography */}
          <div className="flex flex-col items-center gap-1 max-w-[330px]">
            <div className="inline-flex items-center gap-2">
              <img
                src="/favicon.png"
                alt="AstroLogical Solutions™ Logo"
                className="w-5 h-5 rounded-[4px] object-contain bg-white border border-[#DFCEB0] p-0.5 shrink-0"
              />
              <span className="font-label text-[11px] uppercase tracking-[0.16em] text-[#8B4726] font-semibold">
                AstroLogical Solutions™
              </span>
            </div>
            <span className="font-label text-[9.5px] tracking-[0.06em] text-[#6B543D]">
              An Integrated Astrology &amp; Spiritual Solution
            </span>
            <h2
              id="welcome-popup-title"
              className="font-headline text-[25px] sm:text-[27px] leading-[1.14] font-medium text-[#221C18] mt-0.5"
            >
              {authContext?.reason === "calculator" ? (
                <>
                  Register to Use <em className="italic text-[#8B4726]">{authContext.calculatorName || "Calculator"}</em>
                </>
              ) : (
                <>
                  Sign In &amp; Save <em className="italic text-[#8B4726]">5% Off</em>
                </>
              )}
            </h2>
            <p className="font-body text-[12.5px] text-[#5E554D] leading-snug">
              {authContext?.reason === "calculator"
                ? "Free registration or login is required to access our Vedic calculators. Continue instantly with Google or Mobile OTP."
                : "Unlock first-order savings, saved addresses & live tracking — or keep browsing freely."}
            </p>
          </div>

          {mode === "welcome" ? (
            <div id="welcome-signin-btn-wrap" className="w-full max-w-[330px] flex flex-col items-center gap-2.5 pt-1">
              <button
                id="welcome-signin-btn"
                type="button"
                disabled={submitting}
                onClick={() => void handleGoogleSignIn()}
                className="w-full h-[42px] rounded-full bg-[linear-gradient(90deg,#0D1B2A_0%,#164452_100%)] border border-[#C3A362] text-white font-label text-[12.5px] font-semibold tracking-[0.03em] flex items-center justify-center gap-2.5 shadow-[0_10px_22px_-10px_rgba(13,27,42,0.5)] hover:-translate-y-0.5 transition-all cursor-pointer disabled:opacity-60"
              >
                <span className="w-6 h-6 rounded-full bg-white flex items-center justify-center shrink-0">
                  <GoogleGLogo className="w-4 h-4" />
                </span>
                <span>{submitting ? "Signing in..." : "Sign In with Google (5% Off)"}</span>
                <ArrowRight className="w-4 h-4 text-[#EED9A8]" />
              </button>

              <button
                type="button"
                disabled={submitting}
                onClick={() => {
                  setError("");
                  setOtpSent(false);
                  setOtpCode("");
                  setMode("whatsapp");
                }}
                className="w-full h-[40px] rounded-full bg-white hover:bg-[#FDF6E9] border border-[#C3A362] text-[#5B270F] font-label text-[12px] font-semibold tracking-[0.03em] flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
              >
                <MessageCircle className="w-4 h-4 text-[#8B4726]" />
                <span>Continue with Mobile OTP</span>
              </button>

              <div className="w-full flex flex-col gap-2 pt-0.5">
                {error && (
                  <p role="alert" className="w-full font-label text-[11px] text-error bg-error/10 border border-error/25 rounded-[10px] px-3 py-1.5">
                    {error}
                  </p>
                )}

                <div className="flex items-center justify-center gap-4 pt-1 text-[11.5px] font-label">
                  <button
                    type="button"
                    onClick={() => {
                      try {
                        if (authContext?.redirectRoute) {
                          window.sessionStorage.setItem(POST_AUTH_REDIRECT_KEY, JSON.stringify(authContext));
                        }
                      } catch {
                      }
                      handleClose();
                      navigate("auth");
                    }}
                    className="text-[#8B4726] hover:underline font-semibold cursor-pointer"
                  >
                    More Sign-In Options →
                  </button>
                  <button
                    type="button"
                    onClick={handleClose}
                    className="text-[#625B54] hover:text-[#221C18] cursor-pointer"
                  >
                    Maybe Later
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <form
              onSubmit={otpSent ? handleVerifyOtp : handleSendOtp}
              className="w-full max-w-[330px] flex flex-col items-center gap-2.5 pt-1"
            >
              {mode === "email" ? (
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  required
                  className="glass-input px-3.5 text-[13px] text-center"
                />
              ) : (
                <input
                  type="tel"
                  autoComplete="off"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Enter 10-digit mobile number"
                  required
                  className="glass-input px-3.5 text-[13px] font-body tabular-nums text-center"
                />
              )}

              {otpSent && (
                <div className="w-full flex flex-col gap-1">
                  <span className="font-label text-[11px] text-[#3E663D] font-semibold">
                    {otpHint || "Enter 6-digit OTP"}
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    placeholder="• • • • • •"
                    required
                    className="glass-input px-3.5 text-[16px] font-mono tracking-[0.35em] text-center"
                  />
                </div>
              )}

              {error && (
                <p role="alert" className="w-full font-label text-[11px] text-error bg-error/10 border border-error/25 rounded-[10px] px-3 py-1.5">
                  {error}
                </p>
              )}

              <button
                id="welcome-otp-submit-btn"
                type="submit"
                disabled={submitting}
                className="w-full h-[42px] rounded-full bg-[#8B4726] hover:bg-[#70381C] text-white font-label text-[12.5px] font-semibold tracking-[0.03em] transition-colors cursor-pointer disabled:opacity-60"
              >
                {submitting
                  ? "Please wait..."
                  : otpSent
                    ? "Verify & Sign In"
                    : mode === "email"
                      ? "Send Email OTP"
                      : "Send WhatsApp OTP"}
              </button>

              <button
                type="button"
                onClick={() => {
                  setMode("welcome");
                  setOtpSent(false);
                  setOtpCode("");
                  setError("");
                }}
                className="font-label text-[11.5px] text-[#625B54] hover:text-[#221C18] cursor-pointer"
              >
                ← Back
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export { WelcomeSignInPopup };
