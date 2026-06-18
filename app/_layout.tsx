import "../global.css";

import { useEffect, useState } from "react";
import { Text, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ActivityIndicator } from "react-native";

import { initDatabase } from "../db/database";
import { useProfileStore } from "../store/useProfileStore";
import { colors } from "../constants/theme";

export default function RootLayout() {
  const [ready, setReady] = useState(false);
  const [initError, setInitError] = useState<string | null>(null);
  const loadProfile = useProfileStore((s) => s.load);

  useEffect(() => {
    (async () => {
      try {
        await initDatabase();
        await loadProfile();
        setReady(true);
      } catch (e) {
        setInitError("Failed to start the app. Please reopen BizKit.");
      }
    })();
  }, [loadProfile]);

  if (initError) {
    return (
      <View className="flex-1 items-center justify-center bg-background px-8">
        <Text className="text-center text-base text-danger">{initError}</Text>
      </View>
    );
  }

  if (!ready) {
    return (
      <View className="flex-1 items-center justify-center bg-primary">
        <Text className="mb-3 text-4xl font-bold text-white">BizKit</Text>
        <Text className="mb-6 text-base text-blue-100">
          Your business toolkit
        </Text>
        <ActivityIndicator color="#fff" />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar style="dark" />
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: colors.background },
            headerShadowVisible: false,
            headerTintColor: colors.ink,
            headerTitleStyle: { fontWeight: "700" },
            contentStyle: { backgroundColor: colors.background },
          }}
        >
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen
            name="invoice/create"
            options={{ title: "New Invoice", presentation: "card" }}
          />
          <Stack.Screen name="invoice/preview" options={{ title: "Invoice" }} />
          <Stack.Screen
            name="quotation/create"
            options={{ title: "New Quotation" }}
          />
          <Stack.Screen
            name="quotation/preview"
            options={{ title: "Quotation" }}
          />
          <Stack.Screen name="quotation/index" options={{ title: "Quotations" }} />
          <Stack.Screen name="client/add" options={{ title: "Add Client" }} />
          <Stack.Screen name="client/[id]" options={{ title: "Client" }} />
          <Stack.Screen name="expense/add" options={{ title: "Add Expense" }} />
          <Stack.Screen
            name="settings/profile"
            options={{ title: "Business Profile" }}
          />
          <Stack.Screen
            name="subscription/upgrade"
            options={{ title: "Upgrade to Pro" }}
          />
        </Stack>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
