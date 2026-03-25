export default function CancellationDetailsModal({ isOpen, notification, onClose }) {
  if (!isOpen || !notification) return null;

  const reasonMap = {
    changed_mind: { label: "Changed my mind", emoji: "💭" },
    wrong_details: { label: "Wrong booking details", emoji: "❌" },
    schedule_conflict: { label: "Schedule conflict", emoji: "📅" },
    others: { label: "Others", emoji: "📝" },
  };

  const reasonInfo = reasonMap[notification.reason] || { label: "Unknown", emoji: "❓" };
  const cancelledAt = notification.timestamp?.toDate?.() || new Date(notification.timestamp);
  const formattedTime = cancelledAt.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const styles = {
    overlay: {
      position: "fixed",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: "rgba(0, 0, 0, 0.5)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 1000,
    },
    modal: {
      background: "#fff",
      borderRadius: "16px",
      padding: "32px",
      maxWidth: "500px",
      width: "90%",
      boxShadow: "0 20px 60px rgba(0, 0, 0, 0.2)",
      animation: "slideUp 0.3s ease",
    },
    closeBtn: {
      position: "absolute",
      top: "16px",
      right: "16px",
      width: "36px",
      height: "36px",
      border: "none",
      background: "#f5f5f5",
      borderRadius: "8px",
      fontSize: "1.2rem",
      cursor: "pointer",
      transition: "all 0.2s",
    },
    header: {
      display: "flex",
      alignItems: "center",
      gap: "12px",
      marginBottom: "24px",
      paddingBottom: "16px",
      borderBottom: "2px solid #ef4444",
    },
    title: {
      fontSize: "0.9rem",
      fontWeight: "600",
      color: "#ef4444",
      textTransform: "uppercase",
      letterSpacing: "0.5px",
    },
    orderNumber: {
      fontSize: "1.3rem",
      fontWeight: "700",
      color: "#0a0a0a",
    },
    section: {
      marginBottom: "20px",
    },
    label: {
      fontSize: "0.75rem",
      fontWeight: "600",
      color: "#888",
      textTransform: "uppercase",
      letterSpacing: "0.5px",
      marginBottom: "6px",
    },
    value: {
      fontSize: "0.95rem",
      fontWeight: "500",
      color: "#0a0a0a",
    },
    reasonBox: {
      background: "#fef3c7",
      border: "1px solid #fcd34d",
      borderRadius: "8px",
      padding: "16px",
      marginBottom: "20px",
    },
    reasonEmoji: {
      fontSize: "2rem",
      marginBottom: "8px",
    },
    reasonLabel: {
      fontSize: "1rem",
      fontWeight: "600",
      color: "#92400e",
      marginBottom: "4px",
    },
    reasonDetails: {
      fontSize: "0.9rem",
      color: "#b45309",
      fontStyle: "italic",
      marginTop: "8px",
      padding: "8px",
      background: "#fef7e0",
      borderRadius: "4px",
    },
    button: {
      width: "100%",
      padding: "12px 16px",
      fontSize: "0.9rem",
      fontWeight: "600",
      border: "none",
      background: "#3ddc6e",
      color: "#0a0a0a",
      borderRadius: "8px",
      cursor: "pointer",
      transition: "all 0.2s",
    },
  };

  return (
    <div style={styles.overlay} onClick={onClose}>
      <style>{`
        @keyframes slideUp {
          from {
            transform: translateY(20px);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }
      `}</style>
      <div style={{ ...styles.modal, position: "relative" }} onClick={(e) => e.stopPropagation()}>
        <button style={styles.closeBtn} onClick={onClose}>✕</button>

        <div style={styles.header}>
          <div>
            <div style={styles.title}>Cancellation Details</div>
            <div style={styles.orderNumber}>Order #{notification.orderNumber}</div>
          </div>
        </div>

        <div style={styles.section}>
          <div style={styles.label}>Customer</div>
          <div style={styles.value}>{notification.userName || "Unknown"}</div>
        </div>

        <div style={styles.reasonBox}>
          <div style={styles.reasonEmoji}>{reasonInfo.emoji}</div>
          <div style={styles.reasonLabel}>{reasonInfo.label}</div>
          {notification.details && (
            <div style={styles.reasonDetails}>"{notification.details}"</div>
          )}
        </div>

        <div style={styles.section}>
          <div style={styles.label}>Cancelled At</div>
          <div style={styles.value}>{formattedTime}</div>
        </div>

        <button style={styles.button} onClick={onClose}>
          Close
        </button>
      </div>
    </div>
  );
}
