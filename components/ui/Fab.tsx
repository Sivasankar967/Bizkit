import { Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";

export function Fab({
  onPress,
  icon = "add",
}: {
  onPress: () => void;
  icon?: keyof typeof Ionicons.glyphMap;
}) {
  return (
    <Pressable
      onPress={onPress}
      className="absolute bottom-6 right-5 h-14 w-14 items-center justify-center rounded-full bg-primary active:opacity-80"
      style={{
        shadowColor: "#2563EB",
        shadowOpacity: 0.4,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 4 },
        elevation: 6,
      }}
    >
      <Ionicons name={icon} size={28} color="#fff" />
    </Pressable>
  );
}
