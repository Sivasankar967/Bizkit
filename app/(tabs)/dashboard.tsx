import { useCallback, useState } from "react";
import {
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  View,
} from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import { InvoiceCard } from "../../components/InvoiceCard";
import { ProBadge } from "../../components/ProBadge";
import {
  RevenueBarChart,
  type RevenuePoint,
} from "../../components/charts/RevenueBarChart";
import { HeaderIconButton } from "../../components/ui/ScreenHeader";
import { Loading } from "../../components/ui/Loading";
import { getMonthExpenseTotal } from "../../db/expenses";
import {
  getDashboardStats,
  getMonthlyRevenue,
  getRecentInvoices,
  type DashboardStats,
} from "../../db/invoices";
import { useProfileStore } from "../../store/useProfileStore";
import { useProStore } from "../../store/useProStore";
import { useInvoiceStore } from "../../store/useInvoiceStore";
import type { InvoiceWithClient } from "../../types";
import {
  MONTH_NAMES_SHORT,
  formatCurrency,
  formatCurrencyShort,
} from "../../utils/formatCurrency";
import { colors } from "../../constants/theme";

function greeting(): string {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

function lastSixMonths() {
  const months: { year: number; month: number; label: string }[] = [];
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push({
      year: d.getFullYear(),
      month: d.getMonth() + 1,
      label: MONTH_NAMES_SHORT[d.getMonth()],
    });
  }
  return months;
}

export default function DashboardScreen() {
  const router = useRouter();
  const profile = useProfileStore((s) => s.profile);
  const isPro = useProStore((s) => s.isPro);
  const removeInvoice = useInvoiceStore((s) => s.remove);

  const [stats, setStats] = useState<DashboardStats>({
    revenueThisMonth: 0,
    pendingAmount: 0,
    overdueCount: 0,
  });
  const [expenseTotal, setExpenseTotal] = useState(0);
  const [revenue, setRevenue] = useState<RevenuePoint[]>([]);
  const [recent, setRecent] = useState<InvoiceWithClient[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const reload = useCallback(async () => {
    const now = new Date();
    const y = now.getFullYear();
    const m = now.getMonth() + 1;
    const months = lastSixMonths();

    const [s, exp, rev, rec] = await Promise.all([
      getDashboardStats(y, m),
      getMonthExpenseTotal(y, m),
      getMonthlyRevenue(months.map(({ year, month }) => ({ year, month }))),
      getRecentInvoices(5),
    ]);

    setStats(s);
    setExpenseTotal(exp);
    setRevenue(rev.map((r, i) => ({ label: months[i].label, value: r.total })));
    setRecent(rec);
    setLoading(false);
    setRefreshing(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload])
  );

  if (loading) return <Loading message="Loading dashboard..." />;

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ padding: 16, paddingBottom: 24 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              reload();
            }}
          />
        }
      >
        {/* Header */}
        <View className="mb-5 flex-row items-start justify-between">
          <View className="flex-1 pr-2">
            <Text className="text-sm text-muted">{greeting()},</Text>
            <View className="flex-row items-center">
              <Text
                className="text-2xl font-bold text-ink"
                numberOfLines={1}
              >
                {profile?.name || "Your Business"}
              </Text>
              {isPro ? (
                <View className="ml-2">
                  <ProBadge />
                </View>
              ) : null}
            </View>
          </View>
          <View className="flex-row gap-2">
            {!isPro ? (
              <HeaderIconButton onPress={() => router.push("/subscription/upgrade")}>
                <Ionicons name="star-outline" size={20} color="#D97706" />
              </HeaderIconButton>
            ) : null}
            <HeaderIconButton onPress={() => router.push("/settings/profile")}>
              <Ionicons name="settings-outline" size={20} color="#0F172A" />
            </HeaderIconButton>
          </View>
        </View>

        {/* Stats */}
        <View className="flex-row gap-3">
          <StatCard
            label="Revenue (This Month)"
            value={formatCurrencyShort(stats.revenueThisMonth)}
            icon="trending-up"
            color={colors.success}
            bg="bg-green-50"
          />
          <StatCard
            label="Pending"
            value={formatCurrencyShort(stats.pendingAmount)}
            icon="time-outline"
            color={colors.warning}
            bg="bg-orange-50"
          />
        </View>
        <View className="mt-3 flex-row gap-3">
          <StatCard
            label="Overdue"
            value={String(stats.overdueCount)}
            icon="alert-circle-outline"
            color={colors.danger}
            bg="bg-red-50"
          />
          <StatCard
            label="Expenses (This Month)"
            value={formatCurrencyShort(expenseTotal)}
            icon="wallet-outline"
            color={colors.primary}
            bg="bg-blue-50"
          />
        </View>

        {/* Revenue chart */}
        <View className="mt-5 rounded-2xl bg-white p-4">
          <Text className="mb-2 text-base font-bold text-ink">
            Revenue (Last 6 Months)
          </Text>
          <RevenueBarChart data={revenue} />
        </View>

        {/* Quick actions */}
        <View className="mt-5 flex-row gap-3">
          <QuickButton
            label="New Invoice"
            icon="add-circle"
            onPress={() => router.push("/invoice/create")}
          />
          <QuickButton
            label="Add Client"
            icon="person-add"
            onPress={() => router.push("/client/add")}
          />
          <QuickButton
            label="Add Expense"
            icon="cash"
            onPress={() => router.push("/expense/add")}
          />
        </View>

        {/* Recent invoices */}
        <View className="mt-6 mb-2 flex-row items-center justify-between">
          <Text className="text-base font-bold text-ink">Recent Invoices</Text>
          <Pressable onPress={() => router.push("/(tabs)/invoices")}>
            <Text className="text-sm font-medium text-primary">See all</Text>
          </Pressable>
        </View>
        {recent.length === 0 ? (
          <View className="rounded-2xl bg-white p-6">
            <Text className="text-center text-sm text-muted">
              No invoices yet. Create your first one!
            </Text>
          </View>
        ) : (
          recent.map((inv) => (
            <InvoiceCard
              key={inv.id}
              invoice={inv}
              onPress={() => router.push(`/invoice/preview?id=${inv.id}`)}
              onDelete={() => removeInvoice(inv.id).then(reload)}
            />
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function StatCard({
  label,
  value,
  icon,
  color,
  bg,
}: {
  label: string;
  value: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  bg: string;
}) {
  return (
    <View className="flex-1 rounded-2xl bg-white p-4">
      <View
        className={`mb-2 h-9 w-9 items-center justify-center rounded-full ${bg}`}
      >
        <Ionicons name={icon} size={18} color={color} />
      </View>
      <Text className="text-lg font-bold text-ink" numberOfLines={1}>
        {value}
      </Text>
      <Text className="mt-0.5 text-xs text-muted" numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

function QuickButton({
  label,
  icon,
  onPress,
}: {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      className="flex-1 items-center rounded-2xl bg-white p-3 active:opacity-70"
    >
      <View className="mb-1 h-10 w-10 items-center justify-center rounded-full bg-blue-50">
        <Ionicons name={icon} size={20} color={colors.primary} />
      </View>
      <Text className="text-center text-xs font-medium text-ink">{label}</Text>
    </Pressable>
  );
}
