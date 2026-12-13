import { useEffect, useRef, useState } from "react";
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
    prefsError,
    settings,
    savedItems,
    savedIds,
    setHighContrast,
    setDataSaver,
    setLargeFont,
    setLastQuery,
    toggleSaveArtwork,
    removeSavedArtwork,
  } = useAppPrefs();

  const [text, setText] = useState("cat");
  const [selectedArtwork, setSelectedArtwork] = useState<Artwork | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [unlockedImages, setUnlockedImages] = useState<Set<number>>(new Set());
  const [failedImages, setFailedImages] = useState<Set<number>>(new Set());
  const bootedRef = useRef(false);

  const {
    items,
    total,
    status,
    errorMsg,
    loadMoreErrorMsg,
    hasMore,
    search,
    loadMore,
  } = useArtworkSearch();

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
    setFailedImages(new Set());
    setLastQuery(clean);
    search(clean);
  };

  const unlockImage = (id: number) => {
    setFailedImages((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
    setUnlockedImages((prev) => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  };

  const markImageFailed = (id: number) => {
    setFailedImages((prev) => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  };

  const hc = settings.highContrast;
  const lf = settings.largeFont;
  const scale = lf ? 1.3 : 1;
  const fs = (size: number) => Math.round(size * scale);

  const bg = hc ? "#000000" : "#ffffff";
  const fg = hc ? "#ffffff" : "#111111";
  const muted = hc ? "#f3f4f6" : "#444444";
  const cardBg = hc ? "#141414" : "#fafafa";
  const border = hc ? "#ffffff" : "#d0d7de";
  const accent = hc ? "#ffd000" : "#1b4332";
  const accentText = hc ? "#000000" : "#ffffff";
  const errorColor = hc ? "#ffd000" : "#9b1c1c";

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      <View style={styles.topRow}>
        <View style={styles.titleCol}>
          <Text
            style={[
              styles.title,
              { color: fg, fontSize: fs(25), lineHeight: fs(31) },
            ]}
          >
            Pocket Gallery
          </Text>
          <Text
            style={[
              styles.source,
              { color: muted, fontSize: fs(13), lineHeight: fs(18) },
            ]}
          >
            Cleveland Museum (CC0) • Saved: {savedItems.length}
          </Text>
        </View>
        <Pressable
          style={[styles.settingsBtn, { borderColor: border }]}
          onPress={() => setSettingsOpen(true)}
          accessibilityLabel="Open settings and saved works"
        >
          <Text
            style={[
              styles.settingsBtnText,
              { color: fg, fontSize: fs(14), lineHeight: fs(20) },
            ]}
          >
            Saved & Settings
          </Text>
        </Pressable>
      </View>

      {prefsError && (
        <View
          style={[
            styles.noticeBanner,
            { backgroundColor: cardBg, borderColor: border },
          ]}
        >
          <Text
            style={[
              styles.noticeText,
              { color: errorColor, fontSize: fs(13), lineHeight: fs(18) },
            ]}
          >
            {prefsError}
          </Text>
        </View>
      )}

      <View style={styles.row}>
        <TextInput
          style={[
            styles.input,
            {
              backgroundColor: bg,
              color: fg,
              borderColor: border,
              fontSize: fs(16),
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
          <Text
            style={[
              styles.buttonText,
              { color: accentText, fontSize: fs(16), lineHeight: fs(22) },
            ]}
          >
            Search
          </Text>
        </Pressable>
      </View>

      {status === "loading" && (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color={accent} />
          <Text style={{ color: fg, fontSize: fs(15) }}>
            Loading artworks...
          </Text>
        </View>
      )}

      {status === "error" && (
        <View style={styles.centerBox}>
          <Text
            style={[
              styles.errorText,
              { color: errorColor, fontSize: fs(15), lineHeight: fs(21) },
            ]}
          >
            {errorMsg}
          </Text>
          <Pressable
            style={[styles.button, { backgroundColor: accent }]}
            onPress={() => triggerSearch(text)}
          >
            <Text
              style={[
                styles.buttonText,
                { color: accentText, fontSize: fs(16), lineHeight: fs(22) },
              ]}
            >
              Try again
            </Text>
          </Pressable>
        </View>
      )}

      {status === "empty" && (
        <View style={styles.centerBox}>
          <Text style={{ color: fg, fontSize: fs(15) }}>
            No artworks found for "{text}".
          </Text>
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
              (!settings.dataSaver || unlockedImages.has(item.id)) &&
              !failedImages.has(item.id);
            const hasFailed = Boolean(item.imageUrl) && failedImages.has(item.id);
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
                      onError={() => markImageFailed(item.id)}
                      accessibilityLabel={item.title}
                    />
                  ) : hasFailed ? (
                    <View
                      style={[
                        styles.image,
                        styles.noImage,
                        { borderColor: border },
                      ]}
                    >
                      <Text
                        style={{
                          color: fg,
                          fontWeight: "600",
                          fontSize: fs(14),
                          textAlign: "center",
                        }}
                      >
                        Picture could not be loaded (check connection)
                      </Text>
                      <Pressable
                        style={[styles.loadImgBtn, { backgroundColor: accent }]}
                        onPress={(e) => {
                          e.stopPropagation();
                          unlockImage(item.id);
                        }}
                        accessibilityLabel={`Retry loading image for ${item.title}`}
                      >
                        <Text
                          style={[
                            styles.loadImgText,
                            {
                              color: accentText,
                              fontSize: fs(14),
                              lineHeight: fs(20),
                            },
                          ]}
                        >
                          Retry image
                        </Text>
                      </Pressable>
                    </View>
                  ) : (
                    <View
                      style={[
                        styles.image,
                        styles.noImage,
                        { borderColor: border },
                      ]}
                    >
                      <Text
                        style={{
                          color: fg,
                          fontWeight: "600",
                          fontSize: fs(14),
                        }}
                      >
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
                          style={[
                            styles.loadImgText,
                            {
                              color: accentText,
                              fontSize: fs(14),
                              lineHeight: fs(20),
                            },
                          ]}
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
                    <Text style={{ color: fg, fontSize: fs(14) }}>
                      No picture available
                    </Text>
                  </View>
                )}

                <Text
                  style={[
                    styles.artworkTitle,
                    { color: fg, fontSize: fs(17), lineHeight: fs(23) },
                  ]}
                >
                  {item.title}
                </Text>
                {item.creator && (
                  <Text
                    style={[
                      styles.creator,
                      { color: muted, fontSize: fs(14), lineHeight: fs(20) },
                    ]}
                  >
                    {item.creator}
                  </Text>
                )}
                {isSaved && (
                  <Text
                    style={[
                      styles.savedBadge,
                      { color: fg, fontSize: fs(13), lineHeight: fs(18) },
                    ]}
                  >
                    Saved in SQLite
                  </Text>
                )}
              </Pressable>
            );
          }}
          ListFooterComponent={
            <View style={styles.footer}>
              <Text
                style={[
                  styles.countText,
                  { color: muted, fontSize: fs(14), lineHeight: fs(20) },
                ]}
              >
                Showing {items.length} of {total}
              </Text>
              {loadMoreErrorMsg && (
                <Text
                  style={[
                    styles.errorText,
                    {
                      color: errorColor,
                      fontSize: fs(14),
                      lineHeight: fs(20),
                    },
                  ]}
                >
                  {loadMoreErrorMsg}
                </Text>
              )}
              {status === "loadingMore" && (
                <ActivityIndicator size="small" color={accent} />
              )}
              {hasMore && status !== "loadingMore" && (
                <Pressable
                  style={[styles.loadMoreButton, { backgroundColor: accent }]}
                  onPress={loadMore}
                  accessibilityLabel="Load more artworks"
                >
                  <Text
                    style={[
                      styles.loadMoreText,
                      {
                        color: accentText,
                        fontSize: fs(16),
                        lineHeight: fs(22),
                      },
                    ]}
                  >
                    {loadMoreErrorMsg ? "Retry load more" : "Load more"}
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
        largeFont={lf}
        onToggleSave={toggleSaveArtwork}
        onClose={() => setSelectedArtwork(null)}
      />

      <SettingsModal
        visible={settingsOpen}
        highContrast={hc}
        dataSaver={settings.dataSaver}
        largeFont={lf}
        savedItems={savedItems}
        onToggleHighContrast={setHighContrast}
        onToggleDataSaver={setDataSaver}
        onToggleLargeFont={setLargeFont}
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
    flexWrap: "wrap",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
    marginBottom: 10,
  },
  titleCol: {
    flex: 1,
    minWidth: 160,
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
  noticeBanner: {
    borderWidth: 1.5,
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
  },
  noticeText: {
    fontWeight: "600",
  },
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 14,
  },
  input: {
    flex: 1,
    minWidth: 180,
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