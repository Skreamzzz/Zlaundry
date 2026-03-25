import { useState, useContext, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "./AuthContext";
import { db } from "./firebase";
import { collection, onSnapshot, doc, updateDoc, deleteDoc, addDoc, query, where, getDocs, serverTimestamp } from "firebase/firestore";
import ViewCancellationReasonModal from "./ViewCancellationReasonModal";

const initialOrders = [
  { id: "ZL-20260306-001", name: "Maria Santos", phone: "09171234567", service: "Wash & Fold", detergent: "Surf", estWeight: 5, actualWeight: null, status: "Pending", type: "Delivery", address: "123 Rizal St, Pasig City", date: "Mar 6, 2026", time: "2:00 PM", notes: "" },
  { id: "ZL-20260306-002", name: "Juan dela Cruz", phone: "09281234567", service: "Dry Cleaning", detergent: "—", estWeight: null, actualWeight: null, status: "Washing", type: "Delivery", address: "45 Mayon Ave, QC", date: "Mar 7, 2026", time: "10:00 AM", notes: "" },
  { id: "ZL-20260306-003", name: "Ana Reyes", phone: "09391234567", service: "Delicates", detergent: "Ariel", estWeight: 3, actualWeight: 3.2, status: "Ready", type: "Pickup", address: "—", date: "Mar 6, 2026", time: "4:00 PM", notes: "Handle with care" },
  { id: "ZL-20260306-004", name: "Carlo Mendoza", phone: "09501234567", service: "Bedding", detergent: "Tide", estWeight: 8, actualWeight: null, status: "Pending", type: "Delivery", address: "78 Padre Faura, Manila", date: "Mar 6, 2026", time: "3:00 PM", notes: "" },
  { id: "ZL-20260306-005", name: "Liza Gomez", phone: "09611234567", service: "Wash & Fold", detergent: "Pride", estWeight: 4, actualWeight: 4.5, status: "Delivered", type: "Delivery", address: "12 Taft Ave, Manila", date: "Mar 6, 2026", time: "9:00 AM", notes: "" },
  { id: "ZL-20260306-006", name: "Paolo Villanueva", phone: "09721234567", service: "Dry Cleaning", detergent: "—", estWeight: null, actualWeight: null, status: "Pending", type: "Pickup", address: "—", date: "Mar 6, 2026", time: "5:00 PM", notes: "Suit + blazer" },
  { id: "ZL-20260306-007", name: "Grace Tan", phone: "09831234567", service: "Wash & Fold", detergent: "Breeze", estWeight: 6, actualWeight: 6.1, status: "Ready", type: "Delivery", address: "55 Katipunan Ave, QC", date: "Mar 6, 2026", time: "6:00 PM", notes: "" },
];

const STATUS_STYLES = {
  Pending:   { bg: "#fff3cd", color: "#7d5a00", dot: "#f0a500" },
  Washing:   { bg: "#dbeafe", color: "#1a4a7a", dot: "#3b82f6" },
  Ready:     { bg: "#d8f3dc", color: "#2d6a4f", dot: "#22c55e" },
  Delivered: { bg: "#f0f0f0", color: "#666",    dot: "#999" },
  Declined:  { bg: "#fee2e2", color: "#7f1d1d", dot: "#dc2626" },
  // Pickup statuses
  "Received": { bg: "#dbeafe", color: "#1a4a7a", dot: "#3b82f6" },
  "Sorting": { bg: "#fce7f3", color: "#831843", dot: "#ec4899" },
  "Washing": { bg: "#dbeafe", color: "#1a4a7a", dot: "#3b82f6" },
  "Drying": { bg: "#fef3c7", color: "#92400e", dot: "#f59e0b" },
  "Folding": { bg: "#d1fae5", color: "#065f46", dot: "#10b981" },
  "Ready for Pick Up": { bg: "#d8f3dc", color: "#2d6a4f", dot: "#22c55e" },
  "Finished": { bg: "#d8f3dc", color: "#2d6a4f", dot: "#22c55e" },
  // Delivery statuses
  "Pick-up driver is on its way": { bg: "#f3e8ff", color: "#581c87", dot: "#a855f7" },
  "Rider is on its way to deliver your laundry": { bg: "#f3e8ff", color: "#581c87", dot: "#a855f7" },
};

const styles = {
  root: { fontFamily: "'DM Sans', sans-serif", background: "#f5f3f0", minHeight: "100vh", display: "flex", flexDirection: "column", color: "#1a1a18" },
  nav: { background: "#1a1a18", color: "#f2f0ea", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 32px", height: 60, position: "sticky", top: 0, zIndex: 100, boxShadow: "0 2px 8px rgba(0,0,0,0.1)" },
  navLogo: { fontSize: 18, fontWeight: 700, letterSpacing: "0.05em", textTransform: "uppercase" },
  navSub: { fontWeight: 400, opacity: 0.7, fontSize: 12, marginLeft: 12, textTransform: "none", letterSpacing: 0, color: "#3ddc6e" },
  navRight: { display: "flex", alignItems: "center", gap: 16, fontSize: 13, opacity: 0.9 },
  avatar: { width: 36, height: 36, background: "#3ddc6e", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: 700, color: "#1a1a18" },
  layout: { display: "flex", flex: 1 },
  aside: { width: 240, background: "#fff", borderRight: "1px solid #e8e6e0", padding: "28px 0", flexShrink: 0, position: "sticky", top: 60, maxHeight: "calc(100vh - 60px)", overflowY: "auto" },
  sideSection: { padding: "0 12px", marginBottom: 20 },
  sideLabel: { fontSize: 9, fontWeight: 700, letterSpacing: "0.15em", textTransform: "uppercase", color: "#999", padding: "0 12px", marginBottom: 10 },
  main: { flex: 1, padding: "28px 40px", overflowY: "auto", background: "#f5f3f0" },
  pageHeader: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 32, gap: 16 },
  pageTitle: { fontSize: 28, fontWeight: 700 },
  pageSub: { fontSize: 13, color: "#888", marginTop: 4 },
  statsRow: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16, marginBottom: 32 },
  statCard: { background: "#fff", border: "none", borderRadius: 14, padding: 24, boxShadow: "0 2px 8px rgba(0,0,0,0.04)", transition: "all 0.2s", cursor: "default" },
  statLabel: { fontSize: 11, fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", color: "#999", marginBottom: 10 },
  statValue: { fontSize: 32, fontWeight: 700, fontFamily: "'DM Mono', monospace", marginBottom: 6 },
  statSub: { fontSize: 12, color: "#999" },
  searchBox: { display: "flex", alignItems: "center", gap: 8, background: "#fff", border: "1px solid #e8e6e0", borderRadius: 10, padding: "10px 16px", width: 280, boxShadow: "0 2px 4px rgba(0,0,0,0.02)" },
  searchInput: { flex: 1, border: "none", outline: "none", fontSize: 13, fontFamily: "'DM Sans', sans-serif", background: "transparent" },
  card: { background: "#fff", border: "none", borderRadius: 14, overflow: "hidden", marginBottom: 24, boxShadow: "0 2px 8px rgba(0,0,0,0.04)" },
  cardHeader: { padding: "20px 24px", borderBottom: "1px solid #f0ece9", display: "flex", alignItems: "center", justifyContent: "space-between", background: "#fafaf8" },
  cardTitle: { fontSize: 16, fontWeight: 600 },
  filterRow: { display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" },
  table: { width: "100%", borderCollapse: "collapse" },
  th: { textAlign: "left", fontSize: 11, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "#999", padding: "14px 24px", borderBottom: "1px solid #f0ece9", background: "#fafaf8" },
  td: { padding: "16px 24px", fontSize: 13, borderBottom: "1px solid #f0ece9", verticalAlign: "middle" },
  tr: { transition: "background 0.15s" },
  orderId: { fontFamily: "'DM Mono', monospace", fontSize: 12, fontWeight: 600, color: "#3ddc6e" },
  customerName: { fontWeight: 600, fontSize: 13 },
  customerSub: { fontSize: 12, color: "#999", marginTop: 2 },
  scheduleGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 18 },
  scheduleCard: { background: "#fff", border: "1px solid #e8e6e0", borderRadius: 14, padding: 20, boxShadow: "0 2px 4px rgba(0,0,0,0.02)", transition: "all 0.2s", cursor: "pointer" },
  scheduleTime: { fontFamily: "'DM Mono', monospace", fontSize: 12, fontWeight: 600, color: "#3ddc6e", marginBottom: 8 },
  scheduleName: { fontSize: 14, fontWeight: 700, color: "#1a1a18", marginBottom: 6 },
  scheduleDetail: { fontSize: 12, color: "#888", marginBottom: 12 },
  scheduleAddr: { fontSize: 12, background: "#f5f3f0", color: "#333", padding: "8px 12px", borderRadius: 8, marginBottom: 12, wordBreak: "break-word" },
  serviceTag: { display: "inline-block", padding: "4px 12px", borderRadius: 20, fontSize: 11, fontWeight: 600 },
  modalOverlay: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", zIndex: 200, display: "flex", alignItems: "center", justifyContent: "center" },
  modal: { background: "#fff", borderRadius: 18, width: 500, maxWidth: "90%", maxHeight: "90vh", display: "flex", flexDirection: "column", boxShadow: "0 20px 60px rgba(0,0,0,0.25)", overflow: "hidden" },
  modalHeader: { padding: "24px", borderBottom: "1px solid #f0ece9", display: "flex", justifyContent: "space-between", alignItems: "center", position: "sticky", top: 0, background: "#fff" },
  modalBody: { padding: 24, flex: 1, overflowY: "auto", overflowX: "hidden", minHeight: 0 },
  detailRow: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 0", borderBottom: "1px solid #f0ece9", fontSize: 13 },
  detailKey: { color: "#888", fontWeight: 500 },
  detailVal: { fontWeight: 600 },
  weightBox: { marginTop: 20, padding: 18, background: "#f5f3f0", borderRadius: 12 },
  miniLabel: { fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: "#999", marginBottom: 10 },
  modalFooter: { padding: "20px 24px", borderTop: "1px solid #f0ece9", display: "flex", gap: 12, justifyContent: "flex-end", flexShrink: 0, flexWrap: "wrap", overflowX: "hidden" },
  toast: { position: "fixed", bottom: 24, right: 24, background: "#1a1a18", color: "#fff", padding: "14px 20px", borderRadius: 10, fontSize: 13, fontWeight: 600, zIndex: 999, boxShadow: "0 8px 24px rgba(0,0,0,0.2)" },
  emptyState: { textAlign: "center", padding: "60px 20px", color: "#999" },
  btn: { padding: "8px 16px", borderRadius: 8, fontSize: 12, fontWeight: 600, border: "1px solid #e8e6e0", background: "#f5f3f0", color: "#1a1a18", cursor: "pointer", fontFamily: "'DM Sans', sans-serif", transition: "all 0.15s" },
  btnSmall: { padding: "6px 12px", borderRadius: 6, fontSize: 11, fontWeight: 600, border: "1px solid #e8e6e0", background: "#f5f3f0", cursor: "pointer", fontFamily: "'DM Sans', sans-serif", transition: "all 0.15s" },
  btnPrimary: { padding: "8px 16px", borderRadius: 8, fontSize: 12, fontWeight: 600, border: "none", background: "#1a1a18", color: "#fff", cursor: "pointer", fontFamily: "'DM Sans', sans-serif", transition: "all 0.15s" },
};

function StatusPill({ status }) {
  const s = STATUS_STYLES[status] || STATUS_STYLES.Pending;
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: "4px 10px", borderRadius: 20, fontSize: 11, fontWeight: 600, background: s.bg, color: s.color }}>
      <span style={{ width: 6, height: 6, borderRadius: "50%", background: s.dot, display: "inline-block" }} />
      {status}
    </span>
  );
}

// Helper function to calculate final cost based on service & actual weight
const calculateFinalCost = (order) => {
  if (!order.actualWeight) return null;

  switch (order.service) {
    case "Wash & Fold":
      return order.actualWeight * 40; // ₱40 per kg

    case "Delicates":
      return order.actualWeight * 60; // ₱60 per kg

    case "Dry Cleaning":
      // Estimate based on typical garments (average ₱200 per item)
      return order.actualWeight ? order.actualWeight * 25 : 200;

    case "Bedding":
      // Estimate based on typical bedding items (average ₱140)
      return order.actualWeight ? order.actualWeight * 20 : 140;

    default:
      return null;
  }
};

// Calculate estimated cost (for comparison) - also serves as fallback if not in Firebase
const calculateEstimatedCost = (order) => {
  // If already stored in Firebase, use that
  if (order.estimatedCost) return order.estimatedCost;

  // Otherwise calculate based on service type
  switch (order.service) {
    case "Wash & Fold":
      return order.estWeight ? order.estWeight * 40 : 0;
    case "Delicates":
      return order.estWeight ? order.estWeight * 60 : 0;
    case "Dry Cleaning":
      // Estimate average dry cleaning cost (typical garment ₱200, assume 1-2 items)
      return 400;
    case "Bedding":
      // Estimate average bedding cost (typical bedsheet ₱125-150)
      return 300;
    default:
      return 0;
  }
};

// Create payment notification and revenue record
const createPaymentNotification = async (order, finalCost) => {
  try {
    if (!finalCost || !order.userId) return;

    const estimatedCost = calculateEstimatedCost(order);

    // Create notification in notifications collection
    await addDoc(collection(db, "notifications"), {
      userId: order.userId,
      orderId: order.orderNumber,
      firebaseId: order.firebaseId,
      type: "payment_updated",
      message: `Final cost for order ${order.orderNumber} has been confirmed by staff.`,
      amount: finalCost,
      previousAmount: estimatedCost,
      createdAt: serverTimestamp(),
      isRead: false,
    });

    console.log("✅ Payment notification created for user:", order.userId);

    // Create or update revenue record
    const revenueQuery = query(
      collection(db, "revenue"),
      where("orderId", "==", order.orderNumber)
    );
    const revenueSnapshot = await getDocs(revenueQuery);

    if (revenueSnapshot.empty) {
      // Create new revenue record
      await addDoc(collection(db, "revenue"), {
        orderId: order.orderNumber,
        userId: order.userId,
        customerName: order.name,
        service: order.service,
        amount: finalCost,
        status: "pending_confirmation",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      console.log("✅ Revenue record created");
    } else {
      // Update existing revenue record
      const revenueDoc = revenueSnapshot.docs[0];
      await updateDoc(doc(db, "revenue", revenueDoc.id), {
        amount: finalCost,
        updatedAt: serverTimestamp(),
      });
      console.log("✅ Revenue record updated");
    }
  } catch (error) {
    console.error("❌ Error creating payment notification:", error);
  }
};

// Status notification messages for pickup orders
const STATUS_NOTIFICATION_MESSAGES = {
  "Received": "Your laundry has been received by ZLaundry and will be processed shortly.",
  "Sorting": "Your laundry is now being sorted for proper washing.",
  "Washing": "Your laundry is currently being washed.",
  "Drying": "Your laundry is now drying.",
  "Folding": "Your laundry is being neatly folded.",
  "Ready for Pick Up": "Your laundry is ready! You may now pick it up at ZLaundry.",
  "Delivered": "Your laundry has been delivered! Thank you for choosing ZLaundry.",
};

// Laundry status progression flow
const LAUNDRY_STATUS_FLOW = ["Received", "Sorting", "Washing", "Drying", "Folding", "Ready for Pick Up", "Finished"];

// Get next status in the flow
const getNextStatus = (currentStatus) => {
  const currentIndex = LAUNDRY_STATUS_FLOW.indexOf(currentStatus);
  if (currentIndex === -1 || currentIndex === LAUNDRY_STATUS_FLOW.length - 1) return null;
  return LAUNDRY_STATUS_FLOW[currentIndex + 1];
};

// Create status update notification for all orders
const createStatusNotification = async (order, newStatus) => {
  try {
    if (!order.userId) return;
    // Send status notifications for all order types
    
    let message = STATUS_NOTIFICATION_MESSAGES[newStatus];
    if (!message) return;

    // Use different message for Delivery orders when ready
    if (order.type === "Delivery" && newStatus === "Ready for Pick Up") {
      message = "Your laundry is ready! Our Delivery Rider will deliver it to your house shortly.";
    }

    await addDoc(collection(db, "notifications"), {
      userId: order.userId,
      orderId: order.orderNumber,
      firebaseId: order.firebaseId,
      type: "status_update",
      message: message,
      status: newStatus,
      createdAt: serverTimestamp(),
      isRead: false,
    });

    console.log("✅ Status notification created for user:", order.userId, "Status:", newStatus);
  } catch (error) {
    console.error("❌ Error creating status notification:", error);
  }
};

function SidebarItem({ icon, label, badge, active, onClick }) {
  return (
    <button onClick={onClick} style={{ 
      display: "flex", 
      alignItems: "center", 
      gap: 12, 
      padding: "12px 14px", 
      borderRadius: 10, 
      fontSize: 13, 
      fontWeight: active ? 600 : 500, 
      color: active ? "#1a1a18" : "#666", 
      background: active ? "#f0f0f0" : "transparent", 
      border: "none", 
      width: "100%", 
      textAlign: "left", 
      cursor: "pointer", 
      marginBottom: 4, 
      transition: "all 0.15s"
    }}>
      <span style={{ fontSize: 18, width: 24, textAlign: "center" }}>{icon}</span>
      {label}
      {badge != null && badge > 0 && (
        <span style={{ marginLeft: "auto", background: "#ff6b6b", color: "#fff", fontSize: 10, fontWeight: 700, padding: "4px 8px", borderRadius: 6, fontFamily: "'DM Mono', monospace", minWidth: 20, textAlign: "center" }}>{badge}</span>
      )}
    </button>
  );
}

function FilterBtn({ label, active, onClick }) {
  return (
    <button onClick={onClick} style={{ 
      padding: "8px 16px", 
      borderRadius: 8, 
      fontSize: 12, 
      fontWeight: 600, 
      border: `1px solid ${active ? "#1a1a18" : "#e8e6e0"}`, 
      background: active ? "#1a1a18" : "#fff", 
      color: active ? "#fff" : "#666", 
      cursor: "pointer", 
      fontFamily: "'DM Sans', sans-serif", 
      transition: "all 0.15s"
    }}>
      {label}
    </button>
  );
}

function Btn({ children, dark, onClick }) {
  return (
    <button onClick={onClick} style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "9px 18px", borderRadius: 8, fontSize: 13, fontWeight: 500, fontFamily: "'DM Sans', sans-serif", cursor: "pointer", border: dark ? "none" : "1px solid #d4d1c8", background: dark ? "#1a1a18" : "transparent", color: dark ? "#f2f0ea" : "#1a1a18", transition: "all 0.15s" }}>
      {children}
    </button>
  );
}

function OrderModal({ order, onClose, onSave, onDelete, machines = [], isViewOnly = false }) {
  const [status, setStatus] = useState(order.status);
  const [weight, setWeight] = useState(order.actualWeight ?? "");
  const [notes, setNotes] = useState(order.notes);
  const [useEstimated, setUseEstimated] = useState(!order.actualWeight);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [selectedMachine, setSelectedMachine] = useState(order.machineId || "");
  const [showStatusConfirm, setShowStatusConfirm] = useState(false);
  const [pendingStatusChange, setPendingStatusChange] = useState(null);
  const [editableGarments, setEditableGarments] = useState(order.garments || {});
  const [editableBeddingItems, setEditableBeddingItems] = useState(order.beddingItems || {});
  const [editableBeddingExtras, setEditableBeddingExtras] = useState(order.beddingExtras || []);
  
  // Get available machines (only show if status is Pending or Accepted and not yet assigned)
  const availableMachines = (order.status === "Pending" || order.status === "Accepted") ? machines.filter(m => m.status === "Available") : [];
  
  // Check if EditButton was already used
  const canUseEditButton = order.status === "Pending" && !order.editedOnce;

  // Calculate pricing
  const getPricePerKg = () => {
    switch (order.service) {
      case "Wash & Fold":
        return 40;
      case "Delicates":
        return 60;
      default:
        return 0;
    }
  };

  // Calculate service cost for Dry Cleaning based on garments
  const calculateDryCleaningCost = () => {
    if (!order.garments) return 0;
    const garmentPrices = {
      "Suit": 230,
      "Blazers": 200,
      "Dress": 220,
      "Coat": 200,
      "Slacks": 150,
    };
    return Object.entries(order.garments).reduce((total, [garment, qty]) => {
      return total + (garmentPrices[garment] || 0) * qty;
    }, 0);
  };

  // Calculate service cost for Bedding based on items
  const calculateBeddingCost = () => {
    if (!order.beddingItems) return 0;
    const beddingPrices = {
      "Pillowcase": 80,
      "Bedsheet (Single)": 100,
      "Bedsheet (Queen)": 150,
      "Comforter": 200,
      "Blanket": 180,
      "Curtain (per panel)": 120,
    };
    const beddingExtrasPrices = {
      "Hand Wash": 50,
      "Extra Rinse": 20,
      "Hanging Dry": 25,
    };
    const itemsCost = Object.entries(order.beddingItems).reduce((total, [item, qty]) => {
      return total + (beddingPrices[item] || 0) * qty;
    }, 0);
    const extrasCost = (order.beddingExtras || []).reduce((total, extra) => {
      return total + (beddingExtrasPrices[extra] || 0);
    }, 0);
    return itemsCost + extrasCost;
  };

  const estimatedPrice = order.estWeight ? order.estWeight * getPricePerKg() : null;
  const actualPrice = weight && weight !== "" ? parseFloat(weight) * getPricePerKg() : null;
  
  // Get service cost based on service type
  const getServiceCost = () => {
    if (order.service === "Dry Cleaning") {
      return calculateDryCleaningCost();
    } else if (order.service === "Bedding") {
      return calculateBeddingCost();
    } else if (order.service === "Wash & Fold" || order.service === "Delicates") {
      return estimatedPrice;
    }
    return 0;
  };

  // Calculate edited dry cleaning cost
  const calculateEditedDryCleaningCost = () => {
    if (!editableGarments) return 0;
    const garmentPrices = {
      "Suit": 230,
      "Blazers": 200,
      "Dress": 220,
      "Coat": 200,
      "Slacks": 150,
    };
    return Object.entries(editableGarments).reduce((total, [garment, qty]) => {
      return total + (garmentPrices[garment] || 0) * qty;
    }, 0);
  };

  // Calculate edited bedding cost
  const calculateEditedBeddingCost = () => {
    if (!editableBeddingItems) return 0;
    const beddingPrices = {
      "Pillowcase": 80,
      "Bedsheet (Single)": 100,
      "Bedsheet (Queen)": 150,
      "Comforter": 200,
      "Blanket": 180,
      "Curtain (per panel)": 120,
    };
    const beddingExtrasPrices = {
      "Hand Wash": 50,
      "Extra Rinse": 20,
      "Hanging Dry": 25,
    };
    const itemsCost = Object.entries(editableBeddingItems).reduce((total, [item, qty]) => {
      return total + (beddingPrices[item] || 0) * qty;
    }, 0);
    const extrasCost = (editableBeddingExtras || []).reduce((total, extra) => {
      return total + (beddingExtrasPrices[extra] || 0);
    }, 0);
    return itemsCost + extrasCost;
  };

  return (
    <div style={styles.modalOverlay} onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={styles.modal}>
        <div style={styles.modalHeader}>
          <div>
            <div style={{ fontSize: 18, fontWeight: 700, color: "#1a1a18" }}>{order.name}</div>
            <div style={{ ...styles.orderId, marginTop: 6, color: "#3ddc6e" }}>{order.id}</div>
          </div>
          <button onClick={onClose} style={{ width: 36, height: 36, borderRadius: "50%", border: "1px solid #e8e6e0", background: "#f5f3f0", cursor: "pointer", fontSize: 18, display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.15s", color: "#1a1a18" }}>×</button>
        </div>

        <div style={styles.modalBody}>
          <div style={{ marginBottom: 24 }}>
            <div style={{ ...styles.miniLabel, marginBottom: 12, color: "#666" }}>Order Details</div>
            {[
              ["Service", order.service, "🧺"],
              ["Phone", order.phone || "—", "📱"],
              ["Detergent", order.detergent, "💧"],
              ["Booking Cost", `₱${(order.estimatedCost || calculateEstimatedCost(order)).toFixed(2)}`, "💰"],
              ...(order.service === "Wash & Fold" || order.service === "Delicates" ? [["Est. Weight", order.estWeight != null ? `${order.estWeight} kg` : "—", "⚖️"]] : []),
              ["Type", order.type, order.type === "Delivery" ? "🚚" : "📍"],
              ...(order.type === "Delivery" ? [["Address", order.address, "📍"]] : []),
              ["Schedule", `${order.date} — ${order.time}`, "📅"],
            ].map(([k, v, icon]) => (
              <div key={k} style={{ ...styles.detailRow, borderBottom: "1px solid #f0ece9", paddingTop: 12, paddingBottom: 12, color: "#1a1a18" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{ fontSize: 14 }}>{icon}</span>
                  <span style={{ ...styles.detailKey, color: "#666" }}>{k}</span>
                </div>
                <span style={{ ...styles.detailVal, color: "#1a1a18" }}>{v}</span>
              </div>
            ))}
          </div>

            {order.machineId && machines.length > 0 && (
              <div style={{ marginBottom: 24, padding: "18px", background: "#f0f5f0", borderRadius: 12, color: "#1a1a18", border: "1px solid #3ddc6e" }}>
                <div style={{ ...styles.miniLabel, marginBottom: 12, color: "#2d6a4f" }}>🫧 Assigned Machine</div>
                <div style={{ padding: "12px 14px", background: "#fff", border: "1px solid #3ddc6e", borderRadius: 8, fontSize: 13, color: "#1a1a18", fontWeight: 600 }}>
                  {machines.find(m => m.firebaseId === order.machineId)?.name || "Machine Not Found"} ({machines.find(m => m.firebaseId === order.machineId)?.type || ""}) - {machines.find(m => m.firebaseId === order.machineId)?.capacity || ""}
                </div>
              </div>
            )}
            
            {!isViewOnly && order.status === "Accepted" && !order.machineId && availableMachines.length > 0 && (
              <div style={{ marginBottom: 24, padding: "18px", background: "#dbeafe", borderRadius: 12, color: "#1a4a7a", border: "1px solid #3b82f6" }}>
                <div style={{ ...styles.miniLabel, marginBottom: 12, color: "#1a4a7a" }}>🫧 Select a Machine to Start</div>
                <select 
                  value={selectedMachine} 
                  onChange={(e) => setSelectedMachine(e.target.value)} 
                  style={{ width: "100%", padding: "10px 14px", border: "1px solid #3b82f6", borderRadius: 8, fontSize: 13, fontFamily: "'DM Sans', sans-serif", background: "#fff", cursor: "pointer", outline: "none", color: "#1a1a18", fontWeight: 500 }}
                >
                  <option value="">-- Select a machine --</option>
                  {availableMachines.map(m => (
                    <option key={m.firebaseId} value={m.firebaseId}>
                      {m.name} ({m.type}) - {m.capacity}
                    </option>
                  ))}
                </select>
              </div>
            )}
            
            {!isViewOnly && order.status !== "Pending" && order.status !== "Accepted" && (
              <div style={{ marginBottom: 24, padding: "18px", background: "#f5f3f0", borderRadius: 12, color: "#1a1a18" }}>
                <div style={{ ...styles.miniLabel, marginBottom: 12, color: "#666" }}>Status Update</div>
                
                {/* Show step-by-step progression for orders in laundry flow */}
                {LAUNDRY_STATUS_FLOW.includes(order.status) && order.status !== "Finished" ? (
                  <div>
                    <div style={{ fontSize: 12, marginBottom: 12, padding: "12px", background: "#fff", borderRadius: 8, border: "1px solid #e8e6e0", color: "#666" }}>
                      Current Step: <strong>{order.status}</strong>
                    </div>
                    <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                      <div style={{ fontSize: 12, color: "#666", fontWeight: 500 }}>Next:</div>
                      <button 
                        onClick={() => {
                          const nextStatus = getNextStatus(order.status);
                          if (nextStatus) {
                            setPendingStatusChange(nextStatus);
                            setShowStatusConfirm(true);
                          }
                        }}
                        style={{
                          padding: "8px 16px",
                          borderRadius: 8,
                          fontSize: 12,
                          fontWeight: 600,
                          border: "none",
                          background: "#3ddc6e",
                          color: "#1a1a18",
                          cursor: "pointer",
                          fontFamily: "'DM Sans', sans-serif",
                          transition: "all 0.15s"
                        }}
                      >
                        {getNextStatus(order.status) || "Finished"}
                      </button>
                    </div>
                  </div>
                ) : order.status !== "Declined" ? (
                  <select value={status} onChange={e => setStatus(e.target.value)} style={{ width: "100%", padding: "10px 14px", border: "1px solid #e8e6e0", borderRadius: 8, fontSize: 13, fontFamily: "'DM Sans', sans-serif", background: "#fff", cursor: "pointer", outline: "none", color: "#1a1a18" }}>
                    {order.type === "Pickup" ? (
                      ["Received", "Sorting", "Washing", "Drying", "Folding", "Ready for Pickup"].map(s => <option key={s}>{s}</option>)
                    ) : (
                      ["Pick-up driver is on its way", "Received", "Sorting", "Washing", "Drying", "Folding", "Rider is on its way to deliver your laundry"].map(s => <option key={s}>{s}</option>)
                    )}
                  </select>
                ) : (
                  <div style={{ padding: "12px", background: "#fee2e2", borderRadius: 8, border: "1px solid #fecaca", color: "#991b1b", fontSize: 13, fontWeight: 600 }}>
                    ❌ Order Declined
                  </div>
                )}
              </div>
            )}

          {!isViewOnly && order.service === "Wash & Fold" ? (
            <div style={styles.weightBox}>
              <div style={{ ...styles.miniLabel, color: "#666", marginBottom: 14 }}>⚖️ Weight Assessment</div>
              
              {/* Estimated Weight Option */}
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16, padding: "12px", background: "#fff", borderRadius: 8, border: "1px solid #e8e6e0" }}>
                <input 
                  type="checkbox" 
                  checked={useEstimated} 
                  onChange={(e) => setUseEstimated(e.target.checked)}
                  disabled={isViewOnly}
                  style={{ cursor: isViewOnly ? "not-allowed" : "pointer", width: 18, height: 18, opacity: isViewOnly ? 0.5 : 1 }}
                />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: "#1a1a18" }}>
                    Customer Estimate: {order.estWeight} kg
                  </div>
                  <div style={{ fontSize: 12, color: "#666", marginTop: 2 }}>
                    Price: ₱{estimatedPrice?.toFixed(2) || "0.00"}
                  </div>
                </div>
              </div>

              {/* Actual Weight Input */}
              {!useEstimated && (
                <div style={{ display: "flex", flexDirection: "column", gap: 10, padding: "12px", background: "#fff", borderRadius: 8, border: "1px solid #3ddc6e" }}>
                  <label style={{ fontSize: 12, fontWeight: 600, color: "#1a1a18", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                    Enter Actual Weight
                  </label>
                  <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    <input 
                      type="number" 
                      step="0.1" 
                      min="0" 
                      placeholder="0.0" 
                      value={weight} 
                      onChange={e => setWeight(e.target.value)}
                      disabled={isViewOnly}
                      style={{ flex: 1, padding: "10px 12px", border: "1px solid #e8e6e0", borderRadius: 6, fontSize: 14, fontFamily: "'DM Mono', monospace", background: isViewOnly ? "#f5f3f0" : "#fff", outline: "none", color: "#1a1a18", opacity: isViewOnly ? 0.6 : 1, cursor: isViewOnly ? "not-allowed" : "text" }} 
                    />
                    <span style={{ fontSize: 13, color: "#666", fontWeight: 500, minWidth: 30 }}>kg</span>
                  </div>
                  {actualPrice && (
                    <div style={{ fontSize: 13, fontWeight: 600, color: "#3ddc6e", marginTop: 4 }}>
                      Actual Price: ₱{actualPrice.toFixed(2)}
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : order.service === "Dry Cleaning" ? (
            <div style={styles.weightBox}>
              <div style={{ ...styles.miniLabel, color: "#666", marginBottom: 14 }}>👔 Selected Garments {order.status === "Pending" && !isViewOnly && "(Editable)"}</div>
              {editableGarments && Object.entries(editableGarments).some(([_, qty]) => qty > 0) ? (
                <div>
                  {Object.entries(editableGarments).map(([garment, qty]) => {
                    if (qty === 0) return null;
                    const garmentPrices = {
                      "Suit": 230,
                      "Blazers": 200,
                      "Dress": 220,
                      "Coat": 200,
                      "Slacks": 150,
                    };
                    const price = garmentPrices[garment] || 0;
                    return (
                      <div key={garment} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: "1px solid #f0ece9", fontSize: 13, color: "#1a1a18", gap: 8, minWidth: 0 }}>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{garment}</div>
                          <div style={{ fontSize: 11, color: "#999", marginTop: 2 }}>₱{price.toFixed(2)}</div>
                        </div>
                        {order.status === "Pending" && !isViewOnly ? (
                          <div style={{ display: "flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
                            <button 
                              onClick={() => setEditableGarments(prev => ({ ...prev, [garment]: Math.max(0, (prev[garment] || 0) - 1) }))}
                              style={{ width: 24, height: 24, borderRadius: 4, border: "1px solid #e8e6e0", background: "#f5f3f0", cursor: "pointer", fontSize: 14, display: "flex", alignItems: "center", justifyContent: "center", color: "#1a1a18", padding: 0 }}
                            >−</button>
                            <div style={{ width: 32, textAlign: "center", fontWeight: 600, fontSize: 12 }}>{qty}</div>
                            <button 
                              onClick={() => setEditableGarments(prev => ({ ...prev, [garment]: (prev[garment] || 0) + 1 }))}
                              style={{ width: 24, height: 24, borderRadius: 4, border: "1px solid #e8e6e0", background: "#f5f3f0", cursor: "pointer", fontSize: 14, display: "flex", alignItems: "center", justifyContent: "center", color: "#1a1a18", padding: 0 }}
                            >+</button>
                            <div style={{ fontWeight: 600, color: "#3ddc6e", minWidth: 60, textAlign: "right", fontSize: 12 }}>₱{(price * qty).toFixed(2)}</div>
                          </div>
                        ) : (
                          <span style={{ fontWeight: 600, color: "#3ddc6e", flexShrink: 0, fontSize: 12 }}>{qty}x ₱{(price * qty).toFixed(2)}</span>
                        )}
                      </div>
                    );
                  })}
                  <div style={{ display: "flex", justifyContent: "space-between", padding: "12px 0", marginTop: 8, fontSize: 16, fontWeight: 700, color: "#3ddc6e", borderTop: "2px solid #3ddc6e" }}>
                    <span>Total Service Cost:</span>
                    <span>₱{calculateEditedDryCleaningCost().toFixed(2)}</span>
                  </div>
                </div>
              ) : (
                <div style={{ padding: "12px", background: "#f5f3f0", borderRadius: 8, color: "#666", fontSize: 13 }}>
                  No garments selected
                </div>
              )}
            </div>
          ) : order.service === "Bedding" ? (
            <div style={styles.weightBox}>
              <div style={{ ...styles.miniLabel, color: "#666", marginBottom: 14 }}>🛏️ Selected Bedding Items {order.status === "Pending" && !isViewOnly && "(Editable)"}</div>
              {editableBeddingItems && (Object.entries(editableBeddingItems).some(([_, qty]) => qty > 0) || (editableBeddingExtras && editableBeddingExtras.length > 0)) ? (
                <div>
                  {Object.entries(editableBeddingItems).map(([item, qty]) => {
                    if (qty === 0) return null;
                    const beddingPrices = {
                      "Pillowcase": 80,
                      "Bedsheet (Single)": 100,
                      "Bedsheet (Queen)": 150,
                      "Comforter": 200,
                      "Blanket": 180,
                      "Curtain (per panel)": 120,
                    };
                    const price = beddingPrices[item] || 0;
                    return (
                      <div key={item} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: "1px solid #f0ece9", fontSize: 13, color: "#1a1a18", gap: 8, minWidth: 0 }}>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item}</div>
                          <div style={{ fontSize: 11, color: "#999", marginTop: 2 }}>₱{price.toFixed(2)}</div>
                        </div>
                        {order.status === "Pending" && !isViewOnly ? (
                          <div style={{ display: "flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
                            <button 
                              onClick={() => setEditableBeddingItems(prev => ({ ...prev, [item]: Math.max(0, (prev[item] || 0) - 1) }))}
                              style={{ width: 24, height: 24, borderRadius: 4, border: "1px solid #e8e6e0", background: "#f5f3f0", cursor: "pointer", fontSize: 14, display: "flex", alignItems: "center", justifyContent: "center", color: "#1a1a18", padding: 0 }}
                            >−</button>
                            <div style={{ width: 32, textAlign: "center", fontWeight: 600, fontSize: 12 }}>{qty}</div>
                            <button 
                              onClick={() => setEditableBeddingItems(prev => ({ ...prev, [item]: (prev[item] || 0) + 1 }))}
                              style={{ width: 24, height: 24, borderRadius: 4, border: "1px solid #e8e6e0", background: "#f5f3f0", cursor: "pointer", fontSize: 14, display: "flex", alignItems: "center", justifyContent: "center", color: "#1a1a18", padding: 0 }}
                            >+</button>
                            <div style={{ fontWeight: 600, color: "#3ddc6e", minWidth: 60, textAlign: "right", fontSize: 12 }}>₱{(price * qty).toFixed(2)}</div>
                          </div>
                        ) : (
                          <span style={{ fontWeight: 600, color: "#3ddc6e", flexShrink: 0, fontSize: 12 }}>{qty}x ₱{(price * qty).toFixed(2)}</span>
                        )}
                      </div>
                    );
                  })}
                  {editableBeddingExtras && editableBeddingExtras.length > 0 && (
                    <>
                      <div style={{ fontSize: 12, fontWeight: 600, textTransform: "uppercase", color: "#666", marginTop: 10, marginBottom: 6 }}>Extras</div>
                      {editableBeddingExtras.map((extra) => {
                        const beddingExtrasPrices = {
                          "Hand Wash": 50,
                          "Extra Rinse": 20,
                          "Hanging Dry": 25,
                        };
                        const price = beddingExtrasPrices[extra] || 0;
                        return (
                          <div key={extra} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: "1px solid #f0ece9", fontSize: 12, color: "#1a1a18" }}>
                            <span>{extra}</span>
                            {order.status === "Pending" && !isViewOnly ? (
                              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                <button 
                                  onClick={() => setEditableBeddingExtras(prev => prev.filter(e => e !== extra))}
                                  style={{ width: 24, height: 24, borderRadius: 4, border: "1px solid #fecaca", background: "#fee2e2", cursor: "pointer", fontSize: 14, display: "flex", alignItems: "center", justifyContent: "center", color: "#991b1b" }}
                                >×</button>
                                <span style={{ fontWeight: 600, color: "#3ddc6e" }}>₱{price.toFixed(2)}</span>
                              </div>
                            ) : (
                              <span style={{ fontWeight: 600, color: "#3ddc6e" }}>₱{price.toFixed(2)}</span>
                            )}
                          </div>
                        );
                      })}
                    </>
                  )}
                  <div style={{ display: "flex", justifyContent: "space-between", padding: "12px 0", marginTop: 8, fontSize: 16, fontWeight: 700, color: "#3ddc6e", borderTop: "2px solid #3ddc6e" }}>
                    <span>Total Service Cost:</span>
                    <span>₱{calculateEditedBeddingCost().toFixed(2)}</span>
                  </div>
                </div>
              ) : (
                <div style={{ padding: "12px", background: "#f5f3f0", borderRadius: 8, color: "#666", fontSize: 13 }}>
                  No bedding items selected
                </div>
              )}
            </div>
          ) : (
            <div style={styles.weightBox}>
              <div style={{ ...styles.miniLabel, color: "#666", marginBottom: 12 }}>💰 Service Cost</div>
              <div style={{ padding: "12px", background: "#fff", borderRadius: 8, border: "1px solid #e8e6e0" }}>
                <div style={{ fontSize: 16, fontWeight: 700, color: "#3ddc6e" }}>
                  ₱{getServiceCost().toFixed(2)}
                </div>
                <div style={{ fontSize: 12, color: "#666", marginTop: 4 }}>
                  {order.service} Service
                </div>
              </div>
            </div>
          )}

          {notes && (
            <div style={{ marginTop: 20 }}>
              <div style={{ ...styles.miniLabel, marginBottom: 10, color: "#666" }}>📝 Customer Notes</div>
              <div style={{ padding: "12px 14px", background: "#f5f3f0", borderRadius: 8, fontSize: 13, fontFamily: "'DM Sans', sans-serif", color: "#1a1a18", border: "1px solid #e8e6e0", lineHeight: 1.6, whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
                {notes}
              </div>
            </div>
          )}
        </div>

        <style>{`
          textarea::placeholder { color: #aaa; }
          input::placeholder { color: #aaa; }
          select option { color: #1a1a18; }
        `}</style>

        {/* Status Confirmation Dialog */}
        {showStatusConfirm && pendingStatusChange && (
          <div style={{ padding: "20px 24px", borderTop: "1px solid #f0ece9", background: "#fef3c7", color: "#92400e", display: "flex", gap: 12, alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ flex: 1, fontSize: 13 }}>
              <strong>Confirm Status Update</strong>
              <div style={{ marginTop: 4, fontSize: 12 }}>
                Move this order to: <strong>{pendingStatusChange}</strong>?
              </div>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button 
                onClick={() => {
                  setShowStatusConfirm(false);
                  setPendingStatusChange(null);
                }}
                style={{ padding: "6px 14px", borderRadius: 6, fontSize: 12, fontWeight: 600, border: "1px solid #d4d1c8", background: "#fff", color: "#1a1a18", cursor: "pointer", fontFamily: "'DM Sans', sans-serif", transition: "all 0.15s" }}
              >
                Cancel
              </button>
              <button 
                onClick={() => {
                  if (pendingStatusChange) {
                    onSave({ 
                      status: pendingStatusChange,
                      actualWeight: order.service === "Wash & Fold" ? (useEstimated ? order.estWeight : (weight === "" ? null : parseFloat(weight))) : null,
                      notes,
                      editedOnce: true
                    });
                    setShowStatusConfirm(false);
                    setPendingStatusChange(null);
                  }
                }}
                style={{ padding: "6px 14px", borderRadius: 6, fontSize: 12, fontWeight: 600, border: "none", background: "#22c55e", color: "#fff", cursor: "pointer", fontFamily: "'DM Sans', sans-serif", transition: "all 0.15s" }}
              >
                ✓ Confirm
              </button>
            </div>
          </div>
        )}

        <div style={styles.modalFooter}>
          {isViewOnly ? (
            <div style={{ display: "flex", gap: 12, justifyContent: "flex-end", width: "100%" }}>
              <Btn onClick={onClose}>Close</Btn>
              <span style={{ fontSize: 13, color: "#3ddc6e", fontWeight: 600 }}>📖 View Only</span>
            </div>
          ) : showDeleteConfirm ? (
            <div style={{ width: "100%", textAlign: "center" }}>
              <div style={{ fontSize: 13, marginBottom: 16, color: "#1a1a18" }}>
                Are you sure you want to delete this order? This action cannot be undone.
              </div>
              <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
                <Btn onClick={() => setShowDeleteConfirm(false)}>Cancel</Btn>
                <Btn dark style={{ background: "#dc2626" }} onClick={() => { onDelete(order.id); setShowDeleteConfirm(false); }}>
                  ✕ Delete Order
                </Btn>
              </div>
            </div>
          ) : (
            <>
              {order.status === "Pending" ? (
                <>
                  <Btn onClick={onClose}>Cancel</Btn>
                  <Btn dark style={{ background: "#dc2626" }} onClick={() => onSave({ status: "Declined", actualWeight: null, notes: `Declined: ${notes}`, editedOnce: true })}>
                    ✕ Decline
                  </Btn>
                  <Btn dark style={{ background: "#22c55e" }} onClick={() => {
                    onSave({ 
                      status: "Accepted",
                      notes,
                      ...(order.service === "Dry Cleaning" && { garments: editableGarments }),
                      ...(order.service === "Bedding" && { beddingItems: editableBeddingItems, beddingExtras: editableBeddingExtras }),
                      editedOnce: true
                    });
                  }}>
                    ✓ Accept
                  </Btn>
                </>
              ) : order.status === "Accepted" ? (
                <>
                  <Btn onClick={onClose}>Cancel</Btn>
                  <Btn dark style={{ background: "#3ddc6e", color: "#1a1a18" }} onClick={() => {
                    if (!selectedMachine) {
                      alert("Please select a machine before proceeding");
                      return;
                    }
                    onSave({ 
                      status: "Received", 
                      machineId: selectedMachine,
                      actualWeight: order.service === "Wash & Fold" ? (useEstimated ? order.estWeight : (weight === "" ? null : parseFloat(weight))) : null, 
                      notes,
                      editedOnce: true
                    });
                  }}>
                    ▶ Start
                  </Btn>
                </>
              ) : order.status === "Finished" ? (
                <>
                  <Btn onClick={onClose}>Close</Btn>
                  <span style={{ fontSize: 13, color: "#22c55e", fontWeight: 600 }}>✓ Order Completed</span>
                </>
              ) : (
                <>
                  <Btn onClick={onClose}>Cancel</Btn>
                  {!["Declined"].includes(order.status) && (
                    <Btn dark style={{ background: "#3b82f6" }} onClick={() => {
                      const finalStatus = order.type === "Delivery" ? "Delivered" : "Finished";
                      onSave({ 
                        status: finalStatus, 
                        actualWeight: order.service === "Wash & Fold" ? (useEstimated ? order.estWeight : (weight === "" ? null : parseFloat(weight))) : null, 
                        notes,
                        editedOnce: true
                      });
                    }}>
                      ✓ Mark as Finished
                    </Btn>
                  )}
                </>
              )}
              {!isViewOnly && (
                <button 
                  onClick={() => setShowDeleteConfirm(true)} 
                  style={{ 
                    padding: "8px 14px", 
                    borderRadius: 8, 
                    fontSize: 12, 
                    fontWeight: 600, 
                    border: "1px solid #fecaca", 
                    background: "#fee2e2", 
                    color: "#991b1b", 
                    cursor: "pointer", 
                    fontFamily: "'DM Sans', sans-serif", 
                    transition: "all 0.15s",
                    marginLeft: "auto"
                  }}
              >
                🗑️ Delete
              </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function OrdersPage({ orders, loading, onUpdate, onDelete, machines = [] }) {
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  const [showQuickConfirm, setShowQuickConfirm] = useState(false);
  const [pendingQuickUpdate, setPendingQuickUpdate] = useState(null);
  const [pendingQuickStatus, setPendingQuickStatus] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [showStartConfirm, setShowStartConfirm] = useState(false);
  const [pendingStart, setPendingStart] = useState(null);
  
  // Reset to page 1 when filter or search changes (MUST be before any early returns)
  useEffect(() => {
    setCurrentPage(1);
  }, [filter, search]);
  
  const filters = ["all", "On-Going"];
  const ROWS_PER_PAGE = 15;
  
  if (loading) {
    return <div style={{ padding: "40px", textAlign: "center", color: "#999" }}>Loading orders...</div>;
  }
  
  // Define active statuses for "On-Going" filter (excludes completed orders)
  const activeStatuses = ["Pending", "Accepted", "Received", "Sorting", "Washing", "Drying", "Folding", "Ready for Pick Up", "Ready"];
  
  let filtered = filter === "all" ? orders : orders.filter(o => activeStatuses.includes(o.status));
  filtered = filtered.filter(o => 
    (o.name && o.name.toLowerCase().includes(search.toLowerCase())) || 
    (o.id && o.id.toLowerCase().includes(search.toLowerCase()))
  );
  
  // Sort by creation timestamp - newest first (descending order)
  filtered = filtered.sort((a, b) => {
    const dateA = a.createdAt?.toDate?.() || new Date(a.createdAt) || new Date(0);
    const dateB = b.createdAt?.toDate?.() || new Date(b.createdAt) || new Date(0);
    return dateB.getTime() - dateA.getTime();
  });
  
  // Pagination logic
  const totalPages = Math.ceil(filtered.length / ROWS_PER_PAGE);
  const paginatedFiltered = filtered.slice((currentPage - 1) * ROWS_PER_PAGE, currentPage * ROWS_PER_PAGE);
  
  const selected = orders.find(o => o.id === selectedId);

  const stats = {
    "On-Going": orders.filter(o => activeStatuses.includes(o.status)).length,
    "Completed": orders.filter(o => o.status === "Finished" || o.status === "Delivered").length,
    "Declined": orders.filter(o => o.status === "Declined").length,
  };

  return (
    <div>
      <div style={styles.pageHeader}>
        <div>
          <div style={styles.pageTitle}>Orders Queue</div>
          <div style={styles.pageSub}>Manage all incoming laundry orders</div>
        </div>
        <div style={styles.searchBox}>
          <span style={{ fontSize: 16 }}>🔍</span>
          <input 
            type="text" 
            placeholder="Search by name or ID..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={styles.searchInput}
          />
        </div>
      </div>

      <div style={styles.statsRow}>
        {[
          { label: "On-Going", sub: "Active orders", val: stats["On-Going"], color: "#8b5cf6" },
          { label: "Completed", sub: "Finished orders", val: stats.Completed, color: "#059669" },
          { label: "Declined", sub: "Rejected orders", val: stats.Declined, color: "#dc2626" }
        ].map(({ label, sub, val, color }) => (
          <div key={label} style={styles.statCard}>
            <div style={{ ...styles.statLabel, color }}>⬅ {label}</div>
            <div style={styles.statValue}>{val}</div>
            <div style={styles.statSub}>{sub}</div>
          </div>
        ))}
      </div>

      <div style={styles.card}>
        <div style={styles.cardHeader}>
          <div style={styles.cardTitle}>📦 All Orders</div>
          <div style={styles.filterRow}>
            {filters.map(f => (
              <FilterBtn key={f} label={f === "all" ? "All" : f} active={filter === f} onClick={() => setFilter(f)} />
            ))}
          </div>
        </div>
        
        {paginatedFiltered.length > 0 ? (
          <div>
            <table style={styles.table}>
              <thead>
                <tr>
                  {["Order ID","Customer","Service","Status","Type","Action"].map(h => (
                    <th key={h} style={styles.th}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {paginatedFiltered.map((o, i) => (
                  <tr key={o.id} style={{ background: i % 2 === 0 ? "#fff" : "#fafaf8", ...styles.tr, ":hover": { background: "#f5f3f0" } }}>
                    <td style={styles.td}>
                      {(o.status === "Pending" || o.status === "Accepted") ? (
                        <span style={styles.orderId}>{o.id || "—"}</span>
                      ) : (
                        <button 
                          onClick={() => setSelectedId(o.id)}
                          style={{
                            ...styles.orderId,
                            background: "transparent",
                            border: "none",
                            cursor: "pointer",
                            padding: 0,
                            textDecoration: "underline",
                            fontFamily: "'DM Mono', monospace",
                            fontSize: 12,
                            fontWeight: 600,
                            color: "#3ddc6e",
                            transition: "all 0.15s",
                          }}
                          title="Click to view order details"
                        >
                          {o.id || "—"}
                        </button>
                      )}
                    </td>
                    <td style={styles.td}>
                      <div style={styles.customerName}>{o.name || "Unknown"}</div>
                      <div style={styles.customerSub}>{o.phone || "—"}</div>
                    </td>
                    <td style={styles.td}>
                      <span style={{ ...styles.serviceTag, background: o.service === "Wash & Fold" ? "#e0f5e9" : o.service === "Dry Cleaning" ? "#fce4ec" : o.service === "Delicates" ? "#f3e5f5" : "#e8f5e9", color: o.service === "Wash & Fold" ? "#1b5e20" : o.service === "Dry Cleaning" ? "#880e4f" : o.service === "Delicates" ? "#4a148c" : "#1b5e20" }}>
                        {o.service || "Unknown"}
                      </span>
                    </td>
                    <td style={styles.td}><StatusPill status={o.status} /></td>
                    <td style={styles.td}>{o.type === "Delivery" ? "🚚" : "📍"}</td>
                    <td style={styles.td}>
                      <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
                        {/* Edit button - only for Pending orders and can be used once */}
                        {o.status === "Pending" && !o.editedOnce && (
                          <button onClick={() => setSelectedId(o.id)} style={{...styles.btnSmall, background: "#3ddc6e", color: "#1a1a18", border: "1px solid #3ddc6e", fontWeight: 700}}>Edit</button>
                        )}
                        
                        {/* Edit button - disabled (already used) */}
                        {o.status === "Pending" && o.editedOnce && (
                          <button disabled style={{...styles.btnSmall, background: "#e8e6e0", color: "#999", border: "1px solid #e8e6e0", fontWeight: 700, cursor: "not-allowed", opacity: 0.5}} title="Edit can only be used before accepting the order">Edit</button>
                        )}
                        
                        {/* Start button - for Accepted orders */}
                        {o.status === "Accepted" && (
                          <button onClick={() => { setPendingStart(o); setShowStartConfirm(true); }} style={{...styles.btnSmall, background: "#10b981", color: "#fff", border: "1px solid #10b981", fontWeight: 700}}>▶ Start</button>
                        )}
                        
                        {/* Status Action button - for orders in the laundry flow */}
                        {LAUNDRY_STATUS_FLOW.includes(o.status) && o.status !== "Finished" && (
                          <button 
                            onClick={() => {
                              const nextStatus = getNextStatus(o.status);
                              if (nextStatus) {
                                setPendingQuickUpdate(o);
                                setPendingQuickStatus(nextStatus);
                                setShowQuickConfirm(true);
                              }
                            }}
                            style={{
                              ...styles.btnSmall, 
                              background: "#fbbf24", 
                              color: "#78350f", 
                              border: "1px solid #fbbf24", 
                              fontWeight: 700
                            }}
                            title="Update status to next step"
                          >
                            📊 {getNextStatus(o.status) || "Finish"}
                          </button>
                        )}
                        
                        {/* Finished indicator */}
                        {o.status === "Finished" && (
                          <div style={{...styles.btnSmall, background: "#d8f3dc", color: "#2d6a4f", border: "1px solid #22c55e", fontWeight: 700, cursor: "default"}}>✓ Completed</div>
                        )}
                        
                        {/* Declined indicator */}
                        {o.status === "Declined" && (
                          <div style={{...styles.btnSmall, background: "#fee2e2", color: "#991b1b", border: "1px solid #dc2626", fontWeight: 700, cursor: "default"}}>✕ Declined</div>
                        )}

                        {/* View Cancellation Reason - for Cancelled orders */}
                        {o.status === "Cancelled" && (
                          <button 
                            onClick={() => alert(`Cancellation Reason: ${o.cancellationReason?.replace(/_/g, ' ').charAt(0).toUpperCase() + o.cancellationReason?.replace(/_/g, ' ').slice(1) || 'Not provided'}${o.cancellationDetails ? '\n\nDetails: ' + o.cancellationDetails : ''}`)}
                            style={{...styles.btnSmall, background: "#ef4444", color: "#fff", border: "1px solid #ef4444", fontWeight: 700}}
                            title="View cancellation reason"
                          >
                            View
                          </button>
                        )}
                        
                        {(o.status === "Ready for Pickup" || o.status === "Ready") && (
                          <button onClick={() => setSelectedId(o.id)} style={{...styles.btnSmall, background: "#22c55e", color: "#fff", border: "1px solid #22c55e", fontWeight: 700}}>Finished</button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 12, padding: "20px 24px", borderTop: "1px solid #f0ece9", background: "#fafaf8" }}>
                <button 
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  style={{ 
                    padding: "8px 12px", 
                    borderRadius: 6, 
                    fontSize: 12, 
                    fontWeight: 600, 
                    border: "1px solid #e8e6e0", 
                    background: currentPage === 1 ? "#e8e6e0" : "#fff", 
                    color: currentPage === 1 ? "#ccc" : "#1a1a18", 
                    cursor: currentPage === 1 ? "not-allowed" : "pointer", 
                    fontFamily: "'DM Sans', sans-serif", 
                    transition: "all 0.15s" 
                  }}
                >
                  ← Previous
                </button>
                
                <div style={{ fontSize: 12, fontWeight: 600, color: "#666", minWidth: 100, textAlign: "center" }}>
                  Page {currentPage} of {totalPages}
                </div>
                
                <button 
                  onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage === totalPages}
                  style={{ 
                    padding: "8px 12px", 
                    borderRadius: 6, 
                    fontSize: 12, 
                    fontWeight: 600, 
                    border: "1px solid #e8e6e0", 
                    background: currentPage === totalPages ? "#e8e6e0" : "#fff", 
                    color: currentPage === totalPages ? "#ccc" : "#1a1a18", 
                    cursor: currentPage === totalPages ? "not-allowed" : "pointer", 
                    fontFamily: "'DM Sans', sans-serif", 
                    transition: "all 0.15s" 
                  }}
                >
                  Next →
                </button>
              </div>
            )}
          </div>
        ) : (
          <div style={styles.emptyState}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>📭</div>
            <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 4 }}>No orders found</div>
            <div style={{ fontSize: 13, color: "#ccc" }}>{search ? "Try a different search term" : "All caught up!"}</div>
          </div>
        )}
      </div>

      {selected && (
        <OrderModal
          order={selected}
          onClose={() => setSelectedId(null)}
          onSave={(updates) => { onUpdate(selected.id, updates, selected); setSelectedId(null); }}
          machines={machines}
          onDelete={(orderId) => { onDelete(orderId); setSelectedId(null); }}
          isViewOnly={selected.status !== "Pending"}
        />
      )}

      {/* Quick Status Confirmation Dialog */}
      {showQuickConfirm && pendingQuickUpdate && pendingQuickStatus && (
        <div style={styles.modalOverlay} onClick={() => {
          setShowQuickConfirm(false);
          setPendingQuickUpdate(null);
          setPendingQuickStatus(null);
        }}>
          <div style={{ ...styles.modal, width: 400, maxHeight: "auto" }} onClick={e => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <div style={{ fontSize: 18, fontWeight: 700, color: "#1a1a18" }}>
                Confirm Status Update
              </div>
              <button 
                onClick={() => {
                  setShowQuickConfirm(false);
                  setPendingQuickUpdate(null);
                  setPendingQuickStatus(null);
                }}
                style={{ width: 36, height: 36, borderRadius: "50%", border: "1px solid #e8e6e0", background: "#f5f3f0", cursor: "pointer", fontSize: 18, display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.15s", color: "#1a1a18" }}
              >×</button>
            </div>

            <div style={styles.modalBody}>
              <div style={{ padding: "20px", background: "#fef3c7", borderRadius: 12, border: "1px solid #fcd34d", marginBottom: 20 }}>
                <div style={{ fontSize: 14, fontWeight: 600, color: "#92400e", marginBottom: 8 }}>⚠️ Move Order to Next Step</div>
                <div style={{ fontSize: 13, color: "#78350f", lineHeight: 1.5 }}>
                  Order <strong>{pendingQuickUpdate.id}</strong> will be moved from <strong>{pendingQuickUpdate.status}</strong> to <strong>{pendingQuickStatus}</strong>.
                </div>
              </div>

              <div style={{ marginBottom: 20 }}>
                <div style={{ fontSize: 13, color: "#666", marginBottom: 12 }}>
                  <strong>Order Details:</strong>
                </div>
                <div style={{ fontSize: 12, color: "#888", padding: "12px", background: "#f5f3f0", borderRadius: 8, lineHeight: 1.6 }}>
                  <div>Customer: <strong style={{ color: "#1a1a18" }}>{pendingQuickUpdate.name}</strong></div>
                  <div>Service: <strong style={{ color: "#1a1a18" }}>{pendingQuickUpdate.service}</strong></div>
                  <div>Phone: <strong style={{ color: "#1a1a18" }}>{pendingQuickUpdate.phone}</strong></div>
                </div>
              </div>
            </div>

            <div style={styles.modalFooter}>
              <button 
                onClick={() => {
                  setShowQuickConfirm(false);
                  setPendingQuickUpdate(null);
                  setPendingQuickStatus(null);
                }}
                style={{ padding: "8px 16px", borderRadius: 8, fontSize: 12, fontWeight: 600, border: "1px solid #e8e6e0", background: "#f5f3f0", color: "#666", cursor: "pointer", fontFamily: "'DM Sans', sans-serif", transition: "all 0.15s" }}
              >
                Cancel
              </button>
              <button 
                onClick={() => {
                  if (pendingQuickUpdate && pendingQuickStatus) {
                    onUpdate(pendingQuickUpdate.id, { status: pendingQuickStatus, editedOnce: true }, pendingQuickUpdate);
                    setShowQuickConfirm(false);
                    setPendingQuickUpdate(null);
                    setPendingQuickStatus(null);
                  }
                }}
                style={{ padding: "8px 16px", borderRadius: 8, fontSize: 12, fontWeight: 600, border: "none", background: "#22c55e", color: "#fff", cursor: "pointer", fontFamily: "'DM Sans', sans-serif", transition: "all 0.15s" }}
              >
                ✓ Confirm Update
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Start Order Confirmation Dialog */}
      {showStartConfirm && pendingStart && (
        <div style={styles.modalOverlay} onClick={() => {
          setShowStartConfirm(false);
          setPendingStart(null);
        }}>
          <div style={{ ...styles.modal, width: 400, maxHeight: "auto" }} onClick={e => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <div style={{ fontSize: 18, fontWeight: 700, color: "#1a1a18" }}>
                Start Processing Order
              </div>
              <button 
                onClick={() => {
                  setShowStartConfirm(false);
                  setPendingStart(null);
                }}
                style={{ width: 36, height: 36, borderRadius: "50%", border: "1px solid #e8e6e0", background: "#f5f3f0", cursor: "pointer", fontSize: 18, display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.15s", color: "#1a1a18" }}
              >×</button>
            </div>

            <div style={styles.modalBody}>
              <div style={{ padding: "20px", background: "#dbeafe", borderRadius: 12, border: "1px solid #3b82f6", marginBottom: 20 }}>
                <div style={{ fontSize: 14, fontWeight: 600, color: "#1a4a7a", marginBottom: 8 }}>▶ Ready to Start?</div>
                <div style={{ fontSize: 13, color: "#0c4a6e", lineHeight: 1.5 }}>
                  Proceed to start processing order <strong>{pendingStart.id}</strong>?
                </div>
              </div>

              <div style={{ marginBottom: 20 }}>
                <div style={{ fontSize: 13, color: "#666", marginBottom: 12 }}>
                  <strong>Order Details:</strong>
                </div>
                <div style={{ fontSize: 12, color: "#888", padding: "12px", background: "#f5f3f0", borderRadius: 8, lineHeight: 1.6 }}>
                  <div>Customer: <strong style={{ color: "#1a1a18" }}>{pendingStart.name}</strong></div>
                  <div>Service: <strong style={{ color: "#1a1a18" }}>{pendingStart.service}</strong></div>
                  <div>Est. Weight: <strong style={{ color: "#1a1a18" }}>{pendingStart.estWeight || "—"} kg</strong></div>
                </div>
              </div>
            </div>

            <div style={styles.modalFooter}>
              <button 
                onClick={() => {
                  setShowStartConfirm(false);
                  setPendingStart(null);
                }}
                style={{ padding: "8px 16px", borderRadius: 8, fontSize: 12, fontWeight: 600, border: "1px solid #e8e6e0", background: "#f5f3f0", color: "#666", cursor: "pointer", fontFamily: "'DM Sans', sans-serif", transition: "all 0.15s" }}
              >
                Cancel
              </button>
              <button 
                onClick={() => {
                  if (pendingStart) {
                    onUpdate(pendingStart.id, { status: "Received", editedOnce: true }, pendingStart);
                    setShowStartConfirm(false);
                    setPendingStart(null);
                  }
                }}
                style={{ padding: "8px 16px", borderRadius: 8, fontSize: 12, fontWeight: 600, border: "none", background: "#10b981", color: "#fff", cursor: "pointer", fontFamily: "'DM Sans', sans-serif", transition: "all 0.15s" }}
              >
                ✓ Proceed
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SchedulePage({ orders, onDelete }) {
  const [selectedId, setSelectedId] = useState(null);
  const selected = orders.find(o => o.id === selectedId);
  const pickups = orders.filter(o => o.type === "Pickup" && o.status !== "Delivered");
  const deliveries = orders.filter(o => o.type === "Delivery" && o.status !== "Delivered");

  const ScheduleCard = ({ o }) => (
    <div style={{ ...styles.scheduleCard, ":hover": { boxShadow: "0 4px 12px rgba(0,0,0,0.08)", transform: "translateY(-2px)" } }} onClick={() => setSelectedId(o.id)}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
        <div style={styles.scheduleTime}>{o.time}</div>
        <StatusPill status={o.status} />
      </div>
      <div style={styles.scheduleName}>{o.name}</div>
      <div style={styles.scheduleDetail}>{o.service}</div>
      {o.address !== "—" && <div style={styles.scheduleAddr}>📍 {o.address}</div>}
      <button onClick={(e) => { e.stopPropagation(); setSelectedId(o.id); }} style={styles.btn}>
        View Details
      </button>
    </div>
  );

  return (
    <div>
      <div style={styles.pageHeader}>
        <div>
          <div style={styles.pageTitle}>Delivery Schedule</div>
          <div style={styles.pageSub}>Today's pickups and deliveries — March 6, 2026</div>
        </div>
      </div>

      <div style={styles.card}>
        <div style={styles.cardHeader}><div style={styles.cardTitle}>📦 Pickups ({pickups.length})</div></div>
        <div style={{ padding: "24px" }}>
          {pickups.length > 0
            ? <div style={styles.scheduleGrid}>{pickups.map(o => <ScheduleCard key={o.id} o={o} />)}</div>
            : <div style={styles.emptyState}><div style={{ fontSize: 32, marginBottom: 8 }}>✅</div>No pickups scheduled today.</div>}
        </div>
      </div>

      <div style={styles.card}>
        <div style={styles.cardHeader}><div style={styles.cardTitle}>🚚 Deliveries ({deliveries.length})</div></div>
        <div style={{ padding: "24px" }}>
          {deliveries.length > 0
            ? <div style={styles.scheduleGrid}>{deliveries.map(o => <ScheduleCard key={o.id} o={o} />)}</div>
            : <div style={styles.emptyState}><div style={{ fontSize: 32, marginBottom: 8 }}>✅</div>No deliveries scheduled today.</div>}
        </div>
      </div>

      {selected && (
        <OrderModal 
          order={selected} 
          onClose={() => setSelectedId(null)} 
          onSave={() => setSelectedId(null)} 
          onDelete={(orderId) => { onDelete(orderId); setSelectedId(null); }}
          isViewOnly={true}
        />
      )}
    </div>
  );
}

export default function StaffDashboard() {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useContext(AuthContext);
  const [page, setPage] = useState("orders");
  const [orders, setOrders] = useState([]);
  const [machines, setMachines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  // Check if user is authenticated
  useEffect(() => {
    if (!authLoading && !user) {
      console.log("Not authenticated, redirecting to login");
      navigate("/login");
    }
  }, [user, authLoading, navigate]);

  // Fetch orders and machines from Firebase with real-time listeners
  useEffect(() => {
    if (!user) {
      console.log("No user, skipping fetch");
      return;
    }

    console.log("Setting up Firebase listeners for user:", user.email);
    setLoading(true);
    
    try {
      // Listen for orders
      const ordersUnsubscribe = onSnapshot(
        collection(db, "orders"),
        (snapshot) => {
          console.log("Orders snapshot received:", snapshot.docs.length, "orders");
          const ordersData = snapshot.docs.map(doc => {
            const data = doc.data();
            return {
              ...data,
              firebaseId: doc.id,
              id: data.orderNumber || doc.id
            };
          });
          console.log("Orders data:", ordersData);
          setOrders(ordersData);
          setLoading(false);
        },
        (error) => {
          console.error("Firebase Error fetching orders:", error.code, error.message);
          setLoading(false);
        }
      );
      
      // Listen for machines
      const machinesUnsubscribe = onSnapshot(
        collection(db, "machines"),
        (snapshot) => {
          console.log("Machines snapshot received:", snapshot.docs.length, "machines");
          const machinesData = snapshot.docs.map(doc => {
            const data = doc.data();
            return {
              ...data,
              firebaseId: doc.id
            };
          });
          console.log("Machines data:", machinesData);
          setMachines(machinesData);
        },
        (error) => {
          console.error("Firebase Error fetching machines:", error);
        }
      );

      return () => {
        ordersUnsubscribe();
        machinesUnsubscribe();
      };
    } catch (error) {
      console.error("Error setting up listener:", error);
      setLoading(false);
    }
  }, [user]);

  const pendingCount = orders.filter(o => o.status === "Pending").length;

  const updateOrder = async (orderId, updates, originalOrder) => {
    try {
      const order = orders.find(o => o.id === orderId);
      if (!order || !order.firebaseId) {
        throw new Error("Order not found or invalid ID");
      }

      // Check if actualWeight is being updated (triggers payment notification)
      const isWeightUpdate = updates.actualWeight && updates.actualWeight !== order.actualWeight;
      
      // Check if order is being accepted (Pending -> Washing/Received) and machine is assigned
      const isBeingAccepted = order.status === "Pending" && updates.status && updates.status !== "Pending";
      // Check if order is being declined/rejected
      const isBeingDeclined = order.status === "Pending" && updates.status === "Declined";
      // Check if order is being completed (Ready, Delivered, Ready for Pick Up, Finished)
      const isBeingCompleted = updates.status && ["Ready", "Delivered", "Ready for Pick Up", "Finished"].includes(updates.status);
      const machineId = updates.machineId || order.machineId;

      // If weight is being updated, calculate the final cost
      let finalCostToSave = null;
      if (isWeightUpdate) {
        finalCostToSave = calculateFinalCost({ ...order, ...updates });
      }

      const orderRef = doc(db, "orders", order.firebaseId);
      const updatePayload = {
        ...updates,
        updatedAt: serverTimestamp()
      };
      
      // Save finalCost and totalCost when actualWeight is updated
      if (finalCostToSave) {
        updatePayload.finalCost = finalCostToSave;
        updatePayload.totalCost = finalCostToSave; // Also save as totalCost for dashboard compatibility
      }
      
      // If order is being completed and no cost is set yet, use estimated cost
      if (isBeingCompleted && !updatePayload.finalCost && !updatePayload.totalCost && !order.finalCost && !order.totalCost) {
        const estimatedCost = order.estimatedCost || 0;
        updatePayload.totalCost = estimatedCost;
      }

      await updateDoc(orderRef, updatePayload);
      
      // If order is being accepted and machine is assigned, update machine status to "In Use"
      if (isBeingAccepted && machineId) {
        const machineRef = doc(db, "machines", machineId);
        await updateDoc(machineRef, {
          status: "In Use",
          updatedAt: serverTimestamp()
        });
        console.log("✅ Machine updated to 'In Use':", machineId);
      }

      // If order is being declined, revert machine back to "Available"
      if (isBeingDeclined && machineId) {
        const machineRef = doc(db, "machines", machineId);
        await updateDoc(machineRef, {
          status: "Available",
          reservedFor: null,
          reservedDate: null,
          reservedTime: null,
          updatedAt: serverTimestamp()
        });
        console.log("✅ Machine reverted to 'Available':", machineId);
      }

      // If order is being completed, revert machine back to "Available"
      if (isBeingCompleted && machineId) {
        const machineRef = doc(db, "machines", machineId);
        await updateDoc(machineRef, {
          status: "Available",
          updatedAt: serverTimestamp()
        });
        console.log("✅ Machine reverted to 'Available' after completion:", machineId);
      }

      // Create payment notification if weight was updated
      if (isWeightUpdate) {
        const finalCost = calculateFinalCost({ ...order, ...updates });
        await createPaymentNotification({ ...order, ...updates }, finalCost);
      }

      // Create status notification if status is being updated to a tracked status
      if (updates.status && updates.status !== order.status) {
        await createStatusNotification({ ...order, ...updates }, updates.status);
      }

      showToast("Order updated successfully!");
    } catch (error) {
      console.error("Error updating order:", error);
      showToast("Error updating order");
    }
  };

  const deleteOrder = async (orderId) => {
    try {
      const order = orders.find(o => o.id === orderId);
      if (!order || !order.firebaseId) {
        throw new Error("Order not found or invalid ID");
      }

      // If order has a machine assigned, revert it to "Available"
      if (order.machineId) {
        const machineRef = doc(db, "machines", order.machineId);
        await updateDoc(machineRef, {
          status: "Available",
          reservedFor: null,
          reservedDate: null,
          reservedTime: null,
          updatedAt: serverTimestamp()
        });
        console.log("✅ Machine reverted to 'Available' after deletion:", order.machineId);
      }

      const orderRef = doc(db, "orders", order.firebaseId);
      await deleteDoc(orderRef);
      showToast("Order deleted successfully!");
    } catch (error) {
      console.error("Error deleting order:", error);
      showToast("Error deleting order");
    }
  };

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  };

  const handleLogout = () => {
    navigate("/login");
  };

  if (authLoading) {
    return <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh", fontSize: 18, color: "#666" }}>Loading...</div>;
  }

  if (!user) {
    return null;
  }

  return (
    <div style={styles.root}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=DM+Mono:wght@400;500&display=swap" rel="stylesheet" />

      {/* NAV */}
      <nav style={styles.nav}>
        <div style={styles.navLogo}>
          ZLaundry
          <span style={styles.navSub}>Staff Portal</span>
        </div>
        <div style={styles.navRight}>
          <span>{user.email || "Staff"}</span>
          <div style={styles.avatar}>{(user.email ? user.email[0] : "S").toUpperCase()}</div>
        </div>
      </nav>

      <div style={styles.layout}>
        {/* SIDEBAR */}
        <aside style={styles.aside}>
          <div style={styles.sideSection}>
            <div style={styles.sideLabel}>Main</div>
            <SidebarItem icon="📋" label="Orders Queue" badge={pendingCount} active={page === "orders"} onClick={() => setPage("orders")} />
            <SidebarItem icon="🚚" label="Delivery Schedule" active={page === "schedule"} onClick={() => setPage("schedule")} />
          </div>
          <div style={styles.sideSection}>
            <div style={styles.sideLabel}>Account</div>
            <SidebarItem icon="🚪" label="Logout" active={false} onClick={handleLogout} />
          </div>
        </aside>

        {/* MAIN */}
        <main style={styles.main}>
          {page === "orders" && <OrdersPage orders={orders} loading={loading} onUpdate={updateOrder} onDelete={deleteOrder} machines={machines} />}
          {page === "schedule" && !loading && <SchedulePage orders={orders} onDelete={deleteOrder} />}
        </main>
      </div>

      {/* TOAST */}
      {toast && <div style={styles.toast}>{toast}</div>}
    </div>
  );
}