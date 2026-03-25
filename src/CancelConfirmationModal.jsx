export default function CancelConfirmationModal({ isOpen, orderNumber, onConfirm, onCancel }) {
  if (!isOpen) return null;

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
      maxWidth: "400px",
      width: "90%",
      boxShadow: "0 20px 60px rgba(0, 0, 0, 0.2)",
      textAlign: "center",
      animation: "slideUp 0.3s ease",
    },
    icon: {
      fontSize: "3rem",
      marginBottom: "16px",
    },
    title: {
      fontSize: "1.2rem",
      fontWeight: "700",
      color: "#0a0a0a",
      marginBottom: "12px",
    },
    message: {
      fontSize: "0.95rem",
      color: "#666",
      marginBottom: "24px",
      lineHeight: "1.6",
    },
    buttonGroup: {
      display: "flex",
      gap: "12px",
      justifyContent: "center",
    },
    btnCancel: {
      flex: 1,
      padding: "12px 16px",
      fontSize: "0.9rem",
      fontWeight: "600",
      border: "1px solid #ddd",
      background: "#f5f5f5",
      color: "#666",
      borderRadius: "8px",
      cursor: "pointer",
      transition: "all 0.2s",
    },
    btnConfirm: {
      flex: 1,
      padding: "12px 16px",
      fontSize: "0.9rem",
      fontWeight: "600",
      border: "none",
      background: "#ef4444",
      color: "#fff",
      borderRadius: "8px",
      cursor: "pointer",
      transition: "all 0.2s",
    },
  };

  return (
    <div style={styles.overlay} onClick={onCancel}>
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
        <div style={styles.icon}>⚠️</div>
        <div style={styles.title}>Cancel Order {orderNumber}?</div>
        <div style={styles.message}>
          Are you sure you want to cancel this booking? This action cannot be undone.
        </div>
        <div style={styles.buttonGroup}>
          <button style={styles.btnCancel} onClick={onCancel}>
            Keep Order
          </button>
          <button style={styles.btnConfirm} onClick={onConfirm}>
            Yes, Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
