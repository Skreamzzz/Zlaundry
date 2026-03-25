import { createUserWithEmailAndPassword, deleteUser } from "firebase/auth";
import { setDoc, doc, collection, addDoc, getDocs } from "firebase/firestore";
import { auth, db } from "./firebase";

const dummyUsers = [
  {
    email: "user@example.com",
    password: "password123",
    firstName: "John",
    lastName: "Customer",
    mobile: "9171234567",
    role: "user",
  },
  {
    email: "staff@example.com",
    password: "password123",
    firstName: "Maria",
    lastName: "Staff",
    mobile: "9175551234",
    role: "staff",
  },
  {
    email: "admin@example.com",
    password: "admin123",
    firstName: "Admin",
    lastName: "User",
    mobile: "9170000000",
    role: "admin",
  },
];

const dummyBookings = [
  {
    service: "Wash & Fold",
    weight: 5,
    detergent: "Tide",
    fabric: "None",
    totalCost: 200,
    status: "Completed",
    date: new Date("2026-03-01"),
    pickupAddress: "123 Main St, Manila",
  },
  {
    service: "Dry Cleaning",
    garments: {
      "Suit": 1,
      "Dress": 1,
    },
    totalCost: 430,
    status: "In Progress",
    date: new Date("2026-03-05"),
    pickupAddress: "456 Oak Ave, Quezon City",
  },
  {
    service: "Delicates",
    weight: 2,
    detergent: "Baby-safe",
    totalCost: 120,
    status: "Ready for Pickup",
    date: new Date("2026-03-06"),
    pickupAddress: "789 Pine Rd, Makati",
  },
];

const dummyMachines = [
  { id: "WM-001", name: "Washer Premium 1", type: "Washer", status: "Available", capacity: "8kg", lastService: "2026-02-15", createdAt: new Date() },
  { id: "WM-002", name: "Washer Premium 2", type: "Washer", status: "In Use", capacity: "8kg", lastService: "2026-02-20", createdAt: new Date() },
  { id: "WM-003", name: "Washer Standard 1", type: "Washer", status: "Available", capacity: "6kg", lastService: "2026-02-10", createdAt: new Date() },
  { id: "WM-004", name: "Washer Standard 2", type: "Washer", status: "Maintenance", capacity: "6kg", lastService: "2026-01-30", createdAt: new Date() },
  { id: "DR-001", name: "Dryer Pro 1", type: "Dryer", status: "Available", capacity: "8kg", lastService: "2026-02-18", createdAt: new Date() },
  { id: "DR-002", name: "Dryer Pro 2", type: "Dryer", status: "Available", capacity: "8kg", lastService: "2026-02-22", createdAt: new Date() },
  { id: "DR-003", name: "Dryer Standard 1", type: "Dryer", status: "In Use", capacity: "5kg", lastService: "2026-02-12", createdAt: new Date() },
  { id: "DR-004", name: "Dryer Standard 2", type: "Dryer", status: "Available", capacity: "5kg", lastService: "2026-02-25", createdAt: new Date() },
];

export async function seedDatabase() {
  console.log("🌱 Starting database seeding...");

  try {
    for (const userData of dummyUsers) {
      try {
        // Create user account
        const userCredential = await createUserWithEmailAndPassword(
          auth,
          userData.email,
          userData.password
        );
        const user = userCredential.user;

        // Create user profile in Firestore
        await setDoc(doc(db, "users", user.uid), {
          firstName: userData.firstName,
          lastName: userData.lastName,
          email: userData.email,
          mobile: userData.mobile,
          role: userData.role,
          createdAt: new Date(),
        });

        console.log(`✅ Created ${userData.role} account: ${userData.email}`);

        // Add dummy bookings for regular user
        if (userData.role === "user") {
          for (const booking of dummyBookings) {
            await addDoc(collection(db, "users", user.uid, "bookings"), {
              ...booking,
              createdAt: new Date(),
              updatedAt: new Date(),
            });
          }
          console.log(`✅ Added 3 dummy bookings for ${userData.email}`);
        }
      } catch (error) {
        if (error.code === "auth/email-already-in-use") {
          console.log(`⚠️  User ${userData.email} already exists`);
        } else {
          throw error;
        }
      }
    }

    // Seed global orders collection for staff dashboard
    const dummyOrders = [
      { name: "Maria Santos", phone: "09171234567", service: "Wash & Fold", detergent: "Surf", estWeight: 5, actualWeight: null, status: "Pending", type: "Delivery", address: "123 Rizal St, Pasig City", date: "Mar 6, 2026", time: "2:00 PM", notes: "", createdAt: new Date() },
      { name: "Juan dela Cruz", phone: "09281234567", service: "Dry Cleaning", detergent: "—", estWeight: null, actualWeight: null, status: "Washing", type: "Delivery", address: "45 Mayon Ave, QC", date: "Mar 7, 2026", time: "10:00 AM", notes: "", createdAt: new Date() },
      { name: "Ana Reyes", phone: "09391234567", service: "Delicates", detergent: "Ariel", estWeight: 3, actualWeight: 3.2, status: "Ready", type: "Pickup", address: "—", date: "Mar 6, 2026", time: "4:00 PM", notes: "Handle with care", createdAt: new Date() },
      { name: "Carlo Mendoza", phone: "09501234567", service: "Bedding", detergent: "Tide", estWeight: 8, actualWeight: null, status: "Pending", type: "Delivery", address: "78 Padre Faura, Manila", date: "Mar 6, 2026", time: "3:00 PM", notes: "", createdAt: new Date() },
      { name: "Liza Gomez", phone: "09611234567", service: "Wash & Fold", detergent: "Pride", estWeight: 4, actualWeight: 4.5, status: "Delivered", type: "Delivery", address: "12 Taft Ave, Manila", date: "Mar 6, 2026", time: "9:00 AM", notes: "", createdAt: new Date() },
      { name: "Paolo Villanueva", phone: "09721234567", service: "Dry Cleaning", detergent: "—", estWeight: null, actualWeight: null, status: "Pending", type: "Pickup", address: "—", date: "Mar 6, 2026", time: "5:00 PM", notes: "Suit + blazer", createdAt: new Date() },
      { name: "Grace Tan", phone: "09831234567", service: "Wash & Fold", detergent: "Breeze", estWeight: 6, actualWeight: 6.1, status: "Ready", type: "Delivery", address: "55 Katipunan Ave, QC", date: "Mar 6, 2026", time: "6:00 PM", notes: "", createdAt: new Date() },
    ];

    try {
      const existingOrders = await getDocs(collection(db, "orders"));
      if (existingOrders.empty) {
        for (const order of dummyOrders) {
          await addDoc(collection(db, "orders"), order);
        }
        console.log(`✅ Added ${dummyOrders.length} orders to Firestore`);
      } else {
        console.log("⚠️  orders collection already has data, skipping order seeding");
      }
    } catch (e) {
      console.log("⚠️  Error seeding orders:", e.message);
    }

    // Seed machines collection
    try {
      const existingMachines = await getDocs(collection(db, "machines"));
      if (existingMachines.empty) {
        for (const machine of dummyMachines) {
          await addDoc(collection(db, "machines"), machine);
        }
        console.log(`✅ Added ${dummyMachines.length} machines to Firestore`);
      } else {
        console.log("⚠️  machines collection already has data, skipping machines seeding");
      }
    } catch (e) {
      console.log("⚠️  Error seeding machines:", e.message);
    }

    console.log("✅ Database seeding completed!");
    console.log("\n📝 Test Credentials:");
    console.log("───────────────────");
    dummyUsers.forEach((user) => {
      console.log(`Email: ${user.email}`);
      console.log(`Password: ${user.password}`);
      console.log("---");
    });
  } catch (error) {
    console.error("❌ Error seeding database:", error.message);
  }
}

// Uncomment below to run seeding on app startup
// seedDatabase();
