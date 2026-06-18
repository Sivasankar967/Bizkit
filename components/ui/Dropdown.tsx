import { useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

export interface DropdownOption<T extends string | number> {
  label: string;
  value: T;
}

interface DropdownProps<T extends string | number> {
  label?: string;
  required?: boolean;
  value: T | null;
  options: DropdownOption<T>[];
  placeholder?: string;
  onChange: (value: T) => void;
  compact?: boolean;
}

export function Dropdown<T extends string | number>({
  label,
  required,
  value,
  options,
  placeholder = "Select",
  onChange,
  compact = false,
}: DropdownProps<T>) {
  const [open, setOpen] = useState(false);
  const selected = options.find((o) => o.value === value);

  return (
    <View className={compact ? "" : "mb-4"}>
      {label ? (
        <Text className="mb-1.5 text-sm font-medium text-muted">
          {label}
          {required ? <Text className="text-danger"> *</Text> : null}
        </Text>
      ) : null}
      <Pressable
        onPress={() => setOpen(true)}
        className="flex-row items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 active:opacity-70"
      >
        <Text className={`text-base ${selected ? "text-ink" : "text-slate-400"}`}>
          {selected ? selected.label : placeholder}
        </Text>
        <Ionicons name="chevron-down" size={18} color="#64748B" />
      </Pressable>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable
          onPress={() => setOpen(false)}
          className="flex-1 justify-end bg-black/40"
        >
          <Pressable className="max-h-[60%] rounded-t-3xl bg-white p-4" onPress={() => {}}>
            {label ? (
              <Text className="mb-3 text-center text-base font-semibold text-ink">
                {label}
              </Text>
            ) : null}
            <ScrollView>
              {options.map((opt) => {
                const isSelected = opt.value === value;
                return (
                  <Pressable
                    key={String(opt.value)}
                    onPress={() => {
                      onChange(opt.value);
                      setOpen(false);
                    }}
                    className={`flex-row items-center justify-between rounded-xl px-4 py-3.5 ${
                      isSelected ? "bg-blue-50" : ""
                    } active:bg-slate-100`}
                  >
                    <Text
                      className={`text-base ${
                        isSelected ? "font-semibold text-primary" : "text-ink"
                      }`}
                    >
                      {opt.label}
                    </Text>
                    {isSelected ? (
                      <Ionicons name="checkmark" size={20} color="#2563EB" />
                    ) : null}
                  </Pressable>
                );
              })}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}
