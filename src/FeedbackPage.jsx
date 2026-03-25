import { useState, useEffect } from "react";
import { collection, query, onSnapshot, orderBy } from "firebase/firestore";
import { db } from "./firebase";

const styles = {
  container: {
    display: "flex",
    minHeight: "100vh",
    background: "#0f0f0f",
    fontFamily: "'DM Sans', sans-serif",
    color: "#e8e8e8",
  },
  content: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
  },
  topbar: {
    background: "#1a1a1a",
    borderBottom: "1px solid #333",
    padding: "16px 32px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    position: "sticky",
    top: 0,
    zIndex: 50,
  },
  topbarTitle: {
    fontSize: "1.3rem",
    fontWeight: 700,
  },
  pageBody: {
    padding: "28px 32px",
    flex: 1,
    overflowY: "auto",
    background: "#0f0f0f",
  },
  sectionCard: {
    background: "#1f1f1f",
    borderRadius: 12,
    border: "1px solid #333",
    marginBottom: 24,
    overflow: "hidden",
    boxShadow: "0 2px 8px rgba(0,0,0,0.3)",
  },
  sectionHeader: {
    padding: "18px 24px",
    borderBottom: "1px solid #333",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sectionTitle: {
    fontSize: "1rem",
    fontWeight: 700,
  },
  sectionSub: {
    fontSize: "0.8rem",
    color: "#666",
    marginTop: 2,
  },
  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: 16,
    marginBottom: 28,
  },
  statCard: {
    background: "#1f1f1f",
    borderRadius: 12,
    padding: "22px 24px",
    border: "1px solid #333",
    boxShadow: "0 2px 8px rgba(0,0,0,0.3)",
  },
  statLabel: {
    fontSize: "0.75rem",
    textTransform: "uppercase",
    letterSpacing: "0.08em",
    color: "#666",
    marginBottom: 8,
  },
  statValue: {
    fontSize: "2rem",
    fontWeight: 700,
    lineHeight: 1,
    marginBottom: 6,
  },
  statSub: {
    fontSize: "0.78rem",
    color: "#888",
  },
  filterRow: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    padding: "16px 24px",
    borderBottom: "1px solid #333",
    flexWrap: "wrap",
  },
  filterGroup: {
    display: "flex",
    gap: 8,
    alignItems: "center",
  },
  filterLabel: {
    fontSize: "0.85rem",
    fontWeight: 600,
    color: "#aaa",
  },
  selectFilter: {
    padding: "8px 12px",
    border: "1.5px solid #444",
    borderRadius: 8,
    fontSize: "0.85rem",
    fontFamily: "'DM Sans', sans-serif",
    outline: "none",
    background: "#2a2a2a",
    color: "#e8e8e8",
    cursor: "pointer",
  },
  dataTable: {
    width: "100%",
    borderCollapse: "collapse",
    fontSize: "0.875rem",
  },
  tableTh: {
    textAlign: "left",
    padding: "12px 20px",
    fontSize: "0.72rem",
    textTransform: "uppercase",
    letterSpacing: "0.08em",
    color: "#666",
    background: "#2a2a2a",
    borderBottom: "1px solid #333",
    fontWeight: 600,
  },
  tableTd: {
    padding: "14px 20px",
    borderBottom: "1px solid #333",
    color: "#b0b0b0",
    verticalAlign: "middle",
  },
  badge: {
    display: "inline-block",
    padding: "3px 10px",
    borderRadius: 20,
    fontSize: "0.75rem",
    fontWeight: 600,
  },
  badgeExcellent: { background: "#d4f5e2", color: "#0a7a3e" },
  badgeGreat: { background: "#c7e9ff", color: "#0052a3" },
  badgeGood: { background: "#fff3cd", color: "#856404" },
  badgeFair: { background: "#ffe0e0", color: "#a10000" },
  badgePoor: { background: "#e0e0e0", color: "#333" },
  emptyState: {
    textAlign: "center",
    padding: "60px 20px",
    color: "#666",
  },
  modal: {
    position: "fixed",
    inset: 0,
    background: "rgba(0, 0, 0, 0.7)",
    zIndex: 1000,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  modalContent: {
    background: "#1f1f1f",
    borderRadius: 12,
    padding: "28px",
    width: "90%",
    maxWidth: "600px",
    border: "1px solid #333",
    boxShadow: "0 4px 16px rgba(0, 0, 0, 0.5)",
    maxHeight: "90vh",
    overflowY: "auto",
  },
  modalHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: "1.2rem",
    fontWeight: 700,
    color: "#e8e8e8",
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: "50%",
    border: "1px solid #444",
    background: "transparent",
    cursor: "pointer",
    fontSize: 18,
    color: "#e8e8e8",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    transition: "all 0.15s",
  },
  detailRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "12px 0",
    borderBottom: "1px solid #333",
    fontSize: "0.9rem",
  },
  detailKey: {
    color: "#888",
    fontWeight: 500,
  },
  detailVal: {
    fontWeight: 600,
    color: "#e8e8e8",
  },
  breakdownItem: {
    display: "flex",
    justifyContent: "space-between",
    padding: "8px 0",
    fontSize: "0.9rem",
    color: "#b0b0b0",
  },
  breakdownValue: {
    fontWeight: 600,
    color: "#e8e8e8",
  },
};

function FeedbackDetailModal({ feedback, onClose }) {
  if (!feedback) return null;

  const getRatingBadgeStyle = (rating) => {
    const badgeMap = {
      5: styles.badgeExcellent,
      4: styles.badgeGreat,
      3: styles.badgeGood,
      2: styles.badgeFair,
      1: styles.badgePoor,
    };
    return badgeMap[rating] || styles.badgePoor;
  };

  return (
    <div style={styles.modal} onClick={onClose}>
      <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
        <div style={styles.modalHeader}>
          <div>
            <div style={styles.modalTitle}>
              {feedback.orderDetails?.customerName || "Customer"}
            </div>
            <div style={{ fontSize: "0.85rem", color: "#888", marginTop: 6 }}>
              Order #{feedback.orderDetails?.orderNumber || feedback.orderId}
            </div>
          </div>
          <button
            onClick={onClose}
            style={styles.closeBtn}
            onMouseEnter={(e) => (e.target.style.background = "#2a2a2a")}
            onMouseLeave={(e) => (e.target.style.background = "transparent")}
          >
            ×
          </button>
        </div>

        <div style={{ marginBottom: 24 }}>
          <div style={styles.detailRow}>
            <div style={styles.detailKey}>Rating</div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span>{"⭐".repeat(feedback.rating)}</span>
              <span style={{ ...styles.badge, ...getRatingBadgeStyle(feedback.rating) }}>
                {feedback.rating}/5
              </span>
            </div>
          </div>

          <div style={styles.detailRow}>
            <div style={styles.detailKey}>Service Type</div>
            <div style={styles.detailVal}>{feedback.orderDetails?.service || "—"}</div>
          </div>

          <div style={styles.detailRow}>
            <div style={styles.detailKey}>Order Type</div>
            <div style={styles.detailVal}>
              {feedback.orderDetails?.type === "Pickup" ? "🏪 Pick-up" : "🚗 Delivery"}
            </div>
          </div>

          <div style={styles.detailRow}>
            <div style={styles.detailKey}>Date Submitted</div>
            <div style={styles.detailVal}>
              {feedback.createdAt
                ? new Date(feedback.createdAt.seconds * 1000).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })
                : "—"}
            </div>
          </div>
        </div>

        {feedback.comment && (
          <div>
            <div
              style={{
                fontSize: "0.85rem",
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                color: "#888",
                marginBottom: 10,
              }}
            >
              Comment
            </div>
            <div
              style={{
                background: "#2a2a2a",
                padding: "12px 14px",
                borderRadius: 8,
                fontSize: "0.9rem",
                color: "#b0b0b0",
                lineHeight: 1.6,
              }}
            >
              {feedback.comment}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function FeedbackPage() {
  const [feedbackList, setFeedbackList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterRating, setFilterRating] = useState("all");
  const [sortOrder, setSortOrder] = useState("newest");
  const [selectedFeedback, setSelectedFeedback] = useState(null);

  useEffect(() => {
    const q = query(collection(db, "feedback"), orderBy("createdAt", "desc"));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map((doc) => ({
        ...doc.data(),
        docId: doc.id,
      }));
      setFeedbackList(data);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  let filtered = feedbackList;
  if (filterRating !== "all") {
    filtered = filtered.filter((f) => f.rating === parseInt(filterRating));
  }

  if (sortOrder === "oldest") {
    filtered = [...filtered].reverse();
  } else if (sortOrder === "highest") {
    filtered = [...filtered].sort((a, b) => b.rating - a.rating);
  } else if (sortOrder === "lowest") {
    filtered = [...filtered].sort((a, b) => a.rating - b.rating);
  }

  const totalFeedback = feedbackList.length;
  const avgRating = totalFeedback > 0 ? (feedbackList.reduce((acc, f) => acc + f.rating, 0) / totalFeedback).toFixed(1) : 0;

  const ratingBreakdown = {
    5: feedbackList.filter((f) => f.rating === 5).length,
    4: feedbackList.filter((f) => f.rating === 4).length,
    3: feedbackList.filter((f) => f.rating === 3).length,
    2: feedbackList.filter((f) => f.rating === 2).length,
    1: feedbackList.filter((f) => f.rating === 1).length,
  };

  const getRatingBadgeStyle = (rating) => {
    const badgeMap = { 5: styles.badgeExcellent, 4: styles.badgeGreat, 3: styles.badgeGood, 2: styles.badgeFair, 1: styles.badgePoor };
    return badgeMap[rating] || styles.badgePoor;
  };

  const pageContent = (
    <>
      <div style={styles.statsGrid}>
        <div style={styles.statCard}>
          <div style={styles.statLabel}>Total Feedback</div>
          <div style={styles.statValue}>{totalFeedback}</div>
          <div style={styles.statSub}>Customer reviews received</div>
        </div>
        <div style={styles.statCard}>
          <div style={styles.statLabel}>Average Rating</div>
          <div style={styles.statValue}>{avgRating}</div>
          <div style={styles.statSub}>Out of 5 stars</div>
        </div>
      </div>

      <div style={styles.sectionCard}>
        <div style={styles.sectionHeader}>
          <div>
            <div style={styles.sectionTitle}>Rating Breakdown</div>
            <div style={styles.sectionSub}>Distribution of ratings received</div>
          </div>
        </div>
        <div style={{ padding: "24px", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 16 }}>
          {[5, 4, 3, 2, 1].map((rating) => (
            <div key={rating} style={{ background: "#2a2a2a", padding: "16px", borderRadius: 10, border: "1px solid #333" }}>
              <div style={styles.breakdownItem}>
                <span>{"⭐".repeat(rating)} {rating} Stars</span>
                <span style={styles.breakdownValue}>{ratingBreakdown[rating]}</span>
              </div>
              <div style={{ background: "#1f1f1f", height: 4, borderRadius: 2, marginTop: 8, overflow: "hidden" }}>
                <div
                  style={{
                    height: "100%",
                    width: `${totalFeedback > 0 ? (ratingBreakdown[rating] / totalFeedback) * 100 : 0}%`,
                    background: rating === 5 ? "#3ddc6e" : rating === 4 ? "#3b82f6" : rating === 3 ? "#fbbf24" : rating === 2 ? "#f97316" : "#ef4444",
                  }}
                ></div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div style={styles.sectionCard}>
        <div style={styles.sectionHeader}>
          <div>
            <div style={styles.sectionTitle}>All Feedback</div>
            <div style={styles.sectionSub}>Showing {filtered.length} of {feedbackList.length} reviews</div>
          </div>
        </div>

        <div style={styles.filterRow}>
          <div style={styles.filterGroup}>
            <span style={styles.filterLabel}>Filter by Rating:</span>
            <select value={filterRating} onChange={(e) => setFilterRating(e.target.value)} style={styles.selectFilter}>
              <option value="all">All Ratings</option>
              <option value="5">⭐⭐⭐⭐⭐ Excellent</option>
              <option value="4">⭐⭐⭐⭐ Great</option>
              <option value="3">⭐⭐⭐ Good</option>
              <option value="2">⭐⭐ Fair</option>
              <option value="1">⭐ Poor</option>
            </select>
          </div>
          <div style={styles.filterGroup}>
            <span style={styles.filterLabel}>Sort by:</span>
            <select value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} style={styles.selectFilter}>
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="highest">Highest Rating</option>
              <option value="lowest">Lowest Rating</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div style={styles.emptyState}>Loading feedback...</div>
        ) : filtered.length === 0 ? (
          <div style={styles.emptyState}>
            <p style={{ fontSize: "1.2rem", marginBottom: "8px" }}>📭 No feedback yet</p>
            <p>Customers will leave feedback after their orders are completed.</p>
          </div>
        ) : (
          <table style={styles.dataTable}>
            <thead>
              <tr>
                <th style={styles.tableTh}>Customer</th>
                <th style={styles.tableTh}>Order</th>
                <th style={styles.tableTh}>Service</th>
                <th style={styles.tableTh}>Rating</th>
                <th style={styles.tableTh}>Comment</th>
                <th style={styles.tableTh}>Date</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((feedback) => (
                <tr
                  key={feedback.docId}
                  onClick={() => setSelectedFeedback(feedback)}
                  onMouseEnter={(e) => (e.currentTarget.style.background = "#2a2a2a")}
                  onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                  style={{ cursor: "pointer" }}
                >
                  <td style={styles.tableTd}>
                    <div style={{ fontWeight: 600, color: "#e8e8e8" }}>
                      {feedback.orderDetails?.customerName || "—"}
                    </div>
                  </td>
                  <td style={styles.tableTd}>
                    <div style={{ fontFamily: "monospace", fontSize: "0.8rem" }}>
                      #{feedback.orderDetails?.orderNumber || feedback.orderId.slice(0, 8)}
                    </div>
                  </td>
                  <td style={styles.tableTd}>{feedback.orderDetails?.service || "—"}</td>
                  <td style={styles.tableTd}>
                    <div style={{ ...styles.badge, ...getRatingBadgeStyle(feedback.rating) }}>
                      {"⭐".repeat(feedback.rating)} {feedback.rating}/5
                    </div>
                  </td>
                  <td style={styles.tableTd}>
                    <div style={{ maxWidth: 200, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", color: feedback.comment ? "#b0b0b0" : "#666" }}>
                      {feedback.comment || "(No comment)"}
                    </div>
                  </td>
                  <td style={styles.tableTd}>
                    <div style={{ fontSize: "0.85rem" }}>
                      {feedback.createdAt ? new Date(feedback.createdAt.seconds * 1000).toLocaleDateString("en-US", { month: "short", day: "numeric" }) : "—"}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );

  return (
    <div style={styles.container}>
      <div style={styles.content}>
        <div style={styles.topbar}>
          <div>
            <div style={styles.topbarTitle}>Customer Feedback</div>
          </div>
        </div>
        <div style={styles.pageBody}>{pageContent}</div>
      </div>

      {selectedFeedback && <FeedbackDetailModal feedback={selectedFeedback} onClose={() => setSelectedFeedback(null)} />}
    </div>
  );
}
