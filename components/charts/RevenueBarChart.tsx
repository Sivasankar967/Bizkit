import { Text, View } from "react-native";
import { CartesianChart, Bar } from "victory-native";

import { colors } from "../../constants/theme";
import { formatCurrencyShort } from "../../utils/formatCurrency";

export interface RevenuePoint {
  label: string; // e.g. "Jan"
  value: number;
}

export function RevenueBarChart({ data }: { data: RevenuePoint[] }) {
  const chartData = data.map((d, i) => ({ x: i, y: d.value }));
  const hasData = data.some((d) => d.value > 0);
  const maxValue = Math.max(...data.map((d) => d.value), 0);

  return (
    <View>
      <View style={{ height: 180 }}>
        {hasData ? (
          <CartesianChart
            data={chartData}
            xKey="x"
            yKeys={["y"]}
            domain={{ y: [0, maxValue * 1.2 || 1] }}
            domainPadding={{ left: 28, right: 28, top: 12 }}
          >
            {({ points, chartBounds }) => (
              <Bar
                points={points.y}
                chartBounds={chartBounds}
                color={colors.primary}
                roundedCorners={{ topLeft: 6, topRight: 6 }}
                barCount={chartData.length}
              />
            )}
          </CartesianChart>
        ) : (
          <View className="flex-1 items-center justify-center">
            <Text className="text-sm text-muted">
              No revenue recorded yet. Mark invoices as paid to see trends.
            </Text>
          </View>
        )}
      </View>

      {/* Month labels */}
      <View className="mt-2 flex-row justify-between px-1">
        {data.map((d) => (
          <View key={d.label} className="flex-1 items-center">
            <Text className="text-[10px] text-muted">{d.label}</Text>
            {d.value > 0 ? (
              <Text className="text-[9px] font-medium text-ink" numberOfLines={1}>
                {formatCurrencyShort(d.value)}
              </Text>
            ) : null}
          </View>
        ))}
      </View>
    </View>
  );
}
