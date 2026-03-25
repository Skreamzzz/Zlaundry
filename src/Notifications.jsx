import { useState, useContext, useEffect } from "react";
import Header from "./Header";
import { AuthContext } from "./AuthContext";
import { db } from "./firebase";
import { collection, query, where, onSnapshot, updateDoc, doc, deleteDoc, getDocs, getDoc } from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import FeedbackModal from "./FeedbackModal";

const notificationStyles = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&display=swap');

  * { box-sizing: border-box; margin: 0; padding: 0; }

  .np-page {
    font-family: 'DM Sans', sans-serif;
    background: #f5f5f0;
    color: #0a0a0a;
    min-height: calc(100vh - 54px);
    padding: 32px 24px 60px;
  }

  .np-inner {
    max-width: 720px;
    margin: 0 auto;
  }

  /* ── TOP BAR ── */
  .np-topbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 6px;
  }

  .np-title {
    font-size: 1.5rem;
    font-weight: 700;
    color: #0a0a0a;
  }

  .np-mark-all-btn {
    font-size: 0.82rem;
    font-weight: 600;
    font-family: 'DM Sans', sans-serif;
    color: #555;
    background: #fff;
    border: 1.5px solid #ddd;
    border-radius: 8px;
    padding: 7px 16px;
    cursor: pointer;
    transition: all 0.15s;
  }

  .np-mark-all-btn:hover {
    border-color: #0a0a0a;
    color: #0a0a0a;
    background: #f0f0ec;
  }

  /* ── TABS ── */
  .np-tabs {
    display: flex;
    gap: 0;
    border-bottom: 1.5px solid #ddd;
    margin-bottom: 24px;
  }

  .np-tab {
    font-size: 0.85rem;
    font-family: 'DM Sans', sans-serif;
    font-weight: 500;
    padding: 10px 18px;
    background: none;
    border: none;
    border-bottom: 2.5px solid transparent;
    cursor: pointer;
    color: #888;
    margin-bottom: -1.5px;
    transition: color 0.15s;
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .np-tab.active {
    color: #0a0a0a;
    border-bottom-color: #0a0a0a;
  }

  .np-tab:hover:not(.active) {
    color: #444;
  }

  .np-tab-pill {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: #ff3b3b;
    color: #fff;
    border-radius: 999px;
    font-size: 0.7rem;
    font-weight: 700;
    padding: 1px 6px;
    min-width: 18px;
  }

  /* ── SECTION LABEL ── */
  .np-section-label {
    font-size: 0.72rem;
    font-weight: 700;
    color: #888;
    text-transform: uppercase;
    letter-spacing: 0.09em;
    margin: 20px 0 10px;
  }

  /* ── NOTIFICATION CARD ── */
  .np-card {
    background: #ffffff;
    border: 1.5px solid #e0e0dc;
    border-radius: 12px;
    padding: 16px 18px;
    margin-bottom: 10px;
    display: flex;
    gap: 14px;
    align-items: flex-start;
    transition: border-color 0.15s, box-shadow 0.15s;
    position: relative;
    cursor: default;
  }

  .np-card:hover {
    border-color: #b0b0a8;
    box-shadow: 0 2px 10px rgba(0,0,0,0.06);
  }

  .np-card.unread {
    background: #fffdf9;
    border-left: 3px solid #e63030;
  }

  /* ── ICON ── */
  .np-icon {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    font-size: 1rem;
    font-weight: 700;
  }

  .np-icon.booking  { background: #dceeff; color: #1458a8; }
  .np-icon.payment  { background: #ddf5e8; color: #0e7a3b; }
  .np-icon.ready    { background: #ede8ff; color: #5236c2; }
  .np-icon.delivery { background: #fff3dc; color: #9a5f00; }
  .np-icon.status   { background: #f0f0ec; color: #555; }

  /* ── UNREAD DOT ── */
  .np-unread-dot {
    position: absolute;
    top: 14px;
    right: 14px;
    width: 9px;
    height: 9px;
    border-radius: 50%;
    background: #e63030;
  }

  /* ── CARD BODY ── */
  .np-card-body {
    flex: 1;
    min-width: 0;
  }

  .np-card-row1 {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-bottom: 6px;
  }

  .np-badge {
    font-size: 0.7rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    padding: 3px 9px;
    border-radius: 5px;
  }

  .np-badge.booking  { background: #dceeff; color: #1458a8; }
  .np-badge.payment  { background: #ddf5e8; color: #0e7a3b; }
  .np-badge.ready    { background: #ede8ff; color: #5236c2; }
  .np-badge.delivery { background: #fff3dc; color: #9a5f00; }
  .np-badge.status   { background: #f0f0ec; color: #555; }

  .np-time {
    font-size: 0.75rem;
    color: #999;
    white-space: nowrap;
    flex-shrink: 0;
  }

  .np-message {
    font-size: 0.9rem;
    color: #1a1a1a;
    line-height: 1.5;
    margin-bottom: 6px;
  }

  .np-order-ref {
    font-size: 0.78rem;
    color: #888;
    margin-bottom: 10px;
  }

  .np-order-link {
    color: #1a68cc;
    cursor: pointer;
    text-decoration: underline;
    text-underline-offset: 2px;
  }

  .np-order-link:hover { opacity: 0.75; }

  /* ── AMOUNT ── */
  .np-amount {
    font-size: 1.2rem;
    font-weight: 700;
    color: #0a0a0a;
    margin-bottom: 3px;
  }

  .np-amount-sub {
    font-size: 0.78rem;
    color: #888;
    margin-bottom: 8px;
  }

  /* ── ACTIONS ── */
  .np-actions {
    display: flex;
    gap: 8px;
    align-items: center;
    flex-wrap: wrap;
    padding-top: 12px;
    border-top: 1px solid #eeede8;
    margin-top: 4px;
  }

  .np-action-btn {
    font-size: 0.75rem;
    font-weight: 600;
    font-family: 'DM Sans', sans-serif;
    padding: 5px 13px;
    border-radius: 6px;
    border: 1.5px solid #ddd;
    background: #fff;
    color: #333;
    cursor: pointer;
    transition: all 0.15s;
  }

  .np-action-btn:hover {
    border-color: #888;
    background: #f5f5f0;
  }

  .np-action-btn.feedback {
    background: #ddf5e8;
    color: #0e7a3b;
    border-color: #a8e4bf;
  }

  .np-action-btn.feedback:hover {
    background: #bbedce;
    border-color: #0e7a3b;
  }

  .np-action-btn.feedback-done {
    background: #f0f0ec;
    color: #999;
    border-color: #e0e0dc;
    cursor: default;
  }

  .np-action-btn.delete {
    color: #c0392b;
    border-color: #f5c6c6;
  }

  .np-action-btn.delete:hover {
    background: #fff0f0;
    border-color: #c0392b;
  }

  /* ── EMPTY STATE ── */
  .np-empty {
    text-align: center;
    padding: 80px 24px;
    color: #aaa;
  }

  .np-empty-icon {
    font-size: 2.5rem;
    margin-bottom: 14px;
  }

  .np-empty-title {
    font-size: 1rem;
    font-weight: 600;
    color: #777;
    margin-bottom: 6px;
  }

  .np-empty-sub {
    font-size: 0.85rem;
    color: #aaa;
  }

  /* ── LOADING ── */
  .np-loading {
    text-align: center;
    padding: 60px 24px;
    color: #aaa;
    font-size: 0.9rem;
  }

  @media (max-width: 600px) {
    .np-page { padding: 16px 14px 40px; }
    .np-topbar { gap: 10px; flex-wrap: wrap; }
    .np-tabs { overflow-x: auto; }
    .np-tab { padding: 10px 14px; white-space: nowrap; }
    .np-card { padding: 14px; }
  }
`;


// ─── ORDER DETAIL MODAL ──────────────────────────────────────
const STATUS_STYLES = {
  Pending:   { bg: "#fff3cd", color: "#7d5a00", dot: "#f0a500" },
  Washing:   { bg: "#dbeafe", color: "#1a4a7a", dot: "#3b82f6" },
  Ready:     { bg: "#d8f3dc", color: "#2d6a4f", dot: "#22c55e" },
  Delivered: { bg: "#f0f0f0", color: "#666",    dot: "#999" },
  Finished:  { bg: "#d8f3dc", color: "#2d6a4f", dot: "#22c55e" },
  Declined:  { bg: "#fee2e2", color: "#7f1d1d", dot: "#dc2626" },
  Cancelled: { bg: "#fee2e2", color: "#7f1d1d", dot: "#dc2626" },
  Received:  { bg: "#dbeafe", color: "#1a4a7a", dot: "#3b82f6" },
  Sorting:   { bg: "#fce7f3", color: "#831843", dot: "#ec4899" },
  Drying:    { bg: "#fef3c7", color: "#92400e", dot: "#f59e0b" },
  Folding:   { bg: "#d1fae5", color: "#065f46", dot: "#10b981" },
  "Ready for Pick Up": { bg: "#d8f3dc", color: "#2d6a4f", dot: "#22c55e" },
  "Pick-up driver is on its way": { bg: "#f3e8ff", color: "#581c87", dot: "#a855f7" },
  "Rider is on its way to deliver your laundry": { bg: "#f3e8ff", color: "#581c87", dot: "#a855f7" },
};

function StatusPill({ status }) {
  const s = STATUS_STYLES[status] || STATUS_STYLES.Pending;
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: "4px 12px", borderRadius: 20, fontSize: 12, fontWeight: 600, background: s.bg, color: s.color }}>
      <span style={{ width: 6, height: 6, borderRadius: "50%", background: s.dot, flexShrink: 0 }} />
      {status}
    </span>
  );
}

function OrderDetailModal({ orderId, onClose }) {
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        // Try by orderNumber first
        const snap = await getDocs(query(collection(db, "orders"), where("orderNumber", "==", orderId)));
        if (!snap.empty) {
          setOrder({ firebaseId: snap.docs[0].id, ...snap.docs[0].data() });
        } else {
          // Fallback: try by firebase doc ID
          const docSnap = await getDoc(doc(db, "orders", orderId));
          if (docSnap.exists()) setOrder({ firebaseId: docSnap.id, ...docSnap.data() });
        }
      } catch (e) {
        console.error("Error fetching order:", e);
      } finally {
        setLoading(false);
      }
    };
    if (orderId) fetchOrder();
  }, [orderId]);

  const GARMENT_PRICES = { "Suit": 230, "Blazers": 200, "Dress": 220, "Coat": 200, "Slacks": 150 };
  const BEDDING_PRICES = { "Pillowcase": 80, "Bedsheet (Single)": 100, "Bedsheet (Queen)": 150, "Comforter": 200, "Blanket": 180, "Curtain (per panel)": 120 };
  const BEDDING_EXTRAS_PRICES = { "Hand Wash": 50, "Extra Rinse": 20, "Hanging Dry": 25 };

  return (
    <div
      style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.55)", zIndex: 2000, display: "flex", alignItems: "center", justifyContent: "center", padding: "16px" }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div style={{ background: "#fff", borderRadius: 16, width: "100%", maxWidth: 520, maxHeight: "90vh", display: "flex", flexDirection: "column", overflow: "hidden", boxShadow: "0 20px 60px rgba(0,0,0,0.2)", fontFamily: "'DM Sans', sans-serif" }}>

        {/* Header */}
        <div style={{ padding: "20px 24px", borderBottom: "1px solid #f0ece9", display: "flex", justifyContent: "space-between", alignItems: "flex-start", background: "#fafaf8", flexShrink: 0 }}>
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "#999", marginBottom: 6 }}>Order Details</div>
            <div style={{ fontFamily: "monospace", fontSize: 15, fontWeight: 700, color: "#1a68cc", letterSpacing: "0.03em" }}>
              {order?.orderNumber || orderId}
            </div>
          </div>
          <button onClick={onClose} style={{ width: 34, height: 34, borderRadius: "50%", border: "1px solid #e8e6e0", background: "#f5f3f0", cursor: "pointer", fontSize: 18, display: "flex", alignItems: "center", justifyContent: "center", color: "#666", flexShrink: 0 }}>×</button>
        </div>

        {/* Body */}
        <div style={{ padding: "20px 24px", overflowY: "auto", flex: 1 }}>
          {loading ? (
            <div style={{ textAlign: "center", padding: "40px", color: "#999", fontSize: 14 }}>Loading order details…</div>
          ) : !order ? (
            <div style={{ textAlign: "center", padding: "40px", color: "#999", fontSize: 14 }}>Order not found.</div>
          ) : (
            <>
              {/* Status + Service */}
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20, padding: "14px 16px", background: "#f5f3f0", borderRadius: 10 }}>
                <div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: "#999", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 4 }}>Service</div>
                  <div style={{ fontSize: 15, fontWeight: 700, color: "#1a1a18" }}>{order.service}</div>
                </div>
                <StatusPill status={order.status} />
              </div>

              {/* Details grid */}
              <div style={{ marginBottom: 20 }}>
                {[
                  ["Type", order.type === "Delivery" ? "🚚 Delivery" : "📍 Pickup"],
                  ...(order.type === "Delivery" ? [["Address", order.address || "—"]] : []),
                  ["Schedule", `${order.date || "—"}${order.time ? " — " + order.time : ""}`],
                  ...(order.detergent && order.detergent !== "—" ? [["Detergent", order.detergent]] : []),
                  ...(order.fabric && order.fabric !== "None" ? [["Fabric Conditioner", order.fabric]] : []),
                  ...(order.estWeight ? [["Est. Weight", `${order.estWeight} kg`]] : []),
                  ...(order.actualWeight ? [["Actual Weight", `${order.actualWeight} kg`]] : []),
                ].map(([k, v]) => (
                  <div key={k} style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", padding: "10px 0", borderBottom: "1px solid #f0ece9", fontSize: 13, gap: 12 }}>
                    <span style={{ color: "#888", fontWeight: 500, flexShrink: 0 }}>{k}</span>
                    <span style={{ fontWeight: 600, color: "#1a1a18", textAlign: "right", wordBreak: "break-word" }}>{v}</span>
                  </div>
                ))}
              </div>

              {/* Garments (Dry Cleaning) */}
              {order.garments && Object.values(order.garments).some(q => q > 0) && (
                <div style={{ marginBottom: 20, padding: "14px 16px", background: "#f5f3f0", borderRadius: 10 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: "#999", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 10 }}>Garments</div>
                  {Object.entries(order.garments).filter(([_, q]) => q > 0).map(([g, q]) => (
                    <div key={g} style={{ display: "flex", justifyContent: "space-between", fontSize: 13, padding: "6px 0", borderBottom: "1px solid #e8e6e0", color: "#1a1a18" }}>
                      <span>{g} × {q}</span>
                      <span style={{ fontWeight: 600, color: "#1a68cc" }}>₱{((GARMENT_PRICES[g] || 0) * q).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Bedding items */}
              {order.beddingItems && Object.values(order.beddingItems).some(q => q > 0) && (
                <div style={{ marginBottom: 20, padding: "14px 16px", background: "#f5f3f0", borderRadius: 10 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: "#999", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 10 }}>Bedding Items</div>
                  {Object.entries(order.beddingItems).filter(([_, q]) => q > 0).map(([item, q]) => (
                    <div key={item} style={{ display: "flex", justifyContent: "space-between", fontSize: 13, padding: "6px 0", borderBottom: "1px solid #e8e6e0", color: "#1a1a18" }}>
                      <span>{item} × {q}</span>
                      <span style={{ fontWeight: 600, color: "#1a68cc" }}>₱{((BEDDING_PRICES[item] || 0) * q).toFixed(2)}</span>
                    </div>
                  ))}
                  {order.beddingExtras?.length > 0 && order.beddingExtras.map(extra => (
                    <div key={extra} style={{ display: "flex", justifyContent: "space-between", fontSize: 13, padding: "6px 0", borderBottom: "1px solid #e8e6e0", color: "#1a1a18" }}>
                      <span>{extra}</span>
                      <span style={{ fontWeight: 600, color: "#1a68cc" }}>₱{(BEDDING_EXTRAS_PRICES[extra] || 0).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Extras (Wash & Fold) */}
              {order.extras?.length > 0 && (
                <div style={{ marginBottom: 20, padding: "14px 16px", background: "#f5f3f0", borderRadius: 10 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: "#999", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>Extras</div>
                  {order.extras.map(e => (
                    <div key={e} style={{ fontSize: 13, padding: "4px 0", color: "#1a1a18" }}>• {e}</div>
                  ))}
                </div>
              )}

              {/* Notes */}
              {order.notes && (
                <div style={{ marginBottom: 20 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: "#999", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>Notes</div>
                  <div style={{ padding: "12px 14px", background: "#fffbf5", border: "1px solid #f0e6d8", borderRadius: 8, fontSize: 13, color: "#1a1a18", lineHeight: 1.6 }}>{order.notes}</div>
                </div>
              )}

              {/* Cost summary */}
              <div style={{ padding: "14px 16px", background: "#f0faf4", border: "1px solid #a8e4bf", borderRadius: 10 }}>
                {order.estimatedCost > 0 && (
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 6 }}>
                    <span style={{ color: "#666" }}>Booking Cost</span>
                    <span style={{ fontWeight: 600, color: "#1a1a18" }}>₱{Number(order.estimatedCost).toFixed(2)}</span>
                  </div>
                )}
                {order.finalCost && (
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 6 }}>
                    <span style={{ color: "#666" }}>Final Cost</span>
                    <span style={{ fontWeight: 700, color: "#0e7a3b", fontSize: 15 }}>₱{Number(order.finalCost).toFixed(2)}</span>
                  </div>
                )}
                {!order.finalCost && order.estimatedCost > 0 && (
                  <div style={{ fontSize: 11, color: "#888", fontStyle: "italic", marginTop: 4 }}>Final cost will be confirmed after weighing.</div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div style={{ padding: "16px 24px", borderTop: "1px solid #f0ece9", display: "flex", justifyContent: "flex-end", flexShrink: 0, background: "#fafaf8" }}>
          <button onClick={onClose} style={{ padding: "9px 24px", borderRadius: 8, fontSize: 13, fontWeight: 600, border: "1px solid #e8e6e0", background: "#1a1a18", color: "#fff", cursor: "pointer", fontFamily: "'DM Sans', sans-serif" }}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

const TYPE_META = {
  booking_confirmed: { label: "Booking Confirmed", icon: "✓", cls: "booking" },
  payment_updated:   { label: "Payment Updated",   icon: "₱", cls: "payment" },
  payment_received:  { label: "Payment Received",  icon: "₱", cls: "payment" },
  order_ready:       { label: "Order Ready",        icon: "★", cls: "ready" },
  delivery_scheduled:{ label: "Delivery Scheduled", icon: "↓", cls: "delivery" },
  status_update:     { label: "Status Update",      icon: "·", cls: "status" },
};

function getMeta(type) {
  return TYPE_META[type] || { label: type?.replace(/_/g, " ") || "Notification", icon: "·", cls: "status" };
}

function isOrderComplete(notif) {
  return (
    notif.type === "order_ready" ||
    notif.message?.toLowerCase().includes("completed") ||
    notif.message?.toLowerCase().includes("ready") ||
    notif.message?.toLowerCase().includes("done")
  );
}

function groupByDate(notifications) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const weekAgo = new Date(today);
  weekAgo.setDate(weekAgo.getDate() - 7);

  const groups = { Today: [], Yesterday: [], "This week": [], Older: [] };

  for (const n of notifications) {
    const d = n.createdAt?.toDate?.() || new Date(n.createdAt);
    const day = new Date(d);
    day.setHours(0, 0, 0, 0);
    if (day.getTime() === today.getTime()) groups["Today"].push(n);
    else if (day.getTime() === yesterday.getTime()) groups["Yesterday"].push(n);
    else if (day >= weekAgo) groups["This week"].push(n);
    else groups["Older"].push(n);
  }

  return groups;
}

function formatTime(timestamp) {
  if (!timestamp) return "";
  const date = timestamp.toDate?.() || new Date(timestamp);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);
  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export default function Notifications() {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feedbackOrder, setFeedbackOrder] = useState(null);
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [activeTab, setActiveTab] = useState("all");

  useEffect(() => {
    if (!user) { navigate("/login"); return; }
    setLoading(true);
    const q = query(collection(db, "notifications"), where("userId", "==", user.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const notifs = snapshot.docs
        .map((doc) => ({ id: doc.id, ...doc.data() }))
        .sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0));
      setNotifications(notifs);
      setLoading(false);
    });
    return () => unsubscribe();
  }, [user, navigate]);

  const markAsRead = async (notifId, isRead) => {
    try { await updateDoc(doc(db, "notifications", notifId), { isRead: !isRead }); }
    catch (e) { console.error(e); }
  };

  const deleteNotification = async (notifId) => {
    try { await deleteDoc(doc(db, "notifications", notifId)); }
    catch (e) { console.error(e); }
  };

  const markAllAsRead = async () => {
    try {
      for (const n of notifications.filter((n) => !n.isRead)) {
        await updateDoc(doc(db, "notifications", n.id), { isRead: true });
      }
    } catch (e) { console.error(e); }
  };

  const handleGiveFeedback = async (notif) => {
    try {
      if (!notif.orderId) { alert("Order ID not found."); return; }
      const snap = await getDocs(query(collection(db, "orders"), where("orderNumber", "==", notif.orderId)));
      if (!snap.empty) {
        const orderDoc = snap.docs[0];
        const d = orderDoc.data();
        setFeedbackOrder({
          firebaseId: orderDoc.id,
          notificationId: notif.id,
          id: d.orderNumber || d.id || notif.orderId,
          name: d.name,
          service: d.service,
          type: d.type,
        });
      } else {
        alert("Could not find order details.");
      }
    } catch (e) { alert("Error opening feedback: " + e.message); }
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const filtered = notifications.filter((n) => {
    if (activeTab === "unread") return !n.isRead;
    if (activeTab === "orders") return !!n.orderId;
    if (activeTab === "payments") return n.type === "payment_updated" || n.type === "payment_received";
    return true;
  });

  const groups = groupByDate(filtered);

  return (
    <>
      <style>{notificationStyles}</style>
      <Header />
      <div className="np-page">
        <div className="np-inner">

          {/* Top bar */}
          <div className="np-topbar">
            <h1 className="np-title">Notifications</h1>
            {unreadCount > 0 && (
              <button className="np-mark-all-btn" onClick={markAllAsRead}>
                Mark all as read
              </button>
            )}
          </div>

          {/* Tabs */}
          <div className="np-tabs">
            {[
              { key: "all",      label: "All" },
              { key: "unread",   label: "Unread", count: unreadCount },
            
            ].map((tab) => (
              <button
                key={tab.key}
                className={`np-tab${activeTab === tab.key ? " active" : ""}`}
                onClick={() => setActiveTab(tab.key)}
              >
                {tab.label}
                {tab.count > 0 && <span className="np-tab-pill">{tab.count}</span>}
              </button>
            ))}
          </div>

          {/* Content */}
          {loading ? (
            <div className="np-loading">Loading notifications…</div>
          ) : filtered.length === 0 ? (
            <div className="np-empty">
              <div className="np-empty-icon">🔔</div>
              <div className="np-empty-title">No notifications</div>
              <div className="np-empty-sub">
                {activeTab === "unread" ? "You're all caught up!" : "Nothing here yet."}
              </div>
            </div>
          ) : (
            Object.entries(groups).map(([groupLabel, items]) => {
              if (!items.length) return null;
              return (
                <div key={groupLabel}>
                  <div className="np-section-label">{groupLabel}</div>
                  {items.map((notif) => {
                    const meta = getMeta(notif.type);
                    const complete = isOrderComplete(notif);
                    return (
                      <div
                        key={notif.id}
                        className={`np-card${!notif.isRead ? " unread" : ""}`}
                      >
                        {!notif.isRead && <div className="np-unread-dot" />}

                        {/* Icon */}
                        <div className={`np-icon ${meta.cls}`}>
                          {meta.icon}
                        </div>

                        {/* Body */}
                        <div className="np-card-body">
                          <div className="np-card-row1">
                            <span className={`np-badge ${meta.cls}`}>{meta.label}</span>
                            <span className="np-time">{formatTime(notif.createdAt)}</span>
                          </div>

                          <div className="np-message">{notif.message}</div>

                          {notif.amount && (
                            <div>
                              <div className="np-amount">₱{notif.amount.toFixed(2)}</div>
                              {notif.previousAmount && notif.previousAmount !== notif.amount && (
                                <div className="np-amount-sub">
                                  Updated from ₱{notif.previousAmount.toFixed(2)}
                                </div>
                              )}
                            </div>
                          )}

                          {notif.orderId && (
                            <div className="np-order-ref">
                              Order{" "}
                              <span
                                className="np-order-link"
                                onClick={() => setSelectedOrderId(notif.orderId)}
                              >
                                {notif.orderId}
                              </span>
                            </div>
                          )}

                          {/* Actions */}
                          <div className="np-actions">
                            {notif.orderId && complete && (
                              notif.feedbackGiven ? (
                                <button className="np-action-btn feedback-done" disabled>
                                  ✓ Feedback Given
                                </button>
                              ) : (
                                <button
                                  className="np-action-btn feedback"
                                  onClick={() => handleGiveFeedback(notif)}
                                >
                                  💬 Give Feedback
                                </button>
                              )
                            )}
                            <button
                              className="np-action-btn"
                              onClick={() => markAsRead(notif.id, notif.isRead)}
                            >
                              {notif.isRead ? "Mark as unread" : "Mark as read"}
                            </button>
                            <button
                              className="np-action-btn delete"
                              onClick={() => deleteNotification(notif.id)}
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })
          )}
        </div>
      </div>

      {selectedOrderId && (
        <OrderDetailModal
          orderId={selectedOrderId}
          onClose={() => setSelectedOrderId(null)}
        />
      )}

      {feedbackOrder && (
        <FeedbackModal
          orderId={feedbackOrder.firebaseId}
          userId={user.uid}
          notificationId={feedbackOrder.notificationId}
          orderDetails={{
            id: feedbackOrder.id,
            name: feedbackOrder.name,
            service: feedbackOrder.service,
            type: feedbackOrder.type,
          }}
          onClose={() => setFeedbackOrder(null)}
          onSubmitSuccess={() => {
            setFeedbackOrder(null);
          }}
        />
      )}
    </>
  );
}