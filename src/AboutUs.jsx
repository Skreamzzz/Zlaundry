import { useState, useEffect, useRef } from "react";
import Header from "./Header";

/* ─── InView hook ─── */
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

/* ─── Floating Reviews ─── */
const REVIEWS = [
  { name: "Carla M.",  text: "My whites have never looked this bright! ✨", avatar: "CM" },
  { name: "James T.",  text: "Picked up same-day. Absolutely love it! 🚀",  avatar: "JT" },
  { name: "Sofia R.",  text: "Booking took 30 seconds. So easy!",            avatar: "SR" },
  { name: "Miguel A.", text: "They even folded everything perfectly 💙",     avatar: "MA" },
  { name: "Priya K.",  text: "Never going back to doing laundry myself 😂",  avatar: "PK" },
  { name: "Daniel W.", text: "Best service in the city, hands down.",        avatar: "DW" },
  { name: "Aisha B.",  text: "My work shirts come back crisp every time!",   avatar: "AB" },
  { name: "Leo C.",    text: "Fast, clean, and super affordable. 10/10 ⭐",  avatar: "LC" },
];

function Bubble({ review, style }) {
  return (
    <div style={{
      position: "absolute",
      background: "#fff",
      border: "1px solid #222",
      borderRadius: "14px",
      padding: "10px 14px",
      boxShadow: "0 4px 20px rgba(0,0,0,0.25)",
      display: "flex",
      alignItems: "center",
      gap: "10px",
      maxWidth: "220px",
      minWidth: "170px",
      pointerEvents: "none",
      ...style,
    }}>
      <div style={{
        width: 34, height: 34, borderRadius: "50%",
        background: "#0a0a0a", color: "#3ddc6e",
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: 11, fontWeight: 700, flexShrink: 0,
        fontFamily: "'DM Sans', sans-serif",
        letterSpacing: "0.04em",
      }}>
        {review.avatar}
      </div>
      <div>
        <p style={{ margin: 0, fontSize: 11, fontWeight: 700, color: "#0a0a0a", fontFamily: "'DM Sans', sans-serif" }}>{review.name}</p>
        <p style={{ margin: 0, fontSize: 11, color: "#555", lineHeight: 1.4, marginTop: 2, fontFamily: "'DM Sans', sans-serif" }}>{review.text}</p>
      </div>
    </div>
  );
}

function FloatingReviews() {
  const [positions, setPositions] = useState(() =>
    REVIEWS.map((_, i) => ({
      x: 8 + (i % 4) * 23,
      y: 8 + Math.floor(i / 4) * 44,
      vx: (Math.random() - 0.5) * 0.14,
      vy: (Math.random() - 0.5) * 0.14,
    }))
  );
  const frameRef = useRef();

  useEffect(() => {
    const animate = () => {
      setPositions(prev => prev.map(p => {
        let nx = p.x + p.vx, ny = p.y + p.vy;
        let nvx = p.vx, nvy = p.vy;
        if (nx < 0 || nx > 72) nvx = -nvx;
        if (ny < 0 || ny > 70) nvy = -nvy;
        return { x: nx, y: ny, vx: nvx, vy: nvy };
      }));
      frameRef.current = requestAnimationFrame(animate);
    };
    frameRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frameRef.current);
  }, []);

  return (
    <div style={{
      position: "relative", width: "100%", height: 340,
      overflow: "hidden", borderRadius: 20,
      background: "#0a0a0a",
      border: "1px solid #1a1a1a",
    }}>
      {/* subtle grid */}
      {[...Array(6)].map((_, i) => (
        <div key={i} style={{
          position: "absolute",
          left: `${(i + 1) * 14}%`, top: 0, bottom: 0,
          width: 1, background: "rgba(255,255,255,0.03)",
        }} />
      ))}
      {REVIEWS.map((review, i) => (
        <Bubble key={i} review={review} style={{
          left: `${positions[i].x}%`,
          top: `${positions[i].y}%`,
          transition: "left 0.8s linear, top 0.8s linear",
        }} />
      ))}
    </div>
  );
}

/* ─── Stat counter ─── */
function StatCard({ value, label, delay, inView }) {
  const [count, setCount] = useState(0);
  const target = parseInt(value.replace(/\D/g, ""), 10);
  const suffix = value.replace(/[0-9]/g, "");

  useEffect(() => {
    if (!inView) return;
    let start = 0;
    const step = Math.ceil(target / 40);
    const timer = setInterval(() => {
      start += step;
      if (start >= target) { setCount(target); clearInterval(timer); }
      else setCount(start);
    }, 30);
    return () => clearInterval(timer);
  }, [inView, target]);

  return (
    <div style={{
      textAlign: "center",
      opacity: inView ? 1 : 0,
      transform: inView ? "translateY(0)" : "translateY(24px)",
      transition: `opacity 0.6s ${delay}ms ease, transform 0.6s ${delay}ms ease`,
    }}>
      <p style={{
        margin: 0,
        fontFamily: "'Bebas Neue', sans-serif",
        fontSize: "clamp(2.8rem, 5vw, 4rem)",
        color: "#3ddc6e",
        lineHeight: 1,
        letterSpacing: "0.02em",
      }}>
        {count}{suffix}
      </p>
      <p style={{ margin: "6px 0 0", fontSize: "0.8rem", color: "#888", fontWeight: 500, letterSpacing: "0.06em", textTransform: "uppercase" }}>
        {label}
      </p>
    </div>
  );
}

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@300;400;500;600;700&display=swap');

  :root {
    --black: #0a0a0a;
    --white: #ffffff;
    --off-white: #f4f4f4;
    --green: #3ddc6e;
    --border: #e0e0e0;
    --border-dark: #222;
    --muted: #666;
  }

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  html { scroll-behavior: smooth; }

  body {
    font-family: 'DM Sans', sans-serif;
    background: var(--white);
    color: var(--black);
    overflow-x: hidden;
  }

  /* ══════ KEYFRAMES ══════ */

  @keyframes blurIn {
    from { opacity: 0; filter: blur(8px); transform: translateY(10px); }
    to   { opacity: 1; filter: blur(0);   transform: translateY(0); }
  }

  @keyframes wordDrop {
    from { opacity: 0; transform: translateY(-24px) rotateX(40deg); }
    to   { opacity: 1; transform: translateY(0) rotateX(0deg); }
  }

  @keyframes elasticPop {
    0%   { opacity: 0; transform: scale(0.5); }
    60%  { transform: scale(1.08); }
    80%  { transform: scale(0.97); }
    100% { opacity: 1; transform: scale(1); }
  }

  @keyframes slideUpReveal {
    from { opacity: 0; transform: translateY(50px); }
    to   { opacity: 1; transform: translateY(0); }
  }

  @keyframes scaleUp {
    from { opacity: 0; transform: translateY(40px) scale(0.92); }
    to   { opacity: 1; transform: translateY(0) scale(1); }
  }

  @keyframes slideFromLeft {
    from { opacity: 0; transform: translateX(-40px); }
    to   { opacity: 1; transform: translateX(0); }
  }

  @keyframes slideFromRight {
    from { opacity: 0; transform: translateX(40px); }
    to   { opacity: 1; transform: translateX(0); }
  }

  @keyframes zoomReveal {
    from { opacity: 0; transform: scale(1.1); }
    to   { opacity: 1; transform: scale(1); }
  }

  @keyframes bounceUp {
    0%   { opacity: 0; transform: translateY(36px) scale(0.8); }
    60%  { transform: translateY(-6px) scale(1.04); }
    100% { opacity: 1; transform: translateY(0) scale(1); }
  }

  @keyframes marqueeScroll {
    from { transform: translateX(0); }
    to   { transform: translateX(-50%); }
  }

  @keyframes spinRing {
    from { transform: rotate(0deg); }
    to   { transform: rotate(360deg); }
  }

  @keyframes floatDot {
    0%, 100% { transform: translateY(0) scale(1); opacity: 0.15; }
    50%       { transform: translateY(-14px) scale(1.2); opacity: 0.3; }
  }

  @keyframes pulseDot {
    0%, 100% { box-shadow: 0 0 0 0 rgba(61,220,110,0.5); }
    50%       { box-shadow: 0 0 0 8px rgba(61,220,110,0); }
  }

  @keyframes shimmer {
    from { left: -100%; }
    to   { left: 150%; }
  }

  /* ══════ HERO ══════ */
  .au-hero {
    position: relative;
    background: var(--black);
    padding: 100px 40px 80px;
    text-align: center;
    overflow: hidden;
  }

  .au-hero-ring {
    position: absolute;
    border-radius: 50%;
    border: 1px solid rgba(255,255,255,0.06);
    animation: spinRing 20s linear infinite;
  }
  .au-hero-ring.r1 { width: 500px; height: 500px; top: -200px; right: -150px; }
  .au-hero-ring.r2 { width: 320px; height: 320px; bottom: -120px; left: -80px; animation-direction: reverse; animation-duration: 14s; }

  .au-hero-dot {
    position: absolute;
    border-radius: 50%;
    background: var(--green);
  }

  .au-hero-badge {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    background: rgba(255,255,255,0.08);
    border: 1px solid rgba(255,255,255,0.14);
    border-radius: 100px;
    padding: 6px 16px;
    margin-bottom: 28px;
    font-size: 0.75rem;
    font-weight: 600;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: #fff;
    animation: blurIn 0.6s ease 0.1s both;
  }

  .au-hero-badge .dot {
    width: 7px; height: 7px;
    border-radius: 50%;
    background: var(--green);
    animation: pulseDot 2s ease-in-out infinite;
  }

  .au-hero h1 {
    font-family: 'Bebas Neue', sans-serif;
    font-size: clamp(3.5rem, 9vw, 8rem);
    line-height: 0.95;
    letter-spacing: 0.03em;
    color: var(--white);
    margin-bottom: 24px;
    animation: wordDrop 0.7s cubic-bezier(0.22,1,0.36,1) 0.25s both;
  }

  .au-hero h1 span {
    color: var(--green);
    display: block;
  }

  .au-hero p {
    font-size: 1.05rem;
    color: rgba(255,255,255,0.7);
    max-width: 520px;
    margin: 0 auto 36px;
    line-height: 1.75;
    animation: blurIn 0.7s ease 0.55s both;
  }

  /* wave bars */
  .au-wave-bars {
    display: flex;
    gap: 5px;
    justify-content: center;
    animation: blurIn 0.6s ease 0.8s both;
    opacity: 0.45;
  }

  .au-wave-bar {
    width: 4px;
    background: var(--green);
    border-radius: 4px;
  }

  @keyframes wavebar {
    0%, 100% { transform: scaleY(1); }
    50%       { transform: scaleY(1.5); }
  }

  /* ══════ MARQUEE ══════ */
  .au-marquee-strip {
    background: var(--green);
    padding: 16px 0;
    overflow: hidden;
    white-space: nowrap;
  }

  .au-marquee-track {
    display: inline-flex;
    animation: marqueeScroll 16s linear infinite;
  }

  .au-marquee-track span {
    font-family: 'Bebas Neue', sans-serif;
    font-size: 1.6rem;
    color: var(--black);
    letter-spacing: 0.05em;
    padding: 0 28px;
  }

  .au-marquee-track span.dot {
    color: rgba(0,0,0,0.35);
    padding: 0;
    font-size: 1.2rem;
    align-self: center;
  }

  /* ══════ STATS STRIP ══════ */
  .au-stats {
    background: var(--white);
    padding: 56px 40px;
    border-bottom: 1px solid var(--border);
  }

  .au-stats-grid {
    max-width: 900px;
    margin: 0 auto;
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
    gap: 40px;
  }

  /* ══════ SECTION WRAPPER ══════ */
  .au-section {
    padding: 80px 40px;
  }

  .au-section.dark {
    background: var(--black);
    color: var(--white);
  }

  .au-section.off {
    background: var(--off-white);
  }

  .au-inner {
    max-width: 1100px;
    margin: 0 auto;
  }

  /* ══════ SECTION HEADING ══════ */
  .au-heading {
    text-align: center;
    margin-bottom: 56px;
  }

  .au-eyebrow {
    display: inline-block;
    font-size: 0.7rem;
    font-weight: 700;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--green);
    background: rgba(61,220,110,0.1);
    border: 1px solid rgba(61,220,110,0.25);
    border-radius: 100px;
    padding: 5px 14px;
    margin-bottom: 14px;
  }

  .au-section.dark .au-eyebrow {
    background: rgba(61,220,110,0.15);
    border-color: rgba(61,220,110,0.3);
  }

  .au-heading h2 {
    font-family: 'Bebas Neue', sans-serif;
    font-size: clamp(2.4rem, 5vw, 4rem);
    letter-spacing: 0.03em;
    line-height: 1;
    color: var(--black);
    margin-bottom: 14px;
  }

  .au-section.dark .au-heading h2 { color: var(--white); }

  .au-heading p {
    font-size: 0.95rem;
    color: var(--muted);
    max-width: 520px;
    margin: 0 auto;
    line-height: 1.75;
  }

  .au-section.dark .au-heading p { color: #888; }

  /* ══════ MISSION / VISION CARDS ══════ */
  .au-mv-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
    gap: 24px;
  }

  .au-mv-card {
    background: var(--white);
    border: 1px solid var(--border);
    border-radius: 20px;
    padding: 36px 32px;
    transition: transform 0.25s ease, box-shadow 0.25s ease;
  }

  .au-mv-card:hover {
    transform: translateY(-5px);
    box-shadow: 0 12px 32px rgba(0,0,0,0.09);
  }

  .au-mv-card.dark-card {
    background: #111;
    border-color: #222;
  }
  .au-mv-card.dark-card h3 { color: var(--white); }
  .au-mv-card.dark-card p  { color: #888; }

  .au-mv-icon {
    width: 54px; height: 54px;
    border-radius: 14px;
    background: rgba(61,220,110,0.1);
    display: flex; align-items: center; justify-content: center;
    font-size: 24px;
    margin-bottom: 20px;
    border: 1px solid rgba(61,220,110,0.2);
  }

  .au-mv-card h3 {
    font-family: 'Bebas Neue', sans-serif;
    font-size: 1.6rem;
    letter-spacing: 0.04em;
    color: var(--black);
    margin-bottom: 10px;
  }

  .au-mv-card p {
    font-size: 0.88rem;
    color: var(--muted);
    line-height: 1.75;
  }

  /* ══════ WHY GRID ══════ */
  .au-why-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
    gap: 0;
    border: 1px solid #1e1e1e;
  }

  .au-why-item {
    padding: 32px 28px;
    border-right: 1px solid #1e1e1e;
    border-bottom: 1px solid #1e1e1e;
    display: flex;
    flex-direction: column;
    gap: 10px;
    transition: background 0.2s;
  }

  .au-why-item:hover { background: #0f0f0f; }

  .au-why-num {
    font-family: 'Bebas Neue', sans-serif;
    font-size: 3rem;
    color: rgba(61,220,110,0.25);
    line-height: 1;
    letter-spacing: 0.03em;
    transition: color 0.2s;
  }
  .au-why-item:hover .au-why-num { color: var(--green); }

  .au-why-item h3 {
    font-size: 0.95rem;
    font-weight: 700;
    color: var(--white);
    line-height: 1.3;
  }

  .au-why-item p {
    font-size: 0.8rem;
    color: #666;
    line-height: 1.7;
  }

  /* ══════ VALUES CARDS ══════ */
  .au-values-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: 20px;
  }

  .au-value-card {
    background: #fff;
    border: 1.5px solid var(--border);
    border-radius: 20px;
    padding: 28px 24px;
    display: flex;
    flex-direction: column;
    gap: 12px;
    transition: border-color 0.2s, transform 0.2s, box-shadow 0.2s;
  }

  .au-value-card:hover {
    border-color: var(--green);
    transform: translateY(-4px);
    box-shadow: 0 8px 24px rgba(61,220,110,0.1);
  }

  .au-value-icon {
    width: 50px; height: 50px;
    background: rgba(61,220,110,0.08);
    border-radius: 12px;
    display: flex; align-items: center; justify-content: center;
    font-size: 22px;
    border: 1px solid rgba(61,220,110,0.15);
  }

  .au-value-card h3 {
    font-size: 0.95rem;
    font-weight: 700;
    color: var(--black);
  }

  .au-value-card p {
    font-size: 0.83rem;
    color: var(--muted);
    line-height: 1.65;
  }

  /* ══════ REVIEWS ══════ */
  .au-reviews-section {
    background: var(--off-white);
    padding: 80px 40px;
  }

  /* ══════ CTA ══════ */
  .au-cta {
    background: var(--black);
    padding: 80px 40px;
    text-align: center;
    position: relative;
    overflow: hidden;
  }

  .au-cta-ring {
    position: absolute;
    border-radius: 50%;
    border: 1px solid rgba(61,220,110,0.08);
  }
  .au-cta-ring.r1 { width: 400px; height: 400px; top: -160px; right: -120px; animation: spinRing 22s linear infinite; }
  .au-cta-ring.r2 { width: 260px; height: 260px; bottom: -100px; left: -60px; animation: spinRing 16s linear infinite reverse; }

  .au-cta-eyebrow {
    font-size: 0.7rem;
    font-weight: 700;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--green);
    display: block;
    margin-bottom: 14px;
    animation: blurIn 0.5s ease both;
  }

  .au-cta h2 {
    font-family: 'Bebas Neue', sans-serif;
    font-size: clamp(2.8rem, 6vw, 6rem);
    letter-spacing: 0.03em;
    line-height: 0.95;
    color: var(--white);
    margin-bottom: 16px;
  }

  .au-cta p {
    font-size: 0.95rem;
    color: rgba(255,255,255,0.65);
    max-width: 460px;
    margin: 0 auto 32px;
    line-height: 1.75;
  }

  .au-cta-btn {
    display: inline-block;
    padding: 12px 32px;
    background: var(--green);
    color: var(--black);
    font-weight: 700;
    font-size: 0.88rem;
    border-radius: 8px;
    border: none;
    cursor: pointer;
    position: relative;
    overflow: hidden;
    letter-spacing: 0.03em;
    transition: opacity 0.15s, transform 0.15s;
    font-family: 'DM Sans', sans-serif;
  }

  .au-cta-btn:hover { opacity: 0.88; transform: translateY(-2px); }
  .au-cta-btn::after {
    content: '';
    position: absolute;
    top: 0; left: -100%; width: 50%; height: 100%;
    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent);
    transform: skewX(-15deg);
  }
  .au-cta-btn:hover::after { animation: shimmer 0.5s ease forwards; }

  /* ══════ FOOTER ══════ */
  .au-footer {
    background: #050505;
    padding: 20px;
    text-align: center;
    font-size: 0.75rem;
    color: #444;
    border-top: 1px solid #111;
  }

  /* ══════ RESPONSIVE ══════ */
  @media (max-width: 768px) {
    .au-section { padding: 56px 20px; }
    .au-hero { padding: 80px 20px 60px; }
    .au-stats { padding: 40px 20px; }
    .au-why-grid { grid-template-columns: 1fr; }
    .au-why-item { border-right: none; }
    .au-reviews-section { padding: 56px 20px; }
    .au-cta { padding: 60px 20px; }
  }
`;

/* ─── Animated section heading ─── */
function AuHeading({ eyebrow, title, sub }) {
  const [ref, inView] = useInView(0.2);
  return (
    <div
      ref={ref}
      className="au-heading"
      style={{
        opacity: inView ? 1 : 0,
        transform: inView ? "translateY(0)" : "translateY(24px)",
        transition: "opacity 0.6s ease, transform 0.6s ease",
      }}
    >
      <span className="au-eyebrow">{eyebrow}</span>
      <h2>{title}</h2>
      {sub && <p>{sub}</p>}
    </div>
  );
}

export default function AboutUs() {
  /* ── InView refs ── */
  const [statsRef,   statsInView]   = useInView(0.2);
  const [mvRef,      mvInView]      = useInView(0.1);
  const [whyRef,     whyInView]     = useInView(0.1);
  const [valuesRef,  valuesInView]  = useInView(0.1);
  const [ctaRef,     ctaInView]     = useInView(0.3);

  return (
    <>
      <style>{styles}</style>
      <Header />

      {/* ══════ HERO ══════ */}
      <section className="au-hero">
        {/* spinning rings */}
        <div className="au-hero-ring r1" />
        <div className="au-hero-ring r2" />

        {/* floating green dots */}
        {[
          { s: 8,  l: "12%", t: "20%", d: "0s" },
          { s: 5,  l: "28%", t: "70%", d: "0.4s" },
          { s: 10, l: "72%", t: "15%", d: "0.8s" },
          { s: 6,  l: "85%", t: "65%", d: "1.2s" },
          { s: 4,  l: "55%", t: "80%", d: "0.6s" },
        ].map((dot, i) => (
          <div key={i} className="au-hero-dot" style={{
            width: dot.s, height: dot.s,
            left: dot.l, top: dot.t,
            animation: `floatDot ${3 + i * 0.5}s ease-in-out ${dot.d} infinite`,
          }} />
        ))}

        <div style={{ position: "relative", zIndex: 2 }}>
          <div className="au-hero-badge">
            <span className="dot" />
            About ZLaundry
          </div>

          <h1>
            Clean Clothes.
            <span>Zero Effort.</span>
          </h1>

          <p>
            We're on a mission to take the chore out of laundry — so you can
            focus on things that actually matter.
          </p>

          {/* wave bars */}
          <div className="au-wave-bars">
            {[1, 1.6, 0.8, 1.4, 1, 1.7, 0.9, 1.3, 0.7].map((h, i) => (
              <div key={i} className="au-wave-bar" style={{
                height: `${20 * h}px`,
                animation: `wavebar ${0.9 + i * 0.11}s ease-in-out ${i * 0.08}s infinite`,
              }} />
            ))}
          </div>
        </div>
      </section>

      {/* ══════ MARQUEE STRIP ══════ */}
      <div className="au-marquee-strip">
        <div className="au-marquee-track">
          {["Fast", "·", "Simple", "·", "Fresh", "·", "ZLaundry", "·",
            "Fast", "·", "Simple", "·", "Fresh", "·", "ZLaundry", "·",
            "Fast", "·", "Simple", "·", "Fresh", "·", "ZLaundry", "·",
            "Fast", "·", "Simple", "·", "Fresh", "·", "ZLaundry", "·",
          ].map((word, i) => (
            <span key={i} className={word === "·" ? "dot" : ""}>{word}</span>
          ))}
        </div>
      </div>

      {/* ══════ STATS ══════ */}
      <section className="au-stats">
        <div className="au-stats-grid" ref={statsRef}>
          {[
            { value: "1000+", label: "Happy Customers",   delay: 0 },
            { value: "1+",     label: "Years of Service",  delay: 100 },
            { value: "98%",    label: "Satisfaction Rate", delay: 200 },
            { value: "24Hr",   label: "Turnaround Time",   delay: 300 },
          ].map((s, i) => (
            <StatCard key={i} {...s} inView={statsInView} />
          ))}
        </div>
      </section>

      {/* ══════ MISSION & VISION ══════ */}
      <section className="au-section off">
        <div className="au-inner">
          <AuHeading
            eyebrow="Our Purpose"
            title="Mission & Vision"
            sub="Everything we do is guided by a simple belief — clean laundry shouldn't be a burden."
          />
          <div className="au-mv-grid" ref={mvRef}>
            {[
              {
                icon: "🎯",
                title: "Our Mission",
                body: "To make professional laundry services accessible to everyone — fast, affordable, and stress-free. We pick up, wash, dry, fold, and deliver, so you never have to think about laundry again.",
              },
              {
                icon: "🔭",
                title: "Our Vision",
                body: "A world where every household has access to effortless, eco-conscious clothing care. We're building the most trusted laundry platform in our local place of Dagupan City.",
              },
            ].map((card, i) => (
              <div
                key={i}
                className="au-mv-card"
                style={{
                  opacity: mvInView ? 1 : 0,
                  transform: mvInView ? "translateY(0)" : "translateY(32px)",
                  transition: `opacity 0.65s ${i * 140}ms ease, transform 0.65s ${i * 140}ms ease`,
                }}
              >
                <div className="au-mv-icon">{card.icon}</div>
                <h3>{card.title}</h3>
                <p>{card.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════ WHY ZLAUNDRY (dark grid) ══════ */}
      <section className="au-section dark">
        <div className="au-inner">
          <AuHeading
            eyebrow="Why Us"
            title="Why Choose ZLaundry?"
            sub="We're not just another laundry service. Here's what makes us different."
          />
          <div className="au-why-grid" ref={whyRef}>
            {[
              { num: "01", title: "Doorstep Pickup & Delivery",  desc: "Schedule a pickup in under 60 seconds. We collect from your door and return everything spotless, folded, and packed." },
              { num: "02", title: "Expert Garment Care",         desc: "Our trained staff use professional-grade detergents and equipment suited to each fabric type — your clothes are in safe hands." },
              { num: "03", title: "Real-Time Order Tracking",    desc: "Know exactly where your laundry is at every stage. Get notified the moment your order is ready for delivery." },
              { num: "04", title: "Eco-Friendly Process",        desc: "We use biodegradable detergents and energy-efficient machines because we care about your clothes and the planet." },
              { num: "05", title: "Transparent Pricing",         desc: "No hidden fees, no surprises. Pay only for what you book — with clear per-kilo or per-item rates upfront." },
              { num: "06", title: "Fast 24-Hour Turnaround",     desc: "Standard orders returned the next day. Need it faster? Our express service has you covered in just a few hours." },
            ].map((item, i) => (
              <div
                key={i}
                className="au-why-item"
                style={{
                  opacity: whyInView ? 1 : 0,
                  transform: whyInView ? "translateY(0)" : "translateY(28px)",
                  transition: `opacity 0.55s ${i * 80}ms ease, transform 0.55s ${i * 80}ms ease`,
                }}
              >
                <div className="au-why-num">{item.num}</div>
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════ VALUES ══════ */}
      <section className="au-section">
        <div className="au-inner">
          <AuHeading
            eyebrow="What We Stand For"
            title="Our Core Values"
          />
          <div className="au-values-grid" ref={valuesRef}>
            {[
              { icon: "💧", title: "Freshness First",      desc: "Every garment leaves our facility clean, fresh, and perfectly cared for — no exceptions.", delay: 0 },
              { icon: "⏱️", title: "Respect Your Time",    desc: "We show up when promised and deliver when we say. Your schedule matters to us.", delay: 80 },
              { icon: "🌿", title: "Sustainability",       desc: "Thoughtful cleaning that's gentle on your clothes and kinder to the environment.", delay: 160 },
              { icon: "❤️", title: "Customer Obsession",  desc: "Your satisfaction drives every decision we make — from product to service to support.", delay: 240 },
            ].map((v, i) => (
              <div
                key={i}
                className="au-value-card"
                style={{
                  opacity: valuesInView ? 1 : 0,
                  transform: valuesInView ? "translateY(0) scale(1)" : "translateY(32px) scale(0.95)",
                  transition: `opacity 0.6s ${v.delay}ms ease, transform 0.6s ${v.delay}ms ease`,
                }}
              >
                <div className="au-value-icon">{v.icon}</div>
                <h3>{v.title}</h3>
                <p>{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════ FLOATING REVIEWS ══════ */}
      <section className="au-reviews-section">
        <div className="au-inner">
          <AuHeading
            eyebrow="Customer Love"
            title="What Our Customers Say"
            sub="Real feedback from real people who trust ZLaundry every week."
          />
          <FloatingReviews />
        </div>
      </section>

      {/* ══════ CTA ══════ */}
      <section className="au-cta" ref={ctaRef}>
        <div className="au-cta-ring r1" />
        <div className="au-cta-ring r2" />
        <div style={{ position: "relative", zIndex: 2 }}>
          <span
            className="au-cta-eyebrow"
            style={{
              opacity: ctaInView ? 1 : 0,
              transform: ctaInView ? "translateY(0)" : "translateY(16px)",
              transition: "opacity 0.5s ease, transform 0.5s ease",
            }}
          >
            Ready to Start?
          </span>
          <h2
            style={{
              opacity: ctaInView ? 1 : 0,
              transform: ctaInView ? "translateY(0)" : "translateY(24px)",
              transition: "opacity 0.6s 0.1s ease, transform 0.6s 0.1s ease",
            }}
          >
            Book Your First<br />Pickup Today
          </h2>
          <p
            style={{
              opacity: ctaInView ? 1 : 0,
              transition: "opacity 0.6s 0.2s ease",
            }}
          >
            Join thousands of happy customers who never worry about laundry anymore.
          </p>
          <button
            className="au-cta-btn"
            style={{
              opacity: ctaInView ? 1 : 0,
              transform: ctaInView ? "scale(1)" : "scale(0.9)",
              transition: "opacity 0.5s 0.3s ease, transform 0.5s 0.3s cubic-bezier(0.34,1.56,0.64,1)",
            }}
          >
            🫧 Book a Pickup
          </button>
        </div>
      </section>

      {/* ══════ FOOTER ══════ */}
      <footer className="au-footer">
        © {new Date().getFullYear()} Smart Laundry. All rights reserved.
      </footer>
    </>
  );
}