import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";
import { Artwork } from "../api/museum";

type Props = {
  visible: boolean;
  highContrast: boolean;
  dataSaver: boolean;
  largeFont: boolean;
  savedItems: Artwork[];
  onToggleHighContrast: (next: boolean) => void;
  onToggleDataSaver: (next: boolean) => void;
  onToggleLargeFont: (next: boolean) => void;
  onOpenSavedArtwork: (artwork: Artwork) => void;
  onRemoveSaved: (id: number) => void;
  onClose: () => void;
};

export default function SettingsModal({
  visible,
  highContrast,
  dataSaver,
  largeFont,
  savedItems,
  onToggleHighContrast,
  onToggleDataSaver,
  onToggleLargeFont,
  onOpenSavedArtwork,
  onRemoveSaved,
  onClose,
}: Props) {
  const bg = highContrast ? "#000000" : "#ffffff";
  const surface = highContrast ? "#141414" : "#f8fafc";
  const fg = highContrast ? "#ffffff" : "#111111";
  const border = highContrast ? "#ffffff" : "#d0d7de";
  const accent = highContrast ? "#ffd000" : "#1b4332";
  const accentText = highContrast ? "#000000" : "#ffffff";

  const scale = largeFont ? 1.3 : 1;
  const fs = (size: number) => Math.round(size * scale);

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={[styles.container, { backgroundColor: bg }]}>
        <View style={[styles.header, { borderBottomColor: border }]}>
          <Text
            style={[
              styles.headerTitle,
              { color: fg, fontSize: fs(20), lineHeight: fs(26) },
            ]}
          >
            Settings & Saved Works
          </Text>
          <Pressable
            style={[styles.closeBtn, { backgroundColor: accent }]}
            onPress={onClose}
            accessibilityLabel="Close settings"
          >
            <Text
              style={[
                styles.closeText,
                { color: accentText, fontSize: fs(16), lineHeight: fs(22) },
              ]}
            >
              Close
            </Text>
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={styles.body}>
          <View
            style={[
              styles.settingCard,
              { backgroundColor: surface, borderColor: border },
            ]}
          >
            <View style={styles.settingTextCol}>
              <Text
                style={[
                  styles.settingTitle,
                  { color: fg, fontSize: fs(17), lineHeight: fs(23) },
                ]}
              >
                High contrast (Raili)
              </Text>
              <Text
                style={[
                  styles.settingDesc,
                  { color: fg, fontSize: fs(14), lineHeight: fs(20) },
                ]}
              >
                Stronger borders and high-contrast colors for easier reading.
              </Text>
            </View>
            <Switch
              value={highContrast}
              onValueChange={onToggleHighContrast}
              accessibilityLabel="High contrast toggle"
            />
          </View>

          <View
            style={[
              styles.settingCard,
              { backgroundColor: surface, borderColor: border },
            ]}
          >
            <View style={styles.settingTextCol}>
              <Text
                style={[
                  styles.settingTitle,
                  { color: fg, fontSize: fs(17), lineHeight: fs(23) },
                ]}
              >
                Large font (Raili)
              </Text>
              <Text
                style={[
                  styles.settingDesc,
                  { color: fg, fontSize: fs(14), lineHeight: fs(20) },
                ]}
              >
                Increases text size across screens while keeping buttons easy to tap.
              </Text>
            </View>
            <Switch
              value={largeFont}
              onValueChange={onToggleLargeFont}
              accessibilityLabel="Large font toggle"
            />
          </View>

          <View
            style={[
              styles.settingCard,
              { backgroundColor: surface, borderColor: border },
            ]}
          >
            <View style={styles.settingTextCol}>
              <Text
                style={[
                  styles.settingTitle,
                  { color: fg, fontSize: fs(17), lineHeight: fs(23) },
                ]}
              >
                Data saver (Mikko)
              </Text>
              <Text
                style={[
                  styles.settingDesc,
                  { color: fg, fontSize: fs(14), lineHeight: fs(20) },
                ]}
              >
                Do not auto-load result images; tap an image to load it.
              </Text>
            </View>
            <Switch
              value={dataSaver}
              onValueChange={onToggleDataSaver}
              accessibilityLabel="Data saver toggle"
            />
          </View>

          <Text
            style={[
              styles.sectionTitle,
              { color: fg, fontSize: fs(19), lineHeight: fs(25) },
            ]}
          >
            Saved Works ({savedItems.length})
          </Text>

          {savedItems.length === 0 ? (
            <Text
              style={[
                styles.emptyNote,
                { color: fg, fontSize: fs(15), lineHeight: fs(21) },
              ]}
            >
              No saved artworks yet. Open an artwork and tap Save.
            </Text>
          ) : (
            savedItems.map((item) => (
              <View
                key={item.id}
                style={[
                  styles.savedCard,
                  { backgroundColor: surface, borderColor: border },
                ]}
              >
                <Pressable
                  style={styles.savedInfo}
                  onPress={() => onOpenSavedArtwork(item)}
                  accessibilityLabel={`Open saved artwork ${item.title}`}
                >
                  <Text
                    style={[
                      styles.savedTitle,
                      { color: fg, fontSize: fs(16), lineHeight: fs(22) },
                    ]}
                  >
                    {item.title}
                  </Text>
                  {item.creator && (
                    <Text
                      style={[
                        styles.savedSub,
                        { color: fg, fontSize: fs(14), lineHeight: fs(20) },
                      ]}
                    >
                      {item.creator}
                    </Text>
                  )}
                </Pressable>
                <Pressable
                  style={[styles.removeBtn, { borderColor: border }]}
                  onPress={() => onRemoveSaved(item.id)}
                  accessibilityLabel={`Remove ${item.title} from saved`}
                >
                  <Text
                    style={[
                      styles.removeText,
                      { color: fg, fontSize: fs(15), lineHeight: fs(20) },
                    ]}
                  >
                    Remove
                  </Text>
                </Pressable>
              </View>
            ))
          )}
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 48,
  },
  header: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1.5,
  },
  headerTitle: {
    flex: 1,
    minWidth: 180,
    fontSize: 20,
    fontWeight: "700",
  },
  closeBtn: {
    minHeight: 48,
    paddingHorizontal: 18,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  closeText: {
    fontSize: 16,
    fontWeight: "700",
  },
  body: {
    padding: 16,
    paddingBottom: 36,
    gap: 12,
  },
  settingCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    padding: 14,
    borderRadius: 10,
    borderWidth: 1.5,
  },
  settingTextCol: {
    flex: 1,
    gap: 4,
  },
  settingTitle: {
    fontSize: 17,
    fontWeight: "700",
  },
  settingDesc: {
    fontSize: 14,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: "700",
    marginTop: 8,
  },
  emptyNote: {
    fontSize: 15,
  },
  savedCard: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1.5,
  },
  savedInfo: {
    flex: 1,
    minWidth: 180,
    gap: 2,
  },
  savedTitle: {
    fontSize: 16,
    fontWeight: "700",
  },
  savedSub: {
    fontSize: 14,
  },
  removeBtn: {
    minHeight: 48,
    paddingHorizontal: 14,
    borderRadius: 8,
    borderWidth: 1.5,
    justifyContent: "center",
    alignItems: "center",
  },
  removeText: {
    fontSize: 15,
    fontWeight: "700",
  },
});