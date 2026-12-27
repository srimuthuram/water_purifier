import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { onAuthStateChanged, User } from "firebase/auth";
import { doc, getDoc, setDoc, serverTimestamp, getDocs, collection } from "firebase/firestore";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { auth, db, COLLECTIONS } from "./firebase";
import type { CartItem, Product, UserProfile } from "./types";

const CART_KEY = "califnco_cart_v1";

interface Store {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  cart: CartItem[];
  products: Product[];
  productsLoading: boolean;
  addToCart: (p: Product, qty?: number) => void;
  removeFromCart: (productId: string) => void;
  setQty: (productId: string, qty: number) => void;
  clearCart: () => void;
  cartTotal: number;
  cartCount: number;
  refreshProfile: () => Promise<void>;
}

const Ctx = createContext<Store | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [productsLoading, setProductsLoading] = useState(true);

  // Load cart from storage on mount
  useEffect(() => {
    AsyncStorage.getItem(CART_KEY).then((raw) => {
      if (raw) {
        try {
          setCart(JSON.parse(raw));
        } catch { /* ignore corrupt cart */ }
      }
    });
  }, []);

  // Persist cart on change
  useEffect(() => {
    AsyncStorage.setItem(CART_KEY, JSON.stringify(cart));
  }, [cart]);

  // Load products once on mount
  useEffect(() => {
    getDocs(collection(db, "products")).then((snap) => {
      const list = snap.docs
        .map((d) => ({ id: d.id, ...d.data() } as Product))
        .filter((p) => p.active);
      setProducts(list);
      setProductsLoading(false);
    });
  }, []);

  // Load cart from storage on mount
  useEffect(() => {
    AsyncStorage.getItem(CART_KEY).then((raw) => {
      if (raw) {
        try {
          setCart(JSON.parse(raw));
        } catch { /* ignore corrupt cart */ }
      }
    });
  }, []);

  // Persist cart on change
  useEffect(() => {
    AsyncStorage.setItem(CART_KEY, JSON.stringify(cart));
  }, [cart]);

  // Auth state + profile fetch
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        const snap = await getDoc(doc(db, COLLECTIONS.USERS, u.uid));
        setProfile(snap.exists() ? ({ uid: u.uid, ...snap.data() } as UserProfile) : null);
      } else {
        setProfile(null);
      }
      setLoading(false);
    });
    return unsub;
  }, []);

  async function refreshProfile() {
    if (!user) return;
    const snap = await getDoc(doc(db, COLLECTIONS.USERS, user.uid));
    if (snap.exists()) setProfile({ uid: user.uid, ...snap.data() } as UserProfile);
  }

  function addToCart(p: Product, qty = 1) {
    setCart((prev) => {
      const found = prev.find((i) => i.product.id === p.id);
      if (found) {
        return prev.map((i) =>
          i.product.id === p.id ? { ...i, quantity: i.quantity + qty } : i
        );
      }
      return [...prev, { product: p, quantity: qty }];
    });
  }

  function removeFromCart(productId: string) {
    setCart((prev) => prev.filter((i) => i.product.id !== productId));
  }

  function setQty(productId: string, qty: number) {
    if (qty <= 0) return removeFromCart(productId);
    setCart((prev) =>
      prev.map((i) => (i.product.id === productId ? { ...i, quantity: qty } : i))
    );
  }

  function clearCart() {
    setCart([]);
  }

  // Dealers pay wholesalePrice; customers pay retailPrice
  const isDealer = profile?.role === "Dealer";
  const cartTotal = useMemo(
    () =>
      cart.reduce(
        (sum, i) => sum + (isDealer ? i.product.wholesalePrice : i.product.retailPrice) * i.quantity,
        0
      ),
    [cart, isDealer]
  );
  const cartCount = useMemo(() => cart.reduce((s, i) => s + i.quantity, 0), [cart]);

  const value: Store = {
    user, profile, loading, cart, products, productsLoading,
    addToCart, removeFromCart, setQty, clearCart,
    cartTotal, cartCount, refreshProfile,
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useStore must be used inside AppProvider");
  return ctx;
}

// ---- Auth helpers ----

export async function signUp(name: string, email: string, password: string, role: "Customer" | "Dealer", extra?: { businessName?: string; phone?: string }) {
  const { createUserWithEmailAndPassword } = await import("firebase/auth");
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  const userData: any = {
    name, email, phone: extra?.phone || "",
    role,
    businessName: extra?.businessName || "",
    createdAt: serverTimestamp()
  };
  if (role === "Dealer") {
    userData.dealerStatus = "Pending";
  }
  await setDoc(doc(db, COLLECTIONS.USERS, cred.user.uid), userData);
  return cred.user;
}

export async function signIn(email: string, password: string) {
  const { signInWithEmailAndPassword } = await import("firebase/auth");
  return signInWithEmailAndPassword(auth, email, password);
}

export async function signOutUser() {
  const { signOut } = await import("firebase/auth");
  await signOut(auth);
}
