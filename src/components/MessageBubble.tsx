import { StyleSheet, Text, View } from 'react-native';
import type { Message } from '../types/chat';
import { colors } from '../theme';

interface Props {
  message: Message;
}

/** Une bulle de message : à droite en bleu pour l'utilisateur, à gauche en blanc pour l'IA. */
export function MessageBubble({ message }: Props) {
  const isUser = message.role === 'user';

  return (
    <View
      style={[styles.bubble, isUser ? styles.user : styles.assistant]}
      accessibilityLabel={`${isUser ? 'Vous' : 'CapitalBot'} : ${message.text}`}
    >
      <Text style={[styles.text, isUser && styles.userText]} selectable>
        {message.text}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  bubble: {
    maxWidth: '85%',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 18,
    marginVertical: 4,
  },
  user: {
    alignSelf: 'flex-end',
    backgroundColor: colors.primary,
    borderBottomRightRadius: 4,
  },
  assistant: {
    alignSelf: 'flex-start',
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    borderBottomLeftRadius: 4,
  },
  text: {
    fontSize: 16,
    lineHeight: 22,
    color: colors.text,
  },
  userText: {
    color: colors.primaryText,
  },
});
