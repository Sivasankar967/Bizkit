import { Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

interface ProBadgeProps {
  size?: "sm" | "md";
  locked?: boolean;
}

export function ProBadge({ size = "sm", locked = false }: ProBadgeProps) {
  const padding = size === "sm" ? "px-2 py-0.5" : "px-3 py-1";
  const textSize = size === "sm" ? "text-[10px]" : "text-xs";
  const iconSize = size === "sm" ? 10 : 12;

  return (
    <View
      className={`flex-row items-center gap-1 rounded-full ${padding} ${
        locked ? "bg-slate-200" : "bg-amber-100"
      }`}
    >
      <Ionicons
        name={locked ? "lock-closed" : "star"}
        size={iconSize}
        color={locked ? "#64748B" : "#D97706"}
      />
      <Text
        className={`font-bold ${textSize} ${
          locked ? "text-muted" : "text-amber-700"
        }`}
      >
        PRO
      </Text>
    </View>
  );
}
