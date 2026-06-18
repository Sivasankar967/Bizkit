import { useCallback } from "react";
import { Alert, Pressable, ScrollView, Text, View } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import { ExpenseCard } from "../../components/ExpenseCard";
import { ExpensePieChart } from "../../components/charts/ExpensePieChart";
import { EmptyState } from "../../components/ui/EmptyState";
import { Fab } from "../../components/ui/Fab";
import { Loading } from "../../components/ui/Loading";
import { ScreenHeader } from "../../components/ui/ScreenHeader";
import { useExpenseStore } from "../../store/useExpenseStore";
import { MONTH_NAMES, formatCurrency } from "../../utils/formatCurrency";

export default function ExpensesScreen() {
  const router = useRouter();
  const {
    year,
    month,
    expenses,
    total,
    breakdown,
    loading,
    load,
    prevMonth,
    nextMonth,
    remove,
  } = useExpenseStore();

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const handleDelete = (id: number) => {
    Alert.alert("Delete expense?", "This cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => remove(id) },
    ]);
  };

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
      <ScreenHeader title="Expenses" subtitle="Track your spending" />

      <ScrollView
        className="flex-1 px-4"
        contentContainerStyle={{ paddingBottom: 90 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Month selector */}
        <View className="mb-4 flex-row items-center justify-between rounded-2xl bg-white p-3">
          <Pressable
            onPress={prevMonth}
            className="h-9 w-9 items-center justify-center rounded-full bg-slate-100 active:opacity-70"
          >
            <Ionicons name="chevron-back" size={20} color="#0F172A" />
          </Pressable>
          <Text className="text-base font-semibold text-ink">
            {MONTH_NAMES[month - 1]} {year}
          </Text>
          <Pressable
            onPress={nextMonth}
            className="h-9 w-9 items-center justify-center rounded-full bg-slate-100 active:opacity-70"
          >
            <Ionicons name="chevron-forward" size={20} color="#0F172A" />
          </Pressable>
        </View>

        {/* Total */}
        <View className="mb-4 rounded-2xl bg-primary p-4">
          <Text className="text-sm text-blue-100">Total Spent</Text>
          <Text className="mt-1 text-3xl font-bold text-white">
            {formatCurrency(total)}
          </Text>
        </View>

        {loading && expenses.length === 0 ? (
          <Loading message="Loading expenses..." />
        ) : (
          <>
            {breakdown.length > 0 ? (
              <View className="mb-4 rounded-2xl bg-white p-4">
                <Text className="mb-3 text-base font-bold text-ink">
                  By Category
                </Text>
                <ExpensePieChart data={breakdown} />
              </View>
            ) : null}

            {expenses.length === 0 ? (
              <EmptyState
                icon="wallet-outline"
                title="No expenses this month"
                message="Tap + to record your first expense."
              />
            ) : (
              <View>
                <Text className="mb-2 text-base font-bold text-ink">
                  Transactions
                </Text>
                {expenses.map((e) => (
                  <ExpenseCard
                    key={e.id}
                    expense={e}
                    onDelete={() => handleDelete(e.id)}
                  />
                ))}
              </View>
            )}
          </>
        )}
      </ScrollView>

      <Fab onPress={() => router.push("/expense/add")} />
    </SafeAreaView>
  );
}
