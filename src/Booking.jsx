import { useState, useContext, useRef, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Header from "./Header";
import { AuthContext } from "./AuthContext";
import { db } from "./firebase";
import { collection, addDoc, serverTimestamp, updateDoc, doc, getDoc } from "firebase/firestore";

const SERVICES = ["Wash & Fold", "Dry Cleaning", "Bedding"];
const SERVICE_IMAGES = {
  "Wash & Fold": "/booking/Tshirt.png",
  "Dry Cleaning": "/booking/Dry Cleaning.png",
  "Delicates": "/booking/Delicates.avif",
  "Bedding": "/booking/Bedding.webp",
};
const DETERGENTS = ["Surf", "Pride", "Tide", "Ariel", "Breeze", "Champion", "bonux"];
const DETERGENT_IMAGES = {
  "Surf": "/Detergents/Surf.png",
  "Pride": "/Detergents/Pride.jpg",
  "Tide": "/Detergents/Tide.png",
  "Ariel": "/Detergents/Ariel.png",
  "Breeze": "/Detergents/Breeze.webp",
  "Champion": "/Detergents/Champion.jpg",
  "bonux": "/Detergents/Bonux.webp",
};
const FABRICS = ["None", "Downy", "Surf Fabcon", "Del Fabcon"];
const WASH_FOLD_EXTRAS = { "Ironing": 10 };
const EXTRAS = ["Ironing"];

const GARMENTS = {
  "Suit": 230,
  "Blazers": 200,
  "Dress": 220,
  "Coat": 200,
  "Slacks": 150,
};

const DRY_CLEANING_EXTRAS = [];

const WEIGHT_OPTIONS = [
  { label: "Small (1-2 kg)", value: "small" },
  { label: "Medium (5-6 kg)", value: "medium" },
  { label: "Large (6+ kg)", value: "large" },
];

const BEDDING_ITEMS = {
  "Pillowcase": 80,
  "Bedsheet (Single)": 100,
  "Bedsheet (Queen)": 150,
  "Comforter": 200,
  "Blanket": 180,
  "Curtain (per panel)": 120,
};

const BEDDING_EXTRAS = {
  "Hand Wash": 50,
  "Extra Rinse": 20,
};

// Generate time slots from 7:00 AM to 7:00 PM (shop hours)
const DELIVERY_TIME_SLOTS = (() => {
  const times = [];
  for (let hour = 7; hour < 18.3; hour++) {
    times.push({
      label: `${hour > 12 ? hour - 12 : hour}:00 ${hour >= 12 ? 'PM' : 'AM'}`,
      value: `${String(hour).padStart(2, '0')}:00`
    });
    times.push({
      label: `${hour > 12 ? hour - 12 : hour}:30 ${hour >= 12 ? 'PM' : 'AM'}`,
      value: `${String(hour).padStart(2, '0')}:30`
    });
  }
  return times;
})();

export default function ZLaundryBooking() {
  const [service, setService] = useState("Wash & Fold");
  const [detergent, setDetergent] = useState("Regular");
  const [fabric, setFabric] = useState("None");
  const [washFoldWeight, setWashFoldWeight] = useState("");
  const [delivery, setDelivery] = useState("pickup");
  const [deliveryType, setDeliveryType] = useState("Standard");
  const [pickupAddress, setPickupAddress] = useState("");
  const [pickupDate, setPickupDate] = useState("");
  const [pickupTime, setPickupTime] = useState("");
  const [notes, setNotes] = useState("");
  const [extras, setExtras] = useState([]);
  const deliveryDateRef = useRef(null);
  const [garments, setGarments] = useState({
    "Suit": 0,
    "Blazers": 0,
    "Dress": 0,
    "Coat": 0,
    "Slacks": 0,
  });
  const [dryCleaningExtras, setDryCleaningExtras] = useState([]);
  const [beddingItems, setBeddingItems] = useState({
    "Pillowcase": 0,
    "Bedsheet (Single)": 0,
    "Bedsheet (Queen)": 0,
    "Comforter": 0,
    "Blanket": 0,
    "Curtain (per panel)": 0,
  });
  const [beddingExtras, setBeddingExtras] = useState([]);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [toast, setToast] = useState(null);
  const [userData, setUserData] = useState({ address: "", phone: "" });
  const [userDataLoading, setUserDataLoading] = useState(true);
  const [editDeliveryDetails, setEditDeliveryDetails] = useState(false);
  const [tempDeliveryAddress, setTempDeliveryAddress] = useState("");
  const [tempDeliveryPhone, setTempDeliveryPhone] = useState("");
  const bookingCompletedRef = useRef(false); // Track if booking was successfully completed

  const toggleExtra = (extra) => {
    setExtras((prev) =>
      prev.includes(extra) ? prev.filter((e) => e !== extra) : [...prev, extra]
    );
  };

  const toggleDryCleaningExtra = (extra) => {
    setDryCleaningExtras((prev) =>
      prev.includes(extra) ? prev.filter((e) => e !== extra) : [...prev, extra]
    );
  };

  const updateBeddingItemQty = (item, quantity) => {
    setBeddingItems((prev) => ({
      ...prev,
      [item]: Math.max(0, quantity),
    }));
  };

  const toggleBeddingExtra = (extra) => {
    setBeddingExtras((prev) =>
      prev.includes(extra) ? prev.filter((e) => e !== extra) : [...prev, extra]
    );
  };

  const calculateBeddingTotal = () => {
    const itemsCost = Object.entries(beddingItems).reduce((total, [item, qty]) => {
      return total + BEDDING_ITEMS[item] * qty;
    }, 0);
    const extrasCost = beddingExtras.reduce((total, extra) => {
      return total + BEDDING_EXTRAS[extra];
    }, 0);
    return itemsCost + extrasCost;
  };

  const calculateWashFoldExtrasTotal = () => {
    return extras.reduce((total, extra) => {
      return total + (WASH_FOLD_EXTRAS[extra] || 0);
    }, 0);
  };

  // Calculate total cost based on current service and selections
  const calculateTotal = () => {
    let total = 0;
    
    if (service === "Wash & Fold") {
      // Weight-based: ₱40 per kg (includes dryer)
      const weight = washFoldWeight ? parseInt(washFoldWeight) : 0;
      total = weight * 40;
      // Add extras (e.g., ironing)
      total += calculateWashFoldExtrasTotal();
    } else if (service === "Dry Cleaning") {
      total = calculateDryCleaningTotal();
    } else if (service === "Bedding") {
      total = calculateBeddingTotal();
    }
    
    return total;
  };

  const updateGarmentQty = (garment, quantity) => {
    setGarments((prev) => ({
      ...prev,
      [garment]: Math.max(0, quantity),
    }));
  };

  const calculateDryCleaningTotal = () => {
    return Object.entries(garments).reduce((total, [garment, qty]) => {
      return total + GARMENTS[garment] * qty;
    }, 0);
  };

  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const machineId = searchParams.get("machineId");  // Get machineId from URL

  // Fetch user data (address and phone) for auto-population
  useEffect(() => {
    const fetchUserData = async () => {
      if (user?.uid) {
        try {
          const userDocRef = doc(db, "users", user.uid);
          const userDocSnap = await getDoc(userDocRef);
          if (userDocSnap.exists()) {
            const { address, mobile } = userDocSnap.data();
            setUserData({
              address: address || "",
              phone: mobile || ""
            });
          }
        } catch (error) {
          console.error("Error fetching user data:", error);
        } finally {
          setUserDataLoading(false);
        }
      } else {
        setUserDataLoading(false);
      }
    };
    fetchUserData();
  }, [user?.uid]);

  // Auto-populate delivery address and set date to today when delivery is selected
  useEffect(() => {
    if (delivery === "delivery") {
      if (userData.address && !pickupAddress) {
        setPickupAddress(userData.address);
      }
      // Set delivery date to today
      const today = new Date().toISOString().split("T")[0];
      if (!pickupDate) {
        setPickupDate(today);
      }
    }
  }, [delivery, userData.address, pickupAddress, pickupDate, editDeliveryDetails]);

  // Revert machine status only if user leaves/closes without completing
  useEffect(() => {
    const handleBeforeUnload = (e) => {
      // Only show confirmation if booking wasn't completed and we have a machine reserved
      if (machineId && !bookingCompletedRef.current) {
        e.preventDefault();
        e.returnValue = ""; // Trigger browser confirmation
        return "";
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
      // Cleanup on unmount - revert if booking not completed
      if (machineId && !bookingCompletedRef.current) {
        (async () => {
          try {
            await updateDoc(doc(db, "machines", machineId), {
              status: "Available",
              reservedFor: null,
              reservedDate: null,
              updatedAt: serverTimestamp(),
            });
            console.log("🔄 Machine reverted (user left):", machineId);
          } catch (error) {
            console.error("Error reverting machine:", error);
          }
        })();
      }
    };
  }, [machineId]);

  const handleConfirmBooking = async () => {
    try {
      // Validate required fields - only check time for delivery service (date is auto-set to today)
      if (delivery === "delivery" && !pickupTime) {
        alert("Please select delivery time");
        return;
      }

      // Map weight values to numbers
      const weightMap = {
        small: 2,
        medium: 5,
        large: 8,
      };

      // Calculate weight based on service type
      let estWeight = null;
      if (service === "Wash & Fold") {
        estWeight = weightMap[washFoldWeight] || 5;
      }

      // Generate a unique order number
      const orderNumber = `ZL-${new Date().toISOString().split("T")[0].replace(/-/g, "")}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

      // Calculate estimated total cost
      const estimatedCost = calculateTotal();

      // Create order object from booking data
      const orderData = {
        orderNumber: orderNumber,
        userId: user?.uid || null,
        name: user?.email?.split("@")[0] || "Customer",
        email: user?.email || "no-email",
        phone: userData.phone || "Not provided",
        service: service,
        detergent: detergent,
        estWeight: estWeight,
        actualWeight: null,
        status: "Pending",
        machineId: machineId, // 🔧 Store selected machine ID
        type: delivery === "pickup" ? "Pickup" : "Delivery",
        address: delivery === "pickup" ? "—" : pickupAddress || "Not specified",
        date: pickupDate,
        time: pickupTime,
        notes: notes,
        estimatedCost: estimatedCost, // ✅ Save booking total cost
        ...(service === "Wash & Fold" && { 
          fabric: fabric,
          extras: extras,
          extrasTotal: calculateWashFoldExtrasTotal()
        }),
        ...(service === "Dry Cleaning" && { garments }), // ✅ Save garments for Dry Cleaning
        ...(service === "Bedding" && { beddingItems, beddingExtras }), // ✅ Save bedding items and extras
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      console.log("📦 Creating order:", orderData);

      // Save to Firestore orders collection
      const docRef = await addDoc(collection(db, "orders"), orderData);
      console.log("✅ Booking created with ID:", docRef.id);

      // Update machine status to "In Use" since booking is confirmed
      if (machineId) {
        await updateDoc(doc(db, "machines", machineId), {
          status: "In Use",
          reservedFor: user?.uid || null,
          reservedDate: new Date().toLocaleDateString(),
          updatedAt: serverTimestamp(),
        });
        console.log("🔴 Machine updated to In Use:", machineId);
      }

      // Create notification for customer
      const isPickup = delivery === "pickup";
      const notificationMessage = isPickup
        ? "Thank you for booking with ZLaundry! Please bring your laundry to our shop within the selected time today. Thank you!"
        : "Thank you for booking with ZLaundry! Our courier will contact you shortly. Please have your laundry ready for pickup.";

      await addDoc(collection(db, "notifications"), {
        userId: user?.uid || null,
        orderId: orderNumber,
        firebaseId: docRef.id,
        type: "booking_confirmed",
        message: notificationMessage,
        createdAt: serverTimestamp(),
        isRead: false,
      });

      console.log("✅ Booking notification created");

      // Reset form after success
      setService("Wash & Fold");
      setDetergent("Surf");
      setWashFoldWeight("");
      setDelivery("pickup");
      setPickupDate("");
      setPickupTime("");
      setPickupAddress("");
      setNotes("");

      // Show success toast
      setToast({
        type: 'success',
        message: `✓ Booking confirmed!`,
        orderNumber: orderNumber,
        duration: 5000
      });

      setShowConfirmation(true);

      // Mark booking as completed so machine doesn't revert
      bookingCompletedRef.current = true;

      // Redirect to home page after 2 seconds (let user see the toast)
      setTimeout(() => {
        navigate("/");
      }, 2000);
    } catch (error) {
      console.error("❌ Error creating booking:", error.message, error);
      alert(`Error: ${error.message}`);
    }
  };

  const handlePageNavigation = async () => {
    // Show confirmation when user tries to leave during booking
    if (machineId && !bookingCompletedRef.current) {
      const confirmed = window.confirm("Are you sure you want to cancel booking? The machine will be released.");
      if (confirmed) {
        // Revert machine status
        try {
          await updateDoc(doc(db, "machines", machineId), {
            status: "Available",
            reservedFor: null,
            reservedDate: null,
            updatedAt: serverTimestamp(),
          });
          console.log("🔄 Booking cancelled, machine released:", machineId);
        } catch (error) {
          console.error("Error reverting machine:", error);
        }
        // Navigate back
        navigate("/machines");
      }
    } else {
      navigate("/machines");
    }
  };

  return (
    <>
      <link
        href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@300;400;500;600&display=swap"
        rel="stylesheet"
      />
      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: 'DM Sans', sans-serif; }

        .booking-root {
          font-family: 'DM Sans', sans-serif;
          background: #f5f5f0;
          color: #0a0a0a;
          min-height: 100vh;
          font-size: 13px;
        }

        /* PAGE HEADER */
        .b-page-header {
          padding: 16px 32px 12px;
          border-bottom: 1px solid #ccc;
          display: flex;
          align-items: center;
          gap: 16px;
        }
        .b-page-header h1 { font-size: 1.05rem; font-weight: 700; color: #0a0a0a; }
        .b-back-btn {
          background: none;
          border: none;
          font-size: 1.2rem;
          cursor: pointer;
          color: #0a0a0a;
          padding: 4px 8px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .b-back-btn:hover {
          color: #666;
        }

        /* BODY LAYOUT */
        .b-page-body {
          display: flex;
          align-items: flex-start;
          min-height: calc(100vh - 90px);
        }
        .b-form-area {
          flex: 1;
          padding: 20px 32px 40px;
          border-right: 1px solid #ccc;
          overflow-y: auto;
        }
        .b-summary-area {
          width: 220px;
          flex-shrink: 0;
          padding: 20px;
          position: sticky;
          top: 54px;
          align-self: flex-start;
        }

        /* SECTION LABEL */
        .b-section-label {
          font-size: 0.65rem; font-weight: 600; color: #666;
          text-transform: uppercase; letter-spacing: 0.07em;
          border-bottom: 1px solid #ccc;
          padding-bottom: 5px; margin-bottom: 14px;
        }
        .b-form-block { margin-bottom: 22px; }

        /* SERVICE BUTTONS */
        .b-service-icons { display: flex; gap: 10px; flex-wrap: wrap; }
        .b-service-btn {
          display: flex; flex-direction: column; align-items: center; gap: 8px;
          border: 1.5px solid #ccc; border-radius: 10px;
          background: #fff; cursor: pointer;
          padding: 14px 16px; width: 110px;
          font-family: 'DM Sans', sans-serif;
          transition: border-color 0.15s;
          color: #0a0a0a;
        }
        .b-service-btn .svc-img {
          width: 70px; height: 70px; background: #e2e2de; border-radius: 6px;
        }
        .b-service-btn .svc-label {
          font-size: 0.75rem; color: #555; text-align: center; line-height: 1.3;
        }
        .b-service-btn.active { border-color: #0a0a0a; background: #ebebea; }
        .b-service-btn:hover { border-color: #888; }

        /* DETERGENT */
        .b-detergent-pills { display: flex; gap: 7px; flex-wrap: wrap; }
        .b-det-btn {
          padding: 9px 20px; border: 1.5px solid #ccc;
          border-radius: 999px; background: #fff;
          font-size: 0.88rem; font-family: 'DM Sans', sans-serif;
          cursor: pointer; transition: border-color 0.15s, background 0.15s;
          display: flex; align-items: center; gap: 8px;
          color: #0a0a0a;
        }
        .b-det-btn .det-swatch {
          width: 32px; height: 32px; background: #e2e2de;
          border-radius: 3px; flex-shrink: 0; object-fit: cover;
        }
        .b-det-btn.active { border-color: #0a0a0a; background: #ebebea; }
        .b-det-btn:hover { border-color: #888; }

        /* FABRIC */
        .b-fabric-options { display: flex; gap: 7px; flex-wrap: wrap; }
        .b-fabric-btn {
          padding: 9px 18px; border: 1.5px solid #ccc;
          border-radius: 999px; background: #fff;
          font-size: 0.88rem; font-family: 'DM Sans', sans-serif;
          cursor: pointer; transition: border-color 0.15s, background 0.15s;
          color: #0a0a0a;
        }
        .b-fabric-btn.active { border-color: #0a0a0a; background: #ebebea; }
        .b-fabric-btn:hover { border-color: #888; }

        /* PICKUP */
        .b-pickup-row { display: flex; gap: 20px; align-items: center; flex-wrap: wrap; }
        .b-radio-label {
          display: flex; align-items: center; gap: 6px;
          font-size: 0.88rem; cursor: pointer;
          color: #0a0a0a;
        }
        .b-radio-label input { accent-color: #0a0a0a; }
        .b-delivery-select {
          padding: 8px 12px; border: 1.5px solid #ccc;
          border-radius: 6px; font-size: 0.85rem;
          font-family: 'DM Sans', sans-serif; background: #fff;
          outline: none; cursor: pointer;
          color: #0a0a0a;
        }

        /* PICKUP INFO CARD */
        .b-pickup-info-card {
          margin-top: 12px;
          padding: 16px 18px;
          background: #f9f9f7;
          border: 1.5px solid #ddd;
          border-radius: 8px;
          font-size: 0.88rem;
          color: #0a0a0a;
        }
        .b-pickup-info-card h4 {
          font-size: 0.85rem;
          font-weight: 600;
          margin-bottom: 10px;
          color: #0a0a0a;
        }
        .b-pickup-info-item {
          margin-bottom: 10px;
          display: flex;
          gap: 8px;
          align-items: flex-start;
        }
        .b-pickup-info-item:last-child {
          margin-bottom: 0;
        }
        .b-pickup-info-label {
          font-weight: 600;
          color: #333;
          min-width: 60px;
          flex-shrink: 0;
        }
        .b-pickup-info-value {
          color: #666;
          line-height: 1.4;
        }
        .b-pickup-info-note {
          margin-top: 12px;
          padding-top: 12px;
          border-top: 1px solid #ddd;
          font-size: 0.82rem;
          color: #555;
          font-style: italic;
          background: #fffbF5;
          padding: 10px 12px;
          border-radius: 6px;
          border: 1px solid #f0e6d8;
        }

        /* PICKUP DETAILS */
        .b-pickup-details {
          display: flex; gap: 12px; margin-top: 10px;
          align-items: flex-end;
        }
        .b-pickup-detail-row {
          display: flex; flex-direction: column; gap: 3px;
        }
        .b-pickup-detail-label {
          font-size: 0.65rem; font-weight: 600; color: #666;
          text-transform: uppercase; letter-spacing: 0.05em;
        }
        .b-pickup-detail-input {
          padding: 6px 10px; border: 1.5px solid #ccc;
          border-radius: 6px; font-size: 0.8rem;
          font-family: 'DM Sans', sans-serif; background: #fff;
          outline: none; color: #0a0a0a; max-width: 150px;
        }
        .b-pickup-detail-input:focus { border-color: #0a0a0a; }
        .b-pickup-detail-input[type="date"] {
          cursor: pointer;
        }
        .b-pickup-detail-input[type="date"]::-webkit-calendar-picker-indicator {
          cursor: pointer;
        }
        .b-time-select {
          padding: 6px 10px; border: 1.5px solid #ccc;
          border-radius: 6px; font-size: 0.8rem;
          font-family: 'DM Sans', sans-serif; background: #fff;
          outline: none; color: #0a0a0a; max-width: 150px;
          cursor: pointer;
        }
        .b-time-select:focus { border-color: #0a0a0a; }
        .b-time-select option {
          padding: 8px;
          color: #0a0a0a;
        }

        /* WEIGHT INPUT */
        .b-weight-input-row { display: flex; flex-direction: column; gap: 6px; }
        .b-weight-input-label {
          font-size: 0.75rem; font-weight: 600; color: #666;
          text-transform: uppercase; letter-spacing: 0.05em;
        }
        .b-weight-input {
          padding: 8px 12px; border: 1.5px solid #ccc;
          border-radius: 6px; font-size: 0.88rem;
          font-family: 'DM Sans', sans-serif; background: #fff;
          outline: none; color: #0a0a0a; max-width: 150px;
        }
        .b-weight-input:focus { border-color: #0a0a0a; }
        .b-weight-note {
          font-size: 0.7rem; color: #888; font-style: italic;
          margin-top: 4px;
        }

        /* NOTES */
        .b-notes-row { display: flex; gap: 10px; align-items: center; }
        .b-notes-input {
          flex: 1; padding: 10px 14px;
          border: 1.5px solid #ccc; border-radius: 6px;
          font-size: 0.88rem; font-family: 'DM Sans', sans-serif;
          background: #fff; outline: none;
          color: #0a0a0a;
        }
        .b-notes-input:focus { border-color: #0a0a0a; }
        .b-notes-input::placeholder { color: #bbb; font-style: italic; }
        .b-btn-confirm {
          padding: 10px 22px; background: blue; color: #f5f5f0;
          border: none; border-radius: 6px; font-size: 0.88rem; font-weight: 600;
          font-family: 'DM Sans', sans-serif; cursor: pointer; white-space: nowrap;
        }
        .b-btn-confirm:hover { background: darkblue; }

        /* ORDER SUMMARY */
        .b-order-summary h3 {
          font-size: 1.1rem; font-weight: 700;
          margin-bottom: 18px; padding-bottom: 12px;
          border-bottom: 1px solid #ccc;
          color: #0a0a0a;
        }
        .b-summary-row {
          display: flex; justify-content: space-between;
          margin-bottom: 12px; font-size: 0.95rem; color: #444;
        }
        .b-summary-row span:first-child { color: #888; }
        .b-summary-divider { border: none; border-top: 1px solid #ccc; margin: 14px 0; }
        .b-extras-label {
          font-size: 0.8rem; font-weight: 700; color: #888;
          text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 12px;
        }
        .b-extra-check {
          display: flex; align-items: center; gap: 7px;
          font-size: 0.9rem; margin-bottom: 10px; cursor: pointer;
          color: #0a0a0a;
        }
        .b-total-row {
          display: flex; justify-content: space-between;
          font-size: 1.1rem; font-weight: 700;
          color: #0a0a0a; padding-top: 12px;
        }
        .b-total-row span:first-child { color: #666; font-weight: 600; }
        .b-garment-select {
          width: 100%;
          margin-bottom: 12px;
        }
        .b-garment-row {
          display: flex; align-items: center;
          padding: 2px 0; border-bottom: 1px solid #e0e0e0;
          font-size: 0.88rem; gap: 12px;
        }
        .b-garment-row:last-child { border-bottom: none; }
        .b-garment-name { font-weight: 500; color: #0a0a0a; flex: 1; }
        .b-garment-price { color: #666; width: 100px; text-align: center; flex-shrink: 0; }
        .b-qty-controls {
          display: flex; align-items: center; gap: 8px;
        }
        .b-qty-btn {
          width: 28px; height: 28px; padding: 0;
          border: 1px solid #ccc; background: #fff;
          border-radius: 4px; cursor: pointer;
          font-size: 0.9rem; color: #0a0a0a;
        }
        .b-qty-btn:hover { border-color: #0a0a0a; }
        .b-qty-display {
          width: 40px; text-align: center;
          padding: 6px 0; font-weight: 500; color: #0a0a0a;
        }

        /* WEIGHT OPTIONS */
        .b-weight-pills { display: flex; gap: 7px; flex-wrap: wrap; }
        .b-weight-btn {
          padding: 9px 18px; border: 1.5px solid #ccc;
          border-radius: 999px; background: #fff;
          font-size: 0.88rem; font-family: 'DM Sans', sans-serif;
          cursor: pointer; transition: border-color 0.15s, background 0.15s;
          color: #0a0a0a;
        }
        .b-weight-btn.active { border-color: #0a0a0a; background: #ebebea; }
        .b-weight-btn:hover { border-color: #888; }

        /* PRICE GUIDE */
        .b-price-guide {
          padding: 12px 16px; background: #f9f9f7; border: 1px solid #e0e0e0;
          border-radius: 6px; font-size: 0.85rem; color: #0a0a0a;
          font-weight: 500; text-align: center; margin-top: 8px;
        }

        /* BEDDING SECTION */
        .b-bedding-description {
          font-size: 0.85rem; color: #666; margin-bottom: 16px;
          font-style: italic; padding: 10px 0; border-bottom: 1px solid #e0e0e0; margin-bottom: 16px;
        }
        .b-bedding-label {
          font-size: 0.88rem; font-weight: 600; color: #0a0a0a;
          margin-bottom: 12px;
        }
        .b-bedding-item-row {
          display: flex; justify-content: space-between; align-items: center;
          padding: 10px; border: 1px solid #e0e0e0; border-radius: 6px;
          margin-bottom: 8px; background: #fafaf8;
          font-size: 0.88rem;
        }
        .b-bedding-item-name { flex: 1; font-weight: 500; color: #0a0a0a; }
        .b-bedding-item-price { color: #666; margin-right: 16px; font-weight: 500; }
        .b-bedding-qty-controls {
          display: flex; align-items: center; gap: 8px;
        }

        /* MODAL */
        .b-modal-overlay {
          position: fixed; inset: 0;
          background: rgba(0, 0, 0, 0.5);
          display: flex; align-items: center; justify-content: center;
          z-index: 1000;
        }
        .b-modal-card {
          background: #fff;
          padding: 40px;
          border-radius: 12px;
          text-align: center;
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.15);
          max-width: 400px;
          width: 90%;
        }
        .b-modal-card h2 {
          font-size: 1.8rem;
          font-weight: 700;
          color: #0a0a0a;
          margin-bottom: 24px;
        }
        .b-modal-card p {
          font-size: 1rem;
          color: #666;
          margin-bottom: 32px;
          line-height: 1.6;
        }
        .b-modal-btn {
          padding: 12px 32px;
          background: #0a0a0a;
          color: #fff;
          border: none;
          border-radius: 6px;
          font-size: 0.9rem;
          font-weight: 600;
          cursor: pointer;
          transition: background 0.15s;
        }
        .b-modal-btn:hover { background: #333; }

        /* TOAST NOTIFICATION */
        .b-toast {
          position: fixed;
          bottom: 24px;
          right: 24px;
          background: #1a1a18;
          color: #ffffff;
          padding: 16px 20px;
          border-radius: 8px;
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
          font-size: 0.9rem;
          font-weight: 600;
          z-index: 9999;
          display: flex;
          align-items: center;
          gap: 12px;
          animation: slideInUp 0.3s ease-out;
          max-width: 320px;
        }

        @keyframes slideInUp {
          from {
            transform: translateY(100px);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }

        @keyframes slideOutRight {
          from {
            transform: translateX(0);
            opacity: 1;
          }
          to {
            transform: translateX(400px);
            opacity: 0;
          }
        }

        .b-toast.exiting {
          animation: slideOutRight 0.3s ease-in;
        }

        .b-toast-icon {
          font-size: 1.2rem;
        }

        .b-toast-content {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .b-toast-title {
          font-weight: 700;
          font-size: 0.95rem;
        }

        .b-toast-order {
          font-size: 0.8rem;
          opacity: 0.9;
          font-weight: 500;
        }

        @media (max-width: 700px) {
          .b-toast {
            bottom: 16px;
            right: 16px;
            left: 16px;
            max-width: none;
          }
        }

        @media (max-width: 700px) {
          .b-page-body { flex-direction: column; }
          .b-summary-area { width: 100%; position: static; border-top: 1px solid #ccc; }
          .b-form-area { border-right: none; }
          .b-notes-row { flex-direction: column; align-items: stretch; }
          .b-btn-confirm { width: 100%; text-align: center; }
          .b-modal-card { padding: 32px 24px; }
        }
      `}</style>

      <div className="booking-root">
        <Header />

        {/* PAGE HEADER */}
        <div className="b-page-header">
          <button className="b-back-btn" onClick={handlePageNavigation} title="Back to machines">
            ← 
          </button>
          <h1>Book your Laundry!</h1>
        </div>

        {/* BODY */}
        <div className="b-page-body">

          {/* LEFT FORM */}
          <div className="b-form-area">

            {/* SELECT SERVICE */}
            {/* TODO: Add images in public/ folder: wash-fold.png, dry-cleaning.png, delicates.png, ironing.png */}
            <div className="b-form-block">
              <div className="b-section-label">Select Service</div>
              <div className="b-service-icons">
                {SERVICES.map((s) => (
                  <button
                    key={s}
                    className={`b-service-btn${service === s ? " active" : ""}`}
                    onClick={() => setService(s)}
                  >
                    <img src={SERVICE_IMAGES[s]} alt={s} style={{width: '50px', height: '50px', objectFit: 'cover', borderRadius: '6px'}} />
                    <span className="svc-label">{s}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* DETERGENT / GARMENT TYPE / WEIGHT - CONDITIONAL */}
            {service === "Wash & Fold" && (
              <div className="b-form-block">
                <div className="b-section-label">Choose Detergent &amp; Extras</div>
                <div className="b-detergent-pills">
                  {DETERGENTS.map((d) => (
                    <button
                      key={d}
                      className={`b-det-btn${detergent === d ? " active" : ""}`}
                      onClick={() => setDetergent(d)}
                    >
                      <img src={DETERGENT_IMAGES[d]} alt={d} className="det-swatch" />
                      {d}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {service === "Wash & Fold" && (
              <div className="b-form-block">
                <div className="b-weight-input-row">
                  <label className="b-weight-input-label">Estimated Weight (kg)</label>
                  <input
                    type="number"
                    className="b-weight-input"
                    placeholder="e.g., 5"
                    value={washFoldWeight}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value);
                      if (!isNaN(val) && val > 20) {
                        setWashFoldWeight("20");
                      } else {
                        setWashFoldWeight(e.target.value);
                      }
                    }}
                    min="0"
                    max="20"
                    step="0.1"
                  />
                  <div className="b-weight-note">Don't worry if unsure, we will weigh it upon pickup. Maximum 20kg.</div>
                  <div className="b-price-guide">₱40 per kg (includes dryer)</div>
                </div>
              </div>
            )}

            {service === "Dry Cleaning" && (
              <div className="b-form-block">
                <div className="b-section-label">Select Garment type:</div>
                <div className="b-garment-select">
                  {Object.entries(GARMENTS).map(([garment, price]) => (
                    <div key={garment} className="b-garment-row">
                      <span className="b-garment-name">{garment}</span>
                      <span className="b-garment-price">₱{price}</span>
                      <div className="b-qty-controls">
                        <button
                          className="b-qty-btn"
                          onClick={() => updateGarmentQty(garment, garments[garment] - 1)}
                        >
                          −
                        </button>
                        <div className="b-qty-display">{garments[garment]}</div>
                        <button
                          className="b-qty-btn"
                          onClick={() => updateGarmentQty(garment, garments[garment] + 1)}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {service === "Bedding" && (
              <div className="b-form-block">
                <div className="b-bedding-description">
                  Bulky items washed separately with heavy-duty care (includes dryer)
                </div>
                <div className="b-bedding-label">Select Bedding Items:</div>
                <div>
                  {Object.entries(BEDDING_ITEMS).map(([item, price]) => (
                    <div key={item} className="b-bedding-item-row">
                      <span className="b-bedding-item-name">{item}</span>
                      <span className="b-bedding-item-price">₱{price}</span>
                      <div className="b-bedding-qty-controls">
                        <button
                          className="b-qty-btn"
                          onClick={() => updateBeddingItemQty(item, beddingItems[item] - 1)}
                        >
                          −
                        </button>
                        <div className="b-qty-display" style={{width: "35px"}}>{beddingItems[item]}</div>
                        <button
                          className="b-qty-btn"
                          onClick={() => updateBeddingItemQty(item, beddingItems[item] + 1)}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* PICKUP / DELIVERY */}
            <div className="b-form-block">
              <div className="b-section-label">Pickup / Delivery</div>
              <div className="b-pickup-row">
                <label className="b-radio-label">
                  <input
                    type="radio"
                    name="delivery"
                    checked={delivery === "pickup"}
                    onChange={() => setDelivery("pickup")}
                  />
                  Pickup Myself
                </label>
                <label className="b-radio-label">
                  <input
                    type="radio"
                    name="delivery"
                    checked={delivery === "delivery"}
                    onChange={() => setDelivery("delivery")}
                  />
                  Delivery Service
                </label>
              </div>

              {/* PICKUP INFO CARD */}
              {delivery === "pickup" && (
                <div className="b-pickup-info-card">
                  <h4>📍 Pickup Information</h4>
                  <div className="b-pickup-info-item">
                    <span className="b-pickup-info-label">Address:</span>
                    <span className="b-pickup-info-value">045 Arellano St., Dagupan City</span>
                  </div>
                  <div className="b-pickup-info-item">
                    <span className="b-pickup-info-label">Hours:</span>
                    <span className="b-pickup-info-value">Monday - Sunday, 7:00 AM - 7:00 PM</span>
                  </div>
                  <div className="b-pickup-info-note">
                    ⚠️ Please remember to bring your booking reference when picking up your laundry.
                  </div>
                </div>
              )}

              {delivery === "delivery" && !editDeliveryDetails && (
                <div className="b-pickup-info-card">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
                    <h4>📍 Delivery Address</h4>
                    <button
                      onClick={() => {
                        setEditDeliveryDetails(true);
                        setTempDeliveryAddress(pickupAddress || userData.address || "");
                        setTempDeliveryPhone(userData.phone || "");
                      }}
                      style={{
                        padding: "6px 12px",
                        border: "1px solid #ccc",
                        borderRadius: "4px",
                        background: "#fff",
                        cursor: "pointer",
                        fontSize: "0.8rem",
                        color: "#0a0a0a",
                      }}
                    >
                      ✏️ Edit
                    </button>
                  </div>
                  <div className="b-pickup-info-item">
                    <span className="b-pickup-info-label">Address:</span>
                    <span className="b-pickup-info-value">{pickupAddress || userData.address || "Not provided"}</span>
                  </div>
                  <div className="b-pickup-info-item">
                    <span className="b-pickup-info-label">Phone:</span>
                    <span className="b-pickup-info-value">{userData.phone || "Not provided"}</span>
                  </div>
                  <div className="b-pickup-info-item" style={{ marginTop: "12px" }}>
                    <span className="b-pickup-info-label">Date:</span>
                    <span className="b-pickup-info-value">{pickupDate ? new Date(pickupDate).toLocaleDateString() : "Today"}</span>
                  </div>
                  <div className="b-pickup-details" style={{ marginTop: "12px", paddingTop: "12px", borderTop: "1px solid #ddd" }}>
                    <div className="b-pickup-detail-row">
                      <label className="b-pickup-detail-label">⏰ Delivery Time</label>
                      <select
                        className="b-time-select"
                        value={pickupTime}
                        onChange={(e) => setPickupTime(e.target.value)}
                      >
                        <option value="">Select a time</option>
                        {DELIVERY_TIME_SLOTS.map((slot) => (
                          <option key={slot.value} value={slot.value}>
                            {slot.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {delivery === "delivery" && editDeliveryDetails && (
                <div className="b-pickup-details">
                  <div className="b-pickup-detail-row">
                    <label className="b-pickup-detail-label">📍 Address</label>
                    <input
                      type="text"
                      className="b-pickup-detail-input"
                      placeholder="Enter delivery address"
                      value={tempDeliveryAddress}
                      onChange={(e) => setTempDeliveryAddress(e.target.value)}
                    />
                  </div>
                  <div className="b-pickup-detail-row">
                    <label className="b-pickup-detail-label">📞 Phone</label>
                    <input
                      type="text"
                      className="b-pickup-detail-input"
                      placeholder="Enter phone number"
                      value={tempDeliveryPhone}
                      onChange={(e) => setTempDeliveryPhone(e.target.value)}
                    />
                  </div>
                  <button
                    onClick={() => {
                      setPickupAddress(tempDeliveryAddress);
                      setUserData((prev) => ({...prev, phone: tempDeliveryPhone}));
                      setEditDeliveryDetails(false);
                    }}
                    style={{
                      padding: "6px 12px",
                      border: "none",
                      borderRadius: "4px",
                      background: "#0a0a0a",
                      color: "#fff",
                      cursor: "pointer",
                      fontSize: "0.8rem",
                      alignSelf: "flex-end",
                      marginBottom: "6px",
                    }}
                  >
                    Save
                  </button>
                </div>
              )}
            </div>

            {/* FABRIC CONDITIONER - FOR WASH & FOLD ONLY */}
            {service === "Wash & Fold" && (
              <div className="b-form-block">
                <div className="b-section-label">Fabric Conditioner (Optional)</div>
                <div className="b-fabric-options">
                  {FABRICS.map((f) => (
                    <button
                      key={f}
                      className={`b-fabric-btn${fabric === f ? " active" : ""}`}
                      onClick={() => setFabric(f)}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* EXTRAS - CONDITIONAL BASED ON SERVICE */}
            {service === "Wash & Fold" && (
              <div className="b-form-block">
                <div className="b-section-label">Extras (Optional)</div>
                {Object.entries(WASH_FOLD_EXTRAS).map(([extra, price]) => (
                  <label key={extra} className="b-extra-check">
                    <input
                      type="checkbox"
                      checked={extras.includes(extra)}
                      onChange={() => toggleExtra(extra)}
                    />
                    {extra} (+₱{price})
                  </label>
                ))}
              </div>
            )}

            {service === "Dry Cleaning" && (
              <div className="b-form-block">
                <div className="b-section-label">Extras:</div>
                {DRY_CLEANING_EXTRAS.map((extra) => (
                  <label key={extra} className="b-extra-check">
                    <input
                      type="checkbox"
                      checked={dryCleaningExtras.includes(extra)}
                      onChange={() => toggleDryCleaningExtra(extra)}
                    />
                    {extra} (30₱ per item)
                  </label>
                ))}
              </div>
            )}

            {service === "Bedding" && (
              <div className="b-form-block">
                <div className="b-section-label">Extras (Optional)</div>
                {Object.entries(BEDDING_EXTRAS).map(([extra, price]) => (
                  <label key={extra} className="b-extra-check">
                    <input
                      type="checkbox"
                      checked={beddingExtras.includes(extra)}
                      onChange={() => toggleBeddingExtra(extra)}
                    />
                    {extra} (₱{price} per kg)
                  </label>
                ))}
              </div>
            )}

            {/* NOTES */}
            <div className="b-form-block">
              <div className="b-section-label">Additional Notes</div>
              <div className="b-notes-row">
                <input
                  className="b-notes-input"
                  type="text"
                  placeholder="Any special instructions?"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>
            </div>

          </div>

          {/* RIGHT: ORDER SUMMARY */}
          <div className="b-summary-area">
            <div className="b-order-summary">
              <h3>Order Summary</h3>
              
              {service === "Wash & Fold" && (
                <>
                  <div className="b-summary-row"><span>Service:</span><span>{service}</span></div>
                  <div className="b-summary-row"><span>Detergent:</span><span>{detergent}</span></div>
                  <div className="b-summary-row"><span>Fabric Conditioner:</span><span>{fabric}</span></div>
                  <div className="b-summary-row"><span>Weight:</span><span>{washFoldWeight || 0} kg</span></div>
                  {extras.length > 0 && (
                    <>
                      <hr className="b-summary-divider" />
                      <div className="b-extras-label">Extras</div>
                      {extras.map((extra) => (
                        <div key={extra} className="b-summary-row">
                          <span>{extra}</span>
                          <span>+₱{WASH_FOLD_EXTRAS[extra]}</span>
                        </div>
                      ))}
                    </>
                  )}
                </>
              )}

              {service === "Dry Cleaning" && (
                <>
                  <div className="b-summary-row"><span>Service:</span><span>{service}</span></div>
                  <hr className="b-summary-divider" />
                  <div className="b-extras-label">Items</div>
                  {Object.entries(garments).map(([garment, qty]) => (
                    qty > 0 && (
                      <div key={garment} className="b-summary-row">
                        <span>{garment} x{qty}</span>
                        <span>₱{GARMENTS[garment] * qty}</span>
                      </div>
                    )
                  ))}
                  <hr className="b-summary-divider" />
                  <div className="b-extras-label">Extras</div>
                  {DRY_CLEANING_EXTRAS.map((extra) => (
                    <label key={extra} className="b-extra-check">
                      <input
                        type="checkbox"
                        checked={dryCleaningExtras.includes(extra)}
                        onChange={() => toggleDryCleaningExtra(extra)}
                      />
                      {extra}
                    </label>
                  ))}
                </>
              )}

              {service === "Bedding" && (
                <>
                  <div className="b-summary-row"><span>Service:</span><span>{service}</span></div>
                  <hr className="b-summary-divider" />
                  <div className="b-extras-label">Items</div>
                  {Object.entries(beddingItems).map(([item, qty]) => (
                    qty > 0 && (
                      <div key={item} className="b-summary-row">
                        <span>{item} x{qty}</span>
                        <span>₱{BEDDING_ITEMS[item] * qty}</span>
                      </div>
                    )
                  ))}
                  {beddingExtras.length > 0 && (
                    <>
                      <hr className="b-summary-divider" />
                      <div className="b-extras-label">Extras</div>
                      {beddingExtras.map((extra) => (
                        <div key={extra} className="b-summary-row">
                          <span>{extra}</span>
                          <span>₱{BEDDING_EXTRAS[extra]}</span>
                        </div>
                      ))}
                    </>
                  )}
                </>
              )}
              
              <hr className="b-summary-divider" />
              <div className="b-total-row">
                <span>Estimated Cost</span>
                <span>
                  {service === "Wash & Fold"
                    ? `₱${(washFoldWeight ? parseInt(washFoldWeight) * 40 : 0) + calculateWashFoldExtrasTotal()}.00`
                    : service === "Dry Cleaning"
                    ? `₱${calculateDryCleaningTotal()}.00`
                    : service === "Bedding"
                    ? `₱${calculateBeddingTotal()}.00`
                    : "0.00"}
                </span>
              </div>
              <button className="b-btn-confirm" onClick={handleConfirmBooking} style={{ width: "100%", marginTop: "20px" }}>
                Confirm Booking
              </button>
            </div>
          </div>

        </div>
      </div>

      {showConfirmation && (
        <div className="b-modal-overlay">
          <div className="b-modal-card">
            <h2>Thank you for booking!</h2>
            <p>Your laundry booking has been confirmed. We will contact you shortly with details.</p>
            <button className="b-modal-btn" onClick={() => setShowConfirmation(false)}>
              OK
            </button>
          </div>
        </div>
      )}

      {toast && (
        <Toast notification={toast} onClose={() => setToast(null)} />
      )}
    </>
  );
}

function Toast({ notification, onClose }) {
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    if (!notification) return;

    const timer = setTimeout(() => {
      setIsExiting(true);
      setTimeout(onClose, 300);
    }, notification.duration || 5000);

    return () => clearTimeout(timer);
  }, [notification, onClose]);

  return (
    <div className={`b-toast ${isExiting ? 'exiting' : ''}`}>
      <div className="b-toast-icon">✓</div>
      <div className="b-toast-content">
        <div className="b-toast-title">{notification.message}</div>
        {notification.orderNumber && (
          <div className="b-toast-order">Order ID: {notification.orderNumber}</div>
        )}
      </div>
    </div>
  );
}