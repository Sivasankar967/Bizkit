import { useState } from "react";
import { Platform, Pressable, Text, View } from "react-native";
import DateTimePicker, {
  type DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import { Ionicons } from "@expo/vector-icons";

import { dateToIso, formatDateIndian, isoToDate } from "../../utils/formatCurrency";

interface DateFieldProps {
  label: string;
  required?: boolean;
  value: string; // ISO YYYY-MM-DD
  onChange: (iso: string) => void;
}

export function DateField({ label, required, value, onChange }: DateFieldProps) {
  const [show, setShow] = useState(false);

  const handleChange = (event: DateTimePickerEvent, selected?: Date) => {
    if (Platform.OS === "android") setShow(false);
    if (event.type === "set" && selected) {
      onChange(dateToIso(selected));
    }
  };

  return (
    <View className="mb-4 flex-1">
      <Text className="mb-1.5 text-sm font-medium text-muted">
        {label}
        {required ? <Text className="text-danger"> *</Text> : null}
      </Text>
      <Pressable
        onPress={() => setShow(true)}
        className="flex-row items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 active:opacity-70"
      >
        <Text className="text-base text-ink">
          {value ? formatDateIndian(value) : "Select date"}
        </Text>
        <Ionicons name="calendar-outline" size={18} color="#64748B" />
      </Pressable>
      {show ? (
        <DateTimePicker
          value={value ? isoToDate(value) : new Date()}
          mode="date"
          display={Platform.OS === "ios" ? "inline" : "default"}
          onChange={handleChange}
        />
      ) : null}
      {Platform.OS === "ios" && show ? (
        <Pressable
          onPress={() => setShow(false)}
          className="mt-2 self-end rounded-lg bg-slate-100 px-4 py-2"
        >
          <Text className="font-medium text-primary">Done</Text>
        </Pressable>
      ) : null}
    </View>
  );
}
