/**
 * Validation and authentication utilities for ZLaundry
 */

/**
 * Validates a name field (First name, Last name)
 * - Any length (as long as not empty)
 * - No special characters (except spaces)
 * - No emojis
 * - Allows letters from various languages
 */
export function validateName(value) {
  if (!value || value.trim().length === 0) {
    return { valid: false, message: "Name is required." };
  }

  // Regex: Allow letters (including unicode), spaces, hyphens, apostrophes
  // Reject special characters and emojis
  const allowedPattern = /^[a-zA-Z\u00C0-\u017F\u0100-\u017F\s\-']+$/;
  
  if (!allowedPattern.test(value)) {
    return { 
      valid: false, 
      message: "Name cannot contain special characters or emojis." 
    };
  }

  // Emoji detection: Check for common emoji Unicode ranges
  const emojiRegex = /[\u{1F300}-\u{1F9FF}]|[\u{2E80}-\u{9FFF}]|[\u{1F000}-\u{1F02F}]|[\u{2600}-\u{2B55}]|[\u{200D}]|[\u{FE0F}]/gu;
  
  if (emojiRegex.test(value)) {
    return { valid: false, message: "Name cannot contain emojis." };
  }

  return { valid: true, message: "" };
}

/**
 * Calculates password strength on a scale from Weak to Strong
 * Criteria:
 * - Length >= 8 characters
 * - Contains lowercase letters
 * - Contains uppercase letters
 * - Contains numbers
 * - Contains special characters
 */
export function getPasswordStrength(password) {
  if (!password) {
    return {
      strength: "Weak",
      score: 0,
      feedback: "Enter a password",
      color: "#d32f2f" // red
    };
  }

  let score = 0;
  const feedback = [];

  // Check length
  if (password.length >= 8) {
    score++;
  } else {
    feedback.push(`${password.length}/8 characters`);
  }

  // Check lowercase
  if (/[a-z]/.test(password)) {
    score++;
  } else {
    feedback.push("Add lowercase letters");
  }

  // Check uppercase
  if (/[A-Z]/.test(password)) {
    score++;
  } else {
    feedback.push("Add uppercase letters");
  }

  // Check numbers
  if (/[0-9]/.test(password)) {
    score++;
  } else {
    feedback.push("Add numbers");
  }

  // Check special characters
  if (/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
    score++;
  } else {
    feedback.push("Add special characters (optional)");
  }

  // Determine strength
  let strength = "Weak";
  let color = "#d32f2f"; // red

  if (score <= 1) {
    strength = "Weak";
    color = "#d32f2f";
  } else if (score === 2 || score === 3) {
    strength = "Medium";
    color = "#f57c00";
  } else if (score >= 4) {
    strength = "Strong";
    color = "#388e3c";
  }

  return {
    strength,
    score,
    feedback: feedback.length > 0 ? feedback.slice(0, 1).join(", ") : "Strong password",
    color
  };
}

/**
 * localStorage Management for Remember Me functionality
 */

const STORAGE_KEY = "zlaundry_login_credentials";
const ENCRYPTION_KEY = "zlaundry_secure"; // In production, use proper encryption

/**
 * Simple encryption for credentials (NOT production-grade)
 * For real security, use a proper library like crypto-js
 */
function simpleEncrypt(text) {
  return btoa(text); // Base64 encode
}

function simpleDecrypt(encoded) {
  try {
    return atob(encoded); // Base64 decode
  } catch {
    return null;
  }
}

/**
 * Save login credentials to localStorage if Remember Me is checked
 */
export function saveLoginCredentials(email, password, rememberMe) {
  if (!rememberMe) {
    clearStoredCredentials();
    return;
  }

  try {
    const credentials = {
      email,
      password: simpleEncrypt(password),
      timestamp: Date.now()
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(credentials));
  } catch (err) {
    console.warn("Failed to save credentials:", err);
  }
}

/**
 * Retrieve stored login credentials from localStorage
 * Returns { email, password } or null if not found or invalid
 */
export function getStoredCredentials() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return null;

    const { email, password: encrypted } = JSON.parse(stored);
    const decrypted = simpleDecrypt(encrypted);

    if (!decrypted) return null;

    return { email, password: decrypted };
  } catch (err) {
    console.warn("Failed to retrieve credentials:", err);
    return null;
  }
}

/**
 * Clear stored credentials from localStorage
 */
export function clearStoredCredentials() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (err) {
    console.warn("Failed to clear credentials:", err);
  }
}

/**
 * Check if credentials are stored (for Remember Me checkbox state)
 */
export function hasStoredCredentials() {
  try {
    return localStorage.getItem(STORAGE_KEY) !== null;
  } catch {
    return false;
  }
}
