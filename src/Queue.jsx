import { useState, useContext, useEffect } from "react";
import Header from "./Header";
import { AuthContext } from "./AuthContext";
import { db } from "./firebase";
import { collection, query, where, onSnapshot, updateDoc, doc, addDoc, serverTimestamp } from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import CancelConfirmationModal from "./CancelConfirmationModal";
import CancellationReasonModal from "./CancellationReasonModal";

const queueStyles = `
  .queue-container {
    min-height: 100vh;
    background: linear-gradient(135deg, #fafaf8 0%, #f5f5f0 100%);
  }

  .queue-heading {
    padding: 24px 28px;
    font-size: 1.5rem;
    font-weight: 700;
    color: #0a0a0a;
    border-bottom: 1px solid #e5e5e1;
    background: #fff;
  }

  .queue-content {
    display: flex;
    justify-content: center;
    align-items: flex-start;
    padding: 32px 28px;
  }

  .queue-card {
    background: #fff;
    border-radius: 16px;
    padding: 32px;
    width: 100%;
    max-width: 520px;
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
    border: 1px solid #f0ece9;
  }

  .queue-title {
    font-size: 1.3rem;
    font-weight: 700;
    color: #0a0a0a;
    text-align: center;
    margin-bottom: 28px;
    padding-bottom: 16px;
    border-bottom: 2px solid #3ddc6e;
  }

  .queue-timeline {
    position: relative;
    padding-left: 60px;
    padding-top: 8px;
  }

  .timeline-item {
    position: relative;
    margin-bottom: 36px;
    last: last-child {
      margin-bottom: 0;
    }
  }

  .timeline-icon {
    position: absolute;
    left: -50px;
    top: 2px;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.8rem;
    font-weight: 600;
    border: 3px solid #fff;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    transition: all 0.3s ease;
  }

  .timeline-icon.completed {
    background: linear-gradient(135deg, #3ddc6e 0%, #2dbc5e 100%);
    color: white;
  }

  .timeline-icon.active {
    background: linear-gradient(135deg, #2196f3 0%, #1976d2 100%);
    color: white;
    animation: pulse 2s infinite;
  }

  .timeline-icon.pending {
    background: linear-gradient(135deg, #ccc 0%, #aaa 100%);
    color: white;
  }

  @keyframes pulse {
    0%, 100% {
      box-shadow: 0 2px 8px rgba(33, 150, 243, 0.3);
    }
    50% {
      box-shadow: 0 2px 16px rgba(33, 150, 243, 0.6);
    }
  }

  @keyframes spin {
    from {
      transform: rotate(0deg);
    }
    to {
      transform: rotate(360deg);
    }
  }

  .timeline-line {
    position: absolute;
    left: -30px;
    top: 40px;
    width: 3px;
    height: 56px;
    background: linear-gradient(to bottom, #3ddc6e, #e0e0e0);
  }

  .timeline-item:last-child .timeline-line {
    display: none;
  }

  .timeline-content {
    padding-left: 10px;
    padding-top: 2px;
  }

  .timeline-status {
    font-size: 1.05rem;
    font-weight: 700;
    color: #0a0a0a;
    margin-bottom: 4px;
  }

  .timeline-description {
    font-size: 0.85rem;
    color: #888;
    line-height: 1.5;
  }

  .timeline-time {
    position: absolute;
    right: 0;
    top: 0;
    font-size: 0.8rem;
    color: #0a0a0a;
    font-weight: 500;
  }

  .queue-empty {
    text-align: center;
    padding: 40px 20px;
    color: #666;
  }

  .queue-empty p {
    font-size: 1rem;
    margin-bottom: 10px;
  }
`;

const getTimelineForStatus = (status, deliveryType) => {
  // Pickup Myself Timeline
  if (deliveryType === "Pickup" || deliveryType === "pickup") {
    const pickupTimeline = {
      "Received": [
        { id: 1, status: "Received", description: "Your order has been received", icon: "📥", state: "completed" }
      ],
      "Sorting": [
        { id: 1, status: "Received", description: "Your order has been received", icon: "📥", state: "completed" },
        { id: 2, status: "Sorting", description: "Staff is sorting your items", icon: "🔍", state: "active" }
      ],
      "Washing": [
        { id: 1, status: "Received", description: "Your order has been received", icon: "📥", state: "completed" },
        { id: 2, status: "Sorting", description: "Staff has sorted your items", icon: "✓", state: "completed" },
        { id: 3, status: "Washing", description: "Washing is in progress", icon: "🧺", state: "active" }
      ],
      "Drying": [
        { id: 1, status: "Received", description: "Your order has been received", icon: "📥", state: "completed" },
        { id: 2, status: "Sorting", description: "Staff has sorted your items", icon: "✓", state: "completed" },
        { id: 3, status: "Washing", description: "Washing is complete", icon: "✓", state: "completed" },
        { id: 4, status: "Drying", description: "Drying is in progress", icon: "🌬️", state: "active" }
      ],
      "Folding": [
        { id: 1, status: "Received", description: "Your order has been received", icon: "📥", state: "completed" },
        { id: 2, status: "Sorting", description: "Staff has sorted your items", icon: "✓", state: "completed" },
        { id: 3, status: "Washing", description: "Washing is complete", icon: "✓", state: "completed" },
        { id: 4, status: "Drying", description: "Drying is complete", icon: "✓", state: "completed" },
        { id: 5, status: "Folding", description: "Staff is folding your laundry", icon: "📦", state: "active" }
      ],
      "Ready for Pickup": [
        { id: 1, status: "Received", description: "Your order has been received", icon: "📥", state: "completed" },
        { id: 2, status: "Sorting", description: "Staff has sorted your items", icon: "✓", state: "completed" },
        { id: 3, status: "Washing", description: "Washing is complete", icon: "✓", state: "completed" },
        { id: 4, status: "Drying", description: "Drying is complete", icon: "✓", state: "completed" },
        { id: 5, status: "Folding", description: "Folding is complete", icon: "✓", state: "completed" },
        { id: 6, status: "Ready for Pickup!", description: "Your laundry is ready", icon: "🎉", state: "active" }
      ],
      "Ready for Pick Up": [
        { id: 1, status: "Received", description: "Your order has been received", icon: "📥", state: "completed" },
        { id: 2, status: "Sorting", description: "Staff has sorted your items", icon: "✓", state: "completed" },
        { id: 3, status: "Washing", description: "Washing is complete", icon: "✓", state: "completed" },
        { id: 4, status: "Drying", description: "Drying is complete", icon: "✓", state: "completed" },
        { id: 5, status: "Folding", description: "Folding is complete", icon: "✓", state: "completed" },
        { id: 6, status: "Ready for Pickup!", description: "Your laundry is ready", icon: "🎉", state: "active" }
      ],
      "Finished": [
        { id: 1, status: "Received", description: "Your order has been received", icon: "📥", state: "completed" },
        { id: 2, status: "Sorting", description: "Staff has sorted your items", icon: "✓", state: "completed" },
        { id: 3, status: "Washing", description: "Washing is complete", icon: "✓", state: "completed" },
        { id: 4, status: "Drying", description: "Drying is complete", icon: "✓", state: "completed" },
        { id: 5, status: "Folding", description: "Folding is complete", icon: "✓", state: "completed" },
        { id: 6, status: "Ready for Pickup", description: "Your laundry was ready", icon: "✓", state: "completed" },
        { id: 7, status: "Order Completed!", description: "Thank you for choosing ZLaundry", icon: "✅", state: "completed" }
      ]
    };
    return pickupTimeline[status] || [];
  }
  
  // Delivery Service Timeline
  const deliveryTimeline = {
    "Pick-up driver is on its way": [
      { id: 1, status: "Pick-up driver is on its way!", description: "Driver is coming to pick up your laundry", icon: "🚗", state: "active" }
    ],
    "Received": [
      { id: 1, status: "Pick-up driver is on its way!", description: "Driver picked up your laundry", icon: "✓", state: "completed" },
      { id: 2, status: "Received", description: "Your order has been received", icon: "📥", state: "active" }
    ],
    "Sorting": [
      { id: 1, status: "Pick-up driver is on its way!", description: "Driver picked up your laundry", icon: "✓", state: "completed" },
      { id: 2, status: "Received", description: "Your order has been received", icon: "✓", state: "completed" },
      { id: 3, status: "Sorting", description: "Staff is sorting your items", icon: "🔍", state: "active" }
    ],
    "Washing": [
      { id: 1, status: "Pick-up driver is on its way!", description: "Driver picked up your laundry", icon: "✓", state: "completed" },
      { id: 2, status: "Received", description: "Your order has been received", icon: "✓", state: "completed" },
      { id: 3, status: "Sorting", description: "Staff has sorted your items", icon: "✓", state: "completed" },
      { id: 4, status: "Washing", description: "Washing is in progress", icon: "🧺", state: "active" }
    ],
    "Drying": [
      { id: 1, status: "Pick-up driver is on its way!", description: "Driver picked up your laundry", icon: "✓", state: "completed" },
      { id: 2, status: "Received", description: "Your order has been received", icon: "✓", state: "completed" },
      { id: 3, status: "Sorting", description: "Staff has sorted your items", icon: "✓", state: "completed" },
      { id: 4, status: "Washing", description: "Washing is complete", icon: "✓", state: "completed" },
      { id: 5, status: "Drying", description: "Drying is in progress", icon: "🌬️", state: "active" }
    ],
    "Folding": [
      { id: 1, status: "Pick-up driver is on its way!", description: "Driver picked up your laundry", icon: "✓", state: "completed" },
      { id: 2, status: "Received", description: "Your order has been received", icon: "✓", state: "completed" },
      { id: 3, status: "Sorting", description: "Staff has sorted your items", icon: "✓", state: "completed" },
      { id: 4, status: "Washing", description: "Washing is complete", icon: "✓", state: "completed" },
      { id: 5, status: "Drying", description: "Drying is complete", icon: "✓", state: "completed" },
      { id: 6, status: "Folding", description: "Staff is folding your laundry", icon: "📦", state: "active" }
    ],
    "Rider is on its way to deliver your laundry": [
      { id: 1, status: "Pick-up driver is on its way!", description: "Driver picked up your laundry", icon: "✓", state: "completed" },
      { id: 2, status: "Received", description: "Your order has been received", icon: "✓", state: "completed" },
      { id: 3, status: "Sorting", description: "Staff has sorted your items", icon: "✓", state: "completed" },
      { id: 4, status: "Washing", description: "Washing is complete", icon: "✓", state: "completed" },
      { id: 5, status: "Drying", description: "Drying is complete", icon: "✓", state: "completed" },
      { id: 6, status: "Folding", description: "Folding is complete", icon: "✓", state: "completed" },
      { id: 7, status: "Rider is on its way to deliver your laundry!", description: "Rider is coming to deliver", icon: "🏍️", state: "active" }
    ],
    "Ready": [
      { id: 1, status: "Pick-up driver is on its way!", description: "Driver picked up your laundry", icon: "✓", state: "completed" },
      { id: 2, status: "Received", description: "Your order has been received", icon: "✓", state: "completed" },
      { id: 3, status: "Sorting", description: "Staff has sorted your items", icon: "✓", state: "completed" },
      { id: 4, status: "Washing", description: "Washing is complete", icon: "✓", state: "completed" },
      { id: 5, status: "Drying", description: "Drying is complete", icon: "✓", state: "completed" },
      { id: 6, status: "Folding", description: "Folding is complete", icon: "✓", state: "completed" },
      { id: 7, status: "Rider was on its way to deliver", description: "Rider is delivering your laundry", icon: "🏍️", state: "active" }
    ],
    "Delivered": [
      { id: 1, status: "Pick-up driver is on its way!", description: "Driver picked up your laundry", icon: "✓", state: "completed" },
      { id: 2, status: "Received", description: "Your order has been received", icon: "✓", state: "completed" },
      { id: 3, status: "Sorting", description: "Staff has sorted your items", icon: "✓", state: "completed" },
      { id: 4, status: "Washing", description: "Washing is complete", icon: "✓", state: "completed" },
      { id: 5, status: "Drying", description: "Drying is complete", icon: "✓", state: "completed" },
      { id: 6, status: "Folding", description: "Folding is complete", icon: "✓", state: "completed" },
      { id: 7, status: "Rider was on its way to deliver", description: "Rider delivered your laundry", icon: "✓", state: "completed" },
      { id: 8, status: "Order Completed!", description: "Thank you for choosing ZLaundry", icon: "✅", state: "completed" }
    ]
  };
  return deliveryTimeline[status] || [];
};

export default function Queue() {
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [userOrders, setUserOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [allOrders, setAllOrders] = useState([]);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [showCancelReasons, setShowCancelReasons] = useState(false);
  const [selectedOrderForCancel, setSelectedOrderForCancel] = useState(null);
  const [cancellationInProgress, setCancellationInProgress] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (!user || !user.uid) {
      console.log("No user logged in - showing no orders");
      setLoading(false);
      return;
    }

    console.log("Setting up listener for userId:", user.uid);
    
    // Listen for orders matching this user by UID (all statuses)
    const q = query(collection(db, "orders"), where("userId", "==", user.uid));
    
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const orders = snapshot.docs.map(doc => {
          const data = doc.data();
          return {
            ...data,
            firebaseId: doc.id,
            id: data.orderNumber || data.id || doc.id
          };
        });
        
        // Store all orders for feedback checking
        setAllOrders(orders);
        
        // Filter to show active orders + Pending (exclude Finished, Declined, Delivered, Cancelled)
        const activeOrders = orders.filter(order => !["Finished", "Declined", "Delivered", "Cancelled"].includes(order.status));
        console.log("✅ Orders snapshot received:", orders.length, "total | ", activeOrders.length, "active");
        orders.forEach(order => console.log("- Order", order.id, "status:", order.status));
        setUserOrders(activeOrders);
        
        setLoading(false);
      },
      (error) => {
        console.error("🔴 Error loading user orders:", error);
        setLoading(false);
      }
    );

    return unsubscribe;
  }, [user]);

  const handleCancelOrder = async (cancellationData) => {
    try {
      setCancellationInProgress(true);
      if (!selectedOrderForCancel) return;

      console.log("🔄 Starting cancellation for order:", selectedOrderForCancel.id);
      console.log("📋 Order data:", selectedOrderForCancel);

      // Update order status to Cancelled
      const orderRef = doc(db, "orders", selectedOrderForCancel.firebaseId);
      await updateDoc(orderRef, {
        status: "Cancelled",
        cancelledAt: serverTimestamp(),
        cancellationReason: cancellationData.reason,
        cancellationDetails: cancellationData.details || null,
        cancelledBy: user.uid,
      });
      console.log("✅ Order marked as Cancelled");

      // If order has a machine assigned, revert it to "Available"
      if (selectedOrderForCancel.machineId) {
        console.log("🔧 Resetting machine:", selectedOrderForCancel.machineId);
        const machineRef = doc(db, "machines", selectedOrderForCancel.machineId);
        await updateDoc(machineRef, {
          status: "Available",
          reservedFor: null,
          reservedDate: null,
          reservedTime: null,
          updatedAt: serverTimestamp(),
        });
        console.log("✅ Machine reset to Available:", selectedOrderForCancel.machineId);
      } else {
        console.log("⚠️ No machineId found in order:", selectedOrderForCancel);
      }

      // Create notification for staff
      await addDoc(collection(db, "staffNotifications"), {
        type: "cancellation",
        orderId: selectedOrderForCancel.firebaseId,
        orderNumber: selectedOrderForCancel.id,
        userId: user.uid,
        userName: user.displayName || "Customer",
        reason: cancellationData.reason,
        details: cancellationData.details || null,
        timestamp: serverTimestamp(),
        read: false,
      });
      console.log("✅ Staff notification created");

      console.log("✅ Order cancelled successfully:", selectedOrderForCancel.id);
      
      // Close modals and reset
      setShowCancelReasons(false);
      setShowCancelConfirm(false);
      setSelectedOrderForCancel(null);
      setCancellationInProgress(false);
      
      // Show success toast notification
      setToast("Your booking has been cancelled successfully.");
      setTimeout(() => setToast(null), 3000);
    } catch (error) {
      console.error("❌ Error cancelling order:", error);
      console.error("Error code:", error.code);
      console.error("Error message:", error.message);
      setToast("Failed to cancel order. Please try again.");
      setTimeout(() => setToast(null), 3000);
      setCancellationInProgress(false);
    }
  };

  return (
    <>
      <style>{queueStyles}</style>
      <Header />
      <div className="queue-container">
        <div className="queue-heading">Queue Status</div>
        <div className="queue-content">
          {loading ? (
            <div className="queue-card">
              <div style={{ textAlign: "center", padding: "40px 20px" }}>
                <div style={{ fontSize: "2rem", marginBottom: "16px", animation: "spin 2s linear infinite" }}>⏳</div>
                <p style={{ color: "#888", fontSize: "1rem", fontWeight: "500" }}>Loading your orders...</p>
              </div>
            </div>
          ) : userOrders.length === 0 ? (
            <div className="queue-card">
              <div className="queue-empty">
                <p style={{ fontSize: "3rem", marginBottom: "16px" }}>📭</p>
                <p style={{ fontSize: "1.1rem", fontWeight: "700", color: "#0a0a0a", marginBottom: "8px" }}>
                  No orders yet
                </p>
                <p style={{ fontSize: "0.9rem", color: "#888", marginBottom: "24px", lineHeight: "1.6" }}>
                  Start your laundry journey today! Book a service to see your order status here.
                </p>
                <button 
                  onClick={() => navigate('/machines')}
                  style={{
                    background: "linear-gradient(135deg, #3ddc6e 0%, #2dbc5e 100%)",
                    color: "#0a0a0a",
                    border: "none",
                    padding: "12px 32px",
                    borderRadius: "8px",
                    fontWeight: "700",
                    fontSize: "0.9rem",
                    cursor: "pointer",
                    transition: "all 0.2s",
                    boxShadow: "0 4px 12px rgba(61, 220, 110, 0.3)"
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.transform = "translateY(-2px)";
                    e.target.style.boxShadow = "0 6px 16px rgba(61, 220, 110, 0.4)";
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.transform = "translateY(0)";
                    e.target.style.boxShadow = "0 4px 12px rgba(61, 220, 110, 0.3)";
                  }}
                >
                  Book Now
                </button>
              </div>
            </div>
          ) : (
            <div style={{ width: "100%", maxWidth: "520px" }}>
              {userOrders.map((order) => {
                const timeline = getTimelineForStatus(order.status, order.type);
                const isPending = order.status === "Pending";
                
                return (
                  <div key={order.id} className="queue-card" style={{ marginBottom: "24px" }}>
                    <div className="queue-title">
                      <div style={{ fontSize: "1.2rem", fontWeight: "800", color: "#3ddc6e", marginBottom: "4px" }}>
                        Order {order.id}
                      </div>
                      <div style={{ fontSize: "0.75rem", color: "#888", fontWeight: "500", marginTop: "6px" }}>
                        {order.service} • {order.type === "Pickup" ? "🏪 Pick-up" : "🚗 Delivery"}
                      </div>
                    </div>

                    {isPending && (
                      <div style={{
                        background: "#fef3c7",
                        border: "1px solid #fcd34d",
                        borderRadius: "8px",
                        padding: "16px",
                        marginBottom: "20px",
                      }}>
                        <div style={{ fontSize: "0.95rem", fontWeight: "600", color: "#92400e", marginBottom: "4px" }}>
                          ⏳ Your booking is being processed right now!
                        </div>
                        <div style={{ fontSize: "0.85rem", color: "#b45309" }}>
                          Staff will review and confirm your booking shortly.
                        </div>
                      </div>
                    )}

                    <div className="queue-timeline">
                      {timeline.map((item) => (
                        <div key={item.id} className="timeline-item">
                          <div className={`timeline-icon ${item.state}`}>
                            {item.icon}
                          </div>
                          <div className="timeline-line"></div>
                          <div className="timeline-content">
                            <div className="timeline-status">{item.status}</div>
                            <div className="timeline-description">
                              {item.description}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {isPending && (
                      <button
                        onClick={() => {
                          setSelectedOrderForCancel(order);
                          setShowCancelConfirm(true);
                        }}
                        style={{
                          width: "100%",
                          marginTop: "20px",
                          padding: "12px 16px",
                          background: "#ef4444",
                          color: "#fff",
                          border: "none",
                          borderRadius: "8px",
                          fontWeight: "600",
                          fontSize: "0.95rem",
                          cursor: "pointer",
                          transition: "all 0.2s",
                        }}
                        onMouseEnter={(e) => {
                          e.target.style.background = "#dc2626";
                          e.target.style.transform = "translateY(-2px)";
                          e.target.style.boxShadow = "0 4px 12px rgba(239, 68, 68, 0.3)";
                        }}
                        onMouseLeave={(e) => {
                          e.target.style.background = "#ef4444";
                          e.target.style.transform = "translateY(0)";
                          e.target.style.boxShadow = "none";
                        }}
                      >
                        🚫 Cancel Booking
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Cancellation Modals */}
      <CancelConfirmationModal
        isOpen={showCancelConfirm}
        orderNumber={selectedOrderForCancel?.id}
        onConfirm={() => {
          setShowCancelConfirm(false);
          setShowCancelReasons(true);
        }}
        onCancel={() => {
          setShowCancelConfirm(false);
          setSelectedOrderForCancel(null);
        }}
      />

      <CancellationReasonModal
        isOpen={showCancelReasons}
        isLoading={cancellationInProgress}
        onSubmit={handleCancelOrder}
        onCancel={() => {
          setShowCancelReasons(false);
          setSelectedOrderForCancel(null);
        }}
      />

      {/* Toast Notification */}
      {toast && (
        <div style={{
          position: "fixed",
          bottom: "24px",
          right: "24px",
          background: "#3ddc6e",
          color: "#0a0a0a",
          padding: "16px 24px",
          borderRadius: "8px",
          fontSize: "0.95rem",
          fontWeight: "600",
          boxShadow: "0 4px 12px rgba(61, 220, 110, 0.3)",
          zIndex: 10000,
          animation: "slideInUp 0.3s ease",
        }}>
          {toast}
        </div>
      )}
      <style>{`
        @keyframes slideInUp {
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
    </>
  );
}
