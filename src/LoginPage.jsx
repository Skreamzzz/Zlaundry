import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signInWithEmailAndPassword, sendPasswordResetEmail } from "firebase/auth";
import { auth, db } from "./firebase";
import { getDoc, doc } from "firebase/firestore";

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700&family=Bebas+Neue&display=swap');

  :root {
    --white: #ffffff;
    --off-white: #f6f8fa;
    --border: #d0d7de;
    --text: #1f2328;
    --muted: #656d76;
    --green: #00e676;
    --green-btn: #1a7f37;
    --green-btn-hover: #1a6e2e;
    --input-focus-shadow: rgba(9,105,218,0.3);
    --link: #0969da;
  }

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  body {
    font-family: 'Sora', sans-serif;
    background: var(--white);
  }

  /* ─── PAGE SHELL: 50/50 GRID ─── */
  .login-page {
    min-height: 100vh;
    display: grid;
    grid-template-columns: 1fr 1fr;
  }

  /* ─── LEFT: DARK IMAGE PANEL ─── */
  .image-panel {
    position: relative;
    overflow: hidden;
    background: #0d0d0d;
  }

  .image-panel img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
    mix-blend-mode: luminosity;
    opacity: 0.55;
    filter: saturate(0.4);
  }

  .image-panel::before {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(
      135deg,
      rgba(5,5,20,0.55) 0%,
      rgba(5,5,20,0.2) 60%,
      rgba(5,5,20,0.7) 100%
    );
    z-index: 1;
  }

  .image-panel::after {
    content: '';
    position: absolute;
    inset: 0;
    background-image:
      radial-gradient(1.5px 1.5px at 12% 18%, rgba(255,255,255,0.7) 0%, transparent 100%),
      radial-gradient(1px 1px at 35% 45%, rgba(255,255,255,0.5) 0%, transparent 100%),
      radial-gradient(2px 2px at 58% 22%, rgba(255,255,255,0.6) 0%, transparent 100%),
      radial-gradient(1px 1px at 74% 60%, rgba(255,255,255,0.4) 0%, transparent 100%),
      radial-gradient(1.5px 1.5px at 88% 35%, rgba(255,255,255,0.55) 0%, transparent 100%),
      radial-gradient(1px 1px at 22% 72%, rgba(255,255,255,0.45) 0%, transparent 100%),
      radial-gradient(2px 2px at 47% 85%, rgba(255,255,255,0.35) 0%, transparent 100%),
      radial-gradient(1px 1px at 65% 78%, rgba(255,255,255,0.5) 0%, transparent 100%),
      radial-gradient(1.5px 1.5px at 8% 55%, rgba(255,255,255,0.6) 0%, transparent 100%),
      radial-gradient(1px 1px at 92% 12%, rgba(255,255,255,0.45) 0%, transparent 100%);
    z-index: 2;
    pointer-events: none;
  }

  .image-brand {
    position: absolute;
    top: 40px;
    left: 44px;
    z-index: 4;
  }

  .image-brand a {
    display: inline-block;
    text-decoration: none;
  }

  .image-brand img {
    max-height: 52px;
    width: auto;
    display: block;
    filter: brightness(0) invert(1);
    mix-blend-mode: normal;
    opacity: 1;
  }

  .image-footer {
    position: absolute;
    bottom: 44px;
    left: 44px;
    right: 44px;
    z-index: 4;
    color: rgba(255,255,255,0.92);
  }

  .image-footer .badge {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    background: rgba(255,255,255,0.12);
    border: 1px solid rgba(255,255,255,0.22);
    backdrop-filter: blur(6px);
    border-radius: 20px;
    padding: 5px 12px 5px 8px;
    font-size: 0.7rem;
    font-weight: 600;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    margin-bottom: 16px;
    color: #fff;
  }

  .image-footer .badge-dot {
    width: 7px; height: 7px;
    border-radius: 50%;
    background: var(--green);
    box-shadow: 0 0 6px var(--green);
  }

  .image-footer h2 {
    font-family: 'Bebas Neue', sans-serif;
    font-size: 3rem;
    letter-spacing: 0.04em;
    line-height: 1.08;
    text-shadow: 0 2px 20px rgba(0,0,0,0.5);
  }

  /* ─── RIGHT: FORM PANEL ─── */
  .form-panel {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 48px 48px;
    background: var(--white);
    overflow-y: auto;
  }

  .form-box {
    width: 100%;
    max-width: 360px;
  }

  .mobile-logo {
    display: none;
    text-align: center;
    margin-bottom: 24px;
  }

  .mobile-logo img {
    max-height: 44px;
    width: auto;
  }

  .form-box h1 {
    font-size: 1.5rem;
    font-weight: 700;
    color: var(--text);
    margin-bottom: 6px;
    letter-spacing: -0.02em;
  }

  .form-box .subtitle {
    font-size: 0.875rem;
    color: var(--muted);
    margin-bottom: 28px;
    font-weight: 400;
  }

  .divider {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 20px;
    color: var(--muted);
    font-size: 0.78rem;
    font-weight: 500;
  }
  .divider::before, .divider::after {
    content: '';
    flex: 1;
    height: 1px;
    background: var(--border);
  }

  .field {
    margin-bottom: 14px;
  }

  .field label {
    display: block;
    font-size: 0.82rem;
    font-weight: 600;
    color: var(--text);
    margin-bottom: 6px;
  }

  .field label .req {
    color: #cf222e;
    margin-left: 1px;
  }

  .field input {
    width: 100%;
    padding: 7px 12px;
    border: 1px solid var(--border);
    border-radius: 6px;
    font-size: 0.93rem;
    font-family: 'Sora', sans-serif;
    color: var(--text);
    background: var(--white);
    outline: none;
    transition: border-color 0.15s, box-shadow 0.15s;
    line-height: 1.6;
  }

  .field input:focus {
    border-color: #0969da;
    box-shadow: 0 0 0 3px var(--input-focus-shadow);
  }

  .field input::placeholder {
    color: #c0c8d0;
    font-weight: 300;
  }

  .pw-wrap {
    position: relative;
  }

  .pw-wrap input {
    padding-right: 42px;
  }

  .pw-toggle {
    position: absolute;
    right: 10px;
    top: 50%;
    transform: translateY(-50%);
    background: none;
    border: none;
    cursor: pointer;
    color: var(--muted);
    padding: 4px;
    border-radius: 4px;
    display: flex;
    align-items: center;
    transition: color 0.15s;
  }
  .pw-toggle:hover { color: var(--text); }

  .btn-submit {
    width: 100%;
    padding: 9px 20px;
    background: var(--green-btn);
    color: #fff;
    border: none;
    border-radius: 6px;
    font-size: 0.93rem;
    font-weight: 600;
    font-family: 'Sora', sans-serif;
    cursor: pointer;
    margin-top: 6px;
    letter-spacing: 0.01em;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    transition: background 0.15s, transform 0.1s;
  }
  .btn-submit:hover:not(:disabled) { background: var(--green-btn-hover); }
  .btn-submit:active:not(:disabled) { transform: scale(0.99); }
  .btn-submit:disabled { opacity: 0.65; cursor: not-allowed; }

  .btn-submit .arrow { font-size: 1rem; line-height: 1; }

  .form-foot {
    margin-top: 20px;
    padding-top: 18px;
    border-top: 1px solid var(--border);
    text-align: center;
    font-size: 0.83rem;
    color: var(--muted);
  }

  .form-foot a {
    color: var(--link);
    text-decoration: none;
    font-weight: 500;
  }
  .form-foot a:hover { text-decoration: underline; }

  .error-box {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    background: #fff0f0;
    border: 1px solid #ffc1c1;
    border-radius: 6px;
    padding: 10px 12px;
    margin-bottom: 16px;
    font-size: 0.85rem;
    color: #c62828;
    font-weight: 500;
  }

  /* ─── ANIMATIONS ─── */

  @keyframes slideInLeft {
    from { transform: translateX(-100%); opacity: 0; }
    to   { transform: translateX(0);     opacity: 1; }
  }

  @keyframes imageReveal {
    from { transform: scale(1.08); opacity: 0; }
    to   { transform: scale(1);    opacity: 0.55; }
  }

  @keyframes slideInRight {
    from { transform: translateX(40px); opacity: 0; }
    to   { transform: translateX(0);    opacity: 1; }
  }

  @keyframes fadeUp {
    from { transform: translateY(16px); opacity: 0; }
    to   { transform: translateY(0);    opacity: 1; }
  }

  @keyframes pulse {
    0%, 100% { box-shadow: 0 0 6px var(--green), 0 0 0 0 rgba(0,230,118,0.5); }
    50%       { box-shadow: 0 0 10px var(--green), 0 0 0 6px rgba(0,230,118,0); }
  }

  @keyframes fadeInDown {
    from { transform: translateY(-12px); opacity: 0; }
    to   { transform: translateY(0);     opacity: 1; }
  }

  .image-panel {
    animation: slideInLeft 0.7s cubic-bezier(0.22, 1, 0.36, 1) both;
  }

  .image-panel img {
    animation: imageReveal 1.1s cubic-bezier(0.22, 1, 0.36, 1) 0.3s both;
  }

  .image-footer .badge {
    animation: fadeInDown 0.6s ease 0.7s both;
  }

  .image-footer h2 {
    animation: fadeInDown 0.7s ease 0.85s both;
  }

  .image-brand {
    animation: fadeUp 0.6s ease 1s both;
  }

  .image-footer .badge-dot {
    animation: pulse 2s ease-in-out 1.4s infinite;
  }

  .form-panel {
    animation: slideInRight 0.7s cubic-bezier(0.22, 1, 0.36, 1) 0.15s both;
  }

  .form-box h1        { animation: fadeUp 0.5s ease 0.35s both; }
  .form-box .subtitle { animation: fadeUp 0.5s ease 0.45s both; }
  .divider            { animation: fadeUp 0.5s ease 0.50s both; }
  .field:nth-child(1) { animation: fadeUp 0.45s ease 0.55s both; }
  .field:nth-child(2) { animation: fadeUp 0.45s ease 0.63s both; }
  .btn-submit              { animation: fadeUp 0.45s ease 0.72s both; }
  .forgot-password-link    { animation: fadeUp 0.45s ease 0.78s both; }
  .form-foot               { animation: fadeUp 0.45s ease 0.86s both; }

  .field input:focus {
    transform: translateY(-1px);
    transition: border-color 0.15s, box-shadow 0.15s, transform 0.15s;
  }

  .btn-submit {
    position: relative;
    overflow: hidden;
  }

  .btn-submit::after {
    content: '';
    position: absolute;
    top: 0; left: -100%;
    width: 60%;
    height: 100%;
    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.18), transparent);
    transform: skewX(-20deg);
    transition: none;
  }

  .btn-submit:hover::after {
    left: 150%;
    transition: left 0.5s ease;
  }

  /* ─── PASSWORD STRENGTH METER ─── */
  .password-strength-container {
    margin-top: 8px;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .strength-meter {
    width: 100%;
    height: 4px;
    background: #e0e0e0;
    border-radius: 2px;
    overflow: hidden;
  }

  .strength-bar {
    height: 100%;
    width: 33%;
    transition: width 0.3s ease, background-color 0.3s ease;
  }

  .strength-label {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 0.75rem;
    font-weight: 600;
    color: var(--muted);
  }

  .strength-text {
    font-weight: 700;
    color: var(--muted);
  }

  /* ─── REMEMBER ME CHECKBOX ─── */
  .remember-me-wrapper {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 14px 0 6px 0;
    font-size: 0.875rem;
  }

  .remember-me-wrapper input[type="checkbox"] {
    width: 18px;
    height: 18px;
    cursor: pointer;
    accent-color: var(--green-btn);
    border-radius: 4px;
  }

  .remember-me-wrapper label {
    cursor: pointer;
    color: var(--text);
    font-weight: 500;
    user-select: none;
  }

  /* ─── FORGOT PASSWORD LINK ─── */
  .forgot-password-link {
    text-align: center;
    margin-top: 12px;
  }

  .forgot-password-link a {
    color: var(--link);
    text-decoration: none;
    font-size: 0.85rem;
    font-weight: 500;
    cursor: pointer;
  }

  .forgot-password-link a:hover {
    text-decoration: underline;
  }

  /* ─── FORGOT PASSWORD MODAL ─── */
  .modal-overlay {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
    animation: fadeIn 0.2s ease;
  }

  .modal-content {
    background: var(--white);
    border-radius: 8px;
    padding: 32px;
    max-width: 400px;
    width: 90%;
    box-shadow: 0 10px 40px rgba(0, 0, 0, 0.15);
    animation: slideUp 0.3s cubic-bezier(0.22, 1, 0.36, 1);
  }

  .modal-header {
    margin-bottom: 20px;
  }

  .modal-header h2 {
    font-size: 1.3rem;
    font-weight: 700;
    color: var(--text);
    margin-bottom: 4px;
  }

  .modal-header p {
    font-size: 0.85rem;
    color: var(--muted);
    line-height: 1.5;
  }

  .modal-body {
    margin-bottom: 24px;
  }

  .modal-body .field {
    margin-bottom: 14px;
  }

  .modal-footer {
    display: flex;
    gap: 10px;
  }

  .modal-footer button {
    flex: 1;
    padding: 9px 16px;
    border: none;
    border-radius: 6px;
    font-size: 0.93rem;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.15s;
  }

  .modal-footer .btn-primary {
    background: var(--green-btn);
    color: #fff;
  }

  .modal-footer .btn-primary:hover:not(:disabled) {
    background: var(--green-btn-hover);
  }

  .modal-footer .btn-secondary {
    background: var(--off-white);
    color: var(--text);
    border: 1px solid var(--border);
  }

  .modal-footer .btn-secondary:hover {
    background: #f0f0f0;
  }

  .modal-footer button:disabled {
    opacity: 0.65;
    cursor: not-allowed;
  }

  .modal-message {
    font-size: 0.85rem;
    padding: 10px 12px;
    border-radius: 6px;
    margin-bottom: 16px;
    display: flex;
    align-items: flex-start;
    gap: 8px;
  }

  .modal-message.success {
    background: #f0f8f4;
    border: 1px solid #c3e9dd;
    color: #0d652d;
  }

  .modal-message.error {
    background: #fff0f0;
    border: 1px solid #ffc1c1;
    color: #c62828;
  }

  @keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
  }

  @keyframes slideUp {
    from { transform: translateY(20px); opacity: 0; }
    to { transform: translateY(0); opacity: 1; }
  }

  /* ─── RESPONSIVE ─── */
  @media (max-width: 800px) {
    .login-page { grid-template-columns: 1fr; }
    .image-panel { display: none; }
    .mobile-logo { display: block; }
    .form-panel { padding: 60px 24px 40px; justify-content: flex-start; }
  }
`;

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Forgot password modal state
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotError, setForgotError] = useState("");
  const [forgotSuccess, setForgotSuccess] = useState("");
  const [forgotLoading, setForgotLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log("Form submitted", { email, password });
    setError("");

    if (!email.trim() || !password.trim()) {
      setError("Please enter both email and password.");
      return;
    }
    if (!email.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }

    setLoading(true);
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      console.log("✅ Sign in successful:", user.uid, user.email);

      await new Promise(resolve => setTimeout(resolve, 1200));

      let userRole = "user";
      let userStatus = "Active";
      try {
        const userDocRef = doc(db, "users", user.uid);
        const userDocSnap = await getDoc(userDocRef);
        if (userDocSnap.exists()) {
          const userData = userDocSnap.data();
          userRole = userData.role || "user";
          userStatus = userData.status || "Active";
          console.log("User role:", userRole, "| Status:", userStatus);
        } else {
          console.warn("User document not found in Firestore");
        }
      } catch (err) {
        console.error("Error fetching user data:", err.message);
      }

      if (userStatus === "Suspended") {
        setError("Your account has been suspended. Please contact support.");
        setLoading(false);
        return;
      }

      if (userRole === "staff")       navigate("/staff");
      else if (userRole === "admin")  navigate("/admin");
      else                            navigate("/");

    } catch (err) {
      console.error("Login error:", err.code, err.message);
      let msg = "Login failed. Please try again.";
      if (err.code === "auth/user-not-found")        msg = "No account found with this email address.";
      else if (err.code === "auth/wrong-password")   msg = "Incorrect password. Please try again.";
      else if (err.code === "auth/invalid-email")    msg = "Invalid email address.";
      else if (err.code === "auth/too-many-requests") msg = "Too many attempts. Please try again later.";
      else if (err.code === "permission-denied" || err.message.includes("permission")) msg = "Permission denied. Check Firestore security rules.";
      else if (err.message.includes("Network") || err.message.includes("network")) msg = "Network error. Please check your connection.";
      else if (err.message.includes("offline")) msg = "You appear to be offline.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setForgotError("");
    setForgotSuccess("");

    if (!forgotEmail.trim()) {
      setForgotError("Please enter your email address.");
      return;
    }

    if (!forgotEmail.includes("@")) {
      setForgotError("Please enter a valid email address.");
      return;
    }

    setForgotLoading(true);
    try {
      await sendPasswordResetEmail(auth, forgotEmail);
      setForgotSuccess("Password reset email sent! Check your inbox.");
      setForgotEmail("");

      // Close modal after 2 seconds
      setTimeout(() => {
        setShowForgotModal(false);
        setForgotSuccess("");
      }, 2000);
    } catch (err) {
      console.error("Forgot password error:", err.code, err.message);
      let msg = "Failed to send reset email. Please try again.";

      if (err.code === "auth/user-not-found") {
        msg = "No account found with this email address.";
      } else if (err.code === "auth/invalid-email") {
        msg = "Invalid email address.";
      } else if (err.code === "auth/too-many-requests") {
        msg = "Too many attempts. Please try again later.";
      }

      setForgotError(msg);
    } finally {
      setForgotLoading(false);
    }
  };

  const closeForgotModal = () => {
    setShowForgotModal(false);
    setForgotEmail("");
    setForgotError("");
    setForgotSuccess("");
  };

  return (
    <>
      <style>{styles}</style>

      <div className="login-page">

        {/* ── LEFT: DARK IMAGE PANEL ── */}
        <div className="image-panel">
          <img src="/Laundry Girl.jpg" alt="" aria-hidden="true" />

          <div className="image-brand">
            <Link to="/"><img src="/ZLaundry logo.png" alt="ZLaundry" /></Link>
          </div>

          <div className="image-footer">
            <div className="badge">
              <span className="badge-dot" />
              ZLaundry
            </div>
            <h2>Clean clothes,<br />delivered fast.</h2>
          </div>
        </div>

        {/* ── RIGHT: FORM PANEL ── */}
        <div className="form-panel">
          <div className="form-box">

            <div className="mobile-logo">
              <Link to="/"><img src="/ZLaundry logo.png" alt="ZLaundry" /></Link>
            </div>

            <h1>Sign in</h1>
            <p className="subtitle">Welcome back — log in to your account.</p>

            {error && (
              <div className="error-box">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{flexShrink:0,marginTop:1}}>
                  <circle cx="12" cy="12" r="10"/>
                  <line x1="12" y1="8" x2="12" y2="12"/>
                  <line x1="12" y1="16" x2="12.01" y2="16"/>
                </svg>
                {error}
              </div>
            )}

            <div className="divider">or</div>

            <form onSubmit={handleSubmit}>
              <div className="field">
                <label htmlFor="email">Email<span className="req">*</span></label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  placeholder="Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                />
              </div>

              <div className="field">
                <label htmlFor="password">Password<span className="req">*</span></label>
                <div className="pw-wrap">
                  <input
                    type={showPassword ? "text" : "password"}
                    id="password"
                    name="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    className="pw-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    title={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? (
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
                      </svg>
                    ) : (
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                        <line x1="1" y1="1" x2="23" y2="23"/>
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              <button className="btn-submit" type="submit" disabled={loading}>
                {loading ? "Signing in…" : (
                  <><span>Sign in</span><span className="arrow">›</span></>
                )}
              </button>

              <div className="forgot-password-link">
                <a onClick={() => setShowForgotModal(true)}>Forgot password?</a>
              </div>
            </form>

            <div className="form-foot">
              New to ZLaundry? <Link to="/register">Create an account</Link>
            </div>

          </div>
        </div>

      </div>

      {/* Forgot Password Modal */}
      {showForgotModal && (
        <div className="modal-overlay" onClick={closeForgotModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Reset Password</h2>
              <p>Enter your email address and we'll send you a link to reset your password.</p>
            </div>

            <div className="modal-body">
              {forgotSuccess && (
                <div className="modal-message success">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{flexShrink: 0, marginTop: 2}}>
                    <polyline points="20 6 9 17 4 12"/>
                  </svg>
                  {forgotSuccess}
                </div>
              )}

              {forgotError && (
                <div className="modal-message error">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{flexShrink: 0, marginTop: 2}}>
                    <circle cx="12" cy="12" r="10"/>
                    <line x1="12" y1="8" x2="12" y2="12"/>
                    <line x1="12" y1="16" x2="12.01" y2="16"/>
                  </svg>
                  {forgotError}
                </div>
              )}

              <form onSubmit={handleForgotPassword}>
                <div className="field">
                  <label htmlFor="forgotEmail">Email address<span className="req">*</span></label>
                  <input
                    type="email"
                    id="forgotEmail"
                    placeholder="your.email@example.com"
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    disabled={forgotLoading || forgotSuccess}
                    autoComplete="email"
                  />
                </div>

                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={closeForgotModal}
                    disabled={forgotLoading}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn-primary"
                    disabled={forgotLoading}
                  >
                    {forgotLoading ? "Sending…" : "Send Reset Link"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
}