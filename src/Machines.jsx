import { useState, useEffect, useContext, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { collection, onSnapshot, updateDoc, doc, serverTimestamp } from "firebase/firestore";
import { db } from "./firebase";
import { AuthContext } from "./AuthContext";
import Header from "./Header";
import machineImage from "../public/booking/Machine.jpg";

const styles = {
  root: {
    fontFamily: "'DM Sans', sans-serif",
    background: "#f5f5f0",
    color: "#0a0a0a",
    minHeight: "100vh",
  },
  pageHeader: {
    padding: "12px 20px 6px",
    borderBottom: "1.5px solid #ccc",
  },
  pageHeaderH1: { fontSize: "1.4rem", fontWeight: 700 },
  section: { padding: "12px 20px 20px" },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(6, 1fr)",
    gap: 8,
  },
  card: {
    background: "#d8d8d4",
    borderRadius: 8,
    padding: 3,
    position: "relative",
    cursor: "pointer",
    transition: "transform 0.15s, box-shadow 0.15s",
    border: "2px solid transparent",
  },
  machineName: {
    fontSize: "0.70rem",
    fontWeight: 600,
    textAlign: "center",
    marginBottom: 2,
    paddingLeft: 8,
  },
  machineImg: {
    width: "100%",
    aspectRatio: "1",
    background: "#c8c8c4",
    borderRadius: 5,
    display: "grid",
    placeItems: "center",
    marginBottom: 4,
    position: "relative",
    overflow: "hidden",
  },
  imgPlaceholder: {
    fontSize: "0.48rem",
    color: "#999",
    textTransform: "uppercase",
    letterSpacing: "0.05em",
  },
  statusPill: {
    display: "block",
    width: "fit-content",
    margin: "0 auto",
    padding: "2px 10px",
    borderRadius: 999,
    fontSize: "0.90rem",
    fontWeight: 700,
    letterSpacing: "0.03em",
  },
  statusDot: {
    position: "absolute",
    top: 4,
    left: 4,
    width: 6,
    height: 6,
    borderRadius: "50%",
  },
  badge: {
    position: "absolute",
    top: 4,
    left: 4,
    color: "white",
    fontSize: "0.48rem",
    fontWeight: 700,
    padding: "1px 4px",
    borderRadius: 999,
  },
  // Modal
  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(180,180,176,0.55)",
    backdropFilter: "blur(3px)",
    zIndex: 200,
    display: "grid",
    placeItems: "center",
  },
  modal: {
    background: "#d0d0cc",
    borderRadius: 18,
    padding: "32px 28px 28px",
    width: 420,
    maxWidth: "90vw",
    textAlign: "center",
    boxShadow: "0 8px 40px rgba(0,0,0,0.18)",
    position: "relative",
    animation: "popIn 0.2s ease",
  },
  modalTitle: { fontSize: "1.25rem", fontWeight: 800, marginBottom: 18 },
  modalImg: {
    width: "100%",
    aspectRatio: "16/10",
    background: "#bbb",
    borderRadius: 12,
    marginBottom: 24,
    display: "grid",
    placeItems: "center",
  },
  btnStart: {
    display: "inline-block",
    padding: "13px 44px",
    background: "#00e676",
    color: "#000",
    fontWeight: 800,
    fontSize: "1rem",
    borderRadius: 999,
    border: "none",
    cursor: "pointer",
    fontFamily: "'DM Sans', sans-serif",
    boxShadow: "0 4px 20px rgba(0,230,118,0.5)",
    letterSpacing: "0.01em",
  },
  btnClose: {
    position: "absolute",
    top: 12,
    right: 14,
    background: "none",
    border: "none",
    fontSize: "1.2rem",
    cursor: "pointer",
    color: "#666",
  },
};

function getStatusStyles(status) {
  if (status === "available") return { pill: { background: "#00e676", color: "#000" }, card: {} };
  if (status === "in-use") return { pill: { background: "#ff3d3d", color: "#fff" }, card: {} };
  if (status === "booking-pending") return { pill: { background: "#ffc107", color: "#000" }, card: {} };
  return { pill: { background: "#777", color: "#fff" }, card: { opacity: 0.85 } };
}

function StatusBadge({ machine }) {
  if (machine.status === "available") {
    return <span style={{ ...styles.statusDot, background: "#00e676" }} />;
  }
  if (machine.status === "in-use") {
    return (
      <span style={{ ...styles.badge, background: "#ff3d3d", display: "flex", alignItems: "center", gap: 3 }}>
        ● {machine.timer}
      </span>
    );
  }
  if (machine.status === "booking-pending") {
    return (
      <span style={{ ...styles.badge, background: "#ffc107", color: "#000" }}>
        ⏳ Booking...
      </span>
    );
  }
  return <span style={{ ...styles.badge, background: "#888" }}>Maintenance</span>;
}

function MachineCard({ machine, onSelect }) {
  const [hovered, setHovered] = useState(false);
  const { pill } = getStatusStyles(machine.status);
  const isOffline = machine.status === "offline";
  const isClickable = machine.status === "available";

  const hoverBorderColor =
    machine.status === "available" ? "#00e676" :
    machine.status === "in-use" ? "#ff3d3d" :
    machine.status === "booking-pending" ? "#ffc107" : "#888";

  return (
    <div
      style={{
        ...styles.card,
        cursor: isClickable ? "pointer" : "default",
        border: hovered ? `2px solid ${hoverBorderColor}` : "2px solid transparent",
        transform: hovered ? "translateY(-2px)" : "none",
        boxShadow: hovered ? "0 6px 20px rgba(0,0,0,0.12)" : "none",
      }}
      onClick={() => isClickable && onSelect(machine)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <StatusBadge machine={machine} />
      <div style={styles.machineName}>{machine.name}</div>
      <div style={{ ...styles.machineImg, position: "relative" }}>
        {isOffline && (
          <>
            <div style={{
              position: "absolute", width: "130%", height: 3,
              background: "#0a0a0a", opacity: 0.4,
              top: "50%", left: "50%",
              transform: "translate(-50%, -50%) rotate(45deg)",
            }} />
            <div style={{
              position: "absolute", width: "130%", height: 3,
              background: "#0a0a0a", opacity: 0.4,
              top: "50%", left: "50%",
              transform: "translate(-50%, -50%) rotate(-45deg)",
            }} />
          </>
        )}
        <img
          src={machineImage}
          alt="Machine"
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            opacity: isOffline ? 0.4 : 1,
            filter: machine.status === "in-use" ? "blur(4px)" : "none",
          }}
        />
        {machine.status === "in-use" && (
          <div style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            fontSize: "1.2rem",
            fontWeight: 800,
            color: "#ff3d3d",
            textShadow: "0 0 8px rgba(255, 61, 61, 0.6)",
            letterSpacing: "0.1em",
          }}>
            IN USE
          </div>
        )}
      </div>
      <span style={{ ...styles.statusPill, ...pill }}>
        {machine.status === "available" ? "Available!" :
         machine.status === "in-use" ? "In Use!" : "Offline"}
      </span>
    </div>
  );
}

function Modal({ machine, onClose, lockedMachineRef, user }) {
  const navigate = useNavigate();
  const [isBooking, setIsBooking] = useState(false);

  if (!machine) return null;

  const isAvailable = machine.status === "available";

  const handleBookMachine = async () => {
    setIsBooking(true);
    try {
      const machineRef = doc(db, "machines", machine.firebaseId);
      await updateDoc(machineRef, {
        status: "Booking Pending",
        reservedFor: user?.uid || null,
        reservedDate: new Date().toLocaleDateString(),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      console.error("Error locking machine on book:", err);
      setIsBooking(false);
      return;
    }
    // Clear the ref so the release doesn't fire when the component unmounts
    lockedMachineRef.current = null;
    navigate(`/booking?machineId=${machine.firebaseId}`);
  };

  return (
    <div style={styles.overlay} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <style>{`@keyframes popIn { from { transform: scale(0.92); opacity: 0; } to { transform: scale(1); opacity: 1; } }`}</style>
      <div style={styles.modal}>
        <button style={styles.btnClose} onClick={onClose}>✕</button>
        {isAvailable ? (
          <>
            <h2 style={styles.modalTitle}>This machine is available!</h2>
            <div style={styles.modalImg}>
              <img src={machineImage} alt="Machine" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
            <button
              style={{
                ...styles.btnStart,
                opacity: isBooking ? 0.6 : 1,
                cursor: isBooking ? "not-allowed" : "pointer",
              }}
              onClick={handleBookMachine}
              disabled={isBooking}
            >
              {isBooking ? "Booking..." : "Book Now!"}
            </button>
          </>
        ) : null}
      </div>
    </div>
  );
}

export default function ZLaundryMachines() {
  const [machines, setMachines] = useState([]);
  const [selectedMachine, setSelectedMachine] = useState(null);
  const lockedMachineRef = useRef(null);
  const { user } = useContext(AuthContext);

  const extractNum = (id) => {
    const match = (id || "").match(/\d+/);
    return match ? parseInt(match[0], 10) : Infinity;
  };

  // Release a machine back to Available
  const releaseMachine = async (firebaseId) => {
    try {
      const machineRef = doc(db, "machines", firebaseId);
      await updateDoc(machineRef, {
        status: "Available",
        reservedFor: null,
        reservedDate: null,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      console.error("Error releasing machine:", err);
    }
  };

  // Just open the modal — no Firebase write yet
  const handleSelectMachine = (machine) => {
    if (machine.status !== "available") return;
    if (lockedMachineRef.current) return;
    lockedMachineRef.current = machine.firebaseId;
    setSelectedMachine({ ...machine });
  };

  // Close modal — only release if Book Now was never pressed (Firebase was never written)
  const handleCloseModal = async () => {
    lockedMachineRef.current = null;
    setSelectedMachine(null);
  };

  // Browser back button / tab close confirmation + auto-release
  useEffect(() => {
    // Push a dummy state so popstate fires when user hits back
    window.history.pushState(null, "", window.location.href);

    const handleBeforeUnload = (e) => {
      if (lockedMachineRef.current) {
        e.preventDefault();
        e.returnValue = "";
      }
    };

    const handlePopState = async () => {
      if (lockedMachineRef.current) {
        const confirmed = window.confirm(
          "Are you sure you want to leave? Your machine reservation will be cancelled."
        );
        if (confirmed) {
          await releaseMachine(lockedMachineRef.current);
          lockedMachineRef.current = null;
        } else {
          window.history.pushState(null, "", window.location.href);
        }
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
      window.removeEventListener("popstate", handlePopState);
    };
  }, []);

  // Fetch machines from Firebase
  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, "machines"),
      (snapshot) => {
        const machinesData = snapshot.docs.map((doc) => {
          const data = doc.data();
          let status = "offline";
          if (data.status === "Available") status = "available";
          if (data.status === "In Use") status = "in-use";
          if (data.status === "Booking Pending") status = "booking-pending";
          if (data.status === "Maintenance") status = "offline";

          return {
            id: data.id || doc.id,
            name: data.name,
            status: status,
            firebaseId: doc.id,
          };
        });

        machinesData.sort((a, b) => extractNum(a.id) - extractNum(b.id));
        setMachines(machinesData);
      },
      (error) => {
        console.error("Error fetching machines:", error);
      }
    );

    return unsubscribe;
  }, []);

  return (
    <>
      <style>{`
        * { margin: 0; padding: 0; box-sizing: border-box; }
      `}</style>
      <link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@300;400;500;600&display=swap" rel="stylesheet" />
      <div style={styles.root}>
        <Header />

        {/* HEADER */}
        <div style={styles.pageHeader}>
          <h1 style={styles.pageHeaderH1}>Available Machines</h1>
        </div>

        {/* GRID */}
        <section style={styles.section}>
          <div style={styles.grid}>
            {machines.map((machine) => (
              <MachineCard key={machine.id} machine={machine} onSelect={handleSelectMachine} />
            ))}
          </div>
        </section>

        {/* MODAL */}
        <Modal machine={selectedMachine} onClose={handleCloseModal} lockedMachineRef={lockedMachineRef} user={user} />
      </div>
    </>
  );
}