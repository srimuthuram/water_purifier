import { useState } from "react";
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, Alert, ActivityIndicator,
} from "react-native";
import * as Location from "expo-location";
import emailjs from "@emailjs/browser";
import { router } from "expo-router";
import { addDoc, collection, serverTimestamp, doc, updateDoc, db } from "../lib/firebase";
import { useStore } from "../lib/store";
import type { OrderItem } from "../lib/types";

type PayMethod = "razorpay" | "cod";

export default function CheckoutScreen() {
  const { user, profile, cart, cartTotal, clearCart, refreshProfile } = useStore();
  const [address, setAddress] = useState(profile?.address || "");
  const [method, setMethod] = useState<PayMethod>("cod");
  const [busy, setBusy] = useState(false);
  const [locationBusy, setLocationBusy] = useState(false);

  const isDealer = profile?.role === "Dealer";

  async function getCurrentLocation() {
    setLocationBusy(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      console.log("Location permission status:", status);
      if (status !== "granted") {
        Alert.alert("Permission denied", `Location permission status: ${status}. Please enable location in phone settings.`);
        setLocationBusy(false);
        return;
      }
      const loc = await Location.getCurrentPositionAsync({ accuracy: 5 });
      const { latitude, longitude } = loc.coords;
      console.log("Location:", latitude, longitude);
      
      // Try to get address from OpenStreetMap
      try {
        const response = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
        );
        const text = await response.text();
        console.log("OSM response:", text);
        
        if (response.ok) {
          const data = JSON.parse(text);
          console.log("Address data:", data);
          if (data.address) {
            const addr = data.address.road
              ? `${data.address.road}, ${data.address.city || data.address.town || data.address.village}`
              : data.address.city || data.address.town || data.address.village || `${latitude}, ${longitude}`;
            setAddress(addr);
            setLocationBusy(false);
            return;
          }
        }
      } catch (osmErr) {
        console.error("OSM API error:", osmErr);
      }
      
      // Fallback: use coordinates directly
      const coordAddr = `Location: ${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
      setAddress(coordAddr);
      Alert.alert("Location captured", `Using coordinates: ${coordAddr}`);
    } catch (err: any) {
      console.error("Location error:", err);
      Alert.alert("Error", `Failed to get location: ${err.message}`);
    } finally {
      setLocationBusy(false);
    }
  }

  async function placeOrder(paymentStatus: "Paid" | "Pending") {
    const items: OrderItem[] = cart.map((i) => ({
      productId: i.product.id,
      name: i.product.name,
      price: isDealer ? i.product.wholesalePrice : i.product.retailPrice,
      quantity: i.quantity,
    }));

    const orderRef = await addDoc(collection(db, "orders"), {
      userId: user?.uid,
      customerName: profile?.name || "Customer",
      customerPhone: profile?.phone || "",
      role: profile?.role || "Customer",
      items,
      total: cartTotal,
      address: address.trim(),
      paymentMethod: method === "razorpay" ? "Razorpay (Test)" : "Cash on Delivery",
      paymentStatus,
      orderStatus: "Pending",
      createdAt: serverTimestamp(),
    });

    // Save address back to profile
    if (user && address.trim()) {
      await updateDoc(doc(db, "users", user.uid), { address: address.trim() });
      refreshProfile();
    }

    // Send email notification
    try {
      const publicKey = process.env.EXPO_PUBLIC_EMAILJS_PUBLIC_KEY;
      const serviceId = process.env.EXPO_PUBLIC_EMAILJS_SERVICE_ID;
      const templateId = process.env.EXPO_PUBLIC_EMAILJS_TEMPLATE_ID;

      const recipientEmail = profile?.email || user?.email;
      if (publicKey && serviceId && templateId && recipientEmail) {
        emailjs.init(publicKey);
        await emailjs.send(serviceId, templateId, {
          to_email: recipientEmail,
          customer_name: profile?.name || "Customer",
          total: cartTotal,
          address: address.trim(),
          payment_method: method === "razorpay" ? "Razorpay (Test)" : "Cash on Delivery",
        });
      }
    } catch (err: any) {
      console.error("Email send error:", err);
      // Don't fail the order if email fails
    }

    return orderRef.id;
  }

  async function handleCheckout() {
    if (!address.trim()) {
      Alert.alert("Address required", "Please enter your delivery address.");
      return;
    }
    if (cart.length === 0) return;

    setBusy(true);
    try {
      if (method === "cod") {
        await placeOrder("Pending");
        clearCart();
        Alert.alert("Order Placed!", "Your order has been placed. Pay on delivery.", [
          { text: "OK", onPress: () => router.replace("/(tabs)/orders") },
        ]);
        return;
      }

      // Razorpay TEST MODE — real integration needs rzp_test keys + SDK.
      // For the demo we simulate a successful test payment, then write the order.
      Alert.alert(
        "Razorpay Test Payment",
        `Pay ₹${cartTotal} via Razorpay test mode?\n\n(This demo simulates a successful test transaction.)`,
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Pay Now", onPress: async () => {
              setBusy(true);
              try {
                await placeOrder("Paid");
                clearCart();
                Alert.alert("Payment Successful!", "Order confirmed. Track it in Orders.", [
                  { text: "OK", onPress: () => router.replace("/(tabs)/orders") },
                ]);
              } catch (e: any) {
                Alert.alert("Error", e.message);
              } finally {
                setBusy(false);
              }
            },
          },
        ]
      );
    } catch (e: any) {
      Alert.alert("Error", e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: "#f6faf8" }} contentContainerStyle={{ padding: 16 }}>
      <Text style={styles.h}>Delivery Address</Text>
      <TextInput
        style={[styles.input, { height: 90 }]}
        multiline
        placeholder="House no, street, area, city, pincode"
        value={address}
        onChangeText={setAddress}
      />
      <TouchableOpacity
        style={styles.locBtn}
        onPress={getCurrentLocation}
        disabled={locationBusy}
      >
        {locationBusy ? (
          <ActivityIndicator color="#0e7c66" />
        ) : (
          <Text style={styles.locBtnText}>📍 Use my current location</Text>
        )}
      </TouchableOpacity>

      <Text style={styles.h}>Payment Method</Text>
      {([
        { key: "razorpay" as PayMethod, label: "💳 Razorpay (Test Mode)", sub: "UPI / Card / NetBanking — test keys" },
        { key: "cod" as PayMethod, label: "💵 Cash on Delivery", sub: "Pay when order arrives" },
      ]).map((m) => (
        <TouchableOpacity
          key={m.key}
          style={[styles.payCard, method === m.key && styles.payCardActive]}
          onPress={() => setMethod(m.key)}
        >
          <Text style={styles.payLabel}>{m.label}</Text>
          <Text style={styles.paySub}>{m.sub}</Text>
        </TouchableOpacity>
      ))}

      <View style={styles.summary}>
        <Text style={styles.sumTitle}>Order Summary ({cart.length} items)</Text>
        {cart.map((i) => (
          <View key={i.product.id} style={styles.sumRow}>
            <Text style={styles.sumName} numberOfLines={1}>{i.product.name} ×{i.quantity}</Text>
            <Text style={styles.sumPrice}>₹{(isDealer ? i.product.wholesalePrice : i.product.retailPrice) * i.quantity}</Text>
          </View>
        ))}
        <View style={[styles.sumRow, { borderTopWidth: 1, borderTopColor: "#e3e7ee", paddingTop: 10, marginTop: 6 }]}>
          <Text style={styles.grand}>Total</Text>
          <Text style={styles.grandPrice}>₹{cartTotal}</Text>
        </View>
      </View>

      <TouchableOpacity style={styles.payBtn} onPress={handleCheckout} disabled={busy}>
        {busy ? <ActivityIndicator color="#fff" /> : (
          <Text style={styles.payBtnText}>Place Order • ₹{cartTotal}</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  h: { fontSize: 17, fontWeight: "800", color: "#1a2233", marginTop: 18, marginBottom: 10 },
  input: {
    backgroundColor: "#fff", borderWidth: 1, borderColor: "#d7dce3",
    borderRadius: 10, padding: 13, fontSize: 15, textAlignVertical: "top",
  },
  locBtn: {
    backgroundColor: "#e8f5f0", borderRadius: 10, padding: 12,
    alignItems: "center", marginTop: 8, borderWidth: 1, borderColor: "#0e7c66",
  },
  locBtnText: { color: "#0e7c66", fontWeight: "700", fontSize: 14 },
  payCard: {
    backgroundColor: "#fff", borderRadius: 12, padding: 14, marginBottom: 10,
    borderWidth: 2, borderColor: "transparent",
  },
  payCardActive: { borderColor: "#0e7c66", backgroundColor: "#f0faf7" },
  payLabel: { fontWeight: "700", fontSize: 15, color: "#1a2233" },
  paySub: { fontSize: 12, color: "#6b7280", marginTop: 2 },
  summary: { backgroundColor: "#fff", borderRadius: 14, padding: 16, marginTop: 10 },
  sumTitle: { fontWeight: "800", marginBottom: 10, color: "#1a2233" },
  sumRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 8 },
  sumName: { flex: 1, fontSize: 13, color: "#374151" },
  sumPrice: { fontWeight: "700", color: "#1a2233" },
  grand: { fontWeight: "800", fontSize: 16 },
  grandPrice: { fontWeight: "800", fontSize: 16, color: "#0e7c66" },
  payBtn: { backgroundColor: "#0e7c66", borderRadius: 12, padding: 16, alignItems: "center", marginTop: 18, marginBottom: 30 },
  payBtnText: { color: "#fff", fontWeight: "800", fontSize: 16 },
});
