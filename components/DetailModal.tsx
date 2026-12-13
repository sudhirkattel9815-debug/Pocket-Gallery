import { useEffect, useState } from "react";
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Artwork } from "../api/museum";

type Props = {
  artwork: Artwork | null;
  isSaved: boolean;
  highContrast: boolean;
  largeFont?: boolean;
  onToggleSave: (artwork: Artwork) => void | Promise<void>;
  onClose: () => void;
};

export default function DetailModal({
  artwork,
  isSaved,
  highContrast,
  largeFont = false,
  onToggleSave,
  onClose,
}: Props) {
  const [comfortView, setComfortView] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    setComfortView(false);
    setImageFailed(false);
  }, [artwork?.id]);

  if (!artwork) return null;

  const scale = largeFont ? 1.3 : 1;
  const fs = (size: number) => Math.round(size * scale);

  const bg = highContrast ? "#000000" : "#ffffff";
  const surface = highContrast ? "#141414" : "#f3f4f6";
  const fg = highContrast ? "#ffffff" : "#111111";
  const muted = highContrast ? "#f3f4f6" : "#444444";
  const border = highContrast ? "#ffffff" : "#dddddd";
  const accent = highContrast ? "#ffd000" : "#1b4332";
  const accentText = highContrast ? "#000000" : "#ffffff";

  const canShowImage = Boolean(artwork.imageUrl) && !imageFailed;

  return (
    <Modal
      visible={Boolean(artwork)}
      animationType="slide"
      onRequestClose={() => {
        if (comfortView) {
          setComfortView(false);
        } else {
          onClose();
        }
      }}
    >
      {comfortView && canShowImage ? (
        <View style={styles.comfortContainer}>
          <Pressable
            style={styles.comfortImageTouch}
            onPress={() => setComfortView(false)}
            accessibilityLabel="Exit full-screen comfort view"
          >
            <Image
              source={{ uri: artwork.imageUrl! }}
              style={styles.comfortImage}
              resizeMode="contain"
              accessibilityLabel={artwork.title}
              onError={() => {
                setImageFailed(true);
                setComfortView(false);
              }}
            />
          </Pressable>
          <Pressable
            style={styles.comfortExitButton}
            onPress={() => setComfortView(false)}
            accessibilityLabel="Close comfort view"
          >
            <Text
              style={[
                styles.comfortExitText,
                { fontSize: fs(16), lineHeight: fs(22) },
              ]}
            >
              Exit Comfort View
            </Text>
          </Pressable>
        </View>
      ) : (
        <View style={[styles.container, { backgroundColor: bg }]}>
          <View style={[styles.topBar, { borderBottomColor: border }]}>
            <Text
              style={[
                styles.topTitle,
                { color: fg, fontSize: fs(20), lineHeight: fs(26) },
              ]}
            >
              Artwork Details
            </Text>
            <View style={styles.topActions}>
              <Pressable
                style={[
                  styles.saveBtn,
                  {
                    backgroundColor: isSaved ? fg : accent,
                    borderColor: border,
                  },
                ]}
                onPress={() => onToggleSave(artwork)}
                accessibilityLabel={
                  isSaved
                    ? `Remove ${artwork.title} from saved`
                    : `Save ${artwork.title}`
                }
              >
                <Text
                  style={[
                    styles.saveText,
                    {
                      color: isSaved ? bg : accentText,
                      fontSize: fs(15),
                      lineHeight: fs(20),
                    },
                  ]}
                >
                  {isSaved ? "Saved" : "Save"}
                </Text>
              </Pressable>
              <Pressable
                style={[styles.closeButton, { borderColor: border }]}
                onPress={onClose}
                accessibilityLabel="Close details"
              >
                <Text
                  style={[
                    styles.closeText,
                    { color: fg, fontSize: fs(15), lineHeight: fs(20) },
                  ]}
                >
                  Close
                </Text>
              </Pressable>
            </View>
          </View>

          <ScrollView contentContainerStyle={styles.content}>
            {canShowImage ? (
              <View style={styles.imageBox}>
                <Pressable
                  onPress={() => setComfortView(true)}
                  accessibilityLabel="Open full-screen comfort view"
                >
                  <Image
                    source={{ uri: artwork.imageUrl! }}
                    style={[
                      styles.detailImage,
                      { backgroundColor: surface },
                      artwork.imageAspectRatio
                        ? { aspectRatio: artwork.imageAspectRatio }
                        : { height: 260 },
                    ]}
                    resizeMode="contain"
                    accessibilityLabel={artwork.title}
                    onError={() => setImageFailed(true)}
                  />
                </Pressable>
                <Pressable
                  style={[styles.comfortButton, { backgroundColor: accent }]}
                  onPress={() => setComfortView(true)}
                  accessibilityLabel="Comfort view full screen"
                >
                  <Text
                    style={[
                      styles.comfortButtonText,
                      {
                        color: accentText,
                        fontSize: fs(16),
                        lineHeight: fs(22),
                      },
                    ]}
                  >
                    Comfort View (Full Screen)
                  </Text>
                </Pressable>
              </View>
            ) : (
              <View
                style={[
                  styles.noImageBox,
                  { backgroundColor: surface, borderColor: border },
                ]}
              >
                <Text
                  style={[
                    styles.noImageText,
                    { color: fg, fontSize: fs(15), lineHeight: fs(21) },
                  ]}
                >
                  {imageFailed
                    ? isSaved
                      ? "Offline or connection unavailable — saved details below are still available."
                      : "Picture could not be loaded right now."
                    : "No picture available"}
                </Text>
              </View>
            )}

            <Text
              style={[
                styles.title,
                { color: fg, fontSize: fs(24), lineHeight: fs(30) },
              ]}
            >
              {artwork.title}
            </Text>

            {artwork.creator && (
              <View style={[styles.factRow, { borderBottomColor: border }]}>
                <Text
                  style={[
                    styles.factLabel,
                    { color: muted, fontSize: fs(13), lineHeight: fs(18) },
                  ]}
                >
                  Artist / Creator
                </Text>
                <Text
                  style={[
                    styles.factValue,
                    { color: fg, fontSize: fs(16), lineHeight: fs(22) },
                  ]}
                >
                  {artwork.creator}
                </Text>
              </View>
            )}

            {artwork.creationDate && (
              <View style={[styles.factRow, { borderBottomColor: border }]}>
                <Text
                  style={[
                    styles.factLabel,
                    { color: muted, fontSize: fs(13), lineHeight: fs(18) },
                  ]}
                >
                  Date
                </Text>
                <Text
                  style={[
                    styles.factValue,
                    { color: fg, fontSize: fs(16), lineHeight: fs(22) },
                  ]}
                >
                  {artwork.creationDate}
                </Text>
              </View>
            )}

            {artwork.currentLocation && (
              <View style={[styles.factRow, { borderBottomColor: border }]}>
                <Text
                  style={[
                    styles.factLabel,
                    { color: muted, fontSize: fs(13), lineHeight: fs(18) },
                  ]}
                >
                  Location
                </Text>
                <Text
                  style={[
                    styles.factValue,
                    { color: fg, fontSize: fs(16), lineHeight: fs(22) },
                  ]}
                >
                  {artwork.currentLocation}
                </Text>
              </View>
            )}

            {artwork.tombstone && (
              <View style={[styles.factRow, { borderBottomColor: border }]}>
                <Text
                  style={[
                    styles.factLabel,
                    { color: muted, fontSize: fs(13), lineHeight: fs(18) },
                  ]}
                >
                  Caption
                </Text>
                <Text
                  style={[
                    styles.factValue,
                    { color: fg, fontSize: fs(16), lineHeight: fs(22) },
                  ]}
                >
                  {artwork.tombstone}
                </Text>
              </View>
            )}

            <Text
              style={[
                styles.sourceNote,
                { color: muted, fontSize: fs(13), lineHeight: fs(18) },
              ]}
            >
              Source: Cleveland Museum of Art Open Access (CC0)
            </Text>
          </ScrollView>
        </View>
      )}
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 48,
  },
  topBar: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1.5,
  },
  topTitle: {
    flex: 1,
    minWidth: 150,
    fontSize: 20,
    fontWeight: "700",
  },
  topActions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  saveBtn: {
    minHeight: 48,
    paddingHorizontal: 14,
    borderRadius: 8,
    borderWidth: 1.5,
    justifyContent: "center",
    alignItems: "center",
  },
  saveText: {
    fontSize: 15,
    fontWeight: "700",
  },
  closeButton: {
    minHeight: 48,
    paddingHorizontal: 14,
    borderRadius: 8,
    borderWidth: 1.5,
    justifyContent: "center",
    alignItems: "center",
  },
  closeText: {
    fontSize: 15,
    fontWeight: "700",
  },
  content: {
    padding: 16,
    paddingBottom: 36,
    gap: 14,
  },
  imageBox: {
    gap: 10,
  },
  detailImage: {
    width: "100%",
    maxHeight: 380,
    borderRadius: 10,
  },
  comfortButton: {
    minHeight: 48,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 16,
  },
  comfortButtonText: {
    fontSize: 16,
    fontWeight: "700",
  },
  noImageBox: {
    minHeight: 140,
    padding: 16,
    borderRadius: 10,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  noImageText: {
    fontSize: 15,
    textAlign: "center",
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
  },
  factRow: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    gap: 2,
  },
  factLabel: {
    fontSize: 13,
    fontWeight: "700",
  },
  factValue: {
    fontSize: 16,
  },
  sourceNote: {
    fontSize: 13,
    marginTop: 8,
  },
  comfortContainer: {
    flex: 1,
    backgroundColor: "#000000",
    justifyContent: "center",
    alignItems: "center",
    padding: 12,
  },
  comfortImageTouch: {
    flex: 1,
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  comfortImage: {
    width: "100%",
    height: "100%",
  },
  comfortExitButton: {
    backgroundColor: "#ffffff",
    minHeight: 48,
    paddingHorizontal: 20,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  comfortExitText: {
    color: "#000000",
    fontSize: 16,
    fontWeight: "700",
  },
});