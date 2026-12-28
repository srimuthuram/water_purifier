import { useMemo, useState } from "react";
import {
  View, Text, TextInput, FlatList, Image, TouchableOpacity,
  StyleSheet, ActivityIndicator, ScrollView, Modal,
} from "react-native";
import { router } from "expo-router";
import { useStore } from "../../lib/store";
import type { Product } from "../../lib/types";

const CATEGORIES = ["All", "Purifiers", "Dispensers", "Pumps", "Filters", "Spares"];

export default function ShopScreen() {
  const [cat, setCat] = useState("All");
  const [search, setSearch] = useState("");
  const [toastVisible, setToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const { products, productsLoading, profile, addToCart, cartCount } = useStore();
  const isDealer = profile?.role === "Dealer";

  const showToast = (message: string) => {
    setToastMessage(message);
    setToastVisible(true);
    setTimeout(() => setToastVisible(false), 2000);
  };

  const filtered = useMemo(() => {
    return products.filter((p) => {
      const matchCat = cat === "All" || p.category === cat;
      const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
      return matchCat && matchSearch;
    });
  }, [products, cat, search]);

  if (productsLoading) {
    return <View style={styles.center}><ActivityIndicator size="large" color="#0e7c66" /></View>;
  }

  return (
    <View style={{ flex: 1, backgroundColor: "#f6faf8" }}>
      {isDealer && (
        <View style={styles.dealerBanner}>
          <Text style={styles.dealerBannerText}>🏷 Dealer Mode — Wholesale Prices</Text>
        </View>
      )}
      <TextInput
        style={styles.search}
        placeholder="Search purifiers, filters, spares..."
        placeholderTextColor="#9ca3af"
        value={search}
        onChangeText={setSearch}
      />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catRow} contentContainerStyle={{ paddingHorizontal: 14, gap: 8 }}>
        {CATEGORIES.map((c) => (
          <TouchableOpacity
            key={c}
            style={[styles.catChip, cat === c && styles.catChipActive]}
            onPress={() => setCat(c)}
          >
            <Text style={[styles.catText, cat === c && styles.catTextActive]}>{c}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <FlatList
        data={filtered}
        keyExtractor={(p) => p.id}
        numColumns={2}
        contentContainerStyle={{ padding: 12, paddingBottom: 30 }}
        columnWrapperStyle={{ gap: 10 }}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => router.push(`/product/${item.id}`)}
            activeOpacity={0.85}
          >
            <Image source={{ uri: item.imageUrl }} style={styles.img} resizeMode="cover" />
            <View style={styles.cardBody}>
              <Text style={styles.cat}>{item.category}</Text>
              <Text style={styles.name} numberOfLines={2}>{item.name}</Text>
              <Text style={styles.price}>
                ₹{isDealer ? item.wholesalePrice : item.retailPrice}
              </Text>
              {isDealer && (
                <Text style={styles.mrp}>MRP ₹{item.retailPrice}</Text>
              )}
              <TouchableOpacity
                style={styles.addBtn}
                onPress={() => {
                  addToCart(item, isDealer ? 5 : 1);
                  showToast(`${item.name} added to cart! (${isDealer ? 5 : 1} ${isDealer ? 'units' : 'item'})`);
                }}
              >
                <Text style={styles.addBtnText}>{isDealer ? "Add 5 (Bulk)" : "Add to Cart"}</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        )}
        ListEmptyComponent={<Text style={styles.empty}>No products found</Text>}
      />

      <Modal visible={toastVisible} transparent animationType="fade">
        <View style={styles.toastContainer}>
          <View style={styles.toast}>
            <Text style={styles.toastText}>✅ {toastMessage}</Text>
            <Text style={styles.toastSub}>Cart: {cartCount} items</Text>
          </View>
        </View>
      </Modal>
    </View>
  );
}

export const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  dealerBanner: { backgroundColor: "#0e7c66", padding: 10, alignItems: "center" },
  dealerBannerText: { color: "#fff", fontWeight: "700" },
  search: {
    margin: 12, backgroundColor: "#fff", borderRadius: 10, padding: 12,
    borderWidth: 1, borderColor: "#e3e7ee", fontSize: 15,
  },
  catRow: { minHeight: 50, marginBottom: 6 },
  catChip: {
    paddingHorizontal: 20, paddingVertical: 11, borderRadius: 20,
    backgroundColor: "#fff", borderWidth: 1.5, borderColor: "#d7dce3",
  },
  catChipActive: { backgroundColor: "#0e7c66", borderColor: "#0e7c66" },
  catText: { fontSize: 15, color: "#1a2233", fontWeight: "700" },
  catTextActive: { color: "#fff", fontWeight: "800" },
  card: {
    flex: 1, backgroundColor: "#fff", borderRadius: 14, overflow: "hidden",
    marginBottom: 10, shadowColor: "#000", shadowOpacity: 0.06, shadowRadius: 6, elevation: 2,
  },
  img: { width: "100%", height: 140, backgroundColor: "#eef1f5" },
  cardBody: { padding: 10 },
  cat: { fontSize: 10, color: "#0e7c66", fontWeight: "700", textTransform: "uppercase" },
  name: { fontSize: 13, fontWeight: "600", marginTop: 3, color: "#1a2233", minHeight: 34 },
  price: { fontSize: 16, fontWeight: "800", color: "#0e7c66", marginTop: 4 },
  mrp: { fontSize: 11, color: "#9ca3af", textDecorationLine: "line-through" },
  addBtn: { backgroundColor: "#0e7c66", borderRadius: 8, paddingVertical: 8, marginTop: 8, alignItems: "center" },
  addBtnText: { color: "#fff", fontWeight: "700", fontSize: 12 },
  empty: { textAlign: "center", color: "#6b7280", marginTop: 40 },
  toastContainer: {
    flex: 1,
    justifyContent: "flex-end",
    alignItems: "center",
    paddingBottom: 100,
  },
  toast: {
    backgroundColor: "#1a2233",
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 14,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 10,
  },
  toastText: { color: "#fff", fontWeight: "700", fontSize: 14 },
  toastSub: { color: "#9ca3af", fontSize: 12, marginTop: 4 },
});
