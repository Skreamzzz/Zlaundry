import { Link, useNavigate } from "react-router-dom";
import { useContext, useEffect, useState, useRef } from "react";
import { AuthContext } from "./AuthContext";
import { db } from "./firebase";
import { doc, getDoc } from "firebase/firestore";
import Header from "./Header";

/* ─── tiny hook: fires once when element enters viewport ─── */
function useInView(threshold = 0.15) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setInView(true); obs.disconnect(); } },
      { threshold }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return [ref, inView];
}

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@300;400;500;600&display=swap');

  :root {
    --black: #0a0a0a;
    --white: #ffffff;
    --off-white: #f4f4f4;
    --green: #3ddc6e;
    --nav-bg: #d4d4d0;
    --border: #ddd;
  }

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  html { scroll-behavior: smooth; }

  body {
    font-family: 'DM Sans', sans-serif;
    background: var(--white);
    color: var(--black);
    overflow-x: hidden;
  }

  /* ══════════════════════════════════════════
     KEYFRAMES — one unique animation per element
  ══════════════════════════════════════════ */

  /* Hero heading: word-by-word drop */
  @keyframes wordDrop {
    from { opacity: 0; transform: translateY(-28px) rotateX(40deg); }
    to   { opacity: 1; transform: translateY(0)      rotateX(0deg); }
  }

  /* Hero paragraph: fade + blur in */
  @keyframes blurIn {
    from { opacity: 0; filter: blur(8px); transform: translateY(8px); }
    to   { opacity: 1; filter: blur(0px); transform: translateY(0); }
  }

  /* Hero button: elastic pop */
  @keyframes elasticPop {
    0%   { opacity: 0; transform: scale(0.5); }
    60%  { transform: scale(1.08); }
    80%  { transform: scale(0.97); }
    100% { opacity: 1; transform: scale(1); }
  }

  /* Floating hero image: drift in from right + gentle float */
  @keyframes driftIn {
    from { opacity: 0; transform: translateX(60px) translateY(-50%); }
    to   { opacity: 1; transform: translateX(0)    translateY(-50%); }
  }
  @keyframes gentleFloat {
    0%, 100% { transform: translateY(-50%) translateY(0px); }
    50%       { transform: translateY(-50%) translateY(-14px); }
  }

  /* Tagline strip: slide up reveal */
  @keyframes slideUpReveal {
    from { opacity: 0; transform: translateY(60px); }
    to   { opacity: 1; transform: translateY(0); }
  }

  /* Marquee scroll (infinite) */
  @keyframes marqueeScroll {
    from { transform: translateX(0); }
    to   { transform: translateX(-50%); }
  }

  /* How-step cards: cascade flip */
  @keyframes cardFlipIn {
    from { opacity: 0; transform: perspective(600px) rotateY(-45deg) translateX(-20px); }
    to   { opacity: 1; transform: perspective(600px) rotateY(0deg)   translateX(0); }
  }

  /* Feature cards: scale up from below */
  @keyframes scaleUp {
    from { opacity: 0; transform: translateY(50px) scale(0.88); }
    to   { opacity: 1; transform: translateY(0)    scale(1); }
  }

  /* Icon: spin-in */
  @keyframes spinIn {
    from { opacity: 0; transform: rotate(-180deg) scale(0.4); }
    to   { opacity: 1; transform: rotate(0deg)    scale(1); }
  }

  /* Bottom tagline: split from center */
  @keyframes splitLeft {
    from { opacity: 0; transform: translateX(40px); }
    to   { opacity: 1; transform: translateX(0); }
  }
  @keyframes splitRight {
    from { opacity: 0; transform: translateX(-40px); }
    to   { opacity: 1; transform: translateX(0); }
  }

  /* Step circles: bounce up */
  @keyframes bounceUp {
    0%   { opacity: 0; transform: translateY(40px) scale(0.7); }
    60%  { transform: translateY(-8px) scale(1.05); }
    80%  { transform: translateY(3px)  scale(0.98); }
    100% { opacity: 1; transform: translateY(0)     scale(1); }
  }

  /* Why section image: zoom reveal */
  @keyframes zoomReveal {
    from { opacity: 0; transform: scale(1.12); }
    to   { opacity: 1; transform: scale(1); }
  }

  /* Why text: slide from right */
  @keyframes slideFromRight {
    from { opacity: 0; transform: translateX(50px); }
    to   { opacity: 1; transform: translateX(0); }
  }

  /* Floating cloth bob (existing) */
  @keyframes float-bob {
    0%, 100% { transform: translateY(0px) rotate(0deg); }
    50%       { transform: translateY(-20px) rotate(2deg); }
  }
  @keyframes float-sway-left {
    0%, 100% { transform: translateX(0) rotate(-5deg); }
    50%       { transform: translateX(-30px) rotate(5deg); }
  }
  @keyframes float-sway-right {
    0%, 100% { transform: translateX(0) rotate(5deg); }
    50%       { transform: translateX(30px) rotate(-5deg); }
  }

  /* Pulse dot */
  @keyframes pulseDot {
    0%, 100% { box-shadow: 0 0 0 0 rgba(61,220,110,0.5); }
    50%       { box-shadow: 0 0 0 8px rgba(61,220,110,0); }
  }

  /* Footer fade up */
  @keyframes footerFade {
    from { opacity: 0; transform: translateY(20px); }
    to   { opacity: 1; transform: translateY(0); }
  }

  /* Shimmer on button hover */
  @keyframes shimmer {
    from { left: -100%; }
    to   { left: 150%; }
  }

  /* ══════════════════════════════════════════
     HERO
  ══════════════════════════════════════════ */
  .hero {
    position: relative;
    min-height: calc(100vh - 54px);
    overflow: hidden;
    display: flex; flex-direction: column; justify-content: center;
  }

  .hero-bg-image {
    position: absolute; inset: 0;
    background: #7a9ca0;
    z-index: 0;
  }
  .hero-bg-image img {
    width: 100%; height: 100%; object-fit: cover; display: block;
    filter: blur(4px);
    animation: zoomReveal 1.4s cubic-bezier(0.22, 1, 0.36, 1) both;
  }

  .hero-overlay {
    position: absolute; inset: 0;
    background: linear-gradient(to right, rgba(0,0,0,0.45) 40%, rgba(0,0,0,0.1) 100%);
    z-index: 1;
  }

  .hero-text-overlay {
    position: relative; z-index: 2;
    padding: 0px 50px 0;
    max-width: 550px;
    perspective: 600px;
  }

  .hero-text-overlay h1 {
    font-size: clamp(2.2rem, 5vw, 3.5rem);
    font-weight: 700; line-height: 1.25;
    color: var(--white);
    text-shadow: 0 2px 12px rgba(0,0,0,0.3);
    margin-bottom: 10px;
    animation: wordDrop 0.7s cubic-bezier(0.22, 1, 0.36, 1) 0.2s both;
  }

  .hero-text-overlay p {
    font-size: 1.1rem; color: rgba(255,255,255,0.88);
    line-height: 1.6; margin-bottom: 20px;
    text-shadow: 0 1px 6px rgba(0,0,0,0.25);
    animation: blurIn 0.8s ease 0.6s both;
  }

  .btn-book {
    display: inline-block; padding: 9px 26px;
    background: var(--green); color: var(--black);
    font-weight: 700; font-size: 0.82rem;
    border-radius: 6px; text-decoration: none; border: none;
    cursor: pointer; width: fit-content;
    position: relative; overflow: hidden;
    animation: elasticPop 0.7s cubic-bezier(0.34, 1.56, 0.64, 1) 1s both;
    transition: opacity 0.15s, transform 0.15s;
  }
  .btn-book:hover { opacity: 0.88; transform: translateY(-2px); }
  .btn-book::after {
    content: '';
    position: absolute;
    top: 0; left: -100%; width: 50%; height: 100%;
    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.35), transparent);
    transform: skewX(-15deg);
  }
  .btn-book:hover::after { animation: shimmer 0.5s ease forwards; }

  .hero-center-img {
    position: absolute; z-index: 2;
    top: 50%; right: 8%;
    transform: translateY(-50%);
    width: 590px; max-width: 52%;
    border-radius: 10px; overflow: hidden;
    box-shadow: 0 8px 40px rgba(0,0,0,0.35);
    background: #ccc;
    aspect-ratio: 16/9;
    animation: driftIn 0.9s cubic-bezier(0.22, 1, 0.36, 1) 0.4s both;
  }
  /* Switch to gentle float after drift-in */
  .hero-center-img.floated {
    animation: gentleFloat 5s ease-in-out infinite;
  }
  .hero-center-img img {
    width: 100%; height: 100%; object-fit: cover; display: block;
  }

  /* ══════════════════════════════════════════
     TAGLINE STRIP — scrolling marquee
  ══════════════════════════════════════════ */
  .tagline-strip {
    background: var(--black);
    padding: 28px 0;
    overflow: hidden;
    white-space: nowrap;
  }

  .tagline-marquee-track {
    display: inline-flex;
    gap: 0;
    animation: marqueeScroll 18s linear infinite;
    will-change: transform;
  }

  .tagline-marquee-track span {
    font-family: 'Bebas Neue', sans-serif;
    font-size: clamp(3.5rem, 10vw, 8rem);
    line-height: 1;
    color: var(--white);
    letter-spacing: 0.01em;
    padding: 0 48px;
  }

  .tagline-marquee-track span.dot {
    color: var(--green);
    padding: 0;
    font-size: clamp(2rem, 6vw, 5rem);
    align-self: center;
  }

  /* ══════════════════════════════════════════
     HOW IT WORKS
  ══════════════════════════════════════════ */
  .how-section {
    background: var(--black);
    padding: 0 40px 40px;
  }

  .how-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 0;
    border: 1px solid #222;
  }

  .how-step {
    padding: 28px 24px;
    border-right: 1px solid #222;
    display: flex; flex-direction: column; align-items: center;
    gap: 12px; text-align: center;
    position: relative;
    opacity: 0;
    transition: transform 0.2s, box-shadow 0.2s;
  }

  .how-step.animate-in {
    animation: cardFlipIn 0.6s cubic-bezier(0.22, 1, 0.36, 1) forwards;
  }
  .how-step:nth-child(1) { animation-delay: 0s !important; }
  .how-step:nth-child(3) { animation-delay: 0.15s !important; }
  .how-step:nth-child(5) { animation-delay: 0.30s !important; }
  .how-step:nth-child(7) { animation-delay: 0.45s !important; }

  .how-step:hover { background: #0f0f0f; }
  .how-step:last-child { border-right: none; }
  .how-step:not(:last-child)::after {
    content: '→';
    position: absolute; right: -14px; top: 36px;
    color: #444; font-size: 1rem; z-index: 2;
  }

  .how-circle {
    width: 64px; height: 64px; border-radius: 50%;
    background: #1a1a1a; border: 2px solid #333;
    display: grid; place-items: center;
    transition: border-color 0.3s, background 0.3s;
  }
  .how-step:hover .how-circle {
    border-color: var(--green);
    background: #0d2010;
  }
  .how-circle-inner {
    width: 38px; height: 38px; border-radius: 50%;
    background: #2a2a2a;
    transition: background 0.3s;
  }
  .how-step:hover .how-circle-inner { background: var(--green); }

  .how-step h3 { font-size: 0.82rem; font-weight: 600; color: var(--white); line-height: 1.3; }
  .how-step p  { font-size: 0.72rem; color: #666; line-height: 1.5; }

  /* ══════════════════════════════════════════
     FEATURE CARDS
  ══════════════════════════════════════════ */
  .features-section {
    background: var(--white);
    padding: 60px 40px;
    text-align: center;
    position: relative; overflow: hidden;
  }

  .features-section-heading {
    font-size: 1.8rem;
    font-weight: 600;
    line-height: 1.4;
    color: var(--black);
    margin-bottom: 48px;
    max-width: 800px;
    margin-left: auto;
    margin-right: auto;
    opacity: 0;
  }
  .features-section-heading.animate-in {
    animation: blurIn 0.8s ease forwards;
  }

  .features-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 32px;
  }

  .feat-card {
    background: #d9d9d9;
    border-radius: 20px;
    padding: 40px 32px;
    display: flex; flex-direction: column; align-items: center;
    text-align: center; gap: 20px;
    position: relative; z-index: 2;
    opacity: 0;
    transition: transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.25s;
  }
  .feat-card.animate-in {
    animation: scaleUp 0.65s cubic-bezier(0.22, 1, 0.36, 1) forwards;
  }
  .feat-card:nth-child(1) { animation-delay: 0s !important; }
  .feat-card:nth-child(2) { animation-delay: 0.12s !important; }
  .feat-card:nth-child(3) { animation-delay: 0.24s !important; }
  .feat-card:hover { transform: translateY(-6px) scale(1.01); box-shadow: 0 12px 32px rgba(0,0,0,0.14); }

  .feat-icon-wrap {
    width: 100px; height: 100px; border-radius: 50%;
    background: var(--white);
    display: grid; place-items: center;
    box-shadow: 0 2px 12px rgba(0,0,0,0.08);
    transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
  }
  .feat-card:hover .feat-icon-wrap { transform: rotate(8deg) scale(1.08); }
  .feat-icon-wrap svg { width: 50px; height: 50px; color: var(--black); }

  /* Icon spin-in after card animates */
  .feat-card.animate-in .feat-icon-wrap svg {
    animation: spinIn 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) 0.3s both;
  }

  .feat-card h3 { font-size: 1.25rem; font-weight: 700; color: var(--black); }
  .feat-card p  { font-size: 0.95rem; color: #333; line-height: 1.6; }

  /* Floating cloth */
  .floating-cloth {
    position: absolute;
    opacity: 0.9;
    pointer-events: none;
    filter: drop-shadow(0 4px 8px rgba(0,0,0,0.1));
    z-index: 1;
  }
  .cloth-1 { width: 320px; height: 400px; left: 2%; top: -5%;
    animation: float-bob 3.5s ease-in-out infinite, float-sway-left 4s ease-in-out infinite; }
  .cloth-2 { width: 280px; height: 360px; left: 8%; bottom: 35%;
    animation: float-bob 4.2s ease-in-out infinite, float-sway-left 5s ease-in-out infinite;
    animation-delay: 0.5s; }
  .cloth-3 { width: 360px; height: 420px; right: 3%; top: -2%;
    animation: float-bob 3.8s ease-in-out infinite, float-sway-right 4.5s ease-in-out infinite;
    animation-delay: 1s; }
  .cloth-4 { width: 300px; height: 380px; right: 8%; bottom: 32%;
    animation: float-bob 4s ease-in-out infinite, float-sway-right 5.5s ease-in-out infinite;
    animation-delay: 1.5s; }
  .floating-cloth img { width: 100%; height: 100%; object-fit: contain; }

  /* ══════════════════════════════════════════
     BOTTOM DARK
  ══════════════════════════════════════════ */
  .bottom-dark { background: var(--black); color: var(--white); }

  /* Bottom tagline: split animation */
  .tagline-bottom {
    padding: 40px 40px 28px;
    text-align: center;
    border-bottom: 1px solid #1a1a1a;
    overflow: hidden;
  }
  .tagline-bottom h2 {
    font-family: 'Bebas Neue', sans-serif;
    font-size: clamp(3rem, 9vw, 7.5rem);
    line-height: 1; letter-spacing: 0.01em;
    color: var(--white);
    opacity: 0;
  }
  .tagline-bottom h2.animate-in {
    animation: slideUpReveal 0.8s cubic-bezier(0.22, 1, 0.36, 1) forwards;
  }

  /* Step circles */
  .steps-circles {
    display: flex; justify-content: center; align-items: center;
    gap: 0; padding: 40px;
    border-bottom: 1px solid #1a1a1a;
  }

  .step-circle-wrap {
    display: flex; flex-direction: column; align-items: center; gap: 10px;
    flex: 1; text-align: center;
    opacity: 0;
  }
  .step-circle-wrap.animate-in {
    animation: bounceUp 0.7s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
  }
  .step-circle-wrap:nth-child(1) { animation-delay: 0s !important; }
  .step-circle-wrap:nth-child(2) { animation-delay: 0s !important; }
  .step-circle-wrap:nth-child(3) { animation-delay: 0.15s !important; }
  .step-circle-wrap:nth-child(4) { animation-delay: 0.15s !important; }
  .step-circle-wrap:nth-child(5) { animation-delay: 0.30s !important; }
  .step-circle-wrap:nth-child(6) { animation-delay: 0.30s !important; }
  .step-circle-wrap:nth-child(7) { animation-delay: 0.45s !important; }

  .step-circle {
    width: 80px; height: 80px; border-radius: 50%;
    background: #1c1c1c; border: 2px solid #333;
    display: grid; place-items: center;
    transition: border-color 0.3s, background 0.3s, transform 0.3s;
  }
  .step-circle-wrap:hover .step-circle {
    border-color: var(--green);
    background: #0d2010;
    transform: scale(1.1);
  }
  /* Pulsing dot on active circle */
  .step-circle-wrap:hover .step-circle::before {
    content: '';
    position: absolute;
    width: 80px; height: 80px;
    border-radius: 50%;
    border: 2px solid var(--green);
    animation: pulseDot 1s ease-out;
  }
  .step-circle { position: relative; }

  .step-circle svg { width: 32px; height: 32px; stroke: #aaa; fill: none; stroke-width: 1.5;
    transition: stroke 0.3s; }
  .step-circle-wrap:hover .step-circle svg { stroke: var(--green); }

  .step-arrow { font-size: 1.2rem; color: #333; padding: 0 8px; margin-bottom: 36px; }

  .step-circle-wrap h4 { font-size: 0.78rem; font-weight: 600; color: var(--white); }
  .step-circle-wrap p  { font-size: 0.68rem; color: #666; line-height: 1.5; max-width: 110px; }

  /* WHY CHOOSE */
  .why-section {
    display: grid; grid-template-columns: 1fr 1.4fr;
    gap: 0; align-items: center;
  }

  .why-image {
    aspect-ratio: 4/3; background: #1a1a1a;
    position: relative; overflow: hidden;
    opacity: 0;
  }
  .why-image.animate-in {
    animation: zoomReveal 0.9s cubic-bezier(0.22, 1, 0.36, 1) forwards;
  }
  .why-image img { width: 100%; height: 100%; object-fit: cover; }
  .why-image .hero-ph { color: #333; }

  .why-text { padding: 48px 44px; opacity: 0; }
  .why-text.animate-in {
    animation: slideFromRight 0.8s cubic-bezier(0.22, 1, 0.36, 1) 0.2s forwards;
  }
  .why-text h2 { font-size: 1.5rem; font-weight: 700; line-height: 1.3; margin-bottom: 16px; }
  .why-text p  { font-size: 0.82rem; color: #888; line-height: 1.8; }

  /* FOOTER */
  .zl-footer {
    background: #050505; color: #444;
    text-align: center; padding: 20px;
    font-size: 0.75rem;
    border-top: 1px solid #111;
    animation: footerFade 0.6s ease 0.3s both;
  }

  /* ══════════════════════════════════════════
     RESPONSIVE
  ══════════════════════════════════════════ */
  @media (max-width: 860px) {
    .hero-center-img { width: 260px; right: 4%; }
    .how-grid { grid-template-columns: 1fr 1fr; }
    .how-step:nth-child(2) { border-right: none; }
    .how-step:nth-child(2)::after { display: none; }
    .how-step { border-top: 1px solid #222; }
    .features-grid { grid-template-columns: 1fr; }
    .steps-circles { flex-wrap: wrap; gap: 20px; }
    .why-section { grid-template-columns: 1fr; }
    .why-image { aspect-ratio: 16/9; }
  }
  @media (max-width: 768px) {
    .nav-links { display: none; }
    .hero { min-height: 60vw; }
    .hero-center-img { width: 180px; right: 3%; }
    .hero-text-overlay { padding: 28px 20px 0; }
    .hero-text-overlay h1 { font-size: 1.4rem; }
    .how-grid { grid-template-columns: 1fr 1fr; }
    .how-step:nth-child(2) { border-right: none; }
    .how-step:nth-child(2)::after { display: none; }
    .features-section { padding: 40px 16px; }
    .features-grid { grid-template-columns: 1fr; gap: 20px; }
    .features-section-heading { font-size: 1.4rem; margin-bottom: 32px; }
    .steps-circles { flex-wrap: wrap; gap: 16px; padding: 24px 16px; }
    .step-arrow { display: none; }
    .step-circle-wrap { flex: 0 0 calc(50% - 8px); }
    .why-section { grid-template-columns: 1fr; }
    .why-image { aspect-ratio: 16/9; }
    .why-text { padding: 28px 20px; }
    .tagline-bottom { padding: 24px 16px 20px; }
    .tagline-bottom h2 { font-size: 2.5rem; }
  }
  @media (max-width: 600px) {
    .hero-center-img { display: none; }
    .tagline-strip, .tagline-bottom, .how-section,
    .features-section, .steps-circles, .why-text { padding-left: 20px; padding-right: 20px; }
    .hero-text-overlay { padding: 32px 20px; }
    .nav-links { display: none; }
    .cloth-1, .cloth-2, .cloth-3, .cloth-4 { display: none; }
  }
  @media (max-width: 480px) {
    .how-grid { grid-template-columns: 1fr; }
    .how-step::after { display: none; }
    .step-circle-wrap { flex: 0 0 100%; }
    .hero-center-img { display: none; }
    .hero-text-overlay h1 { font-size: 1.2rem; }
  }
`;

export default function LandingPage() {
  const navigate = useNavigate();
  const { user, loading } = useContext(AuthContext);
  const [firstName, setFirstName] = useState("User");
  const [heroImgFloated, setHeroImgFloated] = useState(false);

  // Switch hero image to gentle float after drift-in completes
  useEffect(() => {
    const t = setTimeout(() => setHeroImgFloated(true), 1400);
    return () => clearTimeout(t);
  }, []);

  // InView refs for scroll-triggered sections
  const [howRef,      howInView]      = useInView(0.1);
  const [headingRef,  headingInView]  = useInView(0.2);
  const [cardsRef,    cardsInView]    = useInView(0.1);
  const [tagBotRef,   tagBotInView]   = useInView(0.3);
  const [stepsRef,    stepsInView]    = useInView(0.1);
  const [whyRef,      whyInView]      = useInView(0.15);

  // Auto-redirect staff and admin users
  useEffect(() => {
    if (loading || !user) return;
    const checkUserRole = async () => {
      try {
        const userDoc = await getDoc(doc(db, "users", user.uid));
        if (userDoc.exists()) {
          const userData = userDoc.data();
          if (userData.firstName) setFirstName(userData.firstName);
          if (userData.role === "staff")      navigate("/staff");
          else if (userData.role === "admin") navigate("/admin");
        }
      } catch (error) {
        console.error("Error checking user role:", error);
      }
    };
    checkUserRole();
  }, [user, loading, navigate]);

  const handleBookClick = () => {
    navigate(user ? '/machines' : '/login');
  };

  return (
    <>
      <style>{styles}</style>
      <Header />

      {/* ── HERO ── */}
      <section className="hero">
        <div className="hero-bg-image">
          <img src="/8k.jpeg" alt="Girl with laundry" />
        </div>
        <div className="hero-overlay" />
        <div className="hero-text-overlay">
          <h1>Welcome, {firstName}!</h1>
          <p>A convenient laundry booking and tracking system designed for efficiency and ease of use.</p>
          <button className="btn-book" onClick={handleBookClick}>Book now!</button>
        </div>
        <div className={`hero-center-img${heroImgFloated ? " floated" : ""}`}>
          <img src="/8k2.jpeg" alt="Girl by machine" />
        </div>
      </section>

      {/* ── TAGLINE MARQUEE ── */}
      <div className="tagline-strip">
        <div className="tagline-marquee-track">
          <span>Fast</span><span className="dot">·</span>
          <span>Simple</span><span className="dot">·</span>
          <span>Fresh</span><span className="dot">·</span>
          <span>ZLaundry</span><span className="dot">·</span>
          <span>Fast</span><span className="dot">·</span>
          <span>Simple</span><span className="dot">·</span>
          <span>Fresh</span><span className="dot">·</span>
          <span>ZLaundry</span><span className="dot">·</span>
          {/* duplicate for seamless loop */}
          <span>Fast</span><span className="dot">·</span>
          <span>Simple</span><span className="dot">·</span>
          <span>Fresh</span><span className="dot">·</span>
          <span>ZLaundry</span><span className="dot">·</span>
          <span>Fast</span><span className="dot">·</span>
          <span>Simple</span><span className="dot">·</span>
          <span>Fresh</span><span className="dot">·</span>
          <span>ZLaundry</span><span className="dot">·</span>
        </div>
      </div>

      {/* ── HOW IT WORKS ── */}
      <section className="how-section" ref={howRef}>
        <div className="how-grid">
          {[
            { title: "Schedule", desc: "Choose your preferred time slot easily." },
            { title: "Drop Off",  desc: "Bring your laundry or request a pickup." },
            { title: "We Wash",   desc: "Professional cleaning with care." },
            { title: "Collect",   desc: "Pick up or get it delivered to you." },
          ].map((step, i) => (
            <div
              key={i}
              className={`how-step${howInView ? " animate-in" : ""}`}
              style={howInView ? { animationDelay: `${i * 0.15}s` } : {}}
            >
              <div className="how-circle"><div className="how-circle-inner" /></div>
              <h3>{step.title}</h3>
              <p>{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── FEATURE CARDS ── */}
      <section className="features-section">
        <h2
          ref={headingRef}
          className={`features-section-heading${headingInView ? " animate-in" : ""}`}
        >
          A convenient laundry booking and tracking system designed for efficiency and ease of use.
        </h2>

        <div className="features-grid" ref={cardsRef}>
          {[
            {
              icon: (
                <svg viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeWidth="1.5">
                  <rect x="5" y="2" width="14" height="20" rx="2" />
                  <circle cx="12" cy="15" r="3" />
                  <line x1="12" y1="6" x2="12" y2="6" strokeLinecap="round" strokeWidth="2" />
                </svg>
              ),
              title: "Book Laundry",
              desc: "Schedule your laundry service in just a few steps.",
            },
            {
              icon: (
                <svg viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeWidth="1.5">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 6v6l4 2" />
                </svg>
              ),
              title: "Pickup & Delivery",
              desc: "Get notified when your laundry is ready or on the way.",
            },
            {
              icon: (
                <svg viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeWidth="1.5">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 7v5l3 3" />
                </svg>
              ),
              title: "Real-Time Tracker",
              desc: "Monitor remaining time and laundry status until it's ready.",
            },
          ].map((card, i) => (
            <div
              key={i}
              className={`feat-card${cardsInView ? " animate-in" : ""}`}
              style={cardsInView ? { animationDelay: `${i * 0.12}s` } : {}}
            >
              <div className="feat-icon-wrap">{card.icon}</div>
              <h3>{card.title}</h3>
              <p>{card.desc}</p>
            </div>
          ))}
        </div>

        {/* Floating Clothes */}
        <div className="floating-cloth cloth-1"><img src="/cloth1.png" alt="" /></div>
        <div className="floating-cloth cloth-2"><img src="/cloth2.png" alt="" /></div>
        <div className="floating-cloth cloth-3"><img src="/Cloth3.png" alt="" /></div>
        <div className="floating-cloth cloth-4"><img src="/cloth4.png" alt="" /></div>
      </section>

      {/* ── BOTTOM DARK ── */}
      <div className="bottom-dark">

        <div className="tagline-bottom" ref={tagBotRef}>
          <h2 className={tagBotInView ? "animate-in" : ""}>Fast. Simple. Fresh.</h2>
        </div>

        <div className="steps-circles" ref={stepsRef}>
          {[
            {
              icon: <svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4" /><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" /></svg>,
              title: "Create an Account",
              desc: "Users register with their info to start using the app.",
            },
            null, // arrow
            {
              icon: <svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="2" /><path d="M8 2v4M16 2v4M4 10h16" /></svg>,
              title: "Book Laundry",
              desc: "Users select service type, detergent, and schedule a wash.",
            },
            null,
            {
              icon: <svg viewBox="0 0 24 24"><polyline points="22 7 13 16 9 12 2 18" /><polyline points="16 7 22 7 22 13" /></svg>,
              title: "Track Progress",
              desc: "Users monitor the status of their laundry in real-time.",
            },
            null,
            {
              icon: <svg viewBox="0 0 24 24"><rect x="2" y="7" width="20" height="14" rx="2" /><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" /><circle cx="12" cy="14" r="2" /></svg>,
              title: "Pickup / Delivery",
              desc: "Users choose to have laundry picked up or delivered once done.",
            },
          ].map((item, i) =>
            item === null ? (
              <div key={i} className="step-arrow">→</div>
            ) : (
              <div
                key={i}
                className={`step-circle-wrap${stepsInView ? " animate-in" : ""}`}
                style={stepsInView ? { animationDelay: `${Math.floor(i / 2) * 0.15}s` } : {}}
              >
                <div className="step-circle">{item.icon}</div>
                <h4>{item.title}</h4>
                <p>{item.desc}</p>
              </div>
            )
          )}
        </div>

        {/* WHY CHOOSE */}
        <div className="why-section" ref={whyRef}>
          <div className={`why-image${whyInView ? " animate-in" : ""}`}>
            <img src="/Laundry.jpg" alt="Smart Laundry Service" />
          </div>
          <div className={`why-text${whyInView ? " animate-in" : ""}`}>
            <h2>Why Choose ZLaundry?</h2>
            <p>ZLaundry is designed to make laundry day effortless. With our intuitive app, you can schedule your laundry, choose your preferred detergent, and track your order in real-time. Once your clothes are clean, you can choose to pick them up yourself or have them delivered straight to your doorstep, saving you time and hassle. Whether you're busy with work, school, or other commitments, Smart Laundry ensures your laundry is handled efficiently and reliably, so you can focus on what really matters.</p>
          </div>
        </div>
      </div>

      {/* ── FOOTER ── */}
      <footer className="zl-footer">
        &copy; 2026 Smart Laundry. All rights reserved.
      </footer>
    </>
  );
}