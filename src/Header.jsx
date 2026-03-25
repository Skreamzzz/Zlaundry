import { Link, useNavigate, useLocation } from "react-router-dom";
import { useContext, useState, useEffect } from "react";
import { AuthContext } from "./AuthContext";
import { signOut } from "firebase/auth";
import { auth } from "./firebase";
import { collection, query, where, onSnapshot, doc, getDoc } from "firebase/firestore";
import { db } from "./firebase";
import { AVATARS, getAvatarById, getDefaultAvatar } from "./avatars";

const headerStyles = `
  .zl-nav {
    background: rgba(212, 212, 208, 0.6);
    backdrop-filter: blur(20px);
    -webkit-backdrop-filter: blur(20px);
    border-bottom: 1px solid rgba(255, 255, 255, 0.3);
    display: flex; align-items: center; justify-content: space-between;
    padding: 10px 28px;
    position: sticky; top: 0; z-index: 100;
  }

  .nav-logo {
    font-family: 'Bebas Neue', sans-serif;
    font-size: 2rem; letter-spacing: 0.03em;
    color: #0a0a0a; text-decoration: none;
    position: relative; display: inline-block;
    -webkit-text-stroke: 1.5px #0a0a0a;
  }
  .nav-logo::after {
    content: '';
    position: absolute; bottom: -6px; left: -8px; right: -8px; height: 11px;
    border-bottom: 2.5px solid #0a0a0a;
    border-radius: 0 0 55% 55% / 0 0 18px 18px;
  }

  .nav-links { display: flex; gap: 6px; }
  .nav-links a,
  .nav-links button {
    font-size: 0.75rem; font-weight: 500; text-decoration: none;
    color: #ffffff; background: rgba(10, 10, 10, 0.8);
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
    padding: 5px 16px; border-radius: 999px;
    border: 1px solid rgba(255, 255, 255, 0.2);
    transition: all 0.25s ease;
    cursor: pointer;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1), inset 0 1px 2px rgba(255, 255, 255, 0.1);
  }
  .nav-links a:hover,
  .nav-links button:hover { 
    background: rgba(10, 10, 10, 0.95);
    border-color: rgba(255, 255, 255, 0.3);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2), inset 0 1px 2px rgba(255, 255, 255, 0.15);
  }

  .nav-icons { display: flex; align-items: center; gap: 10px; }
  .nav-icon {
    width: 40px; height: 40px; border-radius: 50%;
    background: transparent; color: #1a1a18;
    display: flex; align-items: center; justify-content: center;
    font-size: 1.6rem; border: none; cursor: pointer;
    position: relative;
    transition: transform 0.2s ease;
  }
  
  .nav-icon:hover { transform: scale(1.1); opacity: 0.8; }

  .nav-icon img {
    width: 28px; height: 28px;
    object-fit: contain;
  }
  
  .notification-badge {
    position: absolute;
    top: -8px; right: -8px;
    min-width: 24px; height: 24px;
    padding: 0 8px;
    background: linear-gradient(135deg, #FF3B30 0%, #FF453A 100%);
    border-radius: 12px;
    display: flex; align-items: center; justify-content: center;
    font-size: 0.65rem; font-weight: 700;
    color: #ffffff;
    border: 2px solid #ffffff;
    box-shadow: 0 4px 12px rgba(255, 59, 48, 0.4), inset 0 1px 1px rgba(255, 255, 255, 0.3);
    font-variant-numeric: tabular-nums;
  }

  .profile-container {
    position: relative;
    display: flex; align-items: center;
  }

  .profile-button {
    width: 32px; height: 32px; border-radius: 50%;
    background: #0a0a0a; color: #ffffff;
    display: flex; align-items: center; justify-content: center;
    font-size: 0.9rem; font-weight: 600;
    border: 2px solid rgba(255, 255, 255, 0.3); cursor: pointer;
    transition: all 0.15s;
    padding: 0;
    overflow: hidden;
  }

  .profile-button svg {
    width: 100%;
    height: 100%;
    display: block;
    flex-shrink: 0;
  }

  .profile-initial {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 100%;
    font-weight: 600;
    font-size: 0.9rem;
  }

  .profile-button:hover { 
    background: #1a1a1a;
    border-color: rgba(255, 255, 255, 0.5);
  }

  .profile-dropdown {
    position: absolute;
    top: 100%;
    right: 0;
    margin-top: 8px;
    background: #ffffff;
    border: 1.5px solid #ccc;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    min-width: 160px;
    z-index: 1000;
  }

  .profile-dropdown-item {
    padding: 12px 16px;
    font-size: 0.85rem;
    border: none;
    background: transparent;
    cursor: pointer;
    width: 100%;
    text-align: left;
    color: #0a0a0a;
    transition: background 0.15s;
    display: flex; align-items: center; gap: 8px;
  }

  .profile-dropdown-item:hover {
    background: #f5f5f0;
  }

  .profile-dropdown-item:first-child {
    border-radius: 8px 8px 0 0;
  }

  .profile-dropdown-item:last-child {
    border-radius: 0 0 8px 8px;
    border-top: 1px solid #eee;
    color: #d32f2f;
  }

  .profile-dropdown-item:last-child:hover {
    background: #fee2e2;
  }

  .nav-login-btn {
    padding: 8px 16px;
    background: #0a0a0a;
    color: #ffffff;
    border: none;
    border-radius: 6px;
    font-size: 0.75rem;
    font-weight: 600;
    cursor: pointer;
    transition: background 0.15s;
    text-decoration: none;
    display: inline-block;
  }

  .nav-login-btn:hover {
    background: #333;
  }
`;

export default function Header() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useContext(AuthContext);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [profileOpen, setProfileOpen] = useState(false);
  const [selectedAvatar, setSelectedAvatar] = useState(null);
  const [avatarLoaded, setAvatarLoaded] = useState(false);

  // Listen for unread notifications for current user
  useEffect(() => {
  if (!user) {
    setSelectedAvatar(null);
    return;
  }

  // ✅ Load from cache immediately (no black flash)
  const cached = localStorage.getItem(`avatar_${user.uid}`);
  if (cached) {
    const avatar = getAvatarById(cached);
    setSelectedAvatar(avatar || null);
  }

  const fetchAvatar = async () => {
    try {
      const userDocRef = doc(db, "users", user.uid);
      const userDocSnap = await getDoc(userDocRef);
      if (userDocSnap.exists()) {
        const avatarId = userDocSnap.data().avatarId;
        // ✅ Save to cache for next render
        if (avatarId) localStorage.setItem(`avatar_${user.uid}`, avatarId);
        const avatar = getAvatarById(avatarId);
        setSelectedAvatar(avatar || null);
      } else {
        setSelectedAvatar(null);
      }
    } catch (err) {
      console.error("Error fetching avatar:", err);
    }
  };

  fetchAvatar();
}, [user]);

  // Hide Status link on home page
  const isHomePage = location.pathname === '/';

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/');
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const handleBookLaundry = () => {
    if (user) {
      navigate('/machines');
    } else {
      navigate('/login');
    }
  };

  const handleQueueClick = () => {
    if (user) {
      navigate('/queue');
    } else {
      navigate('/login');
    }
  };

  return (
    <>
      <style>{headerStyles}</style>
      <nav className="zl-nav">
        <Link className="nav-logo" to="/">ZLaundry</Link>
        <div className="nav-links">
          <Link to="/">Home</Link>
          <button onClick={handleBookLaundry}>
            Book Laundry
          </button>
          <Link to="/aboutus">
            About Us
          </Link>
        </div>
        <div className="nav-icons">
          <button className="nav-icon" onClick={() => navigate('/notifications')} title="Inbox">
            <img src="/inbox.png" alt="Inbox" />
            {unreadNotifications > 0 && (
              <div className="notification-badge">
                {unreadNotifications > 9 ? '9+' : unreadNotifications}
              </div>
            )}
          </button>
          {user ? (
            <div className="profile-container">
              <button 
                className="profile-button"
                onClick={() => setProfileOpen(!profileOpen)}
                title={user.email}
              >
                {selectedAvatar && selectedAvatar.image && (
                  <img src={selectedAvatar.image} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                )}
                {avatarLoaded && !selectedAvatar && (
                  <span className="profile-initial">{user.email ? user.email[0].toUpperCase() : 'U'}</span>
                )}
              </button>
              {profileOpen && (
                <div className="profile-dropdown">
                  <button className="profile-dropdown-item" onClick={() => { navigate('/profile'); setProfileOpen(false); }}>
                    👤 Profile
                  </button>
                  <button className="profile-dropdown-item" onClick={() => { handleQueueClick(); setProfileOpen(false); }}>
                    📊 Status
                  </button>
                  <button className="profile-dropdown-item" onClick={() => { handleLogout(); setProfileOpen(false); }}>
                    🚪 Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="nav-login-btn">
              Login
            </Link>
          )}
        </div>
      </nav>
    </>
  );
}
