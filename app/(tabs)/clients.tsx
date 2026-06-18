import { useCallback, useMemo, useState } from "react";
import { FlatList, View } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { ClientCard } from "../../components/ClientCard";
import { EmptyState } from "../../components/ui/EmptyState";
import { Fab } from "../../components/ui/Fab";
import { Loading } from "../../components/ui/Loading";
import { ScreenHeader } from "../../components/ui/ScreenHeader";
import { SearchBar } from "../../components/ui/SearchBar";
import { Button } from "../../components/ui/Button";
import { useClientStore } from "../../store/useClientStore";

export default function ClientsScreen() {
  const router = useRouter();
  const { clients, loading, load } = useClientStore();
  const [query, setQuery] = useState("");

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return clients;
    return clients.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q)
    );
  }, [clients, query]);

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
      <ScreenHeader title="Clients" subtitle="Manage your customers" />
      <View className="flex-1 px-4">
        {clients.length > 0 ? (
          <SearchBar
            value={query}
            onChangeText={setQuery}
            placeholder="Search by name or phone"
          />
        ) : null}

        {loading && clients.length === 0 ? (
          <Loading message="Loading clients..." />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon="people-outline"
            title={query ? "No matches" : "No clients yet"}
            message={
              query
                ? "Try a different search."
                : "Add your first client to start creating invoices."
            }
            action={
              !query ? (
                <Button
                  title="Add Client"
                  fullWidth={false}
                  onPress={() => router.push("/client/add")}
                />
              ) : undefined
            }
          />
        ) : (
          <FlatList
            data={filtered}
            keyExtractor={(item) => String(item.id)}
            renderItem={({ item }) => (
              <ClientCard
                client={item}
                onPress={() => router.push(`/client/${item.id}`)}
              />
            )}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 90 }}
          />
        )}
      </View>
      <Fab onPress={() => router.push("/client/add")} />
    </SafeAreaView>
  );
}
