import { ActivityIndicator, Text, View } from "react-native";
import { colors } from "../../constants/theme";

export function Loading({ message }: { message?: string }) {
  return (
    <View className="flex-1 items-center justify-center bg-background py-16">
      <ActivityIndicator size="large" color={colors.primary} />
      {message ? (
        <Text className="mt-3 text-base text-muted">{message}</Text>
      ) : null}
    </View>
  );
}
