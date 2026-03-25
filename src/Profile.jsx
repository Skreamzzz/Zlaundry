import { useState, useContext, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Header from "./Header";
import { AuthContext } from "./AuthContext";
import { db } from "./firebase";
import { doc, getDoc, updateDoc, collection, getDocs, query, orderBy, where } from "firebase/firestore";
import { AVATARS } from "./avatars";


// ── Styles ───────────────────────────────────────────────────────────────────
const styles = `
  .zl-shell {
    position: fixed; inset: 0; display: flex; flex-direction: column;
    overflow: hidden; font-family: 'DM Sans', system-ui, sans-serif; color: #0a0a0a;
  }
  .zl-bg { position: absolute; inset: 0; background: #f4f3ef; overflow: hidden; z-index: 0; }
  .zl-bg::before {
    content: ''; position: absolute; inset: 0;
    background-image: radial-gradient(circle, rgba(0,0,0,0.09) 1px, transparent 1px);
    background-size: 28px 28px;
  }
  .zl-bg::after {
    content: ''; position: absolute; inset: 0;
    background: radial-gradient(ellipse 70% 60% at 50% 50%, transparent 30%, rgba(244,243,239,0.7) 100%);
    pointer-events: none;
  }
  .zl-orb { position: absolute; border-radius: 50%; filter: blur(60px); opacity: 0.55; }
  .zl-orb-1 { width:420px; height:420px; background:radial-gradient(circle,rgba(0,230,118,0.18) 0%,transparent 70%); top:-120px; right:-80px; animation:zlOrb1 14s ease-in-out infinite; }
  .zl-orb-2 { width:340px; height:340px; background:radial-gradient(circle,rgba(0,180,255,0.13) 0%,transparent 70%); bottom:-80px; left:-60px; animation:zlOrb2 18s ease-in-out infinite; }
  .zl-orb-3 { width:200px; height:200px; background:radial-gradient(circle,rgba(255,220,100,0.1) 0%,transparent 70%); top:40%; left:55%; animation:zlOrb3 22s ease-in-out infinite; }
  @keyframes zlOrb1 { 0%,100%{transform:translate(0,0) scale(1)} 40%{transform:translate(-40px,30px) scale(1.08)} 70%{transform:translate(20px,-20px) scale(0.95)} }
  @keyframes zlOrb2 { 0%,100%{transform:translate(0,0) scale(1)} 35%{transform:translate(30px,-25px) scale(1.1)} 65%{transform:translate(-15px,15px) scale(0.92)} }
  @keyframes zlOrb3 { 0%,100%{transform:translate(0,0) scale(1)} 50%{transform:translate(-30px,20px) scale(1.15)} }

  .zl-body { position:relative; z-index:1; flex:1; min-height:0; display:flex; padding:20px 24px; gap:0; overflow:hidden; }
  .zl-col { flex:1; min-width:0; display:flex; flex-direction:column; overflow:hidden; }
  .zl-col + .zl-col { margin-left:20px; }
  .zl-col-heading { flex-shrink:0; margin-bottom:14px; }
  .zl-col-heading h2 { font-size:1.35rem; font-weight:700; letter-spacing:-0.4px; color:#0a0a0a; margin-bottom:2px; }
  .zl-col-heading p  { font-size:0.82rem; color:#999; }
  .zl-col-scroll { flex:1; min-height:0; overflow-y:auto; overflow-x:hidden; scrollbar-width:thin; scrollbar-color:rgba(0,0,0,0.1) transparent; }
  .zl-col-scroll::-webkit-scrollbar { width:3px; }
  .zl-col-scroll::-webkit-scrollbar-thumb { background:rgba(0,0,0,0.1); border-radius:3px; }

  /* avatar hero */
  .zl-avatar-hero {
    display:flex; align-items:center; gap:16px;
    background:rgba(10,10,10,0.88); backdrop-filter:blur(16px); -webkit-backdrop-filter:blur(16px);
    border-radius:14px; padding:18px 20px; margin-bottom:14px;
    position:relative; overflow:hidden; border:1px solid rgba(255,255,255,0.06); flex-shrink:0;
  }
  .zl-avatar-hero::before { content:''; position:absolute; inset:0; background:radial-gradient(circle 160px at 95% 50%,rgba(0,230,118,0.1) 0%,transparent 70%); pointer-events:none; }
  @keyframes zlShimmer { 0%{left:-60%} 100%{left:160%} }
  .zl-avatar-hero::after { content:''; position:absolute; top:0; left:-60%; width:50%; height:1px; background:linear-gradient(90deg,transparent,rgba(0,230,118,0.45),transparent); animation:zlShimmer 5s ease-in-out infinite; }
  @keyframes zlPulse {
    0%,100%{box-shadow:0 0 0 3px rgba(0,230,118,0.18),0 0 14px rgba(0,230,118,0.1)}
    50%{box-shadow:0 0 0 5px rgba(0,230,118,0.28),0 0 22px rgba(0,230,118,0.18)}
  }
  .zl-avatar-circle { width:54px; height:54px; border-radius:50%; display:flex; align-items:center; justify-content:center; flex-shrink:0; overflow:hidden; animation:zlPulse 3s ease-in-out infinite; }
  .zl-avatar-circle svg { width:54px; height:54px; }
  .zl-avatar-circle-initials { width:54px; height:54px; border-radius:50%; background:linear-gradient(135deg,#00e676,#00bcd4); display:flex; align-items:center; justify-content:center; font-size:1.2rem; font-weight:800; color:#0a0a0a; flex-shrink:0; letter-spacing:-1px; animation:zlPulse 3s ease-in-out infinite; }
  .zl-avatar-info { flex:1; min-width:0; }
  .zl-avatar-name { font-size:1rem; font-weight:700; color:#fff; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; margin-bottom:2px; }
  .zl-avatar-email { font-size:0.76rem; color:rgba(255,255,255,0.38); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .zl-avatar-badge { display:inline-flex; align-items:center; gap:5px; background:rgba(0,230,118,0.13); border:1px solid rgba(0,230,118,0.28); color:#00e676; font-size:0.65rem; font-weight:600; padding:2px 8px; border-radius:100px; margin-top:6px; letter-spacing:0.05em; }
  @keyframes zlDot { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:0.35;transform:scale(0.6)} }
  .zl-badge-dot { width:5px; height:5px; border-radius:50%; background:#00e676; animation:zlDot 2s ease-in-out infinite; }
  .zl-avatar-change-btn { background:none; border:none; cursor:pointer; color:rgba(255,255,255,0.45); font-size:0.72rem; text-decoration:underline; text-underline-offset:2px; padding:0; margin-top:5px; font-family:inherit; transition:color 0.15s; display:block; }
  .zl-avatar-change-btn:hover { color:#00e676; }

  /* modal */
  @keyframes zlFadeIn { from{opacity:0} to{opacity:1} }
  @keyframes zlSlideUp { from{opacity:0;transform:translateY(18px) scale(0.97)} to{opacity:1;transform:translateY(0) scale(1)} }
  .zl-modal-overlay { position:fixed; inset:0; z-index:1000; background:rgba(0,0,0,0.55); backdrop-filter:blur(6px); display:flex; align-items:center; justify-content:center; animation:zlFadeIn 0.2s ease; }
  .zl-modal { background:rgba(255,255,255,0.97); border-radius:18px; padding:28px 26px 24px; width:min(480px,92vw); box-shadow:0 24px 60px rgba(0,0,0,0.22); animation:zlSlideUp 0.25s cubic-bezier(0.34,1.56,0.64,1); }
  .zl-modal-title { font-size:1.1rem; font-weight:700; color:#0a0a0a; margin-bottom:6px; letter-spacing:-0.3px; }
  .zl-modal-sub { font-size:0.8rem; color:#aaa; margin-bottom:22px; }
  .zl-avatar-grid { display:grid; grid-template-columns:repeat(5,1fr); gap:12px; margin-bottom:22px; }
  .zl-avatar-option { display:flex; flex-direction:column; align-items:center; gap:7px; cursor:pointer; padding:10px 4px 8px; border-radius:12px; border:2px solid transparent; transition:border-color 0.18s,background 0.18s,transform 0.18s cubic-bezier(0.34,1.56,0.64,1); background:rgba(0,0,0,0.03); }
  .zl-avatar-option:hover { background:rgba(0,230,118,0.08); transform:translateY(-3px) scale(1.04); }
  .zl-avatar-option.selected { border-color:#00e676; background:rgba(0,230,118,0.1); transform:translateY(-3px) scale(1.05); box-shadow:0 4px 14px rgba(0,230,118,0.25); }
  .zl-avatar-option svg { width:56px; height:56px; }
  .zl-avatar-option-label { font-size:0.7rem; font-weight:600; color:#888; letter-spacing:0.03em; text-align:center; }
  .zl-avatar-option.selected .zl-avatar-option-label { color:#00925a; }
  .zl-avatar-option-wrap { position:relative; }
  .zl-avatar-check { position:absolute; top:-4px; right:-4px; width:18px; height:18px; border-radius:50%; background:#00e676; display:flex; align-items:center; justify-content:center; font-size:10px; color:#0a0a0a; font-weight:700; opacity:0; transform:scale(0); transition:opacity 0.18s,transform 0.22s cubic-bezier(0.34,1.56,0.64,1); }
  .zl-avatar-option.selected .zl-avatar-check { opacity:1; transform:scale(1); }
  .zl-modal-actions { display:flex; gap:10px; justify-content:flex-end; }

  /* card */
  .zl-card { background:rgba(255,255,255,0.75); backdrop-filter:blur(20px); -webkit-backdrop-filter:blur(20px); border:1px solid rgba(255,255,255,0.92); border-radius:14px; padding:20px 22px; margin-bottom:12px; box-shadow:0 4px 20px rgba(0,0,0,0.06); transition:box-shadow 0.25s; }
  .zl-card:hover { box-shadow:0 8px 32px rgba(0,0,0,0.09); }
  .zl-card-title { font-size:0.95rem; font-weight:600; color:#0a0a0a; margin-bottom:16px; padding-bottom:10px; border-bottom:1.5px solid #00e676; display:flex; align-items:center; gap:7px; }
  .zl-card-title-icon { width:22px; height:22px; background:rgba(0,230,118,0.12); border-radius:5px; display:inline-flex; align-items:center; justify-content:center; font-size:11px; }
  .zl-info-section { background:rgba(255,255,255,0.6); border:1px solid rgba(0,0,0,0.07); border-radius:10px; overflow:hidden; margin-bottom:16px; }
  .zl-info-row { display:flex; justify-content:space-between; align-items:center; padding:10px 13px; border-bottom:1px solid rgba(0,0,0,0.05); transition:background 0.14s; }
  .zl-info-row:last-child { border-bottom:none; }
  .zl-info-row:hover { background:rgba(0,230,118,0.05); }
  .zl-info-label { font-size:0.74rem; font-weight:600; color:#aaa; text-transform:uppercase; letter-spacing:0.06em; display:flex; align-items:center; gap:6px; }
  .zl-info-dot { width:5px; height:5px; border-radius:50%; background:#00e676; opacity:0.7; flex-shrink:0; }
  .zl-info-value { font-size:0.86rem; color:#0a0a0a; font-weight:500; max-width:58%; text-align:right; word-break:break-word; }
  .zl-form-group { margin-bottom:13px; }
  .zl-form-group label { display:block; font-size:0.82rem; font-weight:500; margin-bottom:5px; color:#333; }
  .zl-form-group input { width:100%; padding:10px 12px; border:1.5px solid rgba(0,0,0,0.12); border-radius:8px; font-size:0.86rem; font-family:'DM Sans',system-ui,sans-serif; color:#222; outline:none; background:rgba(255,255,255,0.8); transition:border-color 0.18s,box-shadow 0.18s,transform 0.14s; box-sizing:border-box; }
  .zl-form-group input:focus { border-color:#00e676; box-shadow:0 0 0 3px rgba(0,230,118,0.18); transform:translateY(-1px); background:#fff; }
  .zl-form-group input::placeholder { color:#bbb; }
  .zl-form-group input:disabled { background:rgba(0,0,0,0.04); cursor:not-allowed; color:#999; }
  .zl-phone-wrap { display:flex; align-items:center; border:1.5px solid rgba(0,0,0,0.12); border-radius:8px; overflow:hidden; background:rgba(255,255,255,0.8); transition:border-color 0.18s,box-shadow 0.18s; }
  .zl-phone-wrap:focus-within { border-color:#00e676; box-shadow:0 0 0 3px rgba(0,230,118,0.18); }
  .zl-phone-prefix { padding:10px 10px 10px 12px; font-size:0.86rem; color:#555; background:rgba(0,0,0,0.04); border-right:1.5px solid rgba(0,0,0,0.1); white-space:nowrap; user-select:none; }
  .zl-phone-wrap input { border:none !important; border-radius:0 !important; box-shadow:none !important; transform:none !important; flex:1; padding:10px 12px; background:transparent; }
  .zl-actions { display:flex; gap:10px; margin-top:16px; }
  .zl-btn { flex:1; padding:11px 16px; border:none; border-radius:8px; font-size:0.9rem; font-weight:600; font-family:'DM Sans',system-ui,sans-serif; cursor:pointer; text-align:center; transition:transform 0.18s cubic-bezier(0.34,1.56,0.64,1),box-shadow 0.18s,background 0.15s; }
  .zl-btn:active { transform:scale(0.97) !important; }
  .zl-btn-primary { background:#0a0a0a; color:#fff; box-shadow:0 3px 10px rgba(0,0,0,0.16); }
  .zl-btn-primary:hover:not(:disabled) { background:#222; transform:translateY(-2px); box-shadow:0 6px 18px rgba(0,0,0,0.2); }
  .zl-btn-primary:disabled { background:#ccc; cursor:not-allowed; box-shadow:none; }
  .zl-btn-secondary { background:rgba(0,0,0,0.07); color:#444; }
  .zl-btn-secondary:hover:not(:disabled) { background:rgba(0,0,0,0.11); transform:translateY(-1px); }
  .zl-btn-sm { flex:none; padding:9px 20px; font-size:0.84rem; }
  @keyframes zlSlideDown { from{opacity:0;transform:translateY(-6px)} to{opacity:1;transform:translateY(0)} }
  .zl-success { background:rgba(232,245,233,0.9); border:1.5px solid #00e676; color:#1b5e20; padding:11px 14px; border-radius:8px; font-size:0.86rem; margin-bottom:12px; display:flex; align-items:center; gap:8px; animation:zlSlideDown 0.25s ease; }
  .zl-error   { background:rgba(255,235,238,0.9); border:1.5px solid #f44336; color:#c62828; padding:11px 14px; border-radius:8px; font-size:0.86rem; margin-bottom:12px; animation:zlSlideDown 0.25s ease; }
  .zl-bookings-card { background:rgba(255,255,255,0.75); backdrop-filter:blur(20px); -webkit-backdrop-filter:blur(20px); border:1px solid rgba(255,255,255,0.92); border-radius:14px; padding:20px 22px; box-shadow:0 4px 20px rgba(0,0,0,0.06); display:flex; flex-direction:column; flex:1; min-height:0; }
  .zl-booking-list { flex:1; min-height:0; overflow-y:auto; scrollbar-width:thin; scrollbar-color:rgba(0,0,0,0.1) transparent; }
  .zl-booking-list::-webkit-scrollbar { width:3px; }
  .zl-booking-list::-webkit-scrollbar-thumb { background:rgba(0,0,0,0.1); border-radius:3px; }
  .zl-booking-orderid { font-size:0.75rem; font-weight:700; color:#00e676; margin-bottom:6px; letter-spacing:0.05em; }
  .zl-booking-item { display:flex; justify-content:space-between; align-items:flex-start; padding:11px 4px; border-bottom:1px solid rgba(0,0,0,0.05); transition:background 0.14s; }
  .zl-booking-item:last-child { border-bottom:none; }
  .zl-booking-item:hover { background:rgba(0,230,118,0.04); border-radius:8px; }
  .zl-booking-info { flex:1; min-width:0; }
  .zl-booking-service { font-size:0.86rem; font-weight:600; color:#0a0a0a; margin-bottom:3px; }
  .zl-booking-meta { font-size:0.74rem; color:#999; line-height:1.5; }
  .zl-booking-status { display:inline-block; padding:2px 8px; border-radius:4px; font-size:0.68rem; font-weight:600; white-space:nowrap; margin-top:5px; }
  .zl-booking-status.completed   { background:rgba(0,230,118,0.14); color:#00925a; }
  .zl-booking-status.in-progress { background:rgba(33,150,243,0.13); color:#1565c0; }
  .zl-booking-status.ready       { background:rgba(255,152,0,0.13); color:#bf360c; }
  .zl-booking-cost { text-align:right; font-weight:700; color:#0a0a0a; font-size:0.9rem; flex-shrink:0; margin-left:12px; padding-top:2px; }
  .zl-no-bookings { text-align:center; padding:40px 16px; color:#bbb; font-size:0.88rem; }
  @keyframes zlSkel { 0%{background-position:200% 0} 100%{background-position:-200% 0} }
  .zl-skel { height:12px; border-radius:6px; background:linear-gradient(90deg,#e0e0e0 25%,#efefef 50%,#e0e0e0 75%); background-size:200% 100%; animation:zlSkel 1.4s ease-in-out infinite; margin-bottom:10px; }
  @media (max-width:768px) {
    .zl-body { flex-direction:column; overflow-y:auto; padding:16px 14px; gap:0; }
    .zl-col + .zl-col { margin-left:0; margin-top:20px; }
    .zl-col { overflow:visible; }
    .zl-col-scroll { overflow:visible; }
    .zl-bookings-card { min-height:300px; }
    .zl-avatar-grid { grid-template-columns:repeat(5,1fr); gap:8px; }
    .zl-avatar-option svg { width:44px; height:44px; }
  }
`;

// ── Helpers ───────────────────────────────────────────────────────────────────
function initials(first, last) {
  return (((first || "")[0]) + ((last || "")[0])).toUpperCase() || "?";
}
const formatDate = (date) => {
  if (!date) return "—";
  try {
    const d = date?.toDate ? date.toDate() : new Date(date);
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  } catch { return "—"; }
};
const getStatusClass = (status = "") => {
  const s = status.toLowerCase();
  if (s.includes("completed")) return "completed";
  if (s.includes("progress"))  return "in-progress";
  if (s.includes("ready"))     return "ready";
  return "";
};

// ── AvatarDisplay ─────────────────────────────────────────────────────────────
function AvatarDisplay({ avatarId, firstName, lastName, size = 54 }) {
  const av = AVATARS.find(a => a.id === avatarId);
  if (av) {
    return (
      <div className="zl-avatar-circle" style={{ width: size, height: size }}>
        <img src={av.image} alt={av.label} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      </div>
    );
  }
  return (
    <div className="zl-avatar-circle-initials" style={{ width: size, height: size, fontSize: size * 0.22 }}>
      {initials(firstName, lastName)}
    </div>
  );
}

// ── AvatarPickerModal ─────────────────────────────────────────────────────────
function AvatarPickerModal({ currentAvatar, onSelect, onClose }) {
  const [selected, setSelected] = useState(currentAvatar || null);
  return (
    <div className="zl-modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="zl-modal">
        <div className="zl-modal-title">Choose Your Avatar</div>
        <div className="zl-modal-sub">Pick a character that represents you ✨</div>
        <div className="zl-avatar-grid">
          {AVATARS.map((av) => (
            <div
              key={av.id}
              className={`zl-avatar-option${selected === av.id ? " selected" : ""}`}
              onClick={() => setSelected(av.id)}
            >
              <div className="zl-avatar-option-wrap">
                <img src={av.image} alt={av.label} style={{ width: '56px', height: '56px', borderRadius: '8px', objectFit: 'cover' }} />
                <div className="zl-avatar-check">✓</div>
              </div>
              <span className="zl-avatar-option-label">{av.label}</span>
            </div>
          ))}
        </div>
        <div className="zl-modal-actions">
          <button className="zl-btn zl-btn-secondary zl-btn-sm" onClick={onClose}>Cancel</button>
          <button
            className="zl-btn zl-btn-primary zl-btn-sm"
            disabled={!selected}
            onClick={() => { if (selected) onSelect(selected); }}
          >
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Shell (OUTSIDE Profile to prevent remount on every keystroke) ─────────────
function Shell({ children }) {
  return (
    <>
      <style>{styles}</style>
      <div className="zl-shell">
        <div className="zl-bg">
          <div className="zl-orb zl-orb-1" />
          <div className="zl-orb zl-orb-2" />
          <div className="zl-orb zl-orb-3" />
        </div>
        <Header />
        <div className="zl-body">{children}</div>
      </div>
    </>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────
export default function Profile() {
  const { user, loading } = useContext(AuthContext);
  const navigate = useNavigate();

  const [profileData, setProfileData] = useState({ firstName:"", lastName:"", email:"", mobile:"", address:"", avatarId:"" });
  const [isEditing,   setIsEditing]   = useState(false);
  const [editData,    setEditData]    = useState({ firstName:"", lastName:"", email:"", mobile:"", address:"", avatarId:"" });
  const [error,       setError]       = useState("");
  const [success,     setSuccess]     = useState("");
  const [isSaving,    setIsSaving]    = useState(false);
  const [isLoadingProfile,  setIsLoadingProfile]  = useState(true);
  const [bookings,          setBookings]          = useState([]);
  const [isLoadingBookings, setIsLoadingBookings] = useState(true);
  const [showAvatarPicker,  setShowAvatarPicker]  = useState(false);
  const [selectedBooking,   setSelectedBooking]   = useState(null);

  useEffect(() => {
    if (loading) return;
    if (!user) { navigate("/login"); return; }

    const fetchProfile = async () => {
      try {
        const snap = await getDoc(doc(db, "users", user.uid));
        if (snap.exists()) {
          const d = snap.data();
          const loaded = {
            firstName: d.firstName || "", lastName: d.lastName || "",
            email: d.email || "", mobile: d.mobile || "",
            address: d.address || "", avatarId: d.avatarId || "",
          };
          setProfileData(loaded);
          setEditData(loaded);
        }
      } catch (err) { setError("Failed to load profile data"); console.error(err); }
      finally { setIsLoadingProfile(false); }
    };

    const fetchBookings = async () => {
      try {
        const q = query(collection(db, "orders"), where("userId", "==", user.uid));
        const snap = await getDocs(q);
        const sorted = snap.docs
          .map(d => ({ id: d.id, ...d.data() }))
          .sort((a, b) => (b.date?.getTime?.() ?? 0) - (a.date?.getTime?.() ?? 0));
        setBookings(sorted);
      } catch (err) { console.error("Failed to load bookings:", err); }
      finally { setIsLoadingBookings(false); }
    };

    fetchProfile();
    fetchBookings();
  }, [user, loading, navigate]);

  const handleEditToggle = () => {
    if (isEditing) { setEditData({ ...profileData }); setError(""); setSuccess(""); }
    setIsEditing(!isEditing);
  };

  // FIX: mobile field — digits only, max 11 characters, no decimals
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (name === "mobile") {
      const digitsOnly = value.replace(/\D/g, "").slice(0, 11);
      setEditData({ ...editData, mobile: digitsOnly });
    } else {
      setEditData({ ...editData, [name]: value });
    }
  };

  // Quick-save avatar from hero (outside edit mode)
  const handleAvatarSelect = async (avatarId) => {
    setShowAvatarPicker(false);
    try {
      await updateDoc(doc(db, "users", user.uid), { avatarId });
      setProfileData(prev => ({ ...prev, avatarId }));
      setEditData(prev => ({ ...prev, avatarId }));
      setSuccess("Avatar updated!");
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) { setError("Failed to save avatar."); console.error(err); }
  };

  // In edit mode: just update local state (saved with the rest of the form)
  const handleAvatarSelectInEdit = (avatarId) => {
    setEditData(prev => ({ ...prev, avatarId }));
    setShowAvatarPicker(false);
  };

  const handleSave = async () => {
    setError(""); setSuccess("");
    if (!editData.firstName || !editData.lastName || !editData.mobile || !editData.address) { setError("Please fill in all required fields"); return; }
    if (editData.mobile.length < 10) { setError("Please enter a valid mobile number"); return; }
    setIsSaving(true);
    try {
      await updateDoc(doc(db, "users", user.uid), {
        firstName: editData.firstName, lastName: editData.lastName,
        mobile: editData.mobile, address: editData.address,
        avatarId: editData.avatarId || "",
      });
      setProfileData({ ...editData });
      setIsEditing(false);
      setSuccess("Profile updated successfully!");
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) { setError("Failed to update profile. Please try again."); console.error(err); }
    finally { setIsSaving(false); }
  };

  const fullName = [profileData.firstName, profileData.lastName].filter(Boolean).join(" ") || "Your Account";

  // ── Loading ─────────────────────────────────────────────────────────────────
  if (loading || isLoadingProfile || isLoadingBookings) {
    return (
      <Shell>
        <div className="zl-col">
          <div className="zl-col-heading"><h2>My Profile</h2><p>Manage your account information</p></div>
          <div className="zl-col-scroll">
            <div className="zl-card">
              <div style={{ display:"flex", alignItems:"center", gap:14, marginBottom:18 }}>
                <div style={{ width:54, height:54, borderRadius:"50%", flexShrink:0, background:"linear-gradient(90deg,#e0e0e0 25%,#efefef 50%,#e0e0e0 75%)", backgroundSize:"200% 100%", animation:"zlSkel 1.4s ease-in-out infinite" }} />
                <div style={{ flex:1 }}>
                  <div className="zl-skel" style={{ width:"48%", height:14, marginBottom:8 }} />
                  <div className="zl-skel" style={{ width:"66%" }} />
                </div>
              </div>
              {[85,62,78,52,90].map((w,i) => <div key={i} className="zl-skel" style={{ width:`${w}%` }} />)}
            </div>
          </div>
        </div>
        <div className="zl-col">
          <div className="zl-col-heading"><h2>Booking History</h2><p>Your past bookings</p></div>
          <div className="zl-bookings-card">
            <div className="zl-card-title"><span className="zl-card-title-icon">📋</span>Past Bookings</div>
            <div className="zl-booking-list">
              {[1,2,3,4].map(i => (
                <div key={i} className="zl-booking-item">
                  <div className="zl-booking-info">
                    <div className="zl-skel" style={{ width:"65%", height:13, marginBottom:7 }} />
                    <div className="zl-skel" style={{ width:"45%", height:11 }} />
                  </div>
                  <div className="zl-skel" style={{ width:44, height:16, flexShrink:0 }} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </Shell>
    );
  }

  // ── Main ────────────────────────────────────────────────────────────────────
  return (
    <Shell>
      {showAvatarPicker && (
        <AvatarPickerModal
          currentAvatar={isEditing ? editData.avatarId : profileData.avatarId}
          onSelect={isEditing ? handleAvatarSelectInEdit : handleAvatarSelect}
          onClose={() => setShowAvatarPicker(false)}
        />
      )}

      {/* ── LEFT: Profile ── */}
      <div className="zl-col">
        <div className="zl-col-heading">
          <h2>My Profile</h2>
          <p>Manage your account information and delivery address</p>
        </div>

        <div className="zl-col-scroll">
          <div className="zl-avatar-hero">
            <AvatarDisplay avatarId={profileData.avatarId} firstName={profileData.firstName} lastName={profileData.lastName} />
            <div className="zl-avatar-info">
              <div className="zl-avatar-name">{fullName}</div>
              <div className="zl-avatar-email">{profileData.email || "—"}</div>
              <div className="zl-avatar-badge"><span className="zl-badge-dot" />Active Member</div>
              <button className="zl-avatar-change-btn" onClick={() => setShowAvatarPicker(true)}>
                {profileData.avatarId ? "Change avatar" : "✨ Choose avatar"}
              </button>
            </div>
          </div>

          {success && <div className="zl-success">✓ {success}</div>}
          {error   && <div className="zl-error">✗ {error}</div>}

          <div className="zl-card">
            {!isEditing ? (
              <>
                <div className="zl-card-title"><span className="zl-card-title-icon">👤</span>Account Information</div>
                <div className="zl-info-section">
                  {[
                    ["First Name",    profileData.firstName],
                    ["Last Name",     profileData.lastName],
                    ["Email",         profileData.email],
                    ["Mobile Number", `+63 ${profileData.mobile}`],
                    ["Home Address",  profileData.address || "Not set"],
                  ].map(([label, value]) => (
                    <div className="zl-info-row" key={label}>
                      <span className="zl-info-label"><span className="zl-info-dot" />{label}</span>
                      <span className="zl-info-value">{value || "—"}</span>
                    </div>
                  ))}
                </div>
                <div className="zl-actions">
                  <button className="zl-btn zl-btn-primary" onClick={handleEditToggle}>✏️ Edit Profile</button>
                </div>
              </>
            ) : (
              <>
                <div className="zl-card-title"><span className="zl-card-title-icon">✏️</span>Edit Profile</div>

                {/* Avatar row inside edit form */}
                <div className="zl-form-group">
                  <label>Avatar</label>
                  <div style={{ display:"flex", alignItems:"center", gap:12 }}>
                    <AvatarDisplay avatarId={editData.avatarId} firstName={editData.firstName} lastName={editData.lastName} size={44} />
                    <button
                      type="button"
                      className="zl-btn zl-btn-secondary"
                      style={{ flex:"none", padding:"7px 14px", fontSize:"0.82rem" }}
                      onClick={() => setShowAvatarPicker(true)}
                    >
                      {editData.avatarId ? "Change Avatar" : "Choose Avatar"}
                    </button>
                  </div>
                </div>

                <div className="zl-form-group">
                  <label htmlFor="firstName">First Name</label>
                  <input type="text" id="firstName" name="firstName" value={editData.firstName} onChange={handleInputChange} placeholder="Juan" />
                </div>
                <div className="zl-form-group">
                  <label htmlFor="lastName">Last Name</label>
                  <input type="text" id="lastName" name="lastName" value={editData.lastName} onChange={handleInputChange} placeholder="Dela Cruz" />
                </div>
                <div className="zl-form-group">
                  <label htmlFor="email">Email Address</label>
                  <input type="email" id="email" name="email" value={editData.email} disabled style={{ backgroundColor:"rgba(0,0,0,0.04)", cursor:"not-allowed" }} />
                  <small style={{ color:"#aaa", fontSize:"0.72rem", marginTop:3, display:"block" }}>Email cannot be changed</small>
                </div>
                <div className="zl-form-group">
                  <label htmlFor="mobile">Mobile Number</label>
                  <div className="zl-phone-wrap">
                    <span className="zl-phone-prefix">+63</span>
                    {/* FIX: type="text" + inputMode="numeric" + digits-only handler + maxLength 11 */}
                    <input
                      type="text"
                      inputMode="numeric"
                      id="mobile"
                      name="mobile"
                      placeholder="9XX XXX XXXX"
                      value={editData.mobile}
                      onChange={handleInputChange}
                      maxLength={11}
                    />
                  </div>
                </div>
                <div className="zl-form-group">
                  <label htmlFor="address">Home Address</label>
                  <input type="text" id="address" name="address" placeholder="e.g., 123 Laundry St, Downtown" value={editData.address} onChange={handleInputChange} />
                  <small style={{ color:"#888", fontSize:"0.72rem", marginTop:3, display:"block" }}>Used for delivery bookings</small>
                </div>
                <div className="zl-actions">
                  <button className="zl-btn zl-btn-primary" onClick={handleSave} disabled={isSaving}>{isSaving ? "Saving…" : "💾 Save Changes"}</button>
                  <button className="zl-btn zl-btn-secondary" onClick={handleEditToggle} disabled={isSaving}>Cancel</button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* ── RIGHT: Booking History ── */}
      <div className="zl-col">
        <div className="zl-col-heading">
          <h2>Booking History</h2>
          <p>Your past laundry bookings</p>
        </div>

        <div className="zl-bookings-card">
          <div className="zl-card-title"><span className="zl-card-title-icon">📋</span>Past Bookings</div>

          {bookings.length > 0 ? (
            <div className="zl-booking-list">
              {bookings.map((booking) => (
                <div key={booking.id} className="zl-booking-item" onClick={() => setSelectedBooking(booking)} style={{cursor:'pointer'}}>
                  <div className="zl-booking-info">
                    <div className="zl-booking-orderid">Order #{booking.id}</div>
                    <div className="zl-booking-service">{booking.service || "Laundry Service"}</div>
                    <div className="zl-booking-meta">
                      <div>{formatDate(booking.date)}</div>
                      {booking.weight    && <div>Weight: {booking.weight} kg</div>}
                      {booking.detergent && <div>Detergent: {booking.detergent}</div>}
                      {booking.garments  && (
                        <div>{Object.entries(booking.garments).filter(([,q])=>q>0).map(([g])=>g).join(", ") || null}</div>
                      )}
                    </div>
                    <div className={`zl-booking-status ${getStatusClass(booking.status)}`}>
                      {booking.status || "Pending"}
                    </div>
                  </div>
                  <div className="zl-booking-cost">₱{booking.totalCost ?? 0}</div>
                </div>
              ))}
            </div>
          ) : (
            <div className="zl-no-bookings">
              <div style={{ fontSize:"2rem", marginBottom:10 }}>📭</div>
              No bookings yet.<br />Start your first booking!
            </div>
          )}
        </div>
      </div>

      {/* Order Details Modal */}
      {selectedBooking && (
        <div style={{position:'fixed', inset:0, background:'rgba(0,0,0,0.55)', zIndex:2000, display:'flex', alignItems:'center', justifyContent:'center', backdropFilter:'blur(4px)', padding:'16px'}} onClick={() => setSelectedBooking(null)}>
          <div style={{background:'rgba(255,255,255,0.99)', borderRadius:14, padding:'18px 20px 16px', width:'100%', maxWidth:'420px', boxShadow:'0 8px 32px rgba(0,0,0,0.15)', maxHeight:'80vh', overflowY:'auto'}} onClick={(e) => e.stopPropagation()}>

            {/* Header */}
            <div style={{display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:14, paddingBottom:12, borderBottom:'1.5px solid #f0f0f0'}}>
              <div>
                <div style={{fontSize:'1rem', fontWeight:700, color:'#0a0a0a', marginBottom:2}}>{selectedBooking.name || 'Order Details'}</div>
                <div style={{fontSize:'0.72rem', color:'#00e676', fontWeight:700, letterSpacing:'0.05em'}}>ZL-{selectedBooking.id}</div>
              </div>
              <button onClick={() => setSelectedBooking(null)} style={{width:28, height:28, borderRadius:'50%', border:'1.5px solid #e0e0e0', background:'transparent', cursor:'pointer', fontSize:18, color:'#999', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0, lineHeight:1}}>×</button>
            </div>

            {/* Detail rows — only renders rows with a value */}
            <div style={{display:'flex', flexDirection:'column', marginBottom:10}}>
              {[
                { icon:'👕', label:'Service',     value: selectedBooking.service },
                { icon:'📱', label:'Phone',       value: selectedBooking.phone },
                { icon:'💧', label:'Detergent',   value: selectedBooking.detergent },
                { icon:'⚖️', label:'Est. Weight', value: selectedBooking.weight ? `${selectedBooking.weight} kg` : null },
                { icon: selectedBooking.type === 'Delivery' ? '🚚' : '📍', label:'Type', value: selectedBooking.type },
                { icon:'📅', label:'Schedule',    value: selectedBooking.date ? `${selectedBooking.date}${selectedBooking.time ? ` — ${selectedBooking.time}` : ''}` : null },
                { icon:'💰', label:'Booking Cost',value: `₱${(selectedBooking.totalCost || selectedBooking.estimatedCost || 0).toFixed(2)}`, bold: true },
              ].filter(r => r.value).map(({ icon, label, value, bold }) => (
                <div key={label} style={{display:'flex', alignItems:'center', justifyContent:'space-between', padding:'7px 0', borderBottom:'1px solid #f5f5f5'}}>
                  <div style={{display:'flex', alignItems:'center', gap:8, color:'#666', fontSize:'0.82rem'}}>
                    <span style={{fontSize:'1rem', width:20, textAlign:'center'}}>{icon}</span>
                    <span style={{fontWeight:600}}>{label}</span>
                  </div>
                  <div style={{fontSize:'0.84rem', fontWeight: bold ? 700 : 600, color:'#0a0a0a', textAlign:'right', maxWidth:'55%'}}>{value}</div>
                </div>
              ))}
            </div>

            {/* Assigned Machine */}
            {selectedBooking.assignedMachine && (
              <div style={{marginBottom:10, padding:'9px 12px', border:'1.5px solid #00e676', borderRadius:10, background:'rgba(0,230,118,0.05)'}}>
                <div style={{fontSize:'0.68rem', fontWeight:700, color:'#00e676', textTransform:'uppercase', letterSpacing:'0.1em', marginBottom:5, display:'flex', alignItems:'center', gap:5}}>
                  <span>🧺</span>ASSIGNED MACHINE
                </div>
                <div style={{fontSize:'0.84rem', fontWeight:600, color:'#0a0a0a'}}>{selectedBooking.assignedMachine}</div>
              </div>
            )}

            {/* Status + Notes */}
            <div style={{display:'flex', gap:8, marginBottom:12, flexWrap:'wrap'}}>
              <div style={{flex:1, minWidth:110, padding:'9px 12px', background:'#f9f9f9', borderRadius:8}}>
                <div style={{fontSize:'0.68rem', fontWeight:700, color:'#999', textTransform:'uppercase', letterSpacing:'0.08em', marginBottom:6}}>Status</div>
                <div style={{display:'inline-block', padding:'3px 10px', borderRadius:5, fontSize:'0.78rem', fontWeight:700,
                  background: selectedBooking.status?.includes('Done') || selectedBooking.status?.includes('Completed') ? 'rgba(0,230,118,0.14)'
                    : selectedBooking.status?.includes('Progress') ? 'rgba(33,150,243,0.13)'
                    : selectedBooking.status?.includes('Ready') ? 'rgba(255,152,0,0.13)'
                    : selectedBooking.status?.includes('Declined') ? 'rgba(244,67,54,0.13)' : '#ebebeb',
                  color: selectedBooking.status?.includes('Done') || selectedBooking.status?.includes('Completed') ? '#00925a'
                    : selectedBooking.status?.includes('Progress') ? '#1565c0'
                    : selectedBooking.status?.includes('Ready') ? '#bf360c'
                    : selectedBooking.status?.includes('Declined') ? '#d32f2f' : '#666'
                }}>{selectedBooking.status || 'Pending'}</div>
              </div>

              {selectedBooking.notes && (
                <div style={{flex:2, minWidth:150, padding:'9px 12px', background:'#f9f9f9', borderRadius:8}}>
                  <div style={{fontSize:'0.68rem', fontWeight:700, color:'#999', textTransform:'uppercase', letterSpacing:'0.08em', marginBottom:5}}>Notes</div>
                  <div style={{fontSize:'0.81rem', color:'#555', lineHeight:'1.5'}}>{selectedBooking.notes}</div>
                </div>
              )}
            </div>

            {/* Close */}
            <div style={{display:'flex', justifyContent:'flex-end'}}>
              <button onClick={() => setSelectedBooking(null)} style={{padding:'7px 20px', borderRadius:7, border:'1.5px solid #e0e0e0', background:'transparent', color:'#666', fontWeight:600, fontSize:'0.84rem', cursor:'pointer', fontFamily:'inherit'}}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </Shell>
  );
}