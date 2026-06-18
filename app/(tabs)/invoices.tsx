import { useCallback, useMemo, useState } from "react";
import { Alert, FlatList, Pressable, Text, View } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import { InvoiceCard } from "../../components/InvoiceCard";
import { EmptyState } from "../../components/ui/EmptyState";
import { Fab } from "../../components/ui/Fab";
import { Loading } from "../../components/ui/Loading";
import {
  HeaderIconButton,
  ScreenHeader,
} from "../../components/ui/ScreenHeader";
import { SearchBar } from "../../components/ui/SearchBar";
import { Button } from "../../components/ui/Button";
import { useInvoiceStore } from "../../store/useInvoiceStore";
import type { InvoiceStatus } from "../../types";

type Filter = "all" | InvoiceStatus;
const FILTERS: Filter[] = ["all", "pending", "paid", "overdue"];

export default function InvoicesScreen() {
  const router = useRouter();
  const { invoices, loading, load, remove } = useInvoiceStore();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return invoices.filter((inv) => {
      const matchesFilter = filter === "all" || inv.status === filter;
      const matchesQuery =
        !q ||
        inv.client_name.toLowerCase().includes(q) ||
        inv.invoice_number.toLowerCase().includes(q);
      return matchesFilter && matchesQuery;
    });
  }, [invoices, query, filter]);

  const handleDelete = (id: number) => {
    Alert.alert("Delete invoice?", "This cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => remove(id),
      },
    ]);
  };

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
      <ScreenHeader
        title="Invoices"
        subtitle="Track your billing"
        right={
          <HeaderIconButton onPress={() => router.push("/quotation")}>
            <Ionicons name="reader-outline" size={20} color="#2563EB" />
          </HeaderIconButton>
        }
      />
      <View className="flex-1 px-4">
        {invoices.length > 0 ? (
          <>
            <SearchBar
              value={query}
              onChangeText={setQuery}
              placeholder="Search by client or invoice no."
            />
            <View className="mb-3 flex-row gap-2">
              {FILTERS.map((f) => {
                const active = filter === f;
                return (
                  <Pressable
                    key={f}
                    onPress={() => setFilter(f)}
                    className={`flex-1 items-center rounded-lg py-2 ${
                      active ? "bg-primary" : "bg-white border border-slate-200"
                    }`}
                  >
                    <Text
                      className={`text-xs font-semibold capitalize ${
                        active ? "text-white" : "text-muted"
                      }`}
                    >
                      {f}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </>
        ) : null}

        {loading && invoices.length === 0 ? (
          <Loading message="Loading invoices..." />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon="document-text-outline"
            title={
              invoices.length === 0 ? "No invoices yet" : "No invoices found"
            }
            message={
              invoices.length === 0
                ? "Create your first invoice to get started."
                : "Try a different search or filter."
            }
            action={
              invoices.length === 0 ? (
                <Button
                  title="New Invoice"
                  fullWidth={false}
                  onPress={() => router.push("/invoice/create")}
                />
              ) : undefined
            }
          />
        ) : (
          <FlatList
            data={filtered}
            keyExtractor={(item) => String(item.id)}
            renderItem={({ item }) => (
              <InvoiceCard
                invoice={item}
                onPress={() => router.push(`/invoice/preview?id=${item.id}`)}
                onDelete={() => handleDelete(item.id)}
              />
            )}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 90 }}
          />
        )}
      </View>
      <Fab onPress={() => router.push("/invoice/create")} />
    </SafeAreaView>
  );
}
