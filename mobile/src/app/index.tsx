import { Redirect } from "expo-router";
import { ActivityIndicator, View } from "react-native";
import { useStore } from "../lib/store";

export default function Index() {
  const { user, profile, loading } = useStore();

  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator size="large" color="#0e7c66" />
      </View>
    );
  }

  if (!user || profile?.role === "Admin") return <Redirect href="/(auth)/login" />;
  if (profile?.role === "Dealer" && profile.dealerStatus !== "Approved") {
    return <Redirect href="/(auth)/login" />;
  }

  return <Redirect href="/(tabs)/shop" />;
}
