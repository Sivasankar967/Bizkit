import { Text, View } from "react-native";
import type { InvoiceStatus, QuotationStatus } from "../../types";

type Status = InvoiceStatus | QuotationStatus;

const STYLES: Record<Status, { bg: string; text: string; label: string }> = {
  paid: { bg: "bg-green-100", text: "text-success", label: "Paid" },
  pending: { bg: "bg-orange-100", text: "text-warning", label: "Pending" },
  overdue: { bg: "bg-red-100", text: "text-danger", label: "Overdue" },
  accepted: { bg: "bg-green-100", text: "text-success", label: "Accepted" },
  rejected: { bg: "bg-red-100", text: "text-danger", label: "Rejected" },
};

export function StatusBadge({ status }: { status: Status }) {
  const style = STYLES[status] ?? STYLES.pending;
  return (
    <View className={`rounded-full px-2.5 py-1 ${style.bg}`}>
      <Text className={`text-xs font-semibold capitalize ${style.text}`}>
        {style.label}
      </Text>
    </View>
  );
}
