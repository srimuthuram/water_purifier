import { useState } from "react";
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, Alert, ActivityIndicator,
} from "react-native";
import { addDoc, collection, serverTimestamp, db } from "../../lib/firebase";
import { useStore } from "../../lib/store";

const ISSUES = [
  "Not dispensing water",
  "Water taste/odor issue",
  "Leakage",
  "Low water pressure",
  "Filter replacement",
  "Other",
];

export default function ServiceScreen() {
  const { user, profile } = useStore();
  const [productName, setProductName] = useState("");
  const [issue, setIssue] = useState(ISSUES[0]);
  const [customIssue, setCustomIssue] = useState("");
  const [address, setAddress] = useState(profile?.address || "");
  const [date, setDate] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  async function submit() {
    if (!productName.trim() || !address.trim() || !date.trim()) {
      Alert.alert("Missing info", "Please fill product, address and preferred date.");
      return;
    }
    setBusy(true);
    try {
      await addDoc(collection(db, "service_requests"), {
        userId: user?.uid,
        customerName: profile?.name || "Customer",
        phone: profile?.phone || "",
        address: address.trim(),
        productName: productName.trim(),
        issue: issue === "Other" ? customIssue : issue,
        preferredDate: date.trim(),
        status: "Pending",
        createdAt: serverTimestamp(),
      });
      setDone(true);
      setProductName(""); setAddress(""); setDate(""); setCustomIssue("");
    } catch (e: any) {
      Alert.alert("Error", e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: "#f6faf8" }} contentContainerStyle={{ padding: 16 }}>
      <Text style={styles.h}>Book a Service Visit</Text>
      <Text style={styles.sub}>Our technician will contact you to confirm.</Text>

      <Text style={styles.label}>Product (e.g., AquaPure RO 8L)</Text>
      <TextInput style={styles.input} placeholder="Product name / model" placeholderTextColor="#9ca3af" value={productName} onChangeText={setProductName} />

      <Text style={styles.label}>Issue</Text>
      <View style={styles.issueWrap}>
        {ISSUES.map((i) => (
          <TouchableOpacity
            key={i}
            style={[styles.issueChip, issue === i && styles.issueChipActive]}
            onPress={() => setIssue(i)}
          >
            <Text style={[styles.issueText, issue === i && styles.issueTextActive]}>{i}</Text>
          </TouchableOpacity>
        ))}
      </View>
      {issue === "Other" && (
        <TextInput style={styles.input} placeholder="Describe the issue" placeholderTextColor="#9ca3af" value={customIssue} onChangeText={setCustomIssue} />
      )}

      <Text style={styles.label}>Service Address</Text>
      <TextInput style={[styles.input, { height: 70 }]} multiline placeholder="Full address with area/pincode" placeholderTextColor="#9ca3af" value={address} onChangeText={setAddress} />

      <Text style={styles.label}>Preferred Date</Text>
      <TextInput style={styles.input} placeholder="e.g., 28 Dec 2026, morning" placeholderTextColor="#9ca3af" value={date} onChangeText={setDate} />

      <TouchableOpacity style={styles.btn} onPress={submit} disabled={busy}>
        {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Book Service</Text>}
      </TouchableOpacity>

      {done && <Text style={styles.success}>{"✅ Service request submitted! We'll call you soon."}</Text>}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  h: { fontSize: 22, fontWeight: "800", color: "#1a2233" },
  sub: { color: "#6b7280", marginTop: 4, marginBottom: 18 },
  label: { fontSize: 13, fontWeight: "700", color: "#374151", marginTop: 14, marginBottom: 6 },
  input: {
    backgroundColor: "#fff", borderWidth: 1, borderColor: "#d7dce3",
    borderRadius: 10, padding: 13, fontSize: 15,
  },
  issueWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  issueChip: {
    paddingHorizontal: 14, paddingVertical: 9, borderRadius: 20,
    backgroundColor: "#fff", borderWidth: 1, borderColor: "#d7dce3",
  },
  issueChipActive: { backgroundColor: "#0e7c66", borderColor: "#0e7c66" },
  issueText: { fontSize: 13, color: "#374151", fontWeight: "600" },
  issueTextActive: { color: "#fff" },
  btn: { backgroundColor: "#0e7c66", borderRadius: 10, padding: 15, alignItems: "center", marginTop: 22 },
  btnText: { color: "#fff", fontWeight: "700", fontSize: 16 },
  success: { color: "#1e8449", fontWeight: "600", marginTop: 14, textAlign: "center" },
});
