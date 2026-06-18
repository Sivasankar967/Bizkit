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
import {
  convertQuotationToInvoice,
  getQuotationDetail,
  updateQuotationStatus,
} from "../../db/quotations";
import { useProfileStore } from "../../store/useProfileStore";
import { useProStore } from "../../store/useProStore";
import type { QuotationDetail } from "../../types";
import {
  savePdfToDocuments,
  sharePdf,
  type DocumentData,
} from "../../utils/pdfGenerator";

export default function QuotationPreviewScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const quotationId = Number(id);
  const router = useRouter();
  const profile = useProfileStore((s) => s.profile);
  const canExportPdf = useProStore((s) => s.canExportPdf);

  const [detail, setDetail] = useState<QuotationDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState(false);

  const reload = useCallback(async () => {
    const d = await getQuotationDetail(quotationId);
    setDetail(d);
    setLoading(false);
  }, [quotationId]);

  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload])
  );

  if (loading) return <Loading message="Loading quotation..." />;
  if (!detail || !profile) {
    return (
      <EmptyState
        icon="reader-outline"
        title="Quotation not found"
        message="This quotation may have been deleted."
      />
    );
  }

  const docData: DocumentData = {
    type: "quotation",
    number: detail.quotation_number,
    date: detail.date,
    dueOrValidityDate: detail.validity_date,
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
      Alert.alert(
        "Saved",
        `${detail.quotation_number}.pdf saved to app documents.`
      );
    } catch {
      Alert.alert("Error", "Could not generate the PDF.");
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
      Alert.alert("Error", "Could not share the PDF.");
    } finally {
      setWorking(false);
    }
  };

  const setStatus = async (status: "accepted" | "rejected") => {
    await updateQuotationStatus(quotationId, status);
    reload();
  };

  const onConvert = () => {
    Alert.alert(
      "Convert to Invoice",
      "Create a new invoice from this quotation?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Convert",
          onPress: async () => {
            setWorking(true);
            try {
              const invoiceId = await convertQuotationToInvoice(quotationId);
              router.replace(`/invoice/preview?id=${invoiceId}`);
            } catch {
              Alert.alert("Error", "Could not convert the quotation.");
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

        {detail.status === "pending" ? (
          <View className="flex-row gap-3">
            <View className="flex-1">
              <Button
                title="Accept"
                variant="primary"
                onPress={() => setStatus("accepted")}
              />
            </View>
            <View className="flex-1">
              <Button
                title="Reject"
                variant="danger"
                onPress={() => setStatus("rejected")}
              />
            </View>
          </View>
        ) : null}

        <Button
          title="Convert to Invoice"
          variant="secondary"
          icon={<Ionicons name="swap-horizontal" size={18} color="#0F172A" />}
          onPress={onConvert}
        />
      </View>
    </ScrollView>
  );
}
