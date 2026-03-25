import { useState } from "react";
import { seedDatabase } from "./seedDatabase";

export default function DevUtils() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleSeed = async () => {
    setMessages([]);
    setLoading(true);

    // Capture console logs
    const logs = [];
    const originalLog = console.log;
    const originalError = console.error;

    console.log = (...args) => {
      logs.push(args.join(" "));
      originalLog(...args);
    };

    console.error = (...args) => {
      logs.push("❌ " + args.join(" "));
      originalError(...args);
    };

    try {
      await seedDatabase();
      setMessages(logs);
    } finally {
      console.log = originalLog;
      console.error = originalError;
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: "40px", maxWidth: "600px", margin: "0 auto" }}>
      <h1>🔧 Development Utilities</h1>
      <p style={{ color: "#666", marginBottom: "24px" }}>
        This page is for development only. Remove before production.
      </p>

      <button
        onClick={handleSeed}
        disabled={loading}
        style={{
          padding: "12px 24px",
          fontSize: "1rem",
          fontWeight: "600",
          backgroundColor: "#0a0a0a",
          color: "#fff",
          border: "none",
          borderRadius: "6px",
          cursor: loading ? "not-allowed" : "pointer",
          opacity: loading ? 0.6 : 1,
        }}
      >
        {loading ? "Seeding..." : "Seed Database"}
      </button>

      {messages.length > 0 && (
        <div
          style={{
            marginTop: "24px",
            padding: "16px",
            backgroundColor: "#f5f5f0",
            borderRadius: "6px",
            fontFamily: "monospace",
            fontSize: "0.85rem",
            lineHeight: "1.6",
            maxHeight: "400px",
            overflowY: "auto",
            whiteSpace: "pre-wrap",
            wordBreak: "break-word",
          }}
        >
          {messages.map((msg, i) => (
            <div key={i}>{msg}</div>
          ))}
        </div>
      )}

      <div style={{ marginTop: "32px", padding: "16px", backgroundColor: "#e8f5e9", borderRadius: "6px" }}>
        <h3>Test Accounts:</h3>
        <pre style={{ margin: "8px 0", fontSize: "0.85rem" }}>
{`USER ACCOUNT:
user@example.com
password: password123

STAFF ACCOUNT:
staff@example.com
password: password123

ADMIN ACCOUNT:
admin@example.com
password: admin123`}
        </pre>
      </div>
    </div>
  );
}
