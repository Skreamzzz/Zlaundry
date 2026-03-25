export default function ViewCancellationReasonModal({ isOpen, order, onClose }) {
  if (!isOpen || !order) return null;

  const reasonMap = {
    changed_mind: { label: "Changed my mind", emoji: "💭" },
    wrong_details: { label: "Wrong booking details", emoji: "❌" },
    schedule_conflict: { label: "Schedule conflict", emoji: "📅" },
    others: { label: "Others", emoji: "📝" },
  };

  const reasonInfo = reasonMap[order.cancellationReason] || { 
    label: order.cancellationReason || "Unknown", 
    emoji: "❓" 
  };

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
      borderRadius: "12px",
      padding: "28px",
      maxWidth: "420px",
      width: "90%",
      boxShadow: "0 20px 60px rgba(0, 0, 0, 0.2)",
      animation: "slideUp 0.3s ease",
    },
    header: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: "20px",
      paddingBottom: "16px",
      borderBottom: "2px solid #ef4444",
    },
    title: {
      fontSize: "1.1rem",
      fontWeight: "700",
      color: "#0a0a0a",
    },
    closeBtn: {
      background: "none",
      border: "none",
      fontSize: "1.5rem",
      cursor: "pointer",
      color: "#666",
      padding: "0",
      width: "32px",
      height: "32px",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      borderRadius: "6px",
      transition: "all 0.2s",
    },
    reasonBox: {
      background: "#fef3c7",
      border: "1px solid #fcd34d",
      borderRadius: "10px",
      padding: "16px",
      marginBottom: "16px",
      textAlign: "center",
    },
    emoji: {
      fontSize: "2rem",
      marginBottom: "8px",
      display: "block",
    },
    reasonLabel: {
      fontSize: "0.95rem",
      fontWeight: "600",
      color: "#92400e",
      marginBottom: "4px",
    },
    detailsBox: {
      background: "#f5f3f0",
      borderRadius: "8px",
      padding: "12px",
      marginBottom: "16px",
    },
    detailsLabel: {
      fontSize: "0.75rem",
      fontWeight: "700",
      color: "#888",
      textTransform: "uppercase",
      letterSpacing: "0.5px",
      marginBottom: "6px",
    },
    detailsText: {
      fontSize: "0.9rem",
      color: "#0a0a0a",
      fontStyle: "italic",
      lineHeight: "1.5",
    },
    orderInfo: {
      background: "#f9f9f7",
      borderRadius: "8px",
      padding: "12px",
      marginBottom: "16px",
    },
    infoRow: {
      display: "flex",
      justifyContent: "space-between",
      fontSize: "0.85rem",
      color: "#666",
      marginBottom: "6px",
    },
    infoLabel: {
      fontWeight: "600",
    },
    infoValue: {
      color: "#1a1a18",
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
      <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div style={styles.header}>
          <div style={styles.title}>Cancellation Details</div>
          <button 
            style={styles.closeBtn}
            onClick={onClose}
            onMouseEnter={(e) => e.target.style.background = "#f0f0f0"}
            onMouseLeave={(e) => e.target.style.background = "none"}
          >
            ✕
          </button>
        </div>

        <div style={styles.reasonBox}>
          <span style={styles.emoji}>{reasonInfo.emoji}</span>
          <div style={styles.reasonLabel}>{reasonInfo.label}</div>
        </div>

        {order.cancellationDetails && (
          <div style={styles.detailsBox}>
            <div style={styles.detailsLabel}>Additional Details</div>
            <div style={styles.detailsText}>"{order.cancellationDetails}"</div>
          </div>
        )}

        <div style={styles.orderInfo}>
          <div style={styles.infoRow}>
            <span style={styles.infoLabel}>Order ID:</span>
            <span style={styles.infoValue}>{order.id || order.firebaseId}</span>
          </div>
          <div style={styles.infoRow}>
            <span style={styles.infoLabel}>Customer:</span>
            <span style={styles.infoValue}>{order.name || "Unknown"}</span>
          </div>
          <div style={styles.infoRow}>
            <span style={styles.infoLabel}>Service:</span>
            <span style={styles.infoValue}>{order.service || "—"}</span>
          </div>
        </div>

        <button 
          style={styles.button}
          onClick={onClose}
          onMouseEnter={(e) => {
            e.target.style.background = "#2dbc5e";
            e.target.style.transform = "translateY(-2px)";
            e.target.style.boxShadow = "0 4px 12px rgba(61, 220, 110, 0.3)";
          }}
          onMouseLeave={(e) => {
            e.target.style.background = "#3ddc6e";
            e.target.style.transform = "translateY(0)";
            e.target.style.boxShadow = "none";
          }}
        >
          Close
        </button>
      </div>
    </div>
  );
}
