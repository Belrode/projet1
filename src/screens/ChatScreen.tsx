import { useRef, useState } from 'react';
import { FlatList, KeyboardAvoidingView, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChatInput } from '../components/ChatInput';
import { ErrorBanner } from '../components/ErrorBanner';
import { MessageBubble } from '../components/MessageBubble';
import { TypingIndicator } from '../components/TypingIndicator';
import { AiError, sendChat, USE_MOCK } from '../services/ai';
import { colors } from '../theme';
import type { Message } from '../types/chat';

const createId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export function ChatScreen() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const listRef = useRef<FlatList<Message>>(null);

  /** Envoie l'historique au modèle et ajoute sa réponse à la liste. */
  const askAssistant = async (history: Message[]) => {
    setLoading(true);
    setError(null);
    try {
      const reply = await sendChat(history);
      setMessages([...history, { id: createId(), role: 'assistant', text: reply }]);
    } catch (e) {
      setError(e instanceof AiError ? e.message : 'Une erreur inattendue est survenue.');
    } finally {
      setLoading(false);
    }
  };

  const handleSend = (text: string) => {
    const history: Message[] = [...messages, { id: createId(), role: 'user', text }];
    setMessages(history);
    askAssistant(history);
  };

  // Le dernier message utilisateur est toujours dans la liste : on le renvoie tel quel.
  const handleRetry = () => askAssistant(messages);

  const handleNewConversation = () => {
    setMessages([]);
    setError(null);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* behavior="padding" sur les deux plateformes, comme recommandé par la doc Expo
          (les apps Expo sont "edge-to-edge" sur Android : la fenêtre ne se redimensionne plus). */}
      <KeyboardAvoidingView style={styles.flex} behavior="padding">
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>CapitalBot</Text>
            {USE_MOCK && <Text style={styles.subtitle}>Mode démo (réponses simulées)</Text>}
          </View>
          <Pressable
            onPress={handleNewConversation}
            disabled={loading || messages.length === 0}
            style={styles.newButton}
            accessibilityRole="button"
            accessibilityLabel="Nouvelle conversation"
          >
            <Text
              style={[
                styles.newButtonText,
                (loading || messages.length === 0) && styles.newButtonDisabled,
              ]}
            >
              Nouvelle
            </Text>
          </Pressable>
        </View>

        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <MessageBubble message={item} />}
          contentContainerStyle={styles.list}
          // Défilement automatique vers le dernier message dès que le contenu grandit.
          onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
          keyboardShouldPersistTaps="handled"
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyTitle}>Salut ! 👋</Text>
              <Text style={styles.emptyText}>
                Je connais les capitales de tous les pays. Demande-moi « Quelle est la capitale du
                Pérou ? » ou écris « quiz » pour tester tes connaissances !
              </Text>
            </View>
          }
          ListFooterComponent={
            <>
              {loading && <TypingIndicator />}
              {error && !loading && <ErrorBanner message={error} onRetry={handleRetry} />}
            </>
          }
        />

        <ChatInput onSend={handleSend} disabled={loading} />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  flex: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: colors.surface,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
  },
  subtitle: {
    fontSize: 12,
    color: colors.muted,
  },
  newButton: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  newButtonText: {
    color: colors.primary,
    fontWeight: '600',
    fontSize: 16,
  },
  newButtonDisabled: {
    color: colors.disabled,
  },
  list: {
    flexGrow: 1,
    padding: 12,
  },
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 16,
    lineHeight: 22,
    color: colors.muted,
    textAlign: 'center',
  },
});
