import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppColors } from '@/constants/colors';
import { Font } from '@/constants/fonts';
import { useSheetStore } from '@/store/sheet-store';

export default function OnboardingScreen() {
  const openSignup = useSheetStore((s) => s.openSignup);
  const openLogin = useSheetStore((s) => s.openLogin);

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Pressable onPress={() => router.replace('/(tabs)')} style={styles.backRow}>
          <Ionicons name="arrow-back" size={22} color={AppColors.background} />
          <Text style={styles.backText}>Back</Text>
        </Pressable>

        <Text style={styles.kicker}>· APOLOGETICS PLATFORM ·</Text>
        <Text style={styles.headline}>
          Every question{'\n'}deserves an{'\n'}answer.
        </Text>
        <Text style={styles.body}>
          Videos, books, and an AI assistant — all built to help you defend what you believe.
        </Text>
        <Pressable style={styles.primaryBtn} onPress={openSignup}>
          <Text style={styles.primaryBtnText}>Get started</Text>
        </Pressable>
        <Pressable style={styles.secondaryBtn} onPress={openLogin}>
          <Text style={styles.secondaryBtnText}>I already have an account</Text>
        </Pressable>
        <Text style={styles.terms}>By continuing you agree to our Terms & Privacy Policy.</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: AppColors.primary,
  },
  scroll: {
    padding: 24,
    paddingBottom: 48,
  },
  backRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 24,
  },
  backText: {
    fontFamily: Font.sansSemi,
    fontSize: 15,
    color: AppColors.background,
  },
  kicker: {
    fontFamily: Font.sansBold,
    fontSize: 12,
    letterSpacing: 2,
    color: AppColors.accent,
    marginBottom: 12,
  },
  headline: {
    fontFamily: Font.playfairBold,
    fontSize: 32,
    lineHeight: 40,
    color: AppColors.background,
    marginBottom: 16,
  },
  body: {
    fontFamily: Font.sans,
    fontSize: 15,
    lineHeight: 24,
    color: '#A09B90',
    marginBottom: 32,
  },
  terms: {
    fontFamily: Font.sans,
    fontSize: 11,
    color: '#5C5C52',
    textAlign: 'center',
    marginTop: 22,
    lineHeight: 16,
    paddingHorizontal: 8,
  },
  primaryBtn: {
    backgroundColor: AppColors.accent,
    borderRadius: 10,
    paddingVertical: 16,
    alignItems: 'center',
  },
  primaryBtnText: {
    fontFamily: Font.sansBold,
    fontSize: 16,
    color: AppColors.surface,
  },
  secondaryBtn: {
    borderRadius: 10,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
  },
  secondaryBtnText: {
    fontFamily: Font.sans,
    fontSize: 15,
    color: AppColors.background,
  },
});
