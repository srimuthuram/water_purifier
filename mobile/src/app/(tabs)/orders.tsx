import { useEffect, useState } from "react";
import { View, Text, FlatList, StyleSheet, ActivityIndicator } from "react-native";
import { collection, query, where, orderBy, onSnapshot, db } from "../../lib/firebase";
import { useStore } from "../../lib/store";
import type { Order } from "../../lib/types";

export default function OrdersScreen() {
  const { user } = useStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const q = query(
      collection(db, "orders"),
      where("userId", "==", user.uid),
      orderBy("createdAt", "desc")
    );
    const unsub = onSnapshot(q, (snap) => {
      setOrders(snap.docs.map((d) => ({ id: d.id, ...d.data(), createdAt: d.data().createdAt?.toDate?.() ?? new Date() } as Order)));
      setLoading(false);
    });
    return unsub;
  }, [user]);

  if (loading) return <View style={styles.center}><ActivityIndicator color="#0e7c66" /></View>;

  return (
    <View style={{ flex: 1, backgroundColor: "#f6faf8" }}>
      <FlatList
        data={orders}
        keyExtractor={(o) => o.id}
        contentContainerStyle={{ padding: 14 }}
        ListEmptyComponent={<Text style={styles.empty}>No orders yet. Place your first order!</Text>}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardHead}>
              <Text style={styles.oid}>Order #{item.id.slice(0, 8).toUpperCase()}</Text>
              <View style={[styles.badge, item.orderStatus === "Delivered" && styles.badgeGreen]}>
                <Text style={styles.badgeText}>{item.orderStatus}</Text>
              </View>
            </View>
            <Text style={styles.items}>
              {item.items.map((i) => `${i.name} ×${i.quantity}`).join("\n")}
            </Text>
            <View style={styles.cardFoot}>
              <Text style={styles.total}>₹{item.total}</Text>
              <Text style={styles.meta}>{item.paymentMethod} • {item.paymentStatus}</Text>
            </View>
            <Text style={styles.date}>{item.createdAt?.toLocaleDateString?.()}</Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  empty: { textAlign: "center", color: "#6b7280", marginTop: 40 },
  card: { backgroundColor: "#fff", borderRadius: 14, padding: 14, marginBottom: 10 },
  cardHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  oid: { fontWeight: "800", fontSize: 14, color: "#1a2233" },
  badge: { backgroundColor: "#fef3c7", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  badgeGreen: { backgroundColor: "#dcfce7" },
  badgeText: { fontSize: 12, fontWeight: "700", color: "#92400e" },
  items: { marginTop: 10, fontSize: 13, color: "#374151", lineHeight: 20 },
  cardFoot: { flexDirection: "row", justifyContent: "space-between", marginTop: 10 },
  total: { fontWeight: "800", fontSize: 16, color: "#0e7c66" },
  meta: { fontSize: 12, color: "#6b7280" },
  date: { fontSize: 11, color: "#9ca3af", marginTop: 6 },
});
