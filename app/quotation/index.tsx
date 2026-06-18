import { useCallback, useState } from "react";
import { Alert, FlatList, Pressable, Text, View } from "react-native";
import { Swipeable } from "react-native-gesture-handler";
import { useFocusEffect, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import { EmptyState } from "../../components/ui/EmptyState";
import { Fab } from "../../components/ui/Fab";
import { Loading } from "../../components/ui/Loading";
import { Button } from "../../components/ui/Button";
import { StatusBadge } from "../../components/ui/StatusBadge";
import { deleteQuotation, listQuotations } from "../../db/quotations";
import type { QuotationWithClient } from "../../types";
import { formatCurrency, formatDateIndian } from "../../utils/formatCurrency";

export default function QuotationsScreen() {
  const router = useRouter();
  const [quotations, setQuotations] = useState<QuotationWithClient[]>([]);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    const list = await listQuotations();
    setQuotations(list);
    setLoading(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload])
  );

  const handleDelete = (id: number) => {
    Alert.alert("Delete quotation?", "This cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          await deleteQuotation(id);
          reload();
        },
      },
    ]);
  };

  if (loading) return <Loading message="Loading quotations..." />;

  return (
    <View className="flex-1 bg-background">
      {quotations.length === 0 ? (
        <EmptyState
          icon="reader-outline"
          title="No quotations yet"
          message="Create a quotation to send price estimates to clients."
          action={
            <Button
              title="New Quotation"
              fullWidth={false}
              onPress={() => router.push("/quotation/create")}
            />
          }
        />
      ) : (
        <FlatList
          data={quotations}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={{ padding: 16, paddingBottom: 90 }}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <Swipeable
              overshootRight={false}
              renderRightActions={() => (
                <Pressable
                  onPress={() => handleDelete(item.id)}
                  className="mb-3 ml-2 w-20 items-center justify-center rounded-2xl bg-danger active:opacity-80"
                >
                  <Ionicons name="trash-outline" size={22} color="#fff" />
                </Pressable>
              )}
            >
              <Pressable
                onPress={() => router.push(`/quotation/preview?id=${item.id}`)}
                className="mb-3 rounded-2xl border border-slate-100 bg-white p-4 active:opacity-80"
              >
                <View className="flex-row items-start justify-between">
                  <View className="flex-1 pr-2">
                    <Text className="text-base font-semibold text-ink">
                      {item.client_name}
                    </Text>
                    <Text className="mt-0.5 text-sm text-muted">
                      {item.quotation_number} • {formatDateIndian(item.date)}
                    </Text>
                  </View>
                  <StatusBadge status={item.status} />
                </View>
                <View className="mt-3 flex-row items-center justify-between">
                  <Text className="text-xs text-muted">Total</Text>
                  <Text className="text-lg font-bold text-success">
                    {formatCurrency(item.total)}
                  </Text>
                </View>
              </Pressable>
            </Swipeable>
          )}
        />
      )}
      <Fab onPress={() => router.push("/quotation/create")} />
    </View>
  );
}
