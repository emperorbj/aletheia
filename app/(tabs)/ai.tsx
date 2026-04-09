import { Ionicons } from '@expo/vector-icons';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppColors } from '@/constants/colors';
import { Font } from '@/constants/fonts';
import { cardShadow } from '@/constants/shadows';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/auth-store';
import { useSheetStore } from '@/store/sheet-store';

type Msg = { role: 'user' | 'ai'; text: string };

const SUGGESTIONS = [
  'Does God exist? What’s the best evidence?',
  'How do we know the Bible is reliable?',
  'How do Christians respond to the problem of evil?',
  'What is the Kalam Cosmological Argument?',
];

export default function AiScreen() {
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn);
  const openLogin = useSheetStore((s) => s.openLogin);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  async function send(text: string) {
    const q = text.trim();
    if (!q || loading) return;
    setInput('');
    setMessages((m) => [...m, { role: 'user', text: q }]);
    setLoading(true);
    try {
      const res = await api('/api/ai/apologist', {
        method: 'POST',
        body: JSON.stringify({ question: q }),
      });
      const json = await res.json();
      let answer = 'Something went wrong.';
      if (res.ok) {
        answer = String(json.answer ?? json.message ?? json.text ?? json.response ?? answer);
      } else if (res.status === 401) {
        answer = 'Please sign in to use the AI.';
      }
      setMessages((m) => [...m, { role: 'ai', text: answer }]);
    } catch {
      setMessages((m) => [...m, { role: 'ai', text: 'Network error.' }]);
    }
    setLoading(false);
  }

  if (!isLoggedIn) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.gate}>
          <View style={styles.gateIconWrap}>
            <MaterialCommunityIcons name="head-question-outline" size={40} color={AppColors.primary} />
          </View>
          <Text style={styles.gateTitle}>Ask the AI Apologist</Text>
          <Text style={styles.gateBody}>
            Sign in once to ask questions about faith, Scripture, and common objections.
          </Text>
          <Pressable style={styles.primaryBtn} onPress={() => openLogin()}>
            <Text style={styles.primaryBtnText}>Sign in</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const canSend = input.trim().length > 0;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={8}>
        <View style={styles.head}>
          <View style={{ flex: 1 }}>
            <Text style={styles.kicker}>AI APOLOGIST</Text>
            <Text style={styles.title}>Faith & reason</Text>
            <Text style={styles.sub}>Ask anything — answers are for reflection, not infallible doctrine.</Text>
          </View>
          <Pressable onPress={() => setMessages([])} hitSlop={12} style={styles.clearBtn}>
            <Text style={styles.clear}>Clear</Text>
          </Pressable>
        </View>
        <View style={styles.rule} />

        {messages.length === 0 ? (
          <View style={styles.empty}>
            <MaterialCommunityIcons name="head-question-outline" size={56} color={AppColors.border} />
            <Text style={styles.emptyTitle}>What&apos;s on your mind?</Text>
            <Text style={styles.emptySub}>
              Ask about God&apos;s existence, reliability of the Bible, science and faith, or any challenge you&apos;ve
              heard.
            </Text>
            <Text style={styles.suggestLabel}>Try asking</Text>
            {SUGGESTIONS.map((s) => (
              <Pressable
                key={s}
                style={[styles.suggestion, cardShadow, { backgroundColor: AppColors.surface }]}
                onPress={() => send(s)}>
                <Ionicons name="chatbubble-ellipses-outline" size={17} color={AppColors.accent} />
                <Text style={styles.suggestionText}>{s}</Text>
              </Pressable>
            ))}
          </View>
        ) : (
          <FlatList
            data={[...messages].reverse()}
            inverted
            keyExtractor={(_, i) => String(i)}
            contentContainerStyle={{ padding: 16, paddingBottom: 24 }}
            renderItem={({ item }) =>
              item.role === 'user' ? (
                <View style={styles.userWrap}>
                  <View style={styles.userBubble}>
                    <Text style={styles.userText}>{item.text}</Text>
                  </View>
                </View>
              ) : (
                <View style={styles.aiRow}>
                  <View style={styles.aiAvatar}>
                    <Text style={styles.aiAvatarTxt}>A</Text>
                  </View>
                  <View style={styles.aiBubble}>
                    <Text style={styles.aiText}>{item.text}</Text>
                  </View>
                </View>
              )
            }
          />
        )}

        {loading ? (
          <View style={styles.typing}>
            <ActivityIndicator color={AppColors.primary} />
            <Text style={styles.typingTxt}>Thinking…</Text>
          </View>
        ) : null}

        <View style={styles.inputRow}>
          <TextInput
            style={styles.input}
            placeholder="Ask a question…"
            placeholderTextColor={AppColors.textMuted}
            value={input}
            onChangeText={setInput}
            multiline
            onSubmitEditing={() => send(input)}
          />
          <Pressable
            style={[styles.send, !canSend && styles.sendOff]}
            onPress={() => send(input)}
            disabled={!canSend}>
            <Ionicons name="arrow-up" size={22} color={canSend ? '#fff' : AppColors.textMuted} />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: AppColors.background },
  head: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 12,
  },
  kicker: {
    fontFamily: Font.sansBold,
    fontSize: 10,
    color: AppColors.accent,
    letterSpacing: 2,
  },
  title: { fontFamily: Font.playfairBold, fontSize: 24, color: AppColors.primary, marginTop: 6 },
  sub: {
    fontFamily: Font.sans,
    fontSize: 12,
    color: AppColors.textMuted,
    marginTop: 6,
    lineHeight: 18,
    maxWidth: 280,
  },
  clearBtn: { paddingTop: 4 },
  clear: { fontFamily: Font.sansBold, fontSize: 13, color: AppColors.accent },
  rule: { height: 1, backgroundColor: AppColors.border, marginHorizontal: 20 },
  empty: { paddingHorizontal: 24, paddingTop: 28, alignItems: 'center' },
  emptyTitle: {
    fontFamily: Font.playfairBold,
    fontSize: 22,
    color: AppColors.primary,
    marginTop: 18,
    textAlign: 'center',
  },
  emptySub: {
    fontFamily: Font.sans,
    fontSize: 14,
    color: AppColors.textMuted,
    marginTop: 10,
    textAlign: 'center',
    lineHeight: 22,
    maxWidth: 320,
  },
  suggestLabel: {
    fontFamily: Font.sansBold,
    fontSize: 11,
    color: AppColors.textSecondary,
    letterSpacing: 1,
    alignSelf: 'flex-start',
    marginTop: 28,
    marginBottom: 10,
  },
  suggestion: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: AppColors.border,
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginBottom: 10,
    alignSelf: 'stretch',
  },
  suggestionText: { flex: 1, fontFamily: Font.sans, fontSize: 14, color: AppColors.textPrimary, lineHeight: 20 },
  userWrap: { alignItems: 'flex-end', marginBottom: 14 },
  userBubble: {
    backgroundColor: AppColors.bubbleUser,
    paddingVertical: 12,
    paddingHorizontal: 16,
    maxWidth: '82%',
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    borderBottomLeftRadius: 18,
    borderBottomRightRadius: 4,
  },
  userText: { fontFamily: Font.sans, fontSize: 15, color: AppColors.bubbleUserText, lineHeight: 22 },
  aiRow: { flexDirection: 'row', alignItems: 'flex-end', marginBottom: 16, gap: 10 },
  aiAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: AppColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  aiAvatarTxt: { fontFamily: Font.sansBold, fontSize: 14, color: '#fff' },
  aiBubble: {
    flexShrink: 1,
    maxWidth: '82%',
    backgroundColor: AppColors.bubbleAI,
    borderWidth: 1,
    borderColor: AppColors.border,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderTopLeftRadius: 4,
    borderTopRightRadius: 18,
    borderBottomRightRadius: 18,
    borderBottomLeftRadius: 18,
  },
  aiText: { fontFamily: Font.sans, fontSize: 15, color: AppColors.bubbleAIText, lineHeight: 24 },
  typing: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 20,
    paddingVertical: 8,
  },
  typingTxt: { fontFamily: Font.sans, fontSize: 13, color: AppColors.textMuted },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingBottom: 20,
    borderTopWidth: 1,
    borderTopColor: AppColors.border,
    backgroundColor: AppColors.surface,
    gap: 10,
  },
  input: {
    flex: 1,
    fontFamily: Font.sans,
    fontSize: 15,
    maxHeight: 120,
    backgroundColor: AppColors.surfaceAlt,
    borderRadius: 22,
    paddingHorizontal: 18,
    paddingVertical: 12,
    color: AppColors.textPrimary,
  },
  send: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: AppColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendOff: { backgroundColor: AppColors.border },
  gate: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 36 },
  gateIconWrap: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: AppColors.accentLight,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: AppColors.border,
    marginBottom: 8,
  },
  gateTitle: { fontFamily: Font.playfairBold, fontSize: 24, color: AppColors.primary, textAlign: 'center' },
  gateBody: {
    fontFamily: Font.sans,
    fontSize: 15,
    color: AppColors.textMuted,
    textAlign: 'center',
    lineHeight: 22,
    marginTop: 12,
    maxWidth: 300,
  },
  primaryBtn: {
    marginTop: 28,
    backgroundColor: AppColors.accent,
    paddingVertical: 16,
    paddingHorizontal: 36,
    borderRadius: 12,
    ...cardShadow,
  },
  primaryBtnText: { fontFamily: Font.sansBold, color: AppColors.surface, fontSize: 16 },
});
