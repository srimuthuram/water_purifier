import { Tabs } from "expo-router";
import { Text, type ColorValue } from "react-native";
import { useStore } from "../../lib/store";

function Icon({ char, color }: { char: string; color: ColorValue }) {
  return <Text style={{ fontSize: 20, color: color as string }}>{char}</Text>;
}

export default function TabsLayout() {
  const { cartCount } = useStore();
  return (
    <Tabs
      screenOptions={{
        headerShown: true,
        tabBarActiveTintColor: "#0e7c66",
        tabBarInactiveTintColor: "#9ca3af",
        tabBarStyle: { height: 60, paddingBottom: 8, paddingTop: 6 },
        headerStyle: { backgroundColor: "#0e7c66" },
        headerTintColor: "#fff",
        headerTitleStyle: { fontWeight: "700" },
      }}
    >
      <Tabs.Screen
        name="shop"
        options={{
          title: "WaterPure",
          tabBarIcon: ({ color }) => <Icon char="🛍" color={color} />,
        }}
      />
      <Tabs.Screen
        name="cart"
        options={{
          title: `Cart${cartCount ? ` (${cartCount})` : ""}`,
          tabBarIcon: ({ color }) => <Icon char="🛒" color={color} />,
        }}
      />
      <Tabs.Screen
        name="orders"
        options={{
          title: "Orders",
          tabBarIcon: ({ color }) => <Icon char="📦" color={color} />,
        }}
      />
      <Tabs.Screen
        name="service"
        options={{
          title: "Service",
          tabBarIcon: ({ color }) => <Icon char="🔧" color={color} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ color }) => <Icon char="👤" color={color} />,
        }}
      />
    </Tabs>
  );
}
