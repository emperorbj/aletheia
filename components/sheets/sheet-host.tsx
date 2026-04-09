import { Ionicons } from '@expo/vector-icons';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetScrollView,
  BottomSheetTextInput,
} from '@gorhom/bottom-sheet';
import type { BottomSheetBackdropProps } from '@gorhom/bottom-sheet';
import { Image } from 'expo-image';
import * as Linking from 'expo-linking';
import { router } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState, type ElementRef } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { AppColors } from '@/constants/colors';
import { Font } from '@/constants/fonts';
import { internetArchiveDownloadUrls } from '@/lib/archive-org';
import { api, apiPublic } from '@/lib/api';
import { useAuthStore } from '@/store/auth-store';
import { useSheetStore } from '@/store/sheet-store';

export function SheetHost() {
  const authRef = useRef<ElementRef<typeof BottomSheetModal>>(null);
  const downloadRef = useRef<ElementRef<typeof BottomSheetModal>>(null);
  const active = useSheetStore((s) => s.active);
  const closeSheet = useSheetStore((s) => s.closeSheet);
  const setAuthMode = useSheetStore((s) => s.setAuthMode);
  const downloadContext = useSheetStore((s) => s.downloadContext);
  const saveToken = useAuthStore((s) => s.saveToken);

  const prevActive = useRef<typeof active>(null);

  useEffect(() => {
    const p = prevActive.current;
    prevActive.current = active;

    if (!active) {
      authRef.current?.dismiss();
      downloadRef.current?.dismiss();
      return;
    }

    if (active === 'download') {
      if (p && p !== 'download') authRef.current?.dismiss();
      if (p !== 'download') downloadRef.current?.present();
      return;
    }

    if (active === 'login' || active === 'signup') {
      if (p === 'download') downloadRef.current?.dismiss();
      if (p !== 'login' && p !== 'signup') authRef.current?.present();
    }
  }, [active]);

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    if (active === 'login' || active === 'signup') {
      setAuthError('');
    }
    if (!active) {
      setUsername('');
      setEmail('');
      setPassword('');
      setAuthError('');
    }
  }, [active]);

  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
        opacity={0.5}
        pressBehavior="close"
      />
    ),
    []
  );

  const authSnapPoints = useMemo(() => ['58%', '88%'], []);

  async function handleLogin() {
    setAuthError('');
    if (!email.trim() || !password) {
      setAuthError('Enter email and password.');
      return;
    }
    setAuthLoading(true);
    try {
      const res = await apiPublic('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const json = await res.json();
      if (!res.ok) {
        setAuthError('Wrong email or password.');
        setAuthLoading(false);
        return;
      }
      const token = json.token ?? json.accessToken;
      if (typeof token !== 'string') {
        setAuthError('Server did not return a token.');
        setAuthLoading(false);
        return;
      }
      await saveToken(token);
      closeSheet();
      router.replace('/(tabs)');
    } catch {
      setAuthError('Network error.');
    }
    setAuthLoading(false);
  }

  async function handleSignup() {
    setAuthError('');
    if (!username.trim() || !email.trim() || !password) {
      setAuthError('Fill every field.');
      return;
    }
    setAuthLoading(true);
    try {
      const res = await apiPublic('/api/auth/signup', {
        method: 'POST',
        body: JSON.stringify({
          username: username.trim(),
          email: email.trim(),
          password,
        }),
      });
      const json = await res.json();
      if (res.status === 409 || !res.ok) {
        setAuthError(typeof json.message === 'string' ? json.message : 'Could not sign up.');
        setAuthLoading(false);
        return;
      }
      const token = json.token ?? json.accessToken;
      if (typeof token === 'string') {
        await saveToken(token);
        closeSheet();
        router.replace('/(tabs)');
        setAuthLoading(false);
        return;
      }
      const loginRes = await apiPublic('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const loginJson = await loginRes.json();
      const t = loginJson.token ?? loginJson.accessToken;
      if (typeof t !== 'string') {
        setAuthError('Account created but login failed. Try signing in.');
        setAuthMode('login');
        setAuthLoading(false);
        return;
      }
      await saveToken(t);
      closeSheet();
      router.replace('/(tabs)');
    } catch {
      setAuthError('Network error.');
    }
    setAuthLoading(false);
  }

  const onAuthDismiss = useCallback(() => {
    const s = useSheetStore.getState();
    if (s.active === 'login' || s.active === 'signup') {
      s.closeSheet();
    }
  }, []);

  const [dlLinks, setDlLinks] = useState<{ pdf?: string; epub?: string } | null>(null);
  const [dlLoading, setDlLoading] = useState(false);
  const dlId = downloadContext?.identifier;

  useEffect(() => {
    if (active !== 'download' || !dlId) {
      setDlLinks(null);
      return;
    }
    let cancel = false;
    setDlLoading(true);
    setDlLinks(null);
    (async () => {
      const iaFallback = internetArchiveDownloadUrls(dlId);
      try {
        const res = await api(`/api/ebooks/download/${encodeURIComponent(dlId)}`);
        const json = (await res.json()) as Record<string, unknown>;
        let pdf: string | undefined =
          typeof json.pdf === 'string' ? json.pdf : typeof json.pdfUrl === 'string' ? json.pdfUrl : undefined;
        let epub: string | undefined =
          typeof json.epub === 'string' ? json.epub : typeof json.epubUrl === 'string' ? json.epubUrl : undefined;
        if (!pdf) pdf = iaFallback.pdf;
        if (!epub) epub = iaFallback.epub;
        if (!cancel) {
          setDlLinks({ pdf, epub });
        }
      } catch {
        if (!cancel) {
          setDlLinks({ pdf: iaFallback.pdf, epub: iaFallback.epub });
        }
      }
      if (!cancel) setDlLoading(false);
    })();
    return () => {
      cancel = true;
    };
  }, [active, dlId]);

  async function afterOpenDownload(url: string) {
    const ctx = useSheetStore.getState().downloadContext;
    if (ctx) {
      try {
        await api('/api/auth/profile/downloads', {
          method: 'POST',
          body: JSON.stringify({
            archiveIdentifier: ctx.identifier,
            title: ctx.title,
            workId: ctx.workId,
            author: ctx.author,
          }),
        });
      } catch {
        /* ignore */
      }
    }
    Linking.openURL(url);
    closeSheet();
  }

  const onDownloadDismiss = useCallback(() => {
    if (useSheetStore.getState().active === 'download') {
      useSheetStore.getState().closeSheet();
    }
  }, []);

  const isSignup = active === 'signup';

  return (
    <>
      <BottomSheetModal
        ref={authRef}
        snapPoints={authSnapPoints}
        enablePanDownToClose
        keyboardBehavior="interactive"
        keyboardBlurBehavior="restore"
        android_keyboardInputMode="adjustResize"
        onDismiss={onAuthDismiss}
        backdropComponent={renderBackdrop}
        handleIndicatorStyle={styles.handle}
        backgroundStyle={styles.sheetBg}>
        <BottomSheetScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.authScroll}>
          {isSignup ? (
            <>
              <Text style={styles.authTitle}>Create account</Text>
              <Text style={styles.authSub}>Join the Apologia community.</Text>
              <Text style={styles.label}>Username</Text>
              <View style={styles.inputRow}>
                <Ionicons name="person-outline" size={18} color={AppColors.textMuted} style={styles.inputIcon} />
                <BottomSheetTextInput
                  style={[styles.input, styles.inputFlex]}
                  placeholder="Choose a username"
                  placeholderTextColor={AppColors.textMuted}
                  autoCapitalize="none"
                  value={username}
                  onChangeText={setUsername}
                />
              </View>
            </>
          ) : (
            <>
              <Text style={styles.authTitle}>Welcome back</Text>
              <Text style={styles.authSub}>Sign in to continue.</Text>
            </>
          )}

          <Text style={styles.label}>Email</Text>
          <View style={styles.inputRow}>
            <Ionicons name="mail-outline" size={18} color={AppColors.textMuted} style={styles.inputIcon} />
            <BottomSheetTextInput
              style={[styles.input, styles.inputFlex]}
              placeholder="your@email.com"
              placeholderTextColor={AppColors.textMuted}
              autoCapitalize="none"
              keyboardType="email-address"
              value={email}
              onChangeText={setEmail}
            />
          </View>

          <Text style={styles.label}>Password</Text>
          <View style={styles.inputRow}>
            <Ionicons name="lock-closed-outline" size={18} color={AppColors.textMuted} style={styles.inputIcon} />
            <BottomSheetTextInput
              style={[styles.input, styles.inputFlex]}
              placeholder="Password"
              placeholderTextColor={AppColors.textMuted}
              secureTextEntry={!showPass}
              value={password}
              onChangeText={setPassword}
            />
            <Pressable onPress={() => setShowPass(!showPass)} hitSlop={8} style={styles.eye}>
              <Ionicons name={showPass ? 'eye-off-outline' : 'eye-outline'} size={22} color={AppColors.textMuted} />
            </Pressable>
          </View>

          {authError ? <Text style={styles.error}>{authError}</Text> : null}

          <Pressable
            style={styles.primaryBtn}
            onPress={isSignup ? handleSignup : handleLogin}
            disabled={authLoading}>
            {authLoading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.primaryBtnText}>{isSignup ? 'Create account' : 'Sign in'}</Text>
            )}
          </Pressable>

          {isSignup ? (
            <Pressable onPress={() => setAuthMode('login')} style={styles.switchRow}>
              <Text style={styles.switchText}>
                Already have an account? <Text style={styles.switchBold}>Sign in</Text>
              </Text>
            </Pressable>
          ) : (
            <Pressable onPress={() => setAuthMode('signup')} style={styles.switchRow}>
              <Text style={styles.switchText}>
                Need an account? <Text style={styles.switchBold}>Sign up</Text>
              </Text>
            </Pressable>
          )}
          <View style={{ height: 24 }} />
        </BottomSheetScrollView>
      </BottomSheetModal>

      <BottomSheetModal
        ref={downloadRef}
        snapPoints={['55%', '72%']}
        enablePanDownToClose
        onDismiss={onDownloadDismiss}
        backdropComponent={renderBackdrop}
        handleIndicatorStyle={styles.handle}
        backgroundStyle={styles.sheetBg}>
        <BottomSheetScrollView contentContainerStyle={styles.dlScroll}>
          <Text style={styles.dlTitle}>Download book</Text>
          {downloadContext ? (
            <View style={styles.dlHeader}>
              {downloadContext.coverUrl ? (
                <Image source={{ uri: downloadContext.coverUrl }} style={styles.dlThumb} contentFit="cover" />
              ) : (
                <View style={[styles.dlThumb, styles.dlThumbPh]}>
                  <MaterialCommunityIcons name="book" size={28} color={AppColors.border} />
                </View>
              )}
              <View style={{ flex: 1 }}>
                <Text numberOfLines={2} style={styles.dlBookTitle}>
                  {downloadContext.title}
                </Text>
                {downloadContext.author ? (
                  <Text style={styles.dlAuthor}>{downloadContext.author}</Text>
                ) : null}
              </View>
            </View>
          ) : null}

          <View style={styles.divider} />

          <Text style={styles.dlKicker}>CHOOSE FORMAT</Text>

          {dlLoading ? <ActivityIndicator color={AppColors.primary} style={{ marginVertical: 16 }} /> : null}

          {!dlLoading && dlLinks?.pdf ? (
            <Pressable style={styles.formatRow} onPress={() => afterOpenDownload(dlLinks.pdf!)}>
              <MaterialCommunityIcons name="file-pdf-box" size={32} color={AppColors.error} />
              <View style={{ flex: 1, marginLeft: 14 }}>
                <Text style={styles.fmtName}>PDF</Text>
                <Text style={styles.fmtHint}>Best for printing & sharing</Text>
              </View>
              <Ionicons name="download-outline" size={22} color={AppColors.accent} />
            </Pressable>
          ) : null}

          {!dlLoading && dlLinks?.epub ? (
            <Pressable style={styles.formatRow} onPress={() => afterOpenDownload(dlLinks.epub!)}>
              <MaterialCommunityIcons name="book-open" size={32} color={AppColors.primary} />
              <View style={{ flex: 1, marginLeft: 14 }}>
                <Text style={styles.fmtName}>EPUB</Text>
                <Text style={styles.fmtHint}>E-readers & apps</Text>
              </View>
              <Ionicons name="download-outline" size={22} color={AppColors.accent} />
            </Pressable>
          ) : null}

          {!dlLoading && dlLinks && !dlLinks.pdf && !dlLinks.epub ? (
            <Text style={styles.muted}>No download links from the server.</Text>
          ) : null}

          <View style={{ height: 20 }} />
        </BottomSheetScrollView>
      </BottomSheetModal>
    </>
  );
}

const styles = StyleSheet.create({
  handle: {
    width: 44,
    height: 4,
    backgroundColor: AppColors.border,
  },
  sheetBg: {
    backgroundColor: AppColors.background,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
  },
  authScroll: { paddingHorizontal: 24, paddingTop: 8 },
  authTitle: { fontFamily: Font.playfairBold, fontSize: 22, color: AppColors.primary },
  authSub: { fontFamily: Font.sans, fontSize: 14, color: AppColors.textSecondary, marginTop: 6, marginBottom: 8 },
  label: {
    fontFamily: Font.sansSemi,
    fontSize: 12,
    color: AppColors.primary,
    marginBottom: 8,
    marginTop: 12,
    letterSpacing: 0.3,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: AppColors.surface,
    borderWidth: 1.5,
    borderColor: AppColors.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    minHeight: 52,
  },
  inputIcon: { marginRight: 4 },
  input: {
    fontFamily: Font.sans,
    fontSize: 15,
    color: AppColors.textPrimary,
    backgroundColor: AppColors.surface,
    borderWidth: 1.5,
    borderColor: AppColors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
    minHeight: 52,
  },
  inputFlex: { flex: 1, borderWidth: 0, minHeight: 48, backgroundColor: 'transparent', paddingHorizontal: 4 },
  eye: { padding: 4 },
  primaryBtn: {
    backgroundColor: AppColors.primary,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 24,
  },
  primaryBtnText: { fontFamily: Font.sansBold, fontSize: 16, color: AppColors.background },
  error: { fontFamily: Font.sans, fontSize: 13, color: AppColors.error, marginTop: 12 },
  switchRow: { marginTop: 18, alignItems: 'center' },
  switchText: { fontFamily: Font.sans, fontSize: 14, color: AppColors.textSecondary },
  switchBold: { fontFamily: Font.sansBold, color: AppColors.accent },
  dlScroll: { paddingHorizontal: 24, paddingTop: 8, paddingBottom: 32 },
  dlTitle: { fontFamily: Font.playfairBold, fontSize: 20, color: AppColors.primary, marginBottom: 16 },
  dlHeader: { flexDirection: 'row', gap: 14, alignItems: 'center' },
  dlThumb: { width: 52, height: 70, borderRadius: 8, backgroundColor: AppColors.surfaceAlt },
  dlThumbPh: { alignItems: 'center', justifyContent: 'center' },
  dlBookTitle: { fontFamily: Font.sansSemi, fontSize: 14, color: AppColors.textPrimary, lineHeight: 19 },
  dlAuthor: { fontFamily: Font.sans, fontSize: 12, color: AppColors.textMuted, marginTop: 4 },
  divider: { height: 1, backgroundColor: AppColors.border, marginVertical: 18 },
  dlKicker: {
    fontFamily: Font.sansBold,
    fontSize: 10,
    letterSpacing: 1.5,
    color: AppColors.textMuted,
    marginBottom: 12,
  },
  formatRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 4,
    borderBottomWidth: 1,
    borderBottomColor: AppColors.border,
  },
  fmtName: { fontFamily: Font.sansBold, fontSize: 15, color: AppColors.textPrimary },
  fmtHint: { fontFamily: Font.sans, fontSize: 12, color: AppColors.textMuted, marginTop: 2 },
  muted: { fontFamily: Font.sans, fontSize: 14, color: AppColors.textMuted, marginTop: 8 },
});
