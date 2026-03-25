import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { setDoc, doc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "./firebase";
import { validateName, getPasswordStrength } from "./validationUtils";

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
  .register-page {
    min-height: 100vh;
    display: grid;
    grid-template-columns: 1fr 1fr;
    align-items: start;
  }

  /* ─── LEFT: DARK IMAGE PANEL ─── */
  .image-panel {
    position: sticky;
    top: 0;
    height: 100vh;
    overflow: hidden;
    background: #0d0d0d;
  }

  .image-panel img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center center;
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
    bottom: 40px;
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
    top: 44px;
    right: 44px;
    z-index: 4;
    color: rgba(255,255,255,0.92);
    text-align: right;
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
    justify-content: flex-start;
    padding: 40px 48px 40px;
    background: var(--white);
    overflow-y: auto;
  }

  .form-box {
    width: 100%;
    max-width: 380px;
    padding: 0;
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
    margin-bottom: 20px;
    font-weight: 400;
  }

  /* ── divider ── */
  .divider {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 18px;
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

  /* ── field ── */
  .field {
    margin-bottom: 12px;
  }

  .field label {
    display: block;
    font-size: 0.82rem;
    font-weight: 600;
    color: var(--text);
    margin-bottom: 5px;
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

  /* ── name row ── */
  .field-row {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
    margin-bottom: 12px;
  }

  .field-row .field {
    margin-bottom: 0;
  }

  /* ── phone ── */
  .phone-wrap {
    display: flex;
    border: 1px solid var(--border);
    border-radius: 6px;
    overflow: hidden;
    transition: border-color 0.15s, box-shadow 0.15s;
    background: var(--white);
  }

  .phone-wrap:focus-within {
    border-color: #0969da;
    box-shadow: 0 0 0 3px var(--input-focus-shadow);
  }

  .phone-prefix {
    padding: 7px 10px 7px 12px;
    font-size: 0.9rem;
    font-family: 'Sora', sans-serif;
    color: var(--text);
    background: var(--off-white);
    border-right: 1px solid var(--border);
    white-space: nowrap;
    user-select: none;
    display: flex;
    align-items: center;
  }

  .phone-wrap input {
    border: none !important;
    border-radius: 0 !important;
    flex: 1;
    box-shadow: none !important;
    padding: 7px 12px;
  }

  /* ── password wrapper ── */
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

  /* ── submit btn ── */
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

  /* ── footer copy ── */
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

  /* ── error ── */
  .error-box {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    background: #fff0f0;
    border: 1px solid #ffc1c1;
    border-radius: 6px;
    padding: 10px 12px;
    margin-bottom: 14px;
    font-size: 0.85rem;
    color: #c62828;
    font-weight: 500;
  }

  /* ─── ANIMATIONS ─── */

  /* Image panel: slide in from left */
  @keyframes slideInLeft {
    from { transform: translateX(-100%); opacity: 0; }
    to   { transform: translateX(0);     opacity: 1; }
  }

  /* Image scale-up on load */
  @keyframes imageReveal {
    from { transform: scale(1.08); opacity: 0; }
    to   { transform: scale(1);    opacity: 0.55; }
  }

  /* Form panel: fade + slide in from right */
  @keyframes slideInRight {
    from { transform: translateX(40px); opacity: 0; }
    to   { transform: translateX(0);    opacity: 1; }
  }

  /* Each field: fade up */
  @keyframes fadeUp {
    from { transform: translateY(16px); opacity: 0; }
    to   { transform: translateY(0);    opacity: 1; }
  }

  /* Badge dot pulse */
  @keyframes pulse {
    0%, 100% { box-shadow: 0 0 6px var(--green), 0 0 0 0 rgba(0,230,118,0.5); }
    50%       { box-shadow: 0 0 10px var(--green), 0 0 0 6px rgba(0,230,118,0); }
  }

  /* Tagline text reveal */
  @keyframes fadeInDown {
    from { transform: translateY(-12px); opacity: 0; }
    to   { transform: translateY(0);     opacity: 1; }
  }

  /* Shimmer sweep on image overlay */
  @keyframes shimmer {
    0%   { background-position: -200% center; }
    100% { background-position: 200% center; }
  }

  /* Apply animations */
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

  .form-box h1 {
    animation: fadeUp 0.5s ease 0.35s both;
  }

  .form-box .subtitle {
    animation: fadeUp 0.5s ease 0.45s both;
  }

  .divider {
    animation: fadeUp 0.5s ease 0.5s both;
  }

  /* Stagger each field */
  .field:nth-child(1), .field-row { animation: fadeUp 0.45s ease 0.55s both; }
  .field:nth-child(2)             { animation: fadeUp 0.45s ease 0.62s both; }
  .field:nth-child(3)             { animation: fadeUp 0.45s ease 0.69s both; }
  .field:nth-child(4)             { animation: fadeUp 0.45s ease 0.76s both; }
  .field:nth-child(5)             { animation: fadeUp 0.45s ease 0.83s both; }
  .field:nth-child(6)             { animation: fadeUp 0.45s ease 0.90s both; }

  .btn-submit {
    animation: fadeUp 0.45s ease 0.96s both;
  }

  .form-foot {
    animation: fadeUp 0.45s ease 1.02s both;
  }

  /* Input focus lift */
  .field input:focus {
    transform: translateY(-1px);
    transition: border-color 0.15s, box-shadow 0.15s, transform 0.15s;
  }

  /* Button shine on hover */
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

  /* ─── NAME ERROR INLINE ─── */
  .name-error-inline {
    display: block;
    font-size: 0.75rem;
    color: #cf222e;
    margin-top: 3px;
    font-weight: 500;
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

  /* ─── RESPONSIVE ─── */
  @media (max-width: 800px) {
    .register-page { grid-template-columns: 1fr; }
    .image-panel { display: none; }
    .mobile-logo { display: block; }
    .form-panel { padding: 60px 24px 48px; justify-content: flex-start; }
  }

  @media (max-width: 480px) {
    .field-row { grid-template-columns: 1fr; }
  }
`;

export default function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    mobile: "",
    address: "",
    password: "",
    confirmPassword: "",
  });
  const [showPasswords, setShowPasswords] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [nameErrors, setNameErrors] = useState({ firstName: "", lastName: "" });
  const [passwordStrength, setPasswordStrength] = useState({ strength: "Weak", score: 0, feedback: "", color: "#d32f2f" });

  const handleChange = (e) => {
    let { name, value } = e.target;

    // Filter input for name fields - only allow letters, spaces, hyphens, apostrophes
    if (name === "firstName" || name === "lastName") {
      // Remove any character that's not a letter (including unicode), space, hyphen, or apostrophe
      value = value.replace(/[^a-zA-Z\u00C0-\u017F\u0100-\u017F\s\-']/g, "");
      setNameErrors({ ...nameErrors, [name]: "" }); // Clear error when filtering
    }

    // Filter input for mobile field - only allow numbers, max 11 digits
    if (name === "mobile") {
      value = value.replace(/\D/g, ""); // Remove all non-digits
      if (value.length > 11) {
        value = value.slice(0, 11); // Cap at 11 digits
      }
    }

    // Real-time password strength calculation
    if (name === "password") {
      const strength = getPasswordStrength(value);
      setPasswordStrength(strength);
    }

    setForm({ ...form, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    // Validate all fields are filled
    if (!form.firstName || !form.lastName || !form.email || !form.mobile || !form.address || !form.password || !form.confirmPassword) {
      setError("Please fill in all fields.");
      return;
    }

    // Validate first and last names
    const firstNameValidation = validateName(form.firstName);
    const lastNameValidation = validateName(form.lastName);

    if (!firstNameValidation.valid) {
      setNameErrors({ ...nameErrors, firstName: firstNameValidation.message });
      setError("Please fix the name validation errors.");
      return;
    }

    if (!lastNameValidation.valid) {
      setNameErrors({ ...nameErrors, lastName: lastNameValidation.message });
      setError("Please fix the name validation errors.");
      return;
    }

    if (!form.email.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }
    if (form.password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match!");
      return;
    }
    if (form.mobile.length < 10) {
      setError("Please enter a valid mobile number.");
      return;
    }

    setLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, form.email, form.password);
      const user = userCredential.user;

      await setDoc(doc(db, "users", user.uid), {
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        mobile: form.mobile,
        address: form.address,
        role: "user",
        status: "Active",
        createdAt: serverTimestamp(),
      });

      navigate("/");
    } catch (err) {
      setError(err.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const EyeOpen = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
    </svg>
  );

  const EyeOff = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
      <line x1="1" y1="1" x2="23" y2="23"/>
    </svg>
  );

  return (
    <>
      <style>{styles}</style>

      <div className="register-page">

        {/* ── LEFT: DARK IMAGE PANEL ── */}
        <div className="image-panel">
          <img src="/Register.jpg" alt="" aria-hidden="true" />

          <div className="image-brand">
            <Link to="/"><img src="/ZLaundry logo.png" alt="ZLaundry" /></Link>
          </div>

          <div className="image-footer">
            <div className="badge">
              <span className="badge-dot" />
              ZLaundry
            </div>
            <h2>Join us today,<br />stay fresh always.</h2>
          </div>
        </div>

        {/* ── RIGHT: FORM PANEL ── */}
        <div className="form-panel">
          <div className="form-box">

            <div className="mobile-logo">
              <Link to="/"><img src="/ZLaundry logo.png" alt="ZLaundry" /></Link>
            </div>

            <h1>Create account</h1>
            <p className="subtitle">Sign up to start your laundry orders.</p>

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

              {/* First & Last Name */}
              <div className="field-row">
                <div className="field">
                  <label htmlFor="firstName">First name<span className="req">*</span></label>
                  <input
                    type="text"
                    id="firstName"
                    name="firstName"
                    placeholder="Juan"
                    value={form.firstName}
                    onChange={handleChange}
                    required
                  />
                  {nameErrors.firstName && <span className="name-error-inline">{nameErrors.firstName}</span>}
                </div>
                <div className="field">
                  <label htmlFor="lastName">Last name<span className="req">*</span></label>
                  <input
                    type="text"
                    id="lastName"
                    name="lastName"
                    placeholder="Dela Cruz"
                    value={form.lastName}
                    onChange={handleChange}
                    required
                  />
                  {nameErrors.lastName && <span className="name-error-inline">{nameErrors.lastName}</span>}
                </div>
              </div>

              {/* Email */}
              <div className="field">
                <label htmlFor="email">Email<span className="req">*</span></label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  placeholder="Email"
                  value={form.email}
                  onChange={handleChange}
                  required
                />
              </div>

              {/* Mobile */}
              <div className="field">
                <label htmlFor="mobile">Mobile number<span className="req">*</span></label>
                <div className="phone-wrap">
                  <span className="phone-prefix">+63</span>
                  <input
                    type="tel"
                    id="mobile"
                    name="mobile"
                    placeholder="9XX XXX XXXX"
                    value={form.mobile}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              {/* Address */}
              <div className="field">
                <label htmlFor="address">Home address<span className="req">*</span></label>
                <input
                  type="text"
                  id="address"
                  name="address"
                  placeholder="123 Laundry St, Downtown"
                  value={form.address}
                  onChange={handleChange}
                  required
                />
              </div>

              {/* Password */}
              <div className="field">
                <label htmlFor="password">Password<span className="req">*</span></label>
                <div className="pw-wrap">
                  <input
                    type={showPasswords ? "text" : "password"}
                    id="password"
                    name="password"
                    placeholder="Password"
                    value={form.password}
                    onChange={handleChange}
                    required
                  />
                  <button
                    type="button"
                    className="pw-toggle"
                    onClick={() => setShowPasswords(!showPasswords)}
                    title={showPasswords ? "Hide password" : "Show password"}
                  >
                    {showPasswords ? <EyeOpen /> : <EyeOff />}
                  </button>
                </div>
                {form.password && (
                  <div className="password-strength-container">
                    <div className="strength-meter">
                      <div
                        className="strength-bar"
                        style={{
                          width: `${(passwordStrength.score / 5) * 100}%`,
                          backgroundColor: passwordStrength.color,
                        }}
                      />
                    </div>
                    <div className="strength-label">
                      <span className="strength-text" style={{ color: passwordStrength.color }}>
                        {passwordStrength.strength}
                      </span>
                      <span>{passwordStrength.feedback}</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Confirm Password */}
              <div className="field">
                <label htmlFor="confirmPassword">Confirm password<span className="req">*</span></label>
                <div className="pw-wrap">
                  <input
                    type={showPasswords ? "text" : "password"}
                    id="confirmPassword"
                    name="confirmPassword"
                    placeholder="Confirm password"
                    value={form.confirmPassword}
                    onChange={handleChange}
                    required
                  />
                  <button
                    type="button"
                    className="pw-toggle"
                    onClick={() => setShowPasswords(!showPasswords)}
                    title={showPasswords ? "Hide password" : "Show password"}
                  >
                    {showPasswords ? <EyeOpen /> : <EyeOff />}
                  </button>
                </div>
              </div>

              <button className="btn-submit" type="submit" disabled={loading}>
                {loading ? "Creating account…" : (
                  <><span>Create account</span><span className="arrow">›</span></>
                )}
              </button>
            </form>

            <div className="form-foot">
              Already have an account? <Link to="/login">Sign in</Link>
            </div>

          </div>
        </div>

      </div>
    </>
  );
}