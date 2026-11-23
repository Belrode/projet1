import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme';

/** Indicateur affiché pendant que l'IA prépare sa réponse. */
export function TypingIndicator() {
  return (
    <View style={styles.container} accessibilityLabel="Le tuteur écrit une réponse">
      <ActivityIndicator size="small" color={colors.primary} />
      <Text style={styles.text}>Le tuteur réfléchit…</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 8,
    marginVertical: 6,
  },
  text: {
    color: colors.muted,
    fontStyle: 'italic',
  },
});
