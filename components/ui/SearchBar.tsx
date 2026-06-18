import { TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
}

export function SearchBar({ value, onChangeText, placeholder }: SearchBarProps) {
  return (
    <View className="mb-3 flex-row items-center rounded-xl border border-slate-200 bg-white px-3">
      <Ionicons name="search" size={18} color="#94A3B8" />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder ?? "Search"}
        placeholderTextColor="#94A3B8"
        className="flex-1 px-2 py-2.5 text-base text-ink"
      />
    </View>
  );
}
