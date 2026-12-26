// Shared constants for the Califnco Water Purifier project.
// Firebase config lives in env vars, NOT here:
//   - admin/.env        → VITE_FIREBASE_*
//   - mobile/.env       → EXPO_PUBLIC_FIREBASE_*
// Never commit real keys or service account JSON files.

// Firestore collections used across app + admin panel
export const COLLECTIONS = {
  USERS: "users",
  PRODUCTS: "products",
  ORDERS: "orders",
  SERVICE_REQUESTS: "service_requests",
  CARTS: "carts",
  NOTIFICATIONS: "notifications"
};

// User roles
export const ROLES = {
  CUSTOMER: "Customer",
  DEALER: "Dealer",
  ADMIN: "Admin"
};

// Order lifecycle
export const ORDER_STATUS = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  DISPATCHED: "Dispatched",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled"
};

// Dealer approval
export const DEALER_STATUS = {
  PENDING: "Pending",
  APPROVED: "Approved",
  REJECTED: "Rejected"
};
