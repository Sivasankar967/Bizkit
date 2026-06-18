import { useCallback, useState } from "react";
import {
  Alert,
  Linking,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import {
  useFocusEffect,
  useLocalSearchParams,
  useRouter,
  useNavigation,
} from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import { InvoiceCard } from "../../components/InvoiceCard";
import { EmptyState } from "../../components/ui/EmptyState";
import { Loading } from "../../components/ui/Loading";
import { getClient } from "../../db/clients";
import {
  getClientInvoiceSummary,
  listInvoicesByClient,
  deleteInvoice,
} from "../../db/invoices";
import type { Client, InvoiceWithClient } from "../../types";
import { formatCurrency } from "../../utils/formatCurrency";
import { colors } from "../../constants/theme";

export default function ClientDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const clientId = Number(id);
  const router = useRouter();
  const navigation = useNavigation();

  const [client, setClient] = useState<Client | null>(null);
  const [invoices, setInvoices] = useState<InvoiceWithClient[]>([]);
  const [summary, setSummary] = useState({
    totalBilled: 0,
    totalPaid: 0,
    totalPending: 0,
  });
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    const [c, inv, sum] = await Promise.all([
      getClient(clientId),
      listInvoicesByClient(clientId),
      getClientInvoiceSummary(clientId),
    ]);
    setClient(c);
    setInvoices(inv);
    setSummary(sum);
    setLoading(false);
    if (c) navigation.setOptions({ title: c.name });
  }, [clientId, navigation]);

  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload])
  );

  const call = () => {
    if (client?.phone) Linking.openURL(`tel:${client.phone}`);
  };

  const whatsapp = () => {
    if (!client?.phone) return;
    const digits = client.phone.replace(/\D/g, "");
    const withCc = digits.length === 10 ? `91${digits}` : digits;
    Linking.openURL(`whatsapp://send?phone=${withCc}`).catch(() =>
      Alert.alert("WhatsApp not found", "Please install WhatsApp to use this.")
    );
  };

  const handleDelete = (invoiceId: number) => {
    Alert.alert("Delete invoice?", "This cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          await deleteInvoice(invoiceId);
          reload();
        },
      },
    ]);
  };

  if (loading) return <Loading message="Loading client..." />;
  if (!client) {
    return (
      <EmptyState
        icon="person-outline"
        title="Client not found"
        message="This client may have been deleted."
      />
    );
  }

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
      showsVerticalScrollIndicator={false}
    >
      {/* Contact card */}
      <View className="rounded-2xl bg-white p-4">
        <Text className="text-xl font-bold text-ink">{client.name}</Text>
        {client.phone ? (
          <Text className="mt-1 text-sm text-muted">{client.phone}</Text>
        ) : null}
        {client.email ? (
          <Text className="text-sm text-muted">{client.email}</Text>
        ) : null}
        {client.address ? (
          <Text className="mt-1 text-sm text-slate-600">{client.address}</Text>
        ) : null}
        {client.gst_number ? (
          <Text className="mt-1 text-xs text-muted">
            GSTIN: {client.gst_number}
          </Text>
        ) : null}

        <View className="mt-4 flex-row gap-2">
          <QuickAction
            icon="call"
            label="Call"
            color={colors.success}
            onPress={call}
          />
          <QuickAction
            icon="logo-whatsapp"
            label="WhatsApp"
            color="#25D366"
            onPress={whatsapp}
          />
          <QuickAction
            icon="document-text"
            label="Invoice"
            color={colors.primary}
            onPress={() =>
              router.push(`/invoice/create?clientId=${client.id}`)
            }
          />
        </View>
      </View>

      {/* Summary */}
      <View className="mt-4 flex-row gap-3">
        <SummaryBox label="Billed" value={summary.totalBilled} tint="text-ink" />
        <SummaryBox
          label="Paid"
          value={summary.totalPaid}
          tint="text-success"
        />
        <SummaryBox
          label="Pending"
          value={summary.totalPending}
          tint="text-warning"
        />
      </View>

      <Text className="mb-3 mt-5 text-base font-bold text-ink">
        Invoices ({invoices.length})
      </Text>
      {invoices.length === 0 ? (
        <View className="rounded-2xl bg-white p-6">
          <Text className="text-center text-sm text-muted">
            No invoices for this client yet.
          </Text>
        </View>
      ) : (
        invoices.map((inv) => (
          <InvoiceCard
            key={inv.id}
            invoice={inv}
            onPress={() => router.push(`/invoice/preview?id=${inv.id}`)}
            onDelete={() => handleDelete(inv.id)}
          />
        ))
      )}
    </ScrollView>
  );
}

function QuickAction({
  icon,
  label,
  color,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  color: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      className="flex-1 items-center rounded-xl bg-slate-50 py-3 active:opacity-70"
    >
      <Ionicons name={icon} size={22} color={color} />
      <Text className="mt-1 text-xs font-medium text-ink">{label}</Text>
    </Pressable>
  );
}

function SummaryBox({
  label,
  value,
  tint,
}: {
  label: string;
  value: number;
  tint: string;
}) {
  return (
    <View className="flex-1 rounded-2xl bg-white p-3">
      <Text className="text-xs text-muted">{label}</Text>
      <Text className={`mt-1 text-sm font-bold ${tint}`} numberOfLines={1}>
        {formatCurrency(value)}
      </Text>
    </View>
  );
}
