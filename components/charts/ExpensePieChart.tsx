import { Text, View } from "react-native";
import { Pie, PolarChart } from "victory-native";

import { CATEGORY_COLORS } from "../../constants/theme";
import { formatCurrency } from "../../utils/formatCurrency";
import type { CategoryTotal } from "../../db/expenses";

export function ExpensePieChart({ data }: { data: CategoryTotal[] }) {
  const total = data.reduce((sum, d) => sum + d.total, 0);
  if (total <= 0) {
    return (
      <View className="items-center justify-center py-6">
        <Text className="text-sm text-muted">No expenses this month.</Text>
      </View>
    );
  }

  const pieData = data.map((d) => ({
    label: d.category,
    value: d.total,
    color: CATEGORY_COLORS[d.category] ?? "#64748B",
  }));

  return (
    <View className="flex-row items-center">
      <View style={{ width: 140, height: 140 }}>
        <PolarChart
          data={pieData}
          labelKey="label"
          valueKey="value"
          colorKey="color"
        >
          <Pie.Chart innerRadius="58%" />
        </PolarChart>
      </View>

      <View className="ml-3 flex-1">
        {data.map((d) => {
          const pct = total > 0 ? Math.round((d.total / total) * 100) : 0;
          return (
            <View
              key={d.category}
              className="mb-1.5 flex-row items-center justify-between"
            >
              <View className="flex-row items-center">
                <View
                  className="mr-2 h-3 w-3 rounded-full"
                  style={{
                    backgroundColor: CATEGORY_COLORS[d.category] ?? "#64748B",
                  }}
                />
                <Text className="text-xs text-ink">
                  {d.category} ({pct}%)
                </Text>
              </View>
              <Text className="text-xs font-medium text-ink">
                {formatCurrency(d.total)}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}
