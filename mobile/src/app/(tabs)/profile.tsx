import { View, Text, TouchableOpacity, StyleSheet, Alert } from "react-native";
import { router } from "expo-router";
import { useStore, signOutUser } from "../../lib/store";

export default function ProfileScreen() {
  const { profile, cartCount, cartTotal } = useStore();

  function logout() {
    Alert.alert("Logout", "Sign out of this account?", [
      { text: "Cancel", style: "cancel" },
      { text: "Logout", style: "destructive", onPress: async () => {
        await signOutUser();
        router.replace("/(auth)/login");
      }},
    ]);
  }

  return (
    <View style={{ flex: 1, backgroundColor: "#f6faf8", padding: 20 }}>
      <View style={styles.card}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{(profile?.name || "C")[0].toUpperCase()}</Text>
        </View>
        <Text style={styles.name}>{profile?.name || "Customer"}</Text>
        <Text style={styles.email}>{profile?.email}</Text>
        <View style={[styles.roleBadge, profile?.role === "Dealer" && styles.roleDealer]}>
          <Text style={styles.roleText}>{profile?.role || "Customer"}</Text>
        </View>
        {profile?.role === "Dealer" && (
          <Text style={styles.dealerStatus}>
            Status: {profile.dealerStatus} {profile.businessName ? `• ${profile.businessName}` : ""}
          </Text>
        )}
        {profile?.phone ? <Text style={styles.phone}>📞 {profile.phone}</Text> : null}
        {profile?.address ? <Text style={styles.addr}>📍 {profile.address}</Text> : null}
      </View>

      <View style={styles.statsRow}>
        <View style={styles.stat}>
          <Text style={styles.statNum}>{cartCount}</Text>
          <Text style={styles.statLabel}>Cart Items</Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.statNum}>₹{cartTotal}</Text>
          <Text style={styles.statLabel}>Cart Total</Text>
        </View>
      </View>

      <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
        <Text style={styles.logoutText}>Sign Out</Text>
      </TouchableOpacity>

      <Text style={styles.footer}>Califnco Water Purifier • v1.0</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff", borderRadius: 16, padding: 24, alignItems: "center",
    shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
  },
  avatar: {
    width: 72, height: 72, borderRadius: 36, backgroundColor: "#0e7c66",
    alignItems: "center", justifyContent: "center", marginBottom: 12,
  },
  avatarText: { color: "#fff", fontSize: 30, fontWeight: "800" },
  name: { fontSize: 20, fontWeight: "800", color: "#1a2233" },
  email: { color: "#6b7280", marginTop: 2 },
  roleBadge: {
    marginTop: 10, backgroundColor: "#e6f4f0", paddingHorizontal: 14,
    paddingVertical: 5, borderRadius: 999,
  },
  roleDealer: { backgroundColor: "#fef3c7" },
  roleText: { fontWeight: "700", fontSize: 13, color: "#0e7c66" },
  dealerStatus: { marginTop: 8, fontSize: 13, color: "#92400e", fontWeight: "600" },
  phone: { marginTop: 10, color: "#374151" },
  addr: { marginTop: 4, color: "#374151", fontSize: 13 },
  statsRow: { flexDirection: "row", gap: 12, marginTop: 14 },
  stat: {
    flex: 1, backgroundColor: "#fff", borderRadius: 14, padding: 18,
    alignItems: "center",
  },
  statNum: { fontSize: 20, fontWeight: "800", color: "#0e7c66" },
  statLabel: { fontSize: 12, color: "#6b7280", marginTop: 4 },
  logoutBtn: {
    marginTop: 20, backgroundColor: "#fff", borderRadius: 12,
    padding: 15, alignItems: "center", borderWidth: 1, borderColor: "#fecaca",
  },
  logoutText: { color: "#c0392b", fontWeight: "700" },
  footer: { textAlign: "center", color: "#9ca3af", marginTop: 24, fontSize: 12 },
});
