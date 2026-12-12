import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Artwork } from "../api/museum";
import DetailModal from "../components/DetailModal";
import SettingsModal from "../components/SettingsModal";
import { useAppPrefs } from "../hooks/useAppPrefs";
import { useArtworkSearch } from "../hooks/useArtworkSearch";

export default function SearchScreen() {
  const {
    ready,
    settings,
    savedItems,
    savedIds,
    setHighContrast,
    setDataSaver,
    setLastQuery,
    toggleSaveArtwork,
    removeSavedArtwork,
  } = useAppPrefs();

  const [text, setText] = useState("cat");
  const [selectedArtwork, setSelectedArtwork] = useState<Artwork | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [unlockedImages, setUnlockedImages] = useState<Set<number>>(new Set());
  const bootedRef = useRef(false);

  const { items, total, status, errorMsg, hasMore, search, loadMore } =
    useArtworkSearch();

  useEffect(() => {
    if (!ready || bootedRef.current) return;
    bootedRef.current = true;
    setText(settings.lastQuery);
    search(settings.lastQuery);
  }, [ready, settings.lastQuery, search]);

  const triggerSearch = (q: string) => {
    const clean = q.trim();
    if (!clean) return;
    setUnlockedImages(new Set());
    setLastQuery(clean);
    search(clean);
  };

  const unlockImage = (id: number) => {
    setUnlockedImages((prev) => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  };

  const hc = settings.highContrast;
  const bg = hc ? "#000000" : "#ffffff";
  const fg = hc ? "#ffffff" : "#111111";
  const muted = hc ? "#f3f4f6" : "#444444";
  const cardBg = hc ? "#141414" : "#fafafa";
  const border = hc ? "#ffffff" : "#d0d7de";
  const accent = hc ? "#ffd000" : "#1b4332";
  const accentText = hc ? "#000000" : "#ffffff";

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      <View style={styles.topRow}>
        <View style={styles.titleCol}>
          <Text style={[styles.title, { color: fg }]}>Pocket Gallery</Text>
          <Text style={[styles.source, { color: muted }]}>
            Cleveland Museum (CC0) • Saved: {savedItems.length}
          </Text>
        </View>
        <Pressable
          style={[styles.settingsBtn, { borderColor: border }]}
          onPress={() => setSettingsOpen(true)}
          accessibilityLabel="Open settings and saved works"
        >
          <Text style={[styles.settingsBtnText, { color: fg }]}>
            Saved & Settings
          </Text>
        </Pressable>
      </View>

      <View style={styles.row}>
        <TextInput
          style={[
            styles.input,
            {
              backgroundColor: bg,
              color: fg,
              borderColor: border,
            },
          ]}
          value={text}
          onChangeText={setText}
          placeholder="Type e.g. cat, bird, tree"
          placeholderTextColor={muted}
          accessibilityLabel="Search artworks"
        />
        <Pressable
          style={[styles.button, { backgroundColor: accent }]}
          onPress={() => triggerSearch(text)}
          accessibilityLabel="Search button"
        >
          <Text style={[styles.buttonText, { color: accentText }]}>
            Search
          </Text>
        </Pressable>
      </View>

      {status === "loading" && (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color={accent} />
          <Text style={{ color: fg }}>Loading artworks...</Text>
        </View>
      )}

      {status === "error" && (
        <View style={styles.centerBox}>
          <Text style={[styles.errorText, { color: hc ? "#ffd000" : "#9b1c1c" }]}>
            {errorMsg}
          </Text>
          <Pressable
            style={[styles.button, { backgroundColor: accent }]}
            onPress={() => triggerSearch(text)}
          >
            <Text style={[styles.buttonText, { color: accentText }]}>
              Try again
            </Text>
          </Pressable>
        </View>
      )}

      {status === "empty" && (
        <View style={styles.centerBox}>
          <Text style={{ color: fg }}>No artworks found for "{text}".</Text>
        </View>
      )}

      {(status === "success" || status === "loadingMore") && (
        <FlatList
          data={items}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => {
            const shouldLoadImage =
              Boolean(item.imageUrl) &&
              (!settings.dataSaver || unlockedImages.has(item.id));
            const isSaved = savedIds.has(item.id);

            return (
              <Pressable
                style={[
                  styles.card,
                  { backgroundColor: cardBg, borderColor: border },
                ]}
                onPress={() => setSelectedArtwork(item)}
                accessibilityLabel={`Open details for ${item.title}`}
              >
                {item.imageUrl ? (
                  shouldLoadImage ? (
                    <Image
                      source={{ uri: item.imageUrl }}
                      style={styles.image}
                      resizeMode="cover"
                      accessibilityLabel={item.title}
                    />
                  ) : (
                    <View
                      style={[
                        styles.image,
                        styles.noImage,
                        { borderColor: border },
                      ]}
                    >
                      <Text style={{ color: fg, fontWeight: "600" }}>
                        Data saver active — image not loaded
                      </Text>
                      <Pressable
                        style={[styles.loadImgBtn, { backgroundColor: accent }]}
                        onPress={(e) => {
                          e.stopPropagation();
                          unlockImage(item.id);
                        }}
                        accessibilityLabel={`Load image for ${item.title}`}
                      >
                        <Text
                          style={[styles.loadImgText, { color: accentText }]}
                        >
                          Load image
                        </Text>
                      </Pressable>
                    </View>
                  )
                ) : (
                  <View
                    style={[
                      styles.image,
                      styles.noImage,
                      { borderColor: border },
                    ]}
                  >
                    <Text style={{ color: fg }}>No picture available</Text>
                  </View>
                )}

                <Text style={[styles.artworkTitle, { color: fg }]}>
                  {item.title}
                </Text>
                {item.creator && (
                  <Text style={[styles.creator, { color: muted }]}>
                    {item.creator}
                  </Text>
                )}
                {isSaved && (
                  <Text style={[styles.savedBadge, { color: fg }]}>Saved</Text>
                )}
              </Pressable>
            );
          }}
          ListFooterComponent={
            <View style={styles.footer}>
              <Text style={[styles.countText, { color: muted }]}>
                Showing {items.length} of {total}
              </Text>
              {status === "loadingMore" && (
                <ActivityIndicator size="small" color={accent} />
              )}
              {hasMore && status !== "loadingMore" && (
                <Pressable
                  style={[styles.loadMoreButton, { backgroundColor: accent }]}
                  onPress={loadMore}
                  accessibilityLabel="Load more artworks"
                >
                  <Text style={[styles.loadMoreText, { color: accentText }]}>
                    Load more
                  </Text>
                </Pressable>
              )}
            </View>
          }
        />
      )}

      <DetailModal
        artwork={selectedArtwork}
        isSaved={selectedArtwork ? savedIds.has(selectedArtwork.id) : false}
        highContrast={hc}
        onToggleSave={toggleSaveArtwork}
        onClose={() => setSelectedArtwork(null)}
      />

      <SettingsModal
        visible={settingsOpen}
        highContrast={hc}
        dataSaver={settings.dataSaver}
        savedItems={savedItems}
        onToggleHighContrast={setHighContrast}
        onToggleDataSaver={setDataSaver}
        onOpenSavedArtwork={(art: Artwork) => {
          setSettingsOpen(false);
          setSelectedArtwork(art);
        }}
        onRemoveSaved={removeSavedArtwork}
        onClose={() => setSettingsOpen(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 50,
    paddingHorizontal: 16,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
    marginBottom: 10,
  },
  titleCol: {
    flex: 1,
  },
  title: {
    fontSize: 25,
    fontWeight: "700",
  },
  source: {
    fontSize: 13,
  },
  settingsBtn: {
    minHeight: 48,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1.5,
    justifyContent: "center",
    alignItems: "center",
  },
  settingsBtnText: {
    fontSize: 14,
    fontWeight: "700",
  },
  row: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 14,
  },
  input: {
    flex: 1,
    borderWidth: 1.5,
    borderRadius: 8,
    paddingHorizontal: 12,
    minHeight: 48,
    fontSize: 16,
  },
  button: {
    paddingHorizontal: 18,
    minHeight: 48,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "700",
  },
  centerBox: {
    paddingVertical: 24,
    alignItems: "center",
    gap: 10,
  },
  errorText: {
    fontSize: 15,
    fontWeight: "700",
    textAlign: "center",
  },
  list: {
    paddingBottom: 32,
    gap: 14,
  },
  card: {
    borderWidth: 1.5,
    borderRadius: 10,
    padding: 12,
  },
  image: {
    width: "100%",
    height: 200,
    borderRadius: 8,
    marginBottom: 10,
    backgroundColor: "#eaeaea",
  },
  noImage: {
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    padding: 12,
  },
  loadImgBtn: {
    minHeight: 44,
    paddingHorizontal: 16,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  loadImgText: {
    fontSize: 14,
    fontWeight: "700",
  },
  artworkTitle: {
    fontSize: 17,
    fontWeight: "700",
    marginBottom: 4,
  },
  creator: {
    fontSize: 14,
  },
  savedBadge: {
    fontSize: 13,
    fontWeight: "700",
    marginTop: 6,
  },
  footer: {
    paddingVertical: 16,
    alignItems: "center",
    gap: 10,
  },
  countText: {
    fontSize: 14,
  },
  loadMoreButton: {
    paddingHorizontal: 22,
    minHeight: 48,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  loadMoreText: {
    fontSize: 16,
    fontWeight: "700",
  },
});
