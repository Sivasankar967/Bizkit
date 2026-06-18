import {
  ActivityIndicator,
  Pressable,
  Text,
  View,
  type PressableProps,
} from "react-native";

type Variant = "primary" | "secondary" | "success" | "danger" | "outline";

interface ButtonProps extends Omit<PressableProps, "children"> {
  title: string;
  variant?: Variant;
  loading?: boolean;
  icon?: React.ReactNode;
  fullWidth?: boolean;
}

const VARIANT_BG: Record<Variant, string> = {
  primary: "bg-primary",
  secondary: "bg-slate-100",
  success: "bg-success",
  danger: "bg-danger",
  outline: "bg-white border border-slate-300",
};

const VARIANT_TEXT: Record<Variant, string> = {
  primary: "text-white",
  secondary: "text-ink",
  success: "text-white",
  danger: "text-white",
  outline: "text-ink",
};

export function Button({
  title,
  variant = "primary",
  loading = false,
  icon,
  fullWidth = true,
  disabled,
  ...props
}: ButtonProps) {
  const isDisabled = disabled || loading;
  return (
    <Pressable
      disabled={isDisabled}
      className={`flex-row items-center justify-center rounded-xl px-4 py-3.5 ${VARIANT_BG[variant]} ${
        fullWidth ? "w-full" : ""
      } ${isDisabled ? "opacity-50" : "active:opacity-80"}`}
      {...props}
    >
      {loading ? (
        <ActivityIndicator
          color={variant === "secondary" || variant === "outline" ? "#0F172A" : "#fff"}
        />
      ) : (
        <View className="flex-row items-center justify-center gap-2">
          {icon}
          <Text className={`text-base font-semibold ${VARIANT_TEXT[variant]}`}>
            {title}
          </Text>
        </View>
      )}
    </Pressable>
  );
}
