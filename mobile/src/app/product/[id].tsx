import { useEffect, useState } from "react";
import {
  View, Text, Image, TouchableOpacity, StyleSheet,
  ActivityIndicator, ScrollView, Alert,
} from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import { doc, getDoc, db } from "../../lib/firebase";
import { useStore } from "../../lib/store";
import type { Product } from "../../lib/types";

export default function ProductScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [qty, setQty] = useState(1);
  const { profile, addToCart } = useStore();
  const isDealer = profile?.role === "Dealer";

  useEffect(() => {
    getDoc(doc(db, "products", id)).then((snap) => {
      if (snap.exists()) setProduct({ id: snap.id, ...snap.data() } as Product);
    });
  }, [id]);

  if (!product) {
    return <View style={styles.center}><ActivityIndicator size="large" color="#0e7c66" /></View>;
  }

  const price = isDealer ? product.wholesalePrice : product.retailPrice;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: "#fff" }}>
      <Image source={{ uri: product.imageUrl }} style={styles.hero} resizeMode="cover" />
      <View style={styles.body}>
        <Text style={styles.cat}>{product.category}</Text>
        <Text style={styles.name}>{product.name}</Text>
        <Text style={styles.desc}>{product.description}</Text>

        <View style={styles.priceRow}>
          <Text style={styles.price}>₹{price}</Text>
          {isDealer && <Text style={styles.mrp}>MRP ₹{product.retailPrice} (wholesale)</Text>}
        </View>
        <Text style={styles.stock}>In stock: {product.stock} units</Text>

        <View style={styles.qtyRow}>
          <Text style={styles.qtyLabel}>Quantity</Text>
          <View style={styles.stepper}>
            <TouchableOpacity style={styles.stepBtn} onPress={() => setQty(Math.max(1, qty - 1))}>
              <Text style={styles.stepText}>−</Text>
            </TouchableOpacity>
            <Text style={styles.qtyNum}>{qty}</Text>
            <TouchableOpacity style={styles.stepBtn} onPress={() => setQty(qty + 1)}>
              <Text style={styles.stepText}>+</Text>
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => {
            addToCart(product, isDealer ? Math.max(qty, 5) : qty);
            Alert.alert("Added", `${product.name} added to cart`);
            router.back();
          }}
        >
          <Text style={styles.addBtnText}>Add to Cart • ₹{price * (isDealer ? Math.max(qty, 5) : qty)}</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  hero: { width: "100%", height: 280, backgroundColor: "#eef1f5" },
  body: { padding: 20 },
  cat: { fontSize: 11, color: "#0e7c66", fontWeight: "800", textTransform: "uppercase" },
  name: { fontSize: 22, fontWeight: "800", color: "#1a2233", marginTop: 4 },
  desc: { color: "#6b7280", marginTop: 8, lineHeight: 20 },
  priceRow: { flexDirection: "row", alignItems: "baseline", gap: 10, marginTop: 16 },
  price: { fontSize: 26, fontWeight: "800", color: "#0e7c66" },
  mrp: { color: "#9ca3af", textDecorationLine: "line-through", fontSize: 14 },
  stock: { color: "#374151", marginTop: 6, fontSize: 13 },
  qtyRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 20 },
  qtyLabel: { fontWeight: "700", color: "#374151" },
  stepper: { flexDirection: "row", alignItems: "center", gap: 14 },
  stepBtn: {
    width: 36, height: 36, borderRadius: 10, backgroundColor: "#e6f4f0",
    alignItems: "center", justifyContent: "center",
  },
  stepText: { fontSize: 20, fontWeight: "700", color: "#0e7c66" },
  qtyNum: { fontSize: 18, fontWeight: "800", minWidth: 24, textAlign: "center" },
  addBtn: { backgroundColor: "#0e7c66", borderRadius: 12, padding: 16, alignItems: "center", marginTop: 26 },
  addBtnText: { color: "#fff", fontWeight: "800", fontSize: 16 },
});
