import { useEffect, useState } from "react";
import { Alert } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";

import {
  DocumentForm,
  type DocumentFormResult,
} from "../../components/DocumentForm";
import { Loading } from "../../components/ui/Loading";
import {
  createQuotation,
  generateQuotationNumber,
} from "../../db/quotations";
import { dateToIso, todayIso } from "../../utils/formatCurrency";

export default function CreateQuotationScreen() {
  const router = useRouter();
  const { clientId } = useLocalSearchParams<{ clientId?: string }>();

  const [number, setNumber] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const today = todayIso();
  const validity = new Date();
  validity.setDate(validity.getDate() + 15);
  const validityIso = dateToIso(validity);

  useEffect(() => {
    generateQuotationNumber().then(setNumber);
  }, []);

  const persist = async (result: DocumentFormResult): Promise<number | null> => {
    setBusy(true);
    try {
      return await createQuotation({
        quotation_number: result.number,
        client_id: result.client_id,
        date: result.date,
        validity_date: result.secondDate,
        status: "pending",
        notes: result.notes,
        subtotal: result.totals.subtotal,
        gst_amount: result.totals.totalGst,
        total: result.totals.grandTotal,
        items: result.items,
      });
    } catch {
      Alert.alert("Error", "Could not save the quotation. Please try again.");
      return null;
    } finally {
      setBusy(false);
    }
  };

  const onPreview = async (result: DocumentFormResult) => {
    const id = await persist(result);
    if (id) router.replace(`/quotation/preview?id=${id}`);
  };

  const onSaveDraft = async (result: DocumentFormResult) => {
    const id = await persist(result);
    if (id) router.replace("/quotation");
  };

  if (!number) return <Loading message="Preparing quotation..." />;

  return (
    <DocumentForm
      type="quotation"
      initialNumber={number}
      initialClientId={clientId ? Number(clientId) : undefined}
      initialDate={today}
      initialSecondDate={validityIso}
      secondDateLabel="Valid Until"
      primaryLabel="Preview PDF"
      secondaryLabel="Save Draft"
      busy={busy}
      onPrimary={onPreview}
      onSecondary={onSaveDraft}
    />
  );
}
