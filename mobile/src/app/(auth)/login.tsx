import { useState } from "react";
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator, Image,
} from "react-native";
import { router } from "expo-router";
import { signIn, signUp } from "../../lib/store";
import { signOut } from "firebase/auth";
import { auth } from "../../lib/firebase";

type Mode = "signin" | "signup";
type Role = "Customer" | "Dealer";

export default function LoginScreen() {
  const [mode, setMode] = useState<Mode>("signin");
  const [role, setRole] = useState<Role>("Customer");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [business, setBusiness] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit() {
    setError(""); setInfo(""); setBusy(true);
    try {
      if (mode === "signup") {
        await signUp(name, email, password, role, { phone, businessName: business });
        if (role === "Dealer") {
          setInfo("Dealer account created! Awaiting admin approval.");
          setMode("signin");
        } else {
          router.replace("/(tabs)/shop");
        }
      } else {
        const cred = await signIn(email, password);
        // Check role/dealer status
        const { doc, getDoc } = await import("firebase/firestore");
        const { db, COLLECTIONS } = await import("../../lib/firebase");
        const snap = await getDoc(doc(db, COLLECTIONS.USERS, cred.user.uid));
        const p = snap.data();
        if (p?.role === "Admin") {
          await signOut(auth);
          setError("Admins must use the web admin panel, not the app.");
        } else if (p?.role === "Dealer" && p?.dealerStatus !== "Approved") {
          await signOut(auth);
          setError("Your dealer account is pending admin approval.");
        } else {
          router.replace("/(tabs)/shop");
        }
      }
    } catch (e: any) {
      setError(e.message?.replace("Firebase: ", "") || "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={styles.wrap} keyboardShouldPersistTaps="handled">
        <Image source={require("../../assets/icon.png")} style={styles.logoImage} resizeMode="contain" />
        <Text style={styles.logo}>WaterPure</Text>
        <Text style={styles.tagline}>Pure Water, Pure Living</Text>

        <View style={styles.tabs}>
          <TouchableOpacity style={[styles.tab, mode === "signin" && styles.tabActive]} onPress={() => setMode("signin")}>
            <Text style={[styles.tabText, mode === "signin" && styles.tabTextActive]}>Sign In</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.tab, mode === "signup" && styles.tabActive]} onPress={() => setMode("signup")}>
            <Text style={[styles.tabText, mode === "signup" && styles.tabTextActive]}>Sign Up</Text>
          </TouchableOpacity>
        </View>

        {mode === "signup" && (
          <View style={styles.roleRow}>
            {(["Customer", "Dealer"] as Role[]).map((r) => (
              <TouchableOpacity
                key={r}
                style={[styles.roleBtn, role === r && styles.roleBtnActive]}
                onPress={() => setRole(r)}
              >
                <Text style={[styles.roleText, role === r && styles.roleTextActive]}>{r}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {mode === "signup" && (
          <TextInput style={styles.input} placeholder="Full Name" placeholderTextColor="#9ca3af" value={name} onChangeText={setName} />
        )}
        {mode === "signup" && role === "Dealer" && (
          <TextInput style={styles.input} placeholder="Business Name" placeholderTextColor="#9ca3af" value={business} onChangeText={setBusiness} />
        )}
        <TextInput style={styles.input} placeholder="Email" placeholderTextColor="#9ca3af" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
        {(mode === "signup" || true) && (
          <TextInput style={styles.input} placeholder="Phone" placeholderTextColor="#9ca3af" keyboardType="phone-pad" value={phone} onChangeText={setPhone} />
        )}
        <TextInput 
          style={styles.input} 
          placeholder="Password" 
          placeholderTextColor="#9ca3af" 
          secureTextEntry={true}
          autoCorrect={false}
          autoCapitalize="none"
          value={password} 
          onChangeText={setPassword} 
        />

        {error ? <Text style={styles.error}>{error}</Text> : null}
        {info ? <Text style={styles.info}>{info}</Text> : null}

        <TouchableOpacity style={styles.btn} onPress={handleSubmit} disabled={busy}>
          {busy ? <ActivityIndicator color="#fff" /> : (
            <Text style={styles.btnText}>{mode === "signin" ? "Sign In" : `Create ${role} Account`}</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  wrap: { flexGrow: 1, padding: 28, justifyContent: "center", backgroundColor: "#f6faf8" },
  logoImage: { width: 100, height: 100, alignSelf: "center", marginBottom: 10 },
  logo: { fontSize: 34, fontWeight: "800", color: "#0e7c66", textAlign: "center" },
  tagline: { textAlign: "center", color: "#6b7280", marginBottom: 30, marginTop: 4 },
  tabs: { flexDirection: "row", backgroundColor: "#e3efec", borderRadius: 12, padding: 4, marginBottom: 16 },
  tab: { flex: 1, padding: 10, borderRadius: 9, alignItems: "center" },
  tabActive: { backgroundColor: "#fff" },
  tabText: { color: "#6b7280", fontWeight: "600" },
  tabTextActive: { color: "#0e7c66" },
  roleRow: { flexDirection: "row", gap: 10, marginBottom: 14 },
  roleBtn: { flex: 1, padding: 12, borderRadius: 10, borderWidth: 1, borderColor: "#d7dce3", alignItems: "center", backgroundColor: "#fff" },
  roleBtnActive: { borderColor: "#0e7c66", backgroundColor: "#e6f4f0" },
  roleText: { color: "#374151", fontWeight: "600" },
  roleTextActive: { color: "#0e7c66" },
  input: { backgroundColor: "#fff", borderWidth: 1, borderColor: "#d7dce3", borderRadius: 10, padding: 13, marginBottom: 12, fontSize: 15, color: "#1a2233" },
  btn: { backgroundColor: "#0e7c66", borderRadius: 10, padding: 15, alignItems: "center", marginTop: 6 },
  btnText: { color: "#fff", fontWeight: "700", fontSize: 16 },
  error: { color: "#c0392b", marginBottom: 8, textAlign: "center" },
  info: { color: "#1e8449", marginBottom: 8, textAlign: "center" },
});
