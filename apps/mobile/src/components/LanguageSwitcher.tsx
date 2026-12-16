import React from "react";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { LANGS, setLanguage } from "../i18n";
import { colors } from "../theme/colors";
import { useTranslation } from "react-i18next";

const LanguageSwitcher: React.FC<{ visible: boolean; onClose: () => void }> = ({ visible, onClose }) => {
  const { i18n } = useTranslation();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <View style={styles.sheet}>
          <Text style={styles.title}>Language</Text>
          {LANGS.map((l) => {
            const active = i18n.language === l.code;
            return (
              <Pressable key={l.code} onPress={async () => { await setLanguage(l.code); onClose(); }} style={[styles.item, active && styles.itemActive]}>
                <Text style={[styles.itemText, active && styles.itemTextActive]}>{l.label}</Text>
              </Pressable>
            );
          })}
        </View>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.4)", justifyContent: "flex-end" },
  sheet: { backgroundColor: colors.white, padding: 20, borderTopLeftRadius: 20, borderTopRightRadius: 20, gap: 8 },
  title: { fontSize: 18, fontWeight: "700", marginBottom: 8, color: colors.text },
  item: { paddingVertical: 14, paddingHorizontal: 12, borderRadius: 10 },
  itemActive: { backgroundColor: colors.primaryLight },
  itemText: { fontSize: 16, color: colors.text },
  itemTextActive: { color: colors.primary, fontWeight: "700" },
});

export default LanguageSwitcher;
