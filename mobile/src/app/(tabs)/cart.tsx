import { View, Text, FlatList, Image, TouchableOpacity, StyleSheet } from "react-native";
import { router } from "expo-router";
import { useStore } from "../../lib/store";

export default function CartScreen() {
  const { cart, setQty, removeFromCart, cartTotal, profile } = useStore();
  const isDealer = profile?.role === "Dealer";

  if (cart.length === 0) {
    return (
      <View style={styles.center}>
        <Text style={{ fontSize: 40 }}>🛒</Text>
        <Text style={styles.empty}>Your cart is empty</Text>
        <TouchableOpacity style={styles.shopBtn} onPress={() => router.push("/(tabs)/shop")}>
          <Text style={styles.shopBtnText}>Browse Products</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: "#f6faf8" }}>
      <FlatList
        data={cart}
        keyExtractor={(i) => i.product.id}
        contentContainerStyle={{ padding: 14 }}
        renderItem={({ item }) => {
          const price = isDealer ? item.product.wholesalePrice : item.product.retailPrice;
          return (
            <View style={styles.row}>
              <Image source={{ uri: item.product.imageUrl }} style={styles.img} />
              <View style={{ flex: 1 }}>
                <Text style={styles.name} numberOfLines={2}>{item.product.name}</Text>
                <Text style={styles.price}>₹{price} each</Text>
                <View style={styles.qtyRow}>
                  <TouchableOpacity style={styles.qtyBtn} onPress={() => setQty(item.product.id, item.quantity - 1)}>
                    <Text style={styles.qtyText}>−</Text>
                  </TouchableOpacity>
                  <Text style={styles.qty}>{item.quantity}</Text>
                  <TouchableOpacity style={styles.qtyBtn} onPress={() => setQty(item.product.id, item.quantity + 1)}>
                    <Text style={styles.qtyText}>+</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => removeFromCart(item.product.id)} style={{ marginLeft: 10 }}>
                    <Text style={{ color: "#c0392b", fontWeight: "600" }}>Remove</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          );
        }}
      />
      <View style={styles.footer}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 10 }}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.total}>₹{cartTotal}</Text>
        </View>
        <TouchableOpacity style={styles.checkoutBtn} onPress={() => router.push("/checkout")}>
          <Text style={styles.checkoutText}>Proceed to Checkout</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "#f6faf8" },
  empty: { fontSize: 17, color: "#6b7280", marginTop: 10, marginBottom: 18 },
  shopBtn: { backgroundColor: "#0e7c66", paddingHorizontal: 24, paddingVertical: 12, borderRadius: 10 },
  shopBtnText: { color: "#fff", fontWeight: "700" },
  row: {
    flexDirection: "row", backgroundColor: "#fff", borderRadius: 12,
    padding: 10, marginBottom: 10, gap: 10, alignItems: "center",
  },
  img: { width: 70, height: 70, borderRadius: 10, backgroundColor: "#eef1f5" },
  name: { fontSize: 13, fontWeight: "600", flex: 1 },
  price: { color: "#0e7c66", fontWeight: "700", marginTop: 3 },
  qtyRow: { flexDirection: "row", alignItems: "center", marginTop: 6, gap: 10 },
  qtyBtn: {
    width: 28, height: 28, borderRadius: 8, backgroundColor: "#e6f4f0",
    alignItems: "center", justifyContent: "center",
  },
  qtyText: { fontSize: 18, fontWeight: "700", color: "#0e7c66" },
  qty: { fontWeight: "700", minWidth: 20, textAlign: "center" },
  footer: {
    backgroundColor: "#fff", padding: 16, borderTopWidth: 1, borderTopColor: "#e3e7ee",
  },
  totalLabel: { fontSize: 15, color: "#6b7280" },
  total: { fontSize: 20, fontWeight: "800", color: "#0e7c66" },
  checkoutBtn: { backgroundColor: "#0e7c66", borderRadius: 10, padding: 15, alignItems: "center" },
  checkoutText: { color: "#fff", fontWeight: "700", fontSize: 16 },
});
