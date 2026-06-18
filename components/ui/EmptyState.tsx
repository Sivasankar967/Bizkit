import { Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

interface EmptyStateProps {
  icon?: keyof typeof Ionicons.glyphMap;
  title: string;
  message?: string;
  action?: React.ReactNode;
}

export function EmptyState({
  icon = "documents-outline",
  title,
  message,
  action,
}: EmptyStateProps) {
  return (
    <View className="flex-1 items-center justify-center px-8 py-16">
      <View className="mb-4 h-20 w-20 items-center justify-center rounded-full bg-slate-100">
        <Ionicons name={icon} size={36} color="#94A3B8" />
      </View>
      <Text className="mb-1 text-center text-lg font-semibold text-ink">
        {title}
      </Text>
      {message ? (
        <Text className="mb-5 text-center text-base text-muted">{message}</Text>
      ) : null}
      {action}
    </View>
  );
}
