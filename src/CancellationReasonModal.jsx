import { useState } from "react";

export default function CancellationReasonModal({ isOpen, onSubmit, onCancel, isLoading = false }) {
  const [selectedReason, setSelectedReason] = useState(null);
  const [details, setDetails] = useState("");

  if (!isOpen) return null;

  const reasons = [
    { id: "changed_mind", label: "Changed my mind", emoji: "💭" },
    { id: "wrong_details", label: "Wrong booking details", emoji: "❌" },
    { id: "schedule_conflict", label: "Schedule conflict", emoji: "📅" },
    { id: "others", label: "Others", emoji: "📝" },
  ];

  const handleSubmit = () => {
    if (!selectedReason) {
      alert("Please select a reason");
      return;
    }
    if (selectedReason === "others" && !details.trim()) {
      alert("Please provide details for 'Others'");
      return;
    }
    onSubmit({
      reason: selectedReason,
      details: details.trim() || null,
    });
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
      borderRadius: "16px",
      padding: "32px",
      maxWidth: "450px",
      width: "90%",
      boxShadow: "0 20px 60px rgba(0, 0, 0, 0.2)",
      animation: "slideUp 0.3s ease",
    },
    title: {
      fontSize: "1.2rem",
      fontWeight: "700",
      color: "#0a0a0a",
      marginBottom: "8px",
    },
    subtitle: {
      fontSize: "0.85rem",
      color: "#888",
      marginBottom: "24px",
    },
    reasonGroup: {
      display: "flex",
      flexDirection: "column",
      gap: "12px",
      marginBottom: "24px",
    },
    reasonOption: (isSelected) => ({
      padding: "16px",
      border: isSelected ? "2px solid #3ddc6e" : "1px solid #ddd",
      borderRadius: "8px",
      background: isSelected ? "#f0fdf4" : "#f9f9f7",
      cursor: "pointer",
      transition: "all 0.2s",
      display: "flex",
      alignItems: "center",
      gap: "12px",
    }),
    emoji: {
      fontSize: "1.5rem",
    },
    label: (isSelected) => ({
      fontSize: "0.95rem",
      fontWeight: isSelected ? "600" : "500",
      color: isSelected ? "#3ddc6e" : "#666",
    }),
    detailsInput: {
      width: "100%",
      padding: "12px",
      borderRadius: "8px",
      border: "1px solid #ddd",
      fontSize: "0.9rem",
      fontFamily: "inherit",
      resize: "vertical",
      minHeight: "80px",
      boxSizing: "border-box",
      marginBottom: "24px",
      display: selectedReason === "others" ? "block" : "none",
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
    btnSubmit: {
      flex: 1,
      padding: "12px 16px",
      fontSize: "0.9rem",
      fontWeight: "600",
      border: "none",
      background: "#3ddc6e",
      color: "#0a0a0a",
      borderRadius: "8px",
      cursor: isLoading ? "not-allowed" : "pointer",
      transition: "all 0.2s",
      opacity: isLoading ? 0.6 : 1,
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
        <div style={styles.title}>Why are you cancelling?</div>
        <div style={styles.subtitle}>Select one reason (Single choice)</div>

        <div style={styles.reasonGroup}>
          {reasons.map((reason) => (
            <div
              key={reason.id}
              style={styles.reasonOption(selectedReason === reason.id)}
              onClick={() => setSelectedReason(reason.id)}
            >
              <div style={styles.emoji}>{reason.emoji}</div>
              <div style={styles.label(selectedReason === reason.id)}>{reason.label}</div>
            </div>
          ))}
        </div>

        {selectedReason === "others" && (
          <textarea
            style={styles.detailsInput}
            placeholder="Please tell us more... (Optional)"
            value={details}
            onChange={(e) => setDetails(e.target.value)}
          />
        )}

        <div style={styles.buttonGroup}>
          <button style={styles.btnCancel} onClick={onCancel} disabled={isLoading}>
            Back
          </button>
          <button style={styles.btnSubmit} onClick={handleSubmit} disabled={isLoading}>
            {isLoading ? "Cancelling..." : "Confirm Cancel"}
          </button>
        </div>
      </div>
    </div>
  );
}
