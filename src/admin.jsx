import { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "./AuthContext";
import { db } from "./firebase";
import { collection, onSnapshot, doc, updateDoc, deleteDoc, query, where, addDoc, serverTimestamp, setDoc } from "firebase/firestore";
import FeedbackPage from "./FeedbackPage";

// ─── DASHBOARD LAYOUT ────────────────────────────────────────
function Sidebar({ page, setPage, handleLogout }) {
  const navItems = [
    { key: "dashboard", label: "Dashboard", icon: "📊" },
    { key: "orders", label: "Orders", icon: "📦" },
    { key: "revenue", label: "Revenue", icon: "💰" },
    { key: "machines", label: "Machines", icon: "🫧" },
    { key: "users", label: "Users", icon: "👥" },
    { key: "staff", label: "Staff", icon: "👨‍💼" },
    { key: "feedback", label: "Feedback", icon: "⭐" },
  ];

  return (
    <div style={styles.sidebar}>
      <div style={styles.sidebarLogo}>
        Z<span style={styles.sidebarLogoAccent}>Laundry</span>
      </div>

      <div style={styles.sidebarLabel}>ADMINISTRATION</div>
      <nav style={styles.sidebarNav}>
        {navItems.map((item) => (
          <button
            key={item.key}
            onClick={() => setPage(item.key)}
            style={{
              ...styles.navItem,
              background: page === item.key ? "rgba(108, 99, 255, 0.15)" : "transparent",
              color: page === item.key ? "#6c63ff" : "#666",
              fontWeight: page === item.key ? 600 : 500,
            }}
          >
            <span style={styles.navIcon}>{item.icon}</span>
            {item.label}
          </button>
        ))}
      </nav>

      <div style={styles.sidebarFooter}>
        <button onClick={handleLogout} style={{ ...styles.navItem, color: "#e05252" }}>
          <span style={styles.navIcon}>🚪</span>
          Logout
        </button>
      </div>
    </div>
  );
}

function Topbar({ pageTitle, adminEmail }) {
  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div style={styles.topbar}>
      <div>
        <div style={styles.topbarTitle}>{pageTitle}</div>
        <div style={styles.topbarDate}>{today}</div>
      </div>
      <div style={styles.adminBadge}>
        <div style={styles.adminAvatar}>
          {adminEmail ? adminEmail.substring(0, 2).toUpperCase() : "AD"}
        </div>
        <span>{adminEmail || "Administrator"}</span>
      </div>
    </div>
  );
}

// ─── STYLES ──────────────────────────────────────────────────
const styles = {
  container: {
    display: "flex",
    minHeight: "100vh",
    background: "#0f0f0f",
    fontFamily: "'DM Sans', sans-serif",
    color: "#e8e8e8",
  },
  sidebar: {
    width: 250,
    position: "fixed",
    left: 0,
    top: 0,
    bottom: 0,
    background: "linear-gradient(160deg, #1a1a1a 0%, #222 60%, #1a1a1a 100%)",
    borderRight: "1px solid rgba(108, 99, 255, 0.2)",
    padding: "0 0 24px",
    display: "flex",
    flexDirection: "column",
    zIndex: 100,
    boxShadow: "4px 0 24px rgba(0, 0, 0, 0.5)",
  },
  sidebarLogo: {
    fontSize: "2rem",
    fontWeight: 700,
    letterSpacing: "0.06em",
    padding: "28px 28px 20px",
    borderBottom: "1px solid rgba(108, 99, 255, 0.2)",
    marginBottom: 8,
    fontFamily: "'Bebas Neue', sans-serif",
    color: "#e8e8e8",
  },
  sidebarLogoAccent: {
    color: "#6c63ff",
  },
  sidebarLabel: {
    fontSize: "0.62rem",
    letterSpacing: "0.14em",
    textTransform: "uppercase",
    color: "#666",
    padding: "14px 24px 8px",
  },
  sidebarNav: {
    display: "flex",
    flexDirection: "column",
    gap: 3,
    padding: "0 14px",
    flex: 1,
  },
  navItem: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    padding: "11px 16px",
    borderRadius: 10,
    cursor: "pointer",
    fontSize: "0.875rem",
    fontWeight: 500,
    border: "none",
    background: "none",
    color: "#aaa",
    fontFamily: "'DM Sans', sans-serif",
    transition: "all 0.18s",
    width: "100%",
    textAlign: "left",
  },
  navIcon: {
    fontSize: "1.05rem",
    width: 20,
    textAlign: "center",
  },
  sidebarFooter: {
    padding: "0 14px",
    borderTop: "1px solid rgba(108, 99, 255, 0.2)",
    paddingTop: 16,
    marginTop: 8,
  },
  content: {
    marginLeft: 250,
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
    color: "#e8e8e8",
  },
  topbarTitle: {
    fontSize: "1.3rem",
    fontWeight: 700,
  },
  topbarDate: {
    fontSize: "0.82rem",
    color: "#666",
    marginTop: 4,
  },
  adminBadge: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    fontSize: "0.85rem",
    fontWeight: 600,
  },
  adminAvatar: {
    width: 34,
    height: 34,
    background: "linear-gradient(135deg, #6c63ff, #a78bfa)",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#fff",
    fontSize: "0.8rem",
    fontWeight: 700,
    boxShadow: "0 2px 8px rgba(108,99,255,0.3)",
  },
  pageBody: {
    padding: "28px 32px",
    flex: 1,
    overflowY: "auto",
    background: "#0f0f0f",
  },
  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(4, 1fr)",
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
  filterRow: {
    display: "flex",
    alignItems: "center",
    gap: 10,
  },
  searchInput: {
    padding: "8px 14px",
    border: "1.5px solid #444",
    borderRadius: 8,
    fontSize: "0.85rem",
    fontFamily: "'DM Sans', sans-serif",
    outline: "none",
    minWidth: 200,
    background: "#2a2a2a",
    color: "#e8e8e8",
    transition: "border-color 0.15s",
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
  badgeDone: { background: "#d4f5e2", color: "#0a7a3e" },
  badgeProgress: { background: "#fff3cd", color: "#856404" },
  badgePending: { background: "#e8e8e8", color: "#555" },
  badgeAccepted: { background: "#d4e5ff", color: "#0052a3" },
  badgeAvailable: { background: "#d4f5e2", color: "#0a7a3e" },
  badgeInUse: { background: "#fff3cd", color: "#856404" },
  badgeMaintenance: { background: "#ffe0e0", color: "#a10000" },
  badgeActive: { background: "#d4f5e2", color: "#0a7a3e" },
  badgeSuspended: { background: "#ffe0e0", color: "#a10000" },
  btn: {
    padding: "8px 16px",
    borderRadius: 8,
    fontSize: "0.85rem",
    fontWeight: 600,
    cursor: "pointer",
    border: "none",
    fontFamily: "'DM Sans', sans-serif",
    transition: "all 0.15s",
  },
  btnDark: {
    background: "#6c63ff",
    color: "#fff",
    boxShadow: "0 2px 8px rgba(108,99,255,0.25)",
  },
  btnOutline: {
    background: "transparent",
    border: "1.5px solid #e8e6e0",
    color: "#e8e8e8",
  },
  btnRed: { background: "#ffe0e0", color: "#a10000" },
  btnGreen: { background: "#d4f5e2", color: "#0a7a3e" },
  machinesGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(4, 1fr)",
    gap: 16,
    padding: 24,
  },
  machineCard: {
    border: "1.5px solid #333",
    borderRadius: 10,
    padding: "18px 16px",
    background: "#1f1f1f",
    display: "flex",
    flexDirection: "column",
    gap: 8,
    transition: "box-shadow 0.15s",
  },
  machineIcon: { fontSize: "1.8rem", marginBottom: 4 },
  machineName: { fontWeight: 700, fontSize: "0.95rem" },
  machineType: { fontSize: "0.78rem", color: "#666" },
  machineId: { fontSize: "0.75rem", color: "#666", fontFamily: "monospace" },
  machineService: { fontSize: "0.72rem", color: "#666", marginTop: 4 },
  chartRow: {
    display: "flex",
    alignItems: "flex-end",
    gap: 8,
    padding: 24,
    height: 180,
  },
  barWrap: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 6,
    height: "100%",
    justifyContent: "flex-end",
  },
  barLabel: { fontSize: "0.7rem", color: "#666" },
  barVal: { fontSize: "0.72rem", fontWeight: 600 },
  bar: {
    width: "100%",
    background: "linear-gradient(180deg, #6c63ff, #a78bfa)",
    borderRadius: "4px 4px 0 0",
    transition: "height 0.3s",
  },
  toast: {
    position: "fixed",
    bottom: 24,
    right: 24,
    background: "#2a2a2a",
    color: "#fff",
    padding: "12px 20px",
    borderRadius: 8,
    fontSize: "0.85rem",
    fontWeight: 600,
    zIndex: 999,
    boxShadow: "0 8px 24px rgba(0,0,0,0.5)",
  },
  loadingState: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    height: "100vh",
    fontSize: 18,
    color: "#999",
  },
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
  },
  modalContent: {
    background: "#1f1f1f",
    borderRadius: 12,
    padding: "28px",
    width: "90%",
    maxWidth: "500px",
    border: "1px solid #333",
    boxShadow: "0 4px 16px rgba(0, 0, 0, 0.5)",
  },
  formLabel: {
    display: "block",
    fontSize: "0.85rem",
    fontWeight: 600,
    marginBottom: 6,
    color: "#e8e8e8",
  },
  formInput: {
    width: "100%",
    padding: "10px 14px",
    border: "1.5px solid #444",
    borderRadius: 8,
    fontSize: "0.85rem",
    fontFamily: "'DM Sans', sans-serif",
    outline: "none",
    background: "#2a2a2a",
    color: "#e8e8e8",
    transition: "border-color 0.15s",
    boxSizing: "border-box",
  },
};

// ─── OLD STYLES (CSS-in-JS) ──────────────────────────────────────────────────
const stylesCSS = `
  @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@300;400;500;600;700&display=swap');
  * { box-sizing: border-box; }
  body { font-family: 'DM Sans', sans-serif; margin: 0; padding: 0; }
`;

// ─── BADGE COMPONENT ─────────────────────────────────────────
function Badge({ status }) {
  const styleMap = {
    Done: styles.badgeDone,
    "In Progress": styles.badgeProgress,
    Pending: styles.badgePending,
    Accepted: styles.badgeAccepted,
    Available: styles.badgeAvailable,
    "In Use": styles.badgeInUse,
    Maintenance: styles.badgeMaintenance,
    Active: styles.badgeActive,
    Suspended: styles.badgeSuspended,
  };
  const badgeStyle = styleMap[status] || styles.badgePending;
  return (
    <span style={{ ...styles.badge, ...badgeStyle }}>
      {status}
    </span>
  );
}

// ─── DASHBOARD PAGE ──────────────────────────────────────────
function Dashboard({ orders, machines, users, loading }) {
  if (loading) {
    return <div style={styles.emptyState}>Loading dashboard...</div>;
  }

  const getWeekData = () => {
    const today = new Date();
    const last7Days = {};
    const dayLabels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const dayKey = dayLabels[d.getDay()];
      last7Days[dayKey] = 0;
    }

    orders.forEach((order) => {
      let orderDate = order.date;
      if (!orderDate) return;
      if (typeof orderDate === "string") orderDate = new Date(orderDate);
      else if (orderDate.toDate) orderDate = orderDate.toDate();
      if (!(orderDate instanceof Date)) return;
      const orderDay = dayLabels[orderDate.getDay()];
      if (last7Days.hasOwnProperty(orderDay)) last7Days[orderDay]++;
    });

    return Object.entries(last7Days).map(([day, count]) => ({ day, orders: count }));
  };

  const completedOrders = orders.filter(o => o.status === "Delivered" || o.status === "Finished");
  const totalRevenue = completedOrders.reduce((sum, order) => {
    return sum + (order.finalCost || order.totalCost || order.estimatedCost || 0);
  }, 0);

  const weekData = getWeekData();
  const weekRevenue = completedOrders
    .filter((order) => {
      if (!order.date) return false;
      let orderDate = order.date;
      if (typeof orderDate === "string") orderDate = new Date(orderDate);
      else if (orderDate.toDate) orderDate = orderDate.toDate();
      if (!(orderDate instanceof Date)) return false;
      const today = new Date();
      const sevenDaysAgo = new Date(today);
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      return orderDate >= sevenDaysAgo && orderDate <= today;
    })
    .reduce((sum, order) => sum + (order.finalCost || order.totalCost || order.estimatedCost || 0), 0);

  const completedCount = completedOrders.length;

  const stats = [
    { label: "Total Orders", value: orders.length, sub: `${completedCount} completed` },
    { label: "Total Revenue", value: `₱${totalRevenue.toLocaleString()}`, sub: `₱${weekRevenue.toLocaleString()} this week` },
    { label: "Pending", value: orders.filter((o) => o.status === "Pending").length, sub: "Awaiting approval" },
    {
      label: "Active Machines",
      value: `${machines.filter((m) => m.status === "Available").length + machines.filter((m) => m.status === "In Use").length} / ${machines.length}`,
      sub: `${machines.filter((m) => m.status === "Maintenance").length} in maintenance`,
    },
  ];

  const maxOrders = Math.max(...weekData.map((d) => d.orders), 1);

  return (
    <div style={styles.pageBody}>
      <div style={styles.statsGrid}>
        {stats.map((stat, i) => (
          <div key={i} style={styles.statCard}>
            <div style={styles.statLabel}>{stat.label}</div>
            <div style={styles.statValue}>{stat.value}</div>
            <div style={styles.statSub}>{stat.sub}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 20 }}>
        <div style={styles.sectionCard}>
          <div style={styles.sectionHeader}>
            <div>
              <div style={styles.sectionTitle}>Orders This Week</div>
              <div style={styles.sectionSub}>Daily order volume</div>
            </div>
          </div>
          <div style={styles.chartRow}>
            {weekData.map((d) => (
              <div key={d.day} style={styles.barWrap}>
                <div style={styles.barVal}>{d.orders}</div>
                <div style={{ ...styles.bar, height: `${(d.orders / maxOrders) * 110}px` }} />
                <div style={styles.barLabel}>{d.day}</div>
              </div>
            ))}
          </div>
        </div>

        <div style={styles.sectionCard}>
          <div style={styles.sectionHeader}>
            <div style={styles.sectionTitle}>Machine Status</div>
          </div>
          <div style={{ padding: "20px 24px", display: "flex", flexDirection: "column", gap: 12 }}>
            {[
              { label: "Available", count: machines.filter((m) => m.status === "Available").length, color: "#0a7a3e", bg: "#d4f5e2" },
              { label: "In Use", count: machines.filter((m) => m.status === "In Use").length, color: "#856404", bg: "#fff3cd" },
              { label: "Maintenance", count: machines.filter((m) => m.status === "Maintenance").length, color: "#a10000", bg: "#ffe0e0" },
            ].map((s) => (
              <div key={s.label} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ width: 10, height: 10, borderRadius: "50%", background: s.color, flexShrink: 0 }} />
                <div style={{ flex: 1, fontSize: "0.85rem" }}>{s.label}</div>
                <div style={{ background: s.bg, color: s.color, borderRadius: 6, padding: "2px 10px", fontWeight: 700, fontSize: "0.85rem" }}>{s.count}</div>
                <div style={{ flex: 2, background: "#f0f0f0", borderRadius: 4, height: 8, overflow: "hidden" }}>
                  <div style={{ width: `${(s.count / machines.length) * 100}%`, height: "100%", background: s.color, borderRadius: 4 }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={styles.sectionCard}>
        <div style={styles.sectionHeader}>
          <div style={styles.sectionTitle}>Recent Orders</div>
        </div>
        {orders.length > 0 ? (
          <table style={styles.dataTable}>
            <thead>
              <tr>
                <th style={styles.tableTh}>Order ID</th>
                <th style={styles.tableTh}>Customer</th>
                <th style={styles.tableTh}>Service</th>
                <th style={styles.tableTh}>Status</th>
                <th style={styles.tableTh}>Date</th>
              </tr>
            </thead>
            <tbody>
              {orders.slice(0, 5).map((o) => (
                <tr key={o.firebaseId}>
                  <td style={styles.tableTd}><code style={{ fontSize: "0.78rem", background: "#f0f0f0", padding: "2px 6px", borderRadius: 4 }}>{o.id || o.firebaseId}</code></td>
                  <td style={styles.tableTd}>{o.name}</td>
                  <td style={styles.tableTd}>{o.service}</td>
                  <td style={styles.tableTd}><Badge status={o.status} /></td>
                  <td style={styles.tableTd}>{o.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div style={styles.emptyState}>No orders yet</div>
        )}
      </div>
    </div>
  );
}

// ─── ORDERS PAGE ─────────────────────────────────────────────
function OrdersPage({ orders, loading, onUpdateOrder, onDeleteOrder }) {
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedOrderId, setSelectedOrderId] = useState(null);

  const ROWS_PER_PAGE = 10;

  useEffect(() => {
    setCurrentPage(1);
  }, [search]);

  if (loading) {
    return <div style={styles.emptyState}>Loading orders...</div>;
  }

  const filtered = orders
    .sort((a, b) => {
      const dateA = a.createdAt?.toDate?.() || new Date(a.createdAt) || new Date(0);
      const dateB = b.createdAt?.toDate?.() || new Date(b.createdAt) || new Date(0);
      return dateB - dateA;
    })
    .filter((o) => {
      return (o.name?.toLowerCase().includes(search.toLowerCase())) || (o.id?.toLowerCase().includes(search.toLowerCase()));
    });

  const totalPages = Math.ceil(filtered.length / ROWS_PER_PAGE);
  const paginatedFiltered = filtered.slice((currentPage - 1) * ROWS_PER_PAGE, currentPage * ROWS_PER_PAGE);
  const selectedOrder = orders.find(o => o.firebaseId === selectedOrderId);

  return (
    <div style={styles.pageBody}>
      <div style={styles.sectionCard}>
        <div style={styles.sectionHeader}>
          <div>
            <div style={styles.sectionTitle}>All Orders</div>
            <div style={styles.sectionSub}>{filtered.length} orders found</div>
          </div>
          <input
            style={styles.searchInput}
            placeholder="Search customer or order ID…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        {paginatedFiltered.length > 0 ? (
          <div>
            <table style={styles.dataTable}>
              <thead>
                <tr>
                  <th style={styles.tableTh}>Order ID</th>
                  <th style={styles.tableTh}>Customer</th>
                  <th style={styles.tableTh}>Service</th>
                  <th style={styles.tableTh}>Status</th>
                  <th style={styles.tableTh}>Type</th>
                  <th style={styles.tableTh}>Date</th>
                </tr>
              </thead>
              <tbody>
                {paginatedFiltered.map((o) => (
                  <tr key={o.firebaseId}>
                    <td style={styles.tableTd}>
                      <button
                        onClick={() => setSelectedOrderId(o.firebaseId)}
                        style={{ background: "transparent", border: "none", cursor: "pointer", padding: 0, textDecoration: "underline", fontFamily: "monospace", fontSize: "0.78rem", fontWeight: 600, color: "#6c63ff" }}
                        title="Click to view order details"
                      >
                        {o.id || o.firebaseId}
                      </button>
                    </td>
                    <td style={styles.tableTd}>{o.name}</td>
                    <td style={styles.tableTd}>{o.service}</td>
                    <td style={styles.tableTd}><Badge status={o.status} /></td>
                    <td style={styles.tableTd}>{o.type === "Delivery" ? "🚚 Delivery" : "📍 Pickup"}</td>
                    <td style={styles.tableTd}>{o.date || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {totalPages > 1 && (
              <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 12, padding: "20px 24px", borderTop: "1px solid #333", background: "#2a2a2a" }}>
                <button
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  style={{ padding: "8px 12px", borderRadius: 6, fontSize: 12, fontWeight: 600, border: "1px solid #444", background: currentPage === 1 ? "#444" : "#333", color: currentPage === 1 ? "#666" : "#e8e8e8", cursor: currentPage === 1 ? "not-allowed" : "pointer", fontFamily: "'DM Sans', sans-serif" }}
                >
                  ← Previous
                </button>
                <div style={{ fontSize: 12, fontWeight: 600, color: "#888", minWidth: 100, textAlign: "center" }}>
                  Page {currentPage} of {totalPages}
                </div>
                <button
                  onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage === totalPages}
                  style={{ padding: "8px 12px", borderRadius: 6, fontSize: 12, fontWeight: 600, border: "1px solid #444", background: currentPage === totalPages ? "#444" : "#333", color: currentPage === totalPages ? "#666" : "#e8e8e8", cursor: currentPage === totalPages ? "not-allowed" : "pointer", fontFamily: "'DM Sans', sans-serif" }}
                >
                  Next →
                </button>
              </div>
            )}
          </div>
        ) : (
          <div style={styles.emptyState}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>📭</div>
            <div>No orders found</div>
          </div>
        )}
      </div>

      {selectedOrder && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0, 0, 0, 0.7)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ background: "#1f1f1f", borderRadius: 12, padding: "28px", width: "90%", maxWidth: "600px", border: "1px solid #333", boxShadow: "0 4px 16px rgba(0, 0, 0, 0.5)", maxHeight: "90vh", overflowY: "auto" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
              <div>
                <div style={{ fontSize: "1.2rem", fontWeight: 700, color: "#e8e8e8" }}>{selectedOrder.name}</div>
                <div style={{ fontSize: "0.87rem", fontWeight: 600, color: "#6c63ff", marginTop: 6 }}>{selectedOrder.id || selectedOrder.firebaseId}</div>
              </div>
              <button onClick={() => setSelectedOrderId(null)} style={{ width: 32, height: 32, borderRadius: "50%", border: "1px solid #444", background: "transparent", cursor: "pointer", fontSize: 18, color: "#e8e8e8", display: "flex", alignItems: "center", justifyContent: "center" }}>×</button>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 24, paddingBottom: 24, borderBottom: "1px solid #333" }}>
              {[
                { label: "Service", value: selectedOrder.service || "—" },
                { label: "Status", value: <Badge status={selectedOrder.status} /> },
                { label: "Type", value: selectedOrder.type === "Delivery" ? "🚚 Delivery" : "📍 Pickup" },
                { label: "Phone", value: selectedOrder.phone || "—" },
                { label: "Email", value: selectedOrder.email || "—" },
                { label: "Booking Cost", value: <span style={{ color: "#22c55e" }}>₱{(selectedOrder.estimatedCost || 0).toFixed(2)}</span> },
              ].map(({ label, value }) => (
                <div key={label}>
                  <div style={{ fontSize: "0.7rem", fontWeight: 600, color: "#666", textTransform: "uppercase", marginBottom: 6 }}>{label}</div>
                  <div style={{ fontSize: "0.95rem", fontWeight: 600, color: "#e8e8e8" }}>{value}</div>
                </div>
              ))}
            </div>

            <div style={{ marginBottom: 24 }}>
              <div style={{ fontSize: "0.7rem", fontWeight: 600, color: "#666", textTransform: "uppercase", marginBottom: 10 }}>Address / Location</div>
              <div style={{ fontSize: "0.95rem", color: "#b0b0b0", background: "#2a2a2a", padding: "12px", borderRadius: 8 }}>
                {selectedOrder.type === "Delivery" ? selectedOrder.address || "Not specified" : "Pickup at store"}
              </div>
            </div>

            <div style={{ marginBottom: 24 }}>
              <div style={{ fontSize: "0.7rem", fontWeight: 600, color: "#666", textTransform: "uppercase", marginBottom: 10 }}>Booking Details</div>
              <div style={{ fontSize: "0.88rem", color: "#b0b0b0", lineHeight: "1.6" }}>
                <div><strong style={{ color: "#e8e8e8" }}>Detergent:</strong> {selectedOrder.detergent || "—"}</div>
                <div><strong style={{ color: "#e8e8e8" }}>Est. Weight:</strong> {selectedOrder.estWeight || "—"} kg</div>
                <div><strong style={{ color: "#e8e8e8" }}>Actual Weight:</strong> {selectedOrder.actualWeight || "—"} kg</div>
                <div><strong style={{ color: "#e8e8e8" }}>Time Slot:</strong> {selectedOrder.time || "—"}</div>
                <div><strong style={{ color: "#e8e8e8" }}>Date:</strong> {selectedOrder.date || "—"}</div>
              </div>
            </div>

            {selectedOrder.notes && (
              <div style={{ marginBottom: 24 }}>
                <div style={{ fontSize: "0.7rem", fontWeight: 600, color: "#666", textTransform: "uppercase", marginBottom: 10 }}>Notes</div>
                <div style={{ fontSize: "0.88rem", color: "#b0b0b0", background: "#2a2a2a", padding: "12px", borderRadius: 8 }}>{selectedOrder.notes}</div>
              </div>
            )}

            <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
              <button onClick={() => setSelectedOrderId(null)} style={{ ...styles.btn, ...styles.btnOutline, padding: "10px 20px" }}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── MACHINES PAGE ───────────────────────────────────────────
function MachinesPage({ machines, loading, onUpdateMachine, onDeleteMachine, onAddMachine }) {
  const [search, setSearch] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({ id: "", name: "", type: "Washer", capacity: "20kg", status: "Available" });

  if (loading) return <div style={styles.emptyState}>Loading machines...</div>;

  const extractNum = (id) => {
    const match = (id || "").match(/\d+/);
    return match ? parseInt(match[0], 10) : Infinity;
  };
  const filtered = machines
    .filter((m) => m.name?.toLowerCase().includes(search.toLowerCase()) || m.id?.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => extractNum(a.id) - extractNum(b.id));

  const counts = {
    Available: machines.filter((m) => m.status === "Available").length,
    "Booking Pending": machines.filter((m) => m.status === "Booking Pending").length,
    "In Use": machines.filter((m) => m.status === "In Use").length,
    Maintenance: machines.filter((m) => m.status === "Maintenance").length,
  };

  const handleAddMachine = async () => {
    if (!formData.id || !formData.name) { alert("Machine ID and Name are required"); return; }
    await onAddMachine(formData);
    setFormData({ id: "", name: "", type: "Washer", capacity: "8kg", status: "Available" });
    setShowAddForm(false);
  };

  return (
    <div style={styles.pageBody}>
      <div style={{ display: "flex", gap: 12, marginBottom: 20 }}>
        {Object.entries(counts).map(([label, count]) => (
          <div key={label} style={{ ...styles.statCard, flex: 1, padding: "14px 20px" }}>
            <div style={styles.statLabel}>{label}</div>
            <div style={{ ...styles.statValue, fontSize: "1.6rem" }}>{count}</div>
          </div>
        ))}
      </div>

      <div style={styles.sectionCard}>
        <div style={styles.sectionHeader}>
          <div>
            <div style={styles.sectionTitle}>Machine Management</div>
            <div style={styles.sectionSub}>Update machine status using the dropdown menu</div>
          </div>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <input style={styles.searchInput} placeholder="Search machines…" value={search} onChange={(e) => setSearch(e.target.value)} />
            <button style={{ ...styles.btn, ...styles.btnDark }} onClick={() => setShowAddForm(true)}>+ Add Machine</button>
          </div>
        </div>

        {filtered.length > 0 ? (
          <div style={styles.machinesGrid}>
            {filtered.map((m) => (
              <div key={m.firebaseId} style={styles.machineCard}>
                <div style={styles.machineIcon}>{m.type === "Washer" ? "🫧" : "💨"}</div>
                <div style={styles.machineName}>{m.name}</div>
                <div style={styles.machineType}>{m.type}</div>
                <div style={styles.machineId}>{m.id}</div>
                <Badge status={m.status} />
                <div style={styles.machineService}>Last serviced: {m.lastService || "—"}</div>
                <div style={{ display: "flex", gap: 6, marginTop: 8, flexWrap: "wrap" }}>
                  <select
                    value={m.status}
                    onChange={(e) => onUpdateMachine(m.firebaseId, { status: e.target.value })}
                    style={{ ...styles.btn, flex: 1, minWidth: 120, background: "#2a2a2a", border: "1px solid #444", borderRadius: 6, padding: "8px 12px", fontSize: 13, cursor: "pointer", fontWeight: 600, color: "#e8e8e8" }}
                  >
                    <option value="Available">Available</option>
                    <option value="Booking Pending">Booking Pending</option>
                    <option value="In Use">In Use</option>
                    <option value="Maintenance">Maintenance</option>
                  </select>
                  <button style={{ ...styles.btn, ...styles.btnRed }} onClick={() => { if (window.confirm("Delete this machine?")) onDeleteMachine(m.firebaseId); }}>Remove</button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div style={styles.emptyState}>No machines found</div>
        )}
      </div>

      {showAddForm && (
        <div style={{ ...styles.modal, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={styles.modalContent}>
            <div style={{ fontSize: "1.2rem", fontWeight: 700, marginBottom: 20 }}>Add New Machine</div>
            {[
              { label: "Machine ID", key: "id", placeholder: "e.g., WM-005" },
              { label: "Machine Name", key: "name", placeholder: "e.g., Washer Premium 3" },
            ].map(({ label, key, placeholder }) => (
              <div key={key} style={{ marginBottom: 16 }}>
                <label style={styles.formLabel}>{label}</label>
                <input style={styles.formInput} placeholder={placeholder} value={formData[key]} onChange={(e) => setFormData({ ...formData, [key]: e.target.value })} />
              </div>
            ))}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
              <div>
                <label style={styles.formLabel}>Type</label>
                <div style={{ ...styles.formInput, color: "#888", cursor: "not-allowed", userSelect: "none" }}>Washer</div>
              </div>
              <div>
                <label style={styles.formLabel}>Capacity</label>
                <div style={{ ...styles.formInput, color: "#888", cursor: "not-allowed", userSelect: "none" }}>20kg</div>
              </div>
            </div>
            <div style={{ marginBottom: 20 }}>
              <label style={styles.formLabel}>Initial Status</label>
              <select style={styles.formInput} value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })}>
                <option>Available</option>
                <option>In Use</option>
                <option>Maintenance</option>
              </select>
            </div>
            <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
              <button style={{ ...styles.btn, background: "#666", color: "#fff" }} onClick={() => setShowAddForm(false)}>Cancel</button>
              <button style={{ ...styles.btn, ...styles.btnDark }} onClick={handleAddMachine}>Add Machine</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── USERS PAGE ──────────────────────────────────────────────
function UsersPage({ users, orders, loading, onUpdateUser, onDeleteUser }) {
  const [search, setSearch] = useState("");
  const [selectedUserId, setSelectedUserId] = useState(null);

  if (loading) return <div style={styles.emptyState}>Loading users...</div>;

  const customers = users.filter(u => u.role !== "staff");
  const filtered = customers.filter((u) => {
    const fullName = `${u.firstName || ""} ${u.lastName || ""}`.toLowerCase();
    return fullName.includes(search.toLowerCase()) || u.email?.toLowerCase().includes(search.toLowerCase());
  });

  const getOrderCount = (userId) => orders.filter((o) => o.userId === userId).length;
  const getCustomerBookings = (userId) => orders.filter((o) => o.userId === userId);

  const formatDate = (date) => {
    if (!date) return "—";
    try {
      const d = date.toDate ? date.toDate() : new Date(date);
      return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    } catch { return "—"; }
  };

  const toggleStatus = (userId, currentStatus) => {
    onUpdateUser(userId, { status: currentStatus === "Active" ? "Suspended" : "Active" });
  };

  const selectedUser = users.find(u => u.firebaseId === selectedUserId);
  const selectedUserBookings = selectedUserId ? getCustomerBookings(selectedUserId) : [];

  return (
    <div style={styles.pageBody}>
      {!selectedUserId ? (
        <div style={styles.sectionCard}>
          <div style={styles.sectionHeader}>
            <div>
              <div style={styles.sectionTitle}>User Management</div>
              <div style={styles.sectionSub}>{filtered.length} of {customers.length} customers registered</div>
            </div>
            <input style={styles.searchInput} placeholder="Search name or email…" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          {filtered.length > 0 ? (
            <table style={styles.dataTable}>
              <thead>
                <tr>
                  <th style={styles.tableTh}>User ID</th>
                  <th style={styles.tableTh}>Name</th>
                  <th style={styles.tableTh}>Email</th>
                  <th style={styles.tableTh}>Mobile</th>
                  <th style={styles.tableTh}>Orders</th>
                  <th style={styles.tableTh}>Joined</th>
                  <th style={styles.tableTh}>Status</th>
                  <th style={styles.tableTh}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((u) => (
                  <tr key={u.firebaseId}>
                    <td style={styles.tableTd}><code style={{ fontSize: "0.78rem", background: "#f0f0f0", padding: "2px 6px", borderRadius: 4, color: "#333" }}>{u.firebaseId.substring(0, 8)}</code></td>
                    <td style={styles.tableTd}>
                      <button onClick={() => setSelectedUserId(u.firebaseId)} style={{ background: "none", border: "none", color: "#6c63ff", cursor: "pointer", fontWeight: 600, textDecoration: "underline", fontSize: "0.875rem", fontFamily: "inherit" }}>
                        {`${u.firstName || ""} ${u.lastName || ""}`.trim()}
                      </button>
                    </td>
                    <td style={styles.tableTd}>{u.email}</td>
                    <td style={styles.tableTd}>{u.mobile || "—"}</td>
                    <td style={styles.tableTd}>{getOrderCount(u.firebaseId)}</td>
                    <td style={styles.tableTd}>{formatDate(u.createdAt)}</td>
                    <td style={styles.tableTd}><Badge status={u.status || "Active"} /></td>
                    <td style={styles.tableTd}>
                      <button style={{ ...styles.btn, ...(u.status === "Active" || !u.status ? styles.btnRed : styles.btnGreen) }} onClick={() => toggleStatus(u.firebaseId, u.status || "Active")}>
                        {u.status === "Active" || !u.status ? "Suspend" : "Restore"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div style={styles.emptyState}><div style={{ fontSize: 48, marginBottom: 12 }}>👥</div><div>No users found</div></div>
          )}
        </div>
      ) : (
        <div>
          <button onClick={() => setSelectedUserId(null)} style={{ ...styles.btn, ...styles.btnDark, marginBottom: 20, display: "inline-flex", alignItems: "center", gap: 6 }}>← Back to Users</button>
          <div style={styles.sectionCard}>
            <div style={styles.sectionHeader}>
              <div>
                <div style={styles.sectionTitle}>{`${selectedUser.firstName || ""} ${selectedUser.lastName || ""}`.trim()}'s Bookings</div>
                <div style={styles.sectionSub}>Viewing all bookings for {selectedUser.email} • {selectedUserBookings.length} total bookings</div>
              </div>
            </div>
            {selectedUserBookings.length > 0 ? (
              <table style={styles.dataTable}>
                <thead>
                  <tr>
                    <th style={styles.tableTh}>Order ID</th>
                    <th style={styles.tableTh}>Service</th>
                    <th style={styles.tableTh}>Status</th>
                    <th style={styles.tableTh}>Type</th>
                    <th style={styles.tableTh}>Date</th>
                    <th style={styles.tableTh}>Cost</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedUserBookings.map((o, idx) => (
                    <tr key={o.firebaseId || idx} style={{ background: "#2a2a2a" }}>
                      <td style={styles.tableTd}><code style={{ fontSize: "0.78rem", background: "#1f1f1f", padding: "2px 6px", borderRadius: 4, color: "#6c63ff" }}>{o.id || o.firebaseId}</code></td>
                      <td style={styles.tableTd}>{o.service}</td>
                      <td style={styles.tableTd}><Badge status={o.status} /></td>
                      <td style={styles.tableTd}>{o.type === "Delivery" ? "🚚 Delivery" : "📍 Pickup"}</td>
                      <td style={styles.tableTd}>{o.date}</td>
                      <td style={styles.tableTd}><strong style={{ color: "#22c55e" }}>₱{(o.estimatedCost || o.totalCost || 0).toFixed(2)}</strong></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div style={styles.emptyState}><div style={{ fontSize: 48, marginBottom: 12 }}>📭</div><div>No bookings found for this customer</div></div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── REVENUE PAGE ────────────────────────────────────────────
function RevenuePage({ orders, users, loading }) {
  const [search, setSearch] = useState("");

  if (loading) return <div style={styles.emptyState}>Loading revenue data...</div>;

  const completedOrders = orders.filter(o => o.status === "Delivered" || o.status === "Finished");
  const totalRevenue = completedOrders.reduce((sum, order) => sum + (order.finalCost || order.totalCost || order.estimatedCost || 0), 0);

  const filtered = completedOrders.filter(o => {
    return o.name?.toLowerCase().includes(search.toLowerCase()) ||
      o.id?.toLowerCase().includes(search.toLowerCase()) ||
      o.email?.toLowerCase().includes(search.toLowerCase());
  });

  const getCustomerInfo = (userId) => {
    const user = users.find(u => u.firebaseId === userId);
    return {
      name: user ? `${user.firstName || ""} ${user.lastName || ""}`.trim() : "Unknown",
      email: user?.email || "—",
      phone: user?.mobile || "—"
    };
  };

  return (
    <div style={styles.pageBody}>
      <div style={styles.sectionCard}>
        <div style={styles.sectionHeader}>
          <div>
            <div style={styles.sectionTitle}>Revenue Management</div>
            <div style={styles.sectionSub}>Total Revenue: ₱{totalRevenue.toFixed(2)} | Completed Orders: {completedOrders.length}</div>
          </div>
          <input style={styles.searchInput} placeholder="Search by name, email, or order ID…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        {filtered.length > 0 ? (
          <table style={styles.dataTable}>
            <thead>
              <tr>
                <th style={styles.tableTh}>Order ID</th>
                <th style={styles.tableTh}>Customer Name</th>
                <th style={styles.tableTh}>Email</th>
                <th style={styles.tableTh}>Phone</th>
                <th style={styles.tableTh}>Service</th>
                <th style={styles.tableTh}>Amount</th>
                <th style={styles.tableTh}>Type</th>
                <th style={styles.tableTh}>Completed Date</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((o) => {
                const customerInfo = getCustomerInfo(o.userId);
                return (
                  <tr key={o.firebaseId}>
                    <td style={styles.tableTd}><code style={{ fontSize: "0.78rem", background: "#f0f0f0", padding: "2px 6px", borderRadius: 4, color: "#333" }}>{o.id}</code></td>
                    <td style={styles.tableTd}>{customerInfo.name}</td>
                    <td style={styles.tableTd}>{customerInfo.email}</td>
                    <td style={styles.tableTd}>{customerInfo.phone}</td>
                    <td style={styles.tableTd}><span style={{ textTransform: "capitalize" }}>{o.service || "—"}</span></td>
                    <td style={styles.tableTd}><strong style={{ color: "#22c55e", fontSize: "1.1rem" }}>₱{(o.finalCost || o.totalCost || o.estimatedCost || 0).toFixed(2)}</strong></td>
                    <td style={styles.tableTd}>{o.type || "—"}</td>
                    <td style={styles.tableTd}>{o.date || "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <div style={styles.emptyState}><div style={{ fontSize: 48, marginBottom: 12 }}>💰</div><div>No completed orders found</div></div>
        )}
      </div>
    </div>
  );
}

// ─── STAFF PAGE ──────────────────────────────────────────────
function StaffPage({ users, loading, onAddStaff, onDeleteStaff }) {
  const [search, setSearch] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    mobile: "",
    password: "",
  });

  // ─── INPUT VALIDATORS ────────────────────────────────────────
  // Only allow letters and spaces for name fields
  const handleNameInput = (e, field) => {
    const value = e.target.value;
    if (/^[a-zA-Z\s]*$/.test(value)) {
      setFormData({ ...formData, [field]: value });
    }
  };

  // Only allow whole number digits for mobile, max 11 digits
  const handleMobileInput = (e) => {
    const value = e.target.value;
    if (/^\d*$/.test(value) && value.length <= 11) {
      setFormData({ ...formData, mobile: value });
    }
  };

  if (loading) return <div style={styles.emptyState}>Loading staff...</div>;

  const staffMembers = users.filter(u => u.role === "staff");
  const filtered = staffMembers.filter(u => {
    const fullName = `${u.firstName || ""} ${u.lastName || ""}`.toLowerCase();
    return fullName.includes(search.toLowerCase()) || u.email?.toLowerCase().includes(search.toLowerCase());
  });

  const handleAddStaff = async () => {
    setFormError("");
    if (!formData.firstName || !formData.email || !formData.password) {
      setFormError("First Name, Email, and Password are required.");
      return;
    }
    if (formData.password.length < 6) {
      setFormError("Password must be at least 6 characters.");
      return;
    }
    if (!/[A-Z]/.test(formData.password)) {
      setFormError("Password must contain at least one uppercase letter.");
      return;
    }
    if (!/[!@#$%^&*()_+\-=\[\]{};\':"\\|,.<>\/?]/.test(formData.password)) {
      setFormError("Password must contain at least one special character (e.g. !@#$%).");
      return;
    }
    setIsSubmitting(true);
    try {
      await onAddStaff(formData);
      setFormData({ firstName: "", lastName: "", email: "", mobile: "", password: "" });
      setShowAddForm(false);
    } catch (err) {
      setFormError(err.message || "Failed to create staff account.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={styles.pageBody}>
      <div style={styles.sectionCard}>
        <div style={styles.sectionHeader}>
          <div>
            <div style={styles.sectionTitle}>Staff Management</div>
            <div style={styles.sectionSub}>{filtered.length} staff members</div>
          </div>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <input style={styles.searchInput} placeholder="Search staff…" value={search} onChange={(e) => setSearch(e.target.value)} />
            <button style={{ ...styles.btn, ...styles.btnDark }} onClick={() => { setShowAddForm(true); setFormError(""); }}>+ Add Staff</button>
          </div>
        </div>

        {filtered.length > 0 ? (
          <table style={styles.dataTable}>
            <thead>
              <tr>
                <th style={styles.tableTh}>Staff ID</th>
                <th style={styles.tableTh}>Name</th>
                <th style={styles.tableTh}>Email</th>
                <th style={styles.tableTh}>Mobile</th>
                <th style={styles.tableTh}>Joined</th>
                <th style={styles.tableTh}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((u) => (
                <tr key={u.firebaseId}>
                  <td style={styles.tableTd}><code style={{ fontSize: "0.78rem", background: "#f0f0f0", padding: "2px 6px", borderRadius: 4, color: "#333" }}>{u.firebaseId.substring(0, 8)}</code></td>
                  <td style={styles.tableTd}>{`${u.firstName || ""} ${u.lastName || ""}`.trim()}</td>
                  <td style={styles.tableTd}>{u.email}</td>
                  <td style={styles.tableTd}>{u.mobile || "—"}</td>
                  <td style={styles.tableTd}>{u.createdAt ? new Date(u.createdAt.toDate ? u.createdAt.toDate() : u.createdAt).toLocaleDateString() : "—"}</td>
                  <td style={styles.tableTd}>
                    <button style={{ ...styles.btn, ...styles.btnRed }} onClick={() => { if (window.confirm("Delete this staff member?")) onDeleteStaff(u.firebaseId); }}>Remove</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div style={styles.emptyState}><div style={{ fontSize: 48, marginBottom: 12 }}>👤</div><div>No staff members found</div></div>
        )}
      </div>

      {showAddForm && (
        <div style={{ ...styles.modal, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={styles.modalContent}>
            <div style={{ fontSize: "1.2rem", fontWeight: 700, marginBottom: 20, color: "#e8e8e8" }}>Add New Staff Member</div>

            {formError && (
              <div style={{ background: "#ffe0e0", color: "#a10000", padding: "10px 14px", borderRadius: 8, fontSize: "0.85rem", marginBottom: 16, fontWeight: 600 }}>
                ⚠️ {formError}
              </div>
            )}

            {/* First Name — letters only */}
            <div style={{ marginBottom: 16 }}>
              <label style={styles.formLabel}>First Name *</label>
              <input
                style={styles.formInput}
                type="text"
                placeholder="e.g., John"
                value={formData.firstName}
                onChange={(e) => handleNameInput(e, "firstName")}
              />
            </div>

            {/* Last Name — letters only */}
            <div style={{ marginBottom: 16 }}>
              <label style={styles.formLabel}>Last Name</label>
              <input
                style={styles.formInput}
                type="text"
                placeholder="e.g., Doe"
                value={formData.lastName}
                onChange={(e) => handleNameInput(e, "lastName")}
              />
            </div>

            {/* Email — free input */}
            <div style={{ marginBottom: 16 }}>
              <label style={styles.formLabel}>Email *</label>
              <input
                style={styles.formInput}
                type="email"
                placeholder="e.g., john@example.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>

            {/* Mobile — whole numbers only */}
            <div style={{ marginBottom: 16 }}>
              <label style={styles.formLabel}>Mobile</label>
              <input
                style={styles.formInput}
                type="text"
                inputMode="numeric"
                placeholder="e.g., 09171234567"
                value={formData.mobile}
                onChange={handleMobileInput}
              />
            </div>

            {/* Password — free input */}
            <div style={{ marginBottom: 16 }}>
              <label style={styles.formLabel}>Password * (min. 6 chars, one uppercase, one special character)</label>
              <input
                style={styles.formInput}
                type="password"
                placeholder="Enter initial password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              />
            </div>

            <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
              <button style={{ ...styles.btn, background: "#666", color: "#fff" }} onClick={() => { setShowAddForm(false); setFormError(""); }} disabled={isSubmitting}>Cancel</button>
              <button style={{ ...styles.btn, ...styles.btnDark, opacity: isSubmitting ? 0.7 : 1 }} onClick={handleAddStaff} disabled={isSubmitting}>
                {isSubmitting ? "Creating…" : "Add Staff Member"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── MAIN ADMIN PANEL ────────────────────────────────────────
export default function AdminPanel() {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useContext(AuthContext);
  const [page, setPage] = useState("dashboard");
  const [orders, setOrders] = useState([]);
  const [machines, setMachines] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (!authLoading && !user) navigate("/login");
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (!user) return;
    const unsub = onSnapshot(collection(db, "orders"), (snapshot) => {
      setOrders(snapshot.docs.map((doc) => ({ ...doc.data(), firebaseId: doc.id })));
    }, (error) => { console.error("Error fetching orders:", error); showToast("Error loading orders"); });
    return unsub;
  }, [user]);

  useEffect(() => {
    if (!user) return;
    const unsub = onSnapshot(collection(db, "machines"), (snapshot) => {
      setMachines(snapshot.docs.map((doc) => ({ ...doc.data(), firebaseId: doc.id })));
    }, (error) => { if (error.code !== 'permission-denied') showToast("Error loading machines"); });
    return unsub;
  }, [user]);

  useEffect(() => {
    if (!user) return;
    const unsub = onSnapshot(collection(db, "users"), (snapshot) => {
      setUsers(snapshot.docs.map((doc) => ({ ...doc.data(), firebaseId: doc.id })));
      setLoading(false);
    }, (error) => { console.error("Error fetching users:", error); showToast(`Error loading users (${error.code})`); setLoading(false); });
    return unsub;
  }, [user]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const updateOrder = async (orderId, updates) => {
    try {
      await updateDoc(doc(db, "orders", orderId), { ...updates, updatedAt: serverTimestamp() });
      showToast("Order updated successfully");
    } catch (error) { showToast("Error updating order"); }
  };

  const deleteOrder = async (orderId) => {
    try {
      await deleteDoc(doc(db, "orders", orderId));
      showToast("Order deleted successfully");
    } catch (error) { showToast("Error deleting order"); }
  };

  const updateMachine = async (machineId, updates) => {
    try {
      await updateDoc(doc(db, "machines", machineId), { ...updates, updatedAt: serverTimestamp() });
      showToast("Machine updated successfully");
    } catch (error) { showToast(`Error updating machine: ${error.message}`); }
  };

  const deleteMachine = async (machineId) => {
    try {
      await deleteDoc(doc(db, "machines", machineId));
      showToast("Machine deleted successfully");
    } catch (error) { showToast(`Error deleting machine: ${error.message}`); }
  };

  const addMachine = async (machineData) => {
    try {
      await addDoc(collection(db, "machines"), { ...machineData, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
      showToast("Machine added successfully");
    } catch (error) { showToast(`Error adding machine: ${error.message}`); }
  };

  const updateUser = async (userId, updates) => {
    try {
      await updateDoc(doc(db, "users", userId), { ...updates, updatedAt: serverTimestamp() });
      showToast("User updated successfully");
    } catch (error) { showToast("Error updating user"); }
  };

  const deleteUser = async (userId) => {
    try {
      await deleteDoc(doc(db, "users", userId));
      showToast("User deleted successfully");
    } catch (error) { showToast("Error deleting user"); }
  };

  const addStaff = async (staffData) => {
    const FIREBASE_API_KEY = "AIzaSyDwqTLHbSA2aviKje7QgF9VqTZ04DGwWWo";

    const authRes = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${FIREBASE_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: staffData.email,
          password: staffData.password,
          returnSecureToken: false,
        }),
      }
    );

    const authData = await authRes.json();

    if (!authRes.ok) {
      const errorMessages = {
        EMAIL_EXISTS: "This email is already registered.",
        INVALID_EMAIL: "The email address is not valid.",
        WEAK_PASSWORD: "Password must be at least 6 characters.",
        TOO_MANY_ATTEMPTS_TRY_LATER: "Too many attempts. Please try again later.",
      };
      const code = authData?.error?.message || "UNKNOWN_ERROR";
      throw new Error(errorMessages[code] || `Auth error: ${code}`);
    }

    const newUid = authData.localId;

    await setDoc(doc(db, "users", newUid), {
      firstName: staffData.firstName,
      lastName: staffData.lastName,
      email: staffData.email,
      mobile: staffData.mobile || "",
      role: "staff",
      status: "Active",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    showToast("Staff account created successfully");
  };

  const deleteStaff = async (staffId) => {
    try {
      await deleteDoc(doc(db, "users", staffId));
      showToast("Staff member deleted successfully");
    } catch (error) { showToast("Error deleting staff"); }
  };

  const handleLogout = () => navigate("/login");

  if (authLoading) return <div style={styles.loadingState}>Loading...</div>;
  if (!user) return <div style={styles.loadingState}>Redirecting to login...</div>;

  const pageTitles = {
    dashboard: "Dashboard",
    orders: "Order Management",
    revenue: "Revenue Management",
    machines: "Machine Management",
    users: "User Management",
    staff: "Staff Management",
    feedback: "Customer Feedback",
  };

  const renderPage = () => {
    switch (page) {
      case "dashboard": return <Dashboard orders={orders} machines={machines} users={users} loading={loading} />;
      case "orders": return <OrdersPage orders={orders} loading={loading} onUpdateOrder={updateOrder} onDeleteOrder={deleteOrder} />;
      case "revenue": return <RevenuePage orders={orders} users={users} loading={loading} />;
      case "machines": return <MachinesPage machines={machines} loading={loading} onUpdateMachine={updateMachine} onDeleteMachine={deleteMachine} onAddMachine={addMachine} />;
      case "users": return <UsersPage users={users} orders={orders} loading={loading} onUpdateUser={updateUser} onDeleteUser={deleteUser} />;
      case "staff": return <StaffPage users={users} loading={loading} onAddStaff={addStaff} onDeleteStaff={deleteStaff} />;
      case "feedback": return <FeedbackPage />;
      default: return <Dashboard orders={orders} machines={machines} users={users} loading={loading} />;
    }
  };

  return (
    <>
      <style>{stylesCSS}</style>
      <div style={styles.container}>
        <Sidebar page={page} setPage={setPage} handleLogout={handleLogout} />
        <div style={styles.content}>
          <Topbar pageTitle={pageTitles[page]} adminEmail={user.email} />
          {renderPage()}
        </div>
      </div>
      {toast && <div style={styles.toast}>{toast}</div>}
    </>
  );
}