import { useState } from "react";
import { db } from "./firebase";
import { collection, addDoc, serverTimestamp, updateDoc, doc } from "firebase/firestore";

const styles = {
  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(0, 0, 0, 0.5)",
    backdropFilter: "blur(2px)",
    zIndex: 1000,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    animation: "fadeIn 0.2s ease",
  },
  modal: {
    background: "#fff",
    borderRadius: 16,
    padding: "40px 36px",
    width: "90%",
    maxWidth: 480,
    boxShadow: "0 12px 48px rgba(0, 0, 0, 0.2)",
    maxHeight: "90vh",
    overflowY: "auto",
    animation: "slideUp 0.3s ease",
  },
  header: {
    marginBottom: 28,
    textAlign: "center",
  },
  title: {
    fontSize: "1.6rem",
    fontWeight: 700,
    color: "#0a0a0a",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: "0.95rem",
    color: "#666",
    lineHeight: 1.5,
  },
  ratingSection: {
    marginBottom: 32,
    textAlign: "center",
  },
  ratingLabel: {
    fontSize: "0.85rem",
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: "0.05em",
    color: "#888",
    marginBottom: 16,
  },
  starContainer: {
    display: "flex",
    justifyContent: "center",
    gap: 6,
    marginBottom: 16,
  },
  star: {
    fontSize: "1.1rem",
    cursor: "pointer",
    transition: "all 0.15s ease",
    filter: "grayscale(100%)",
    opacity: 0.4,
  },
  starActive: {
    filter: "grayscale(0%)",
    opacity: 1,
    transform: "scale(1.05)",
  },
  ratingText: {
    fontSize: "0.9rem",
    color: "#3ddc6e",
    fontWeight: 600,
    height: 24,
  },
  commentSection: {
    marginBottom: 28,
  },
  label: {
    display: "block",
    fontSize: "0.85rem",
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: "0.05em",
    color: "#888",
    marginBottom: 12,
  },
  textarea: {
    width: "100%",
    padding: "12px 14px",
    border: "1.5px solid #e0e0e0",
    borderRadius: 10,
    fontSize: "0.9rem",
    fontFamily: "'DM Sans', sans-serif",
    outline: "none",
    resize: "vertical",
    minHeight: 100,
    transition: "border-color 0.15s",
    background: "#f9f9f7",
    color: "#0a0a0a",
  },
  textareaFocus: {
    borderColor: "#3ddc6e",
    background: "#fff",
  },
  buttonGroup: {
    display: "flex",
    gap: 12,
    justifyContent: "flex-end",
  },
  btnSecondary: {
    padding: "10px 20px",
    borderRadius: 8,
    fontSize: "0.85rem",
    fontWeight: 600,
    border: "1.5px solid #e0e0e0",
    background: "#f5f5f0",
    color: "#666",
    cursor: "pointer",
    fontFamily: "'DM Sans', sans-serif",
    transition: "all 0.15s",
  },
  btnPrimary: {
    padding: "10px 28px",
    borderRadius: 8,
    fontSize: "0.85rem",
    fontWeight: 700,
    border: "none",
    background: "#3ddc6e",
    color: "#0a0a0a",
    cursor: "pointer",
    fontFamily: "'DM Sans', sans-serif",
    transition: "all 0.15s",
  },
  loadingSpinner: {
    display: "inline-block",
    width: 16,
    height: 16,
    marginRight: 8,
    borderRadius: "50%",
    borderTop: "2px solid #0a0a0a",
    animation: "spin 0.8s linear infinite",
  },
};

export default function FeedbackModal({ 
  orderId, 
  userId, 
  orderDetails, 
  notificationId,
  onClose, 
  onSubmitSuccess 
}) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [commentFocused, setCommentFocused] = useState(false);

  const handleSubmitFeedback = async () => {
    if (rating === 0) {
      setError("Please select a rating");
      return;
    }

    setIsSubmitting(true);
    setError("");

    try {
      // Add feedback to Firestore
      console.log("📝 Attempting to add feedback...", { orderId, userId, rating });
      await addDoc(collection(db, "feedback"), {
        orderId: orderId,
        userId: userId,
        rating: rating,
        comment: comment.trim(),
        orderDetails: {
          orderNumber: orderDetails.id,
          service: orderDetails.service,
          type: orderDetails.type,
          customerName: orderDetails.name,
        },
        createdAt: serverTimestamp(),
      });

      console.log("✅ Feedback document created. Now updating order...");
      // Mark order as having feedback given
      await updateDoc(doc(db, "orders", orderId), {
        feedbackGiven: true,
      });

      // Also mark the notification as having feedback given
      if (notificationId) {
        await updateDoc(doc(db, "notifications", notificationId), {
          feedbackGiven: true,
        });
      }

      console.log("✅ Feedback submitted successfully");
      if (onSubmitSuccess) onSubmitSuccess();
      onClose();
    } catch (err) {
      console.error("❌ Error submitting feedback:", err);
      console.error("Error code:", err.code);
      console.error("Error message:", err.message);
      setError(`Error: ${err.code || err.message || "Failed to submit feedback"}. Please try again.`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSkip = () => {
    console.log("⏭️ User skipped feedback");
    onClose();
  };

  const ratingLabels = {
    0: "",
    1: "😞 Poor",
    2: "😐 Fair",
    3: "🙂 Good",
    4: "😊 Great",
    5: "🤩 Excellent",
  };

  return (
    <>
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slideUp {
          from { transform: translateY(20px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
      <div style={styles.overlay} onClick={handleSkip}>
        <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
          <div style={styles.header}>
            <div style={styles.title}>How was your experience?</div>
            <div style={styles.subtitle}>
              Your feedback helps us improve our service. Share your thoughts!
            </div>
          </div>

          <div style={styles.ratingSection}>
            <div style={styles.ratingLabel}>Rate your experience</div>
            <div style={styles.starContainer}>
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  onClick={() => setRating(star)}
                  style={{
                    ...styles.star,
                    ...(rating >= star ? styles.starActive : {}),
                  }}
                  aria-label={`Rate ${star} stars`}
                >
                  ⭐
                </button>
              ))}
            </div>
            <div style={styles.ratingText}>
              {ratingLabels[rating]}
            </div>
          </div>

          <div style={styles.commentSection}>
            <label style={styles.label}>Additional comments (optional)</label>
            <textarea
              style={{
                ...styles.textarea,
                ...(commentFocused ? styles.textareaFocus : {}),
              }}
              placeholder="Tell us more about your experience..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              onFocus={() => setCommentFocused(true)}
              onBlur={() => setCommentFocused(false)}
              maxLength={500}
              disabled={isSubmitting}
            />
            <div
              style={{
                fontSize: "0.75rem",
                color: "#999",
                marginTop: 6,
                textAlign: "right",
              }}
            >
              {comment.length}/500
            </div>
          </div>

          {error && (
            <div
              style={{
                background: "#ffe0e0",
                color: "#a10000",
                padding: "10px 14px",
                borderRadius: 8,
                fontSize: "0.85rem",
                marginBottom: 16,
                border: "1px solid #ffb0b0",
              }}
            >
              {error}
            </div>
          )}

          <div style={styles.buttonGroup}>
            <button
              style={styles.btnSecondary}
              onClick={handleSkip}
              disabled={isSubmitting}
              onMouseEnter={(e) =>
                !isSubmitting && (e.target.style.background = "#e8e8e0")
              }
              onMouseLeave={(e) =>
                (e.target.style.background = "#f5f5f0")
              }
            >
              Skip
            </button>
            <button
              style={styles.btnPrimary}
              onClick={handleSubmitFeedback}
              disabled={isSubmitting || rating === 0}
              onMouseEnter={(e) =>
                !isSubmitting &&
                rating !== 0 &&
                (e.target.style.background = "#2dbc5e")
              }
              onMouseLeave={(e) =>
                (e.target.style.background = "#3ddc6e")
              }
            >
              {isSubmitting ? (
                <>
                  <span style={styles.loadingSpinner}></span>
                  Submitting...
                </>
              ) : (
                "Submit Feedback"
              )}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
