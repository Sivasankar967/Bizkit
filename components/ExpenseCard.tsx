import { Pressable, Text, View } from "react-native";
import { Swipeable } from "react-native-gesture-handler";
import { Ionicons } from "@expo/vector-icons";

import { CATEGORY_COLORS } from "../constants/theme";
import type { Expense } from "../types";
import { formatCurrency, formatDateIndian } from "../utils/formatCurrency";

const CATEGORY_ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  Office: "business-outline",
  Travel: "car-outline",
  Food: "fast-food-outline",
  Software: "laptop-outline",
  Marketing: "megaphone-outline",
  Salary: "people-outline",
  Other: "ellipsis-horizontal",
};

interface ExpenseCardProps {
  expense: Expense;
  onDelete: () => void;
}

export function ExpenseCard({ expense, onDelete }: ExpenseCardProps) {
  const color = CATEGORY_COLORS[expense.category] ?? "#64748B";
  const icon = CATEGORY_ICONS[expense.category] ?? "ellipsis-horizontal";

  const renderRightActions = () => (
    <Pressable
      onPress={onDelete}
      className="mb-3 ml-2 w-20 items-center justify-center rounded-2xl bg-danger active:opacity-80"
    >
      <Ionicons name="trash-outline" size={22} color="#fff" />
      <Text className="mt-1 text-xs font-medium text-white">Delete</Text>
    </Pressable>
  );

  return (
    <Swipeable renderRightActions={renderRightActions} overshootRight={false}>
      <View
        className="mb-3 flex-row items-center rounded-2xl border border-slate-100 bg-white p-4"
        style={{
          shadowColor: "#0F172A",
          shadowOpacity: 0.05,
          shadowRadius: 8,
          shadowOffset: { width: 0, height: 2 },
          elevation: 1,
        }}
      >
        <View
          className="mr-3 h-11 w-11 items-center justify-center rounded-full"
          style={{ backgroundColor: `${color}1A` }}
        >
          <Ionicons name={icon} size={20} color={color} />
        </View>
        <View className="flex-1">
          <Text className="text-base font-semibold text-ink" numberOfLines={1}>
            {expense.title}
          </Text>
          <Text className="mt-0.5 text-sm text-muted">
            {expense.category} • {formatDateIndian(expense.date)}
          </Text>
        </View>
        <Text className="text-base font-bold text-ink">
          {formatCurrency(expense.amount)}
        </Text>
      </View>
    </Swipeable>
  );
}
