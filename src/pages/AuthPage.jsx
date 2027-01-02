import { useState } from "react";
import { ArrowRight, CheckCircle2, Eye, EyeOff, Lock, Mail, MessageCircle, ShieldCheck, Sparkles } from "lucide-react";
import { DhoopSticksCorner } from "../components/DhoopSticksCorner";
import { StickArt3DScene } from "../components/StickArt3DScene";
import { StorefrontLayout } from "../components/StorefrontLayout";
import { GlassButton } from "../components/ui/GlassButton";
import { GlassInput } from "../components/ui/GlassInput";
import { useStore } from "../context/StoreContext";
import { apiClient, setInMemoryAuthToken } from "../services/apiClient";

const AuthPage = () => {
  const { profile, updateProfile, signInWithGoogle, signInWithOtp, signOutCustomer, navigate } = useStore();
  const [authTab, setAuthTab] = useState("otp");
  const [otpChannel, setOtpChannel] = useState("email");
  const [emailMode, setEmailMode] = useState("login");
  const [fullName, setFullName] = useState(profile.isSignedIn ? profile.fullName || "" : "");
  const [phone, setPhone] = useState(profile.isSignedIn ? profile.phone || "" : "");
  const [email, setEmail] = useState(profile.isSignedIn ? profile.email || "" : "");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [challengeId, setChallengeId] = useState("");
  const [otpHint, setOtpHint] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const navigateAfterAuth = (fallbackRoute) => {
    try {
      const raw = window.sessionStorage.getItem("als_post_auth_redirect");
      if (raw) {
        window.sessionStorage.removeItem("als_post_auth_redirect");
        const parsed = JSON.parse(raw);
        if (parsed?.redirectRoute) {
          navigate(parsed.redirectRoute);
          window.setTimeout(() => {
            window.dispatchEvent(new CustomEvent("als-auth-success", { detail: parsed }));
            if (parsed.scrollTarget) {
              document.getElementById(parsed.scrollTarget)?.scrollIntoView({ behavior: "smooth", block: "center" });
            }
          }, 150);
          return;
        }
      }
    } catch {
    }
    navigate(fallbackRoute);
  };

  const handleEmailAuth = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError("Enter your registered email and password.");
      return;
    }
    setError("");
    setSubmitting(true);
    const res = emailMode === "signup"
      ? await apiClient.signupCustomer({
          name: fullName.trim() || email.split("@")[0],
          email: email.trim(),
          password,
          phone: phone.trim()
        })
      : await apiClient.loginCustomer({
          email: email.trim(),
          password
        });
    setSubmitting(false);
    if (!res.ok || !res.data) {
      setError(res.message || "Authentication failed.");
      return;
    }
    setInMemoryAuthToken(res.data.token);
    updateProfile({
      ...profile,
      fullName: res.data.fullName || fullName || profile.fullName,
      email: res.data.email || email,
      phone: res.data.phone || profile.phone,
      isSignedIn: true,
      authProvider: "Email & Password",
      sessions: [
        { id: `sess-${Date.now()}`, device: "Studio Account · Live Auth", location: "India", lastActive: "Just now", current: true },
        ...profile.sessions.map((s) => ({ ...s, current: false }))
      ]
    });
    navigateAfterAuth("profile");
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    if (otpChannel === "email") {
      const cleanEmail = email.trim();
      if (!cleanEmail || !cleanEmail.includes("@")) {
        setError("Enter a valid email address for free OTP verification.");
        return;
      }
      setError("");
      setSubmitting(true);
      const res2 = await apiClient.sendOtp({ email: cleanEmail });
      setSubmitting(false);
      if (!res2.ok || !res2.data) {
        setError(res2.message || "Unable to send Email OTP.");
        return;
      }
      setChallengeId(res2.data.challengeId);
      setOtpHint(
        res2.data.delivery === "preview" && res2.data.devOtp
          ? `Preview OTP code: ${res2.data.devOtp}`
          : `Enter the 6-digit OTP sent to ${cleanEmail}.`
      );
      setOtpSent(true);
      return;
    }
    const digits = phone.replace(/\D/g, "");
    if (digits.length < 10) {
      setError("Enter a valid 10-digit WhatsApp / mobile number.");
      return;
    }
    setError("");
    setSubmitting(true);
    const res = await apiClient.sendOtp({ phone: phone.trim() });
    setSubmitting(false);
    if (!res.ok || !res.data) {
      setError(res.message || "Unable to send OTP.");
      return;
    }
    setChallengeId(res.data.challengeId);
    setOtpHint(
      res.data.delivery === "preview" && res.data.devOtp
        ? `Preview gateway code: ${res.data.devOtp}`
        : "Enter the 6-digit OTP sent via WhatsApp."
    );
    setOtpSent(true);
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    const cleanOtp = otpCode.replace(/\D/g, "");
    if (cleanOtp.length !== 6) {
      setError("Enter the 6-digit OTP code.");
      return;
    }
    const target = otpChannel === "email" ? email.trim() : phone.trim();
    setError("");
    setSubmitting(true);
    const res = await apiClient.verifyOtp({
      challengeId: challengeId || void 0,
      target,
      otp: cleanOtp,
      fullName: fullName.trim(),
      email: otpChannel === "email" ? email.trim() : void 0
    });
    setSubmitting(false);
    if (!res.ok || !res.data) {
      setError(res.message || "Invalid or expired OTP.");
      return;
    }
    setInMemoryAuthToken(res.data.token);
    if (otpChannel === "email") {
      updateProfile({
        ...profile,
        fullName: res.data.fullName || fullName || profile.fullName,
        email: res.data.email || email.trim(),
        isSignedIn: true,
        authProvider: "Email OTP",
        sessions: [
          { id: `sess-${Date.now()}`, device: "Email OTP Verified · Browser", location: "India", lastActive: "Just now", current: true },
          ...profile.sessions.map((s) => ({ ...s, current: false }))
        ]
      });
    } else {
      signInWithOtp(res.data.phone || phone, res.data.fullName || fullName);
    }
    navigateAfterAuth("profile");
  };

  const sceneVariant = authTab === "email" ? "password" : authTab === "google" ? "google" : "welcome";

  const tabs = [
    { id: "otp", label: "OTP Login", icon: MessageCircle },
    { id: "email", label: "Password", icon: Lock },
    { id: "google", label: "Google · 5%", icon: Sparkles }
  ];

  return (
    <StorefrontLayout>
      <section className="relative w-full min-h-[72vh] bg-[radial-gradient(ellipse_at_top,#FFFDF8_0%,#FBF5EA_60%,#F5E9D6_100%)] py-8 sm:py-12 px-3 sm:px-6 lg:px-8 flex items-center justify-center overflow-hidden">
        {/* Decorative subtle rings */}
        <div
          aria-hidden="true"
          className="pointer-events-none hidden md:block absolute -top-28 -left-28 w-[340px] h-[340px] rounded-full border border-[#C3A362]/25"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none hidden md:block absolute -bottom-28 -right-28 w-[360px] h-[360px] rounded-full border border-dashed border-[#C3A362]/25"
        />

        <div className="relative z-10 max-w-[1040px] w-full mx-auto">
          {profile.isSignedIn ? (
            <div className="relative max-w-lg mx-auto rounded-[22px] border border-[#DFCEB0] bg-white shadow-[0_24px_60px_-24px_rgba(34,28,24,0.22)] p-7 sm:p-9 flex flex-col gap-4 items-center text-center animate-fade-up overflow-hidden">
              <DhoopSticksCorner className="absolute bottom-1 right-2 w-[66px] h-[68px] sm:w-[78px] sm:h-[80px] opacity-90" />
              <StickArt3DScene variant="welcome" compact />
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF4EE] text-[#3E663D] px-3 py-1 font-label text-[11px] font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Signed In Successfully
              </span>
              <h1 className="font-headline text-[28px] sm:text-[32px] text-[#221C18] leading-tight">
                Namaste, {profile.fullName || "Devotee"}
              </h1>
              <p className="font-body text-[13.5px] text-[#5E554D]">
                Method: {profile.authProvider} · {profile.phone || profile.email}
              </p>
              <div className="relative z-10 flex flex-wrap justify-center gap-3 pt-2">
                <GlassButton variant="primary" size="md" onClick={() => navigate("profile")}>
                  Open My Account
                </GlassButton>
                <GlassButton variant="secondary" size="md" onClick={() => navigate("orders")}>
                  View My Orders
                </GlassButton>
                <GlassButton variant="danger" size="md" onClick={signOutCustomer}>
                  Sign Out
                </GlassButton>
              </div>
            </div>
          ) : (
            <div className="rounded-[24px] border border-[#DFCEB0] bg-white shadow-[0_28px_72px_-24px_rgba(24,18,14,0.24)] overflow-hidden grid grid-cols-1 lg:grid-cols-12 animate-popup-3d-in">
              {/* Left — Interactive 3D Animated Sacred Stick-Art Showcase */}
              <div className="lg:col-span-5 relative overflow-hidden bg-[linear-gradient(155deg,#1C2A39_0%,#2A221C_54%,#412718_100%)] text-white p-6 sm:p-8 flex flex-col items-center justify-between text-center gap-5">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-4 rounded-[18px] border border-[#C3A362]/20"
                />
                <DhoopSticksCorner
                  variant="dark"
                  className="absolute top-3 right-3 sm:top-4 sm:right-4 w-[70px] h-[72px] sm:w-[86px] sm:h-[88px] z-[5]"
                />

                <div className="relative z-10 flex flex-col items-center gap-1.5">
                  <img
                    src="/favicon.png"
                    alt="AstroLogical Solutions"
                    className="w-12 h-12 object-contain drop-shadow-sm mb-1"
                  />
                  <span className="font-label text-[10px] uppercase tracking-[0.2em] text-[#EED9A8] font-semibold">
                    Studio Access · DPDP Compliant
                  </span>
                </div>

                {/* Morphing 3D CSS stick art — responds to mouse/pointer tilt & active tab */}
                <StickArt3DScene variant={sceneVariant} className="my-1" />

                <div className="relative z-10 flex flex-col items-center gap-3 w-full max-w-[300px]">
                  <h2 className="font-headline text-[22px] sm:text-[24px] leading-snug text-white">
                    {authTab === "google" ? (
                      <>Unlock <em className="italic text-[#EED9A8]">5% Instant Off</em></>
                    ) : authTab === "email" ? (
                      <>Secure <em className="italic text-[#EED9A8]">Studio Account</em></>
                    ) : (
                      <>Instant <em className="italic text-[#EED9A8]">OTP Sign In</em></>
                    )}
                  </h2>

                  <div className="w-full flex flex-col gap-2 text-left text-[12px] font-body text-[#E8DFD1]/90 border-t border-white/12 pt-3">
                    {[
                      "Track Rudraksh, mists, pooja & consultation orders",
                      "Saved addresses & instant GST invoices",
                      "5% off on your first Google sign-in order"
                    ].map((benefit) => (
                      <div key={benefit} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#EED9A8] shrink-0 mt-0.5" />
                        <span>{benefit}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right — Centered Interactive Sign-In Studio */}
              <div className="lg:col-span-7 p-6 sm:p-9 lg:p-10 flex flex-col justify-center items-center">
                <div className="w-full max-w-[420px] mx-auto flex flex-col gap-5">
                  <div className="text-center flex flex-col items-center gap-1.5">
                    <h1 className="font-headline text-[28px] sm:text-[34px] leading-[1.12] text-[#221C18]">
                      Sign In to Your Account
                    </h1>
                    <p className="font-body text-[13px] text-[#5E554D]">
                      Account creation is always optional — choose your preferred sign-in method below.
                    </p>
                  </div>

                  {/* Interactive Pill Tab Switcher */}
                  <div className="grid grid-cols-3 gap-1 p-1 rounded-full bg-[#F5EFE4] border border-[#E5D7BE]" role="tablist" aria-label="Sign-in methods">
                    {tabs.map((tab) => {
                      const Icon = tab.icon;
                      const active = authTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => {
                            setAuthTab(tab.id);
                            setError("");
                          }}
                          className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-full font-label text-[11.5px] sm:text-[12px] font-semibold transition-all duration-200 cursor-pointer whitespace-nowrap ${
                            active
                              ? "bg-[#1C2A39] text-white shadow-sm"
                              : "text-[#5E554D] hover:text-[#221C18]"
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5 shrink-0" />
                          <span>{tab.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {authTab === "otp" ? (
                    <form onSubmit={otpSent ? handleVerifyOtp : handleSendOtp} className="flex flex-col gap-4 animate-fade-up">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setOtpChannel("email");
                            setOtpSent(false);
                            setError("");
                          }}
                          className={`px-4 py-2 rounded-full border font-label text-[12px] font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                            otpChannel === "email"
                              ? "bg-[#221C18] text-white border-[#221C18] shadow-xs"
                              : "bg-white text-[#4A423C] border-[#DFD2BE] hover:border-[#8B4726]"
                          }`}
                        >
                          <Mail className="w-3.5 h-3.5" />
                          Email OTP
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setOtpChannel("phone");
                            setOtpSent(false);
                            setError("");
                          }}
                          className={`px-4 py-2 rounded-full border font-label text-[12px] font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                            otpChannel === "phone"
                              ? "bg-[#221C18] text-white border-[#221C18] shadow-xs"
                              : "bg-white text-[#4A423C] border-[#DFD2BE] hover:border-[#8B4726]"
                          }`}
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          WhatsApp OTP
                        </button>
                      </div>

                      <GlassInput
                        label="Full Name (Optional)"
                        type="text"
                        autoComplete="off"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Enter your full name"
                      />

                      {otpChannel === "email" ? (
                        <GlassInput
                          label="Email Address"
                          type="email"
                          autoComplete="off"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="Enter your email address"
                          required
                        />
                      ) : (
                        <GlassInput
                          label="WhatsApp / Mobile Number"
                          type="tel"
                          autoComplete="off"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="Enter 10-digit mobile number"
                          className="font-body tabular-nums"
                          required
                        />
                      )}

                      {otpSent && (
                        <GlassInput
                          label={otpHint || "Enter 6-Digit OTP"}
                          type="text"
                          inputMode="numeric"
                          maxLength={6}
                          value={otpCode}
                          onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                          placeholder="• • • • • •"
                          className="font-mono text-center text-[18px] tracking-[0.35em]"
                          required
                        />
                      )}

                      {error && (
                        <p role="alert" className="font-label text-label-md text-error bg-error/10 border border-error/25 rounded-xl px-3.5 py-2.5 text-center">
                          {error}
                        </p>
                      )}

                      {/* Centered Sign-In Submit Container with explicit ID */}
                      <div id="auth-signin-submit-wrap" className="w-full flex flex-col items-center justify-center gap-2.5 pt-2">
                        <GlassButton
                          id="auth-signin-btn"
                          type="submit"
                          variant="primary"
                          size="lg"
                          rounded="full"
                          loading={submitting}
                          className="w-full max-w-[320px] mx-auto justify-center"
                        >
                          {otpSent
                            ? "Verify OTP & Sign In"
                            : otpChannel === "email"
                              ? "Send Email OTP"
                              : "Send WhatsApp OTP"}
                        </GlassButton>
                        {otpSent && (
                          <button
                            type="button"
                            onClick={() => setOtpSent(false)}
                            className="font-label text-[12px] text-[#8B4726] hover:underline cursor-pointer"
                          >
                            Change {otpChannel === "email" ? "Email Address" : "Mobile Number"}
                          </button>
                        )}
                      </div>
                    </form>
                  ) : authTab === "email" ? (
                    <form onSubmit={handleEmailAuth} className="flex flex-col gap-4 animate-fade-up">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setEmailMode("login");
                            setError("");
                          }}
                          className={`px-4 py-2 rounded-full border font-label text-[12px] font-semibold transition-all cursor-pointer ${
                            emailMode === "login"
                              ? "bg-[#221C18] text-white border-[#221C18]"
                              : "bg-white text-[#4A423C] border-[#DFD2BE] hover:border-[#8B4726]"
                          }`}
                        >
                          Sign In
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEmailMode("signup");
                            setError("");
                          }}
                          className={`px-4 py-2 rounded-full border font-label text-[12px] font-semibold transition-all cursor-pointer ${
                            emailMode === "signup"
                              ? "bg-[#221C18] text-white border-[#221C18]"
                              : "bg-white text-[#4A423C] border-[#DFD2BE] hover:border-[#8B4726]"
                          }`}
                        >
                          Create Account
                        </button>
                      </div>

                      {emailMode === "signup" && (
                        <GlassInput
                          label="Full Name"
                          type="text"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="e.g. Aarav Sharma"
                          required
                        />
                      )}

                      <GlassInput
                        label="Email Address"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        required
                      />

                      <div className="relative">
                        <GlassInput
                          label="Password"
                          type={showPassword ? "text" : "password"}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Enter your password"
                          className="pr-11"
                          required
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((s) => !s)}
                          aria-label={showPassword ? "Hide password" : "Show password"}
                          className="absolute right-3 bottom-2.5 w-7 h-7 rounded-full text-[#625B54] hover:text-[#221C18] flex items-center justify-center cursor-pointer"
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>

                      {error && (
                        <p role="alert" className="font-label text-label-md text-error bg-error/10 border border-error/25 rounded-xl px-3.5 py-2.5 text-center">
                          {error}
                        </p>
                      )}

                      <div id="auth-signin-submit-wrap" className="w-full flex justify-center pt-2">
                        <GlassButton
                          id="auth-signin-btn"
                          type="submit"
                          variant="primary"
                          size="lg"
                          rounded="full"
                          loading={submitting}
                          className="w-full max-w-[320px] mx-auto justify-center"
                        >
                          {emailMode === "signup" ? "Create Account" : "Sign In with Email"}
                        </GlassButton>
                      </div>
                    </form>
                  ) : (
                    <div className="flex flex-col items-center gap-4 animate-fade-up text-center">
                      <div className="w-full rounded-[14px] border border-[#EAE0CB] bg-[#FAF4E8] p-4 flex flex-col gap-1.5">
                        <span className="font-headline text-[18px] font-medium text-[#221C18]">
                          First Sign-In Benefit · <span className="text-[#8B4726]">5% Off</span>
                        </span>
                        <p className="font-body text-[12.5px] text-[#5E554D] leading-relaxed">
                          Sign in once with Google OAuth to unlock an automatic 5% first-order discount at checkout and sync your guest cart &amp; wishlist.
                        </p>
                      </div>

                      {error && (
                        <p role="alert" className="w-full font-label text-label-md text-error bg-error/10 border border-error/25 rounded-xl px-3.5 py-2.5 text-center">
                          {error}
                        </p>
                      )}

                      <div id="auth-signin-submit-wrap" className="w-full flex justify-center pt-1">
                        <GlassButton
                          id="auth-signin-btn"
                          variant="primary"
                          size="lg"
                          rounded="full"
                          loading={submitting}
                          className="w-full max-w-[320px] mx-auto justify-center"
                          onClick={async () => {
                            setSubmitting(true);
                            setError("");
                            const result = await signInWithGoogle();
                            setSubmitting(false);
                            if (!result.ok) {
                              setError(result.message || "Unable to sign in with Google.");
                              return;
                            }
                            navigateAfterAuth("cart");
                          }}
                        >
                          <span>Continue with Google OAuth</span>
                          <ArrowRight className="w-4 h-4" />
                        </GlassButton>
                      </div>
                    </div>
                  )}

                  {/* Centered Guest Checkout & DPDP Footer */}
                  <div className="border-t border-[#EAE0CB] pt-4 flex flex-col items-center text-center gap-2">
                    <span className="font-body text-[12px] text-[#625B54]">
                      Prefer ordering without signing in? Guest checkout uses mobile OTP at payment.
                    </span>
                    <button
                      type="button"
                      onClick={() => navigate("cart")}
                      className="font-label text-[12.5px] font-semibold text-[#8B4726] hover:underline cursor-pointer"
                    >
                      Continue as Guest to Cart →
                    </button>
                    <div className="flex items-center gap-1.5 text-[11px] font-label text-[#7A7066] pt-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#5A8759]" />
                      <span>Protected &amp; Encrypted Session · India DPDP Compliant</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </StorefrontLayout>
  );
};

export { AuthPage };
