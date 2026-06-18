import { useCallback, useState } from "react";
import { Alert, ScrollView, View } from "react-native";
import {
  useFocusEffect,
  useLocalSearchParams,
  useRouter,
} from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import { PDFTemplate } from "../../components/PDFTemplate";
import { Button } from "../../components/ui/Button";
import { Loading } from "../../components/ui/Loading";
import { EmptyState } from "../../components/ui/EmptyState";
import { getInvoiceDetail, updateInvoiceStatus } from "../../db/invoices";
import {
  createQuotation,
  generateQuotationNumber,
} from "../../db/quotations";
import { useProfileStore } from "../../store/useProfileStore";
import { useProStore } from "../../store/useProStore";
import type { InvoiceDetail } from "../../types";
import { savePdfToDocuments, sharePdf, type DocumentData } from "../../utils/pdfGenerator";
import { dateToIso } from "../../utils/formatCurrency";

export default function InvoicePreviewScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const invoiceId = Number(id);
  const router = useRouter();
  const profile = useProfileStore((s) => s.profile);
  const canExportPdf = useProStore((s) => s.canExportPdf);

  const [detail, setDetail] = useState<InvoiceDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState(false);

  const reload = useCallback(async () => {
    const d = await getInvoiceDetail(invoiceId);
    setDetail(d);
    setLoading(false);
  }, [invoiceId]);

  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload])
  );

  if (loading) return <Loading message="Loading invoice..." />;
  if (!detail || !profile) {
    return (
      <EmptyState
        icon="document-outline"
        title="Invoice not found"
        message="This invoice may have been deleted."
      />
    );
  }

  const docData: DocumentData = {
    type: "invoice",
    number: detail.invoice_number,
    date: detail.date,
    dueOrValidityDate: detail.due_date,
    notes: detail.notes,
    items: detail.items,
    profile,
    client: detail.client,
  };

  const requirePro = (): boolean => {
    const check = canExportPdf();
    if (!check.allowed) {
      Alert.alert("Pro feature", check.reason, [
        { text: "Not now", style: "cancel" },
        { text: "Upgrade", onPress: () => router.push("/subscription/upgrade") },
      ]);
      return false;
    }
    return true;
  };

  const onDownload = async () => {
    if (!requirePro()) return;
    setWorking(true);
    try {
      await savePdfToDocuments(docData);
      Alert.alert("Saved", `${detail.invoice_number}.pdf saved to app documents.`);
    } catch {
      Alert.alert("Error", "Could not generate the PDF. Please try again.");
    } finally {
      setWorking(false);
    }
  };

  const onShare = async () => {
    if (!requirePro()) return;
    setWorking(true);
    try {
      await sharePdf(docData);
    } catch {
      Alert.alert("Error", "Could not share the PDF. Please try again.");
    } finally {
      setWorking(false);
    }
  };

  const onMarkPaid = async () => {
    await updateInvoiceStatus(invoiceId, "paid");
    reload();
  };

  const onConvert = async () => {
    Alert.alert(
      "Convert to Quotation",
      "Create a new quotation from this invoice?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Convert",
          onPress: async () => {
            setWorking(true);
            try {
              const number = await generateQuotationNumber();
              const validity = new Date();
              validity.setDate(validity.getDate() + 15);
              const newId = await createQuotation({
                quotation_number: number,
                client_id: detail.client_id,
                date: detail.date,
                validity_date: dateToIso(validity),
                status: "pending",
                notes: detail.notes,
                subtotal: detail.subtotal,
                gst_amount: detail.gst_amount,
                total: detail.total,
                items: detail.items.map((it) => ({
                  name: it.name,
                  quantity: it.quantity,
                  unit: it.unit,
                  rate: it.rate,
                  gst_percent: it.gst_percent,
                  amount: it.amount,
                })),
              });
              router.replace(`/quotation/preview?id=${newId}`);
            } catch {
              Alert.alert("Error", "Could not convert the invoice.");
            } finally {
              setWorking(false);
            }
          },
        },
      ]
    );
  };

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
      showsVerticalScrollIndicator={false}
    >
      <PDFTemplate data={docData} />

      <View className="mt-5 gap-3">
        <View className="flex-row gap-3">
          <View className="flex-1">
            <Button
              title="Download PDF"
              variant="outline"
              loading={working}
              icon={
                <Ionicons name="download-outline" size={18} color="#0F172A" />
              }
              onPress={onDownload}
            />
          </View>
          <View className="flex-1">
            <Button
              title="WhatsApp"
              variant="success"
              loading={working}
              icon={<Ionicons name="logo-whatsapp" size={18} color="#fff" />}
              onPress={onShare}
            />
          </View>
        </View>

        {detail.status !== "paid" ? (
          <Button
            title="Mark as Paid"
            variant="primary"
            icon={<Ionicons name="checkmark-circle" size={18} color="#fff" />}
            onPress={onMarkPaid}
          />
        ) : null}

        <Button
          title="Convert to Quotation"
          variant="secondary"
          onPress={onConvert}
        />
      </View>
    </ScrollView>
  );
}
