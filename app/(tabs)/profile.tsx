import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppColors } from '@/constants/colors';
import { Font } from '@/constants/fonts';
import { cardShadow } from '@/constants/shadows';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/auth-store';
import { useSheetStore } from '@/store/sheet-store';

export default function ProfileScreen() {
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn);
  const logout = useAuthStore((s) => s.logout);
  const openLogin = useSheetStore((s) => s.openLogin);

  const profileQuery = useQuery({
    queryKey: ['profile'],
    enabled: isLoggedIn,
    queryFn: async () => {
      const res = await api('/api/auth/profile');
      const json = await res.json();
      if (!res.ok) throw new Error('bad');
      return json;
    },
  });

  function confirmLogout() {
    Alert.alert('Sign out?', 'You can sign back in any time.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign out',
        style: 'destructive',
        onPress: async () => {
          await logout();
          router.replace('/(tabs)');
        },
      },
    ]);
  }

  if (!isLoggedIn) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.gate}>
          <View style={styles.gateIcon}>
            <Ionicons name="person-outline" size={40} color={AppColors.primary} />
          </View>
          <Text style={styles.gateTitle}>Your profile</Text>
          <Text style={styles.gateBody}>
            Sign in to see downloaded books and videos you&apos;ve watched recently.
          </Text>
          <Pressable style={styles.primaryBtn} onPress={() => openLogin()}>
            <Text style={styles.primaryBtnText}>Sign in</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const raw = profileQuery.data as Record<string, unknown> | undefined;
  const user = (raw?.user ?? raw) as Record<string, unknown> | undefined;
  const username = String(user?.username ?? 'Reader');
  const email = String(user?.email ?? '');
  const downloads = Array.isArray(user?.downloads) ? user.downloads : [];
  const watched = Array.isArray(user?.recentWatched) ? user.recentWatched : [];

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={{ paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={styles.avatar}>
            <Text style={styles.avatarTxt}>{username.slice(0, 2).toUpperCase()}</Text>
          </View>
          <Text style={styles.name}>{username}</Text>
          <Text style={styles.email}>{email}</Text>

          <View style={styles.statsRow}>
            <View style={styles.stat}>
              <Text style={styles.statNum}>{downloads.length}</Text>
              <Text style={styles.statLbl}>DOWNLOADS</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.stat}>
              <Text style={styles.statNum}>{watched.length}</Text>
              <Text style={styles.statLbl}>WATCHED</Text>
            </View>
          </View>
        </View>

        <View style={styles.sheet}>
          {profileQuery.isLoading ? (
            <ActivityIndicator style={{ marginVertical: 24 }} color={AppColors.primary} />
          ) : (
            <>
              <Text style={styles.section}>DOWNLOADED BOOKS</Text>
              {downloads.length === 0 ? (
                <Text style={styles.muted}>You haven&apos;t downloaded any books yet.</Text>
              ) : (
                downloads.map((row, i) => {
                  const o = row as Record<string, unknown>;
                  return (
                    <View key={i} style={styles.row}>
                      <Ionicons name="book" size={20} color={AppColors.accent} style={styles.rowIcon} />
                      <View style={{ flex: 1 }}>
                        <Text style={styles.rowTitle}>{String(o.title ?? '')}</Text>
                        <Text style={styles.rowSub}>{String(o.author ?? '')}</Text>
                      </View>
                      <Ionicons name="chevron-forward" size={18} color={AppColors.border} />
                    </View>
                  );
                })
              )}

              <Text style={[styles.section, { marginTop: 28 }]}>RECENTLY WATCHED</Text>
              {watched.length === 0 ? (
                <Text style={styles.muted}>No recent videos.</Text>
              ) : (
                watched.map((row, i) => {
                  const o = row as Record<string, unknown>;
                  return (
                    <View key={i} style={styles.row}>
                      <Ionicons name="play" size={18} color={AppColors.accent} style={styles.rowIcon} />
                      <View style={{ flex: 1 }}>
                        <Text style={styles.rowTitle}>{String(o.title ?? '')}</Text>
                      </View>
                      <Ionicons name="chevron-forward" size={18} color={AppColors.border} />
                    </View>
                  );
                })
              )}
            </>
          )}

          <Pressable style={[styles.signOut, cardShadow]} onPress={confirmLogout}>
            <Ionicons name="log-out-outline" size={22} color={AppColors.error} />
            <Text style={styles.signOutTxt}>Sign out</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: AppColors.background },
  gate: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32 },
  gateIcon: {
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
  gateTitle: { fontFamily: Font.playfairBold, fontSize: 26, color: AppColors.primary, textAlign: 'center' },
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
    paddingHorizontal: 32,
    borderRadius: 12,
  },
  primaryBtnText: { fontFamily: Font.sansBold, color: '#fff', fontSize: 16 },
  header: {
    backgroundColor: AppColors.primary,
    paddingTop: 12,
    paddingBottom: 36,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  avatar: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: AppColors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: AppColors.accent + '66',
  },
  avatarTxt: { fontFamily: Font.playfairBold, fontSize: 26, color: AppColors.background, letterSpacing: 1 },
  name: { fontFamily: Font.playfairBold, fontSize: 22, color: AppColors.background, marginTop: 14 },
  email: { fontFamily: Font.sans, fontSize: 13, color: AppColors.textMuted, marginTop: 6 },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 22,
    width: '100%',
    maxWidth: 280,
  },
  stat: { flex: 1, alignItems: 'center' },
  statNum: { fontFamily: Font.playfairBold, fontSize: 26, color: AppColors.accent },
  statLbl: {
    fontFamily: Font.sansBold,
    fontSize: 9,
    color: AppColors.textMuted,
    letterSpacing: 1,
    marginTop: 4,
    textAlign: 'center',
  },
  statDivider: { width: 1, height: 36, backgroundColor: 'rgba(255,255,255,0.15)' },
  sheet: {
    marginTop: -22,
    backgroundColor: AppColors.background,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    paddingHorizontal: 20,
    paddingTop: 26,
    borderTopWidth: 1,
    borderColor: AppColors.border,
  },
  section: {
    fontFamily: Font.sansBold,
    fontSize: 10,
    letterSpacing: 1.4,
    color: AppColors.textMuted,
    marginBottom: 12,
  },
  muted: { fontFamily: Font.sans, fontSize: 14, color: AppColors.textMuted, lineHeight: 20 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: AppColors.surface,
    borderBottomWidth: 1,
    borderBottomColor: AppColors.border,
    paddingVertical: 16,
    paddingHorizontal: 12,
  },
  rowIcon: { marginRight: 12 },
  rowTitle: { fontFamily: Font.sansSemi, fontSize: 14, color: AppColors.textPrimary },
  rowSub: { fontFamily: Font.sans, fontSize: 12, color: AppColors.textMuted, marginTop: 4 },
  signOut: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginTop: 36,
    marginBottom: 24,
    paddingVertical: 18,
    backgroundColor: AppColors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: AppColors.border,
  },
  signOutTxt: { fontFamily: Font.sansBold, fontSize: 15, color: AppColors.error },
});
