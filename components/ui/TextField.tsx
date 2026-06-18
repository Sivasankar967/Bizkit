import { Text, TextInput, View, type TextInputProps } from "react-native";

interface TextFieldProps extends TextInputProps {
  label: string;
  required?: boolean;
  error?: string;
  hint?: string;
}

export function TextField({
  label,
  required,
  error,
  hint,
  className,
  ...props
}: TextFieldProps) {
  return (
    <View className="mb-4">
      <Text className="mb-1.5 text-sm font-medium text-muted">
        {label}
        {required ? <Text className="text-danger"> *</Text> : null}
      </Text>
      <TextInput
        placeholderTextColor="#94A3B8"
        className={`rounded-xl border bg-white px-4 py-3 text-base text-ink ${
          error ? "border-danger" : "border-slate-200"
        } ${className ?? ""}`}
        {...props}
      />
      {hint && !error ? (
        <Text className="mt-1 text-xs text-muted">{hint}</Text>
      ) : null}
      {error ? <Text className="mt-1 text-xs text-danger">{error}</Text> : null}
    </View>
  );
}
