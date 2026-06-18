import { useEffect, useState } from "react";
import { Alert } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";

import { DocumentForm, type DocumentFormResult } from "../../components/DocumentForm";
import { Loading } from "../../components/ui/Loading";
import { createInvoice, generateInvoiceNumber } from "../../db/invoices";
import { useProStore } from "../../store/useProStore";
import { todayIso, dateToIso } from "../../utils/formatCurrency";

export default function CreateInvoiceScreen() {
  const router = useRouter();
  const { clientId } = useLocalSearchParams<{ clientId?: string }>();
  const canCreateInvoice = useProStore((s) => s.canCreateInvoice);

  const [number, setNumber] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const today = todayIso();
  const due = new Date();
  due.setDate(due.getDate() + 15);
  const dueIso = dateToIso(due);

  useEffect(() => {
    generateInvoiceNumber().then(setNumber);
  }, []);

  const persist = async (
    result: DocumentFormResult,
    status: "pending"
  ): Promise<number | null> => {
    const limit = await canCreateInvoice();
    if (!limit.allowed) {
      Alert.alert("Upgrade to Pro", limit.reason, [
        { text: "Not now", style: "cancel" },
        { text: "Upgrade", onPress: () => router.push("/subscription/upgrade") },
      ]);
      return null;
    }
    setBusy(true);
    try {
      const id = await createInvoice({
        invoice_number: result.number,
        client_id: result.client_id,
        date: result.date,
        due_date: result.secondDate,
        status,
        notes: result.notes,
        subtotal: result.totals.subtotal,
        gst_amount: result.totals.totalGst,
        total: result.totals.grandTotal,
        items: result.items,
      });
      return id;
    } catch {
      Alert.alert("Error", "Could not save the invoice. Please try again.");
      return null;
    } finally {
      setBusy(false);
    }
  };

  const onPreview = async (result: DocumentFormResult) => {
    const id = await persist(result, "pending");
    if (id) router.replace(`/invoice/preview?id=${id}`);
  };

  const onSaveDraft = async (result: DocumentFormResult) => {
    const id = await persist(result, "pending");
    if (id) {
      router.replace("/(tabs)/invoices");
    }
  };

  if (!number) return <Loading message="Preparing invoice..." />;

  return (
    <DocumentForm
      type="invoice"
      initialNumber={number}
      initialClientId={clientId ? Number(clientId) : undefined}
      initialDate={today}
      initialSecondDate={dueIso}
      secondDateLabel="Due Date"
      primaryLabel="Preview PDF"
      secondaryLabel="Save Draft"
      busy={busy}
      onPrimary={onPreview}
      onSecondary={onSaveDraft}
    />
  );
}
