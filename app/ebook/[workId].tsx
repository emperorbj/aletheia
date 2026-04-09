import { Ionicons } from '@expo/vector-icons';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useQuery } from '@tanstack/react-query';
import { Image } from 'expo-image';
import { useLocalSearchParams, router } from 'expo-router';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppColors } from '@/constants/colors';
import { Font } from '@/constants/fonts';
import { elevatedShadow } from '@/constants/shadows';
import { EbookDetailSkeleton } from '@/components/ebook/ebook-detail-skeleton';
import { api } from '@/lib/api';
import { coverUrlFromWork, stripHtml } from '@/lib/helpers';
import {
  resolveInternetArchiveIdentifier,
  unwrapWorkDetailJson,
  workAuthorLineFromRecord,
  workTitleFromRecord,
} from '@/lib/work-detail';
import { useAuthStore } from '@/store/auth-store';
import { useSheetStore } from '@/store/sheet-store';

export default function EbookDetailScreen() {
  const { workId, prefillTitle, prefillAuthor, prefillCover, prefillArchiveId } = useLocalSearchParams<{
    workId: string;
    prefillTitle?: string;
    prefillAuthor?: string;
    prefillCover?: string;
    prefillArchiveId?: string;
  }>();
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn);
  const openDownload = useSheetStore((s) => s.openDownload);
  const openLogin = useSheetStore((s) => s.openLogin);

  const workQuery = useQuery({
    queryKey: ['ebook', workId],
    enabled: !!workId,
    queryFn: async () => {
      const res = await api(`/api/ebooks/work/${encodeURIComponent(workId)}`);
      const json = await res.json();
      return unwrapWorkDetailJson(json);
    },
  });

  const work = (workQuery.data ?? {}) as Record<string, unknown>;
  const apiTitle = workTitleFromRecord(work);
  const apiAuthor = workAuthorLineFromRecord(work);
  const title = apiTitle || String(prefillTitle ?? '').trim() || 'Untitled';
  const author = apiAuthor || String(prefillAuthor ?? '').trim();
  const rawDesc = work.description;
  const desc =
    typeof rawDesc === 'string'
      ? stripHtml(rawDesc)
      : rawDesc && typeof rawDesc === 'object' && 'value' in (rawDesc as object)
        ? stripHtml(String((rawDesc as { value?: string }).value ?? ''))
        : '';
  const editions = Array.isArray(work.editions) ? work.editions : [];
  const prefillCoverUrl =
    typeof prefillCover === 'string' && (prefillCover.startsWith('https://') || prefillCover.startsWith('http://'))
      ? prefillCover.trim()
      : null;
  const cover = coverUrlFromWork(work) ?? prefillCoverUrl;
  const prefillIa = Array.isArray(prefillArchiveId)
    ? prefillArchiveId[0]
    : String(prefillArchiveId ?? '').trim();
  const mergedArchiveId = resolveInternetArchiveIdentifier(work, editions, prefillIa);
  const canDownload = !!mergedArchiveId;

  function openDownloadPicker() {
    if (!isLoggedIn) {
      openLogin();
      return;
    }
    const identifier = resolveInternetArchiveIdentifier(work, editions, prefillIa);
    if (!identifier) {
      Alert.alert(
        'Download unavailable',
        'This book has no Internet Archive lending id (e.g. lending_identifier_s or ia). It cannot be downloaded from Archive.org.'
      );
      return;
    }

    openDownload({
      identifier,
      title,
      author,
      workId: String(workId),
      coverUrl: cover,
    });
  }

  return (
    <View style={styles.root}>
      <Pressable style={styles.back} onPress={() => router.back()} accessibilityRole="button">
        <Ionicons name="arrow-back" size={20} color="#fff" />
      </Pressable>

      {workQuery.isPending ? (
        <EbookDetailSkeleton heroBg={AppColors.primary} />
      ) : (
        <>
          <View style={styles.hero}>
            {cover ? (
              <View style={[styles.coverWrap, elevatedShadow]}>
                <Image source={{ uri: cover }} style={styles.cover} contentFit="cover" />
              </View>
            ) : (
              <View style={[styles.coverWrap, elevatedShadow, styles.heroCoverPh]}>
                <MaterialCommunityIcons name="book-outline" size={44} color="rgba(250,250,247,0.35)" />
              </View>
            )}
            <Text style={styles.heroTitle}>{title}</Text>
            {author ? <Text style={styles.heroAuthor}>{author}</Text> : null}
          </View>

          <SafeAreaView style={styles.sheet} edges={['bottom']}>
            <ScrollView contentContainerStyle={{ padding: 24, paddingBottom: 48 }}>
              <Pressable
                style={[styles.downloadBtn, !canDownload && styles.downloadBtnMuted]}
                onPress={openDownloadPicker}>
                <Ionicons name="download-outline" size={22} color="#fff" style={{ marginRight: 10 }} />
                <Text style={styles.downloadTxt}>
                  {canDownload ? 'Download this book' : 'No lending copy on Internet Archive'}
                </Text>
              </Pressable>

              {desc ? <Text style={styles.body}>{desc}</Text> : null}

              {editions.length > 0 ? (
                <>
                  <Text style={styles.section}>Editions</Text>
                  {editions.map((ed, i) => {
                    const e = ed as Record<string, unknown>;
                    return (
                      <View key={i} style={styles.row}>
                        <Text style={styles.rowTitle}>{String(e.title ?? e.name ?? 'Edition')}</Text>
                        <Text style={styles.rowYear}>{String(e.publishYear ?? '')}</Text>
                      </View>
                    );
                  })}
                </>
              ) : null}
            </ScrollView>
          </SafeAreaView>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: AppColors.primary },
  hero: {
    paddingTop: 56,
    paddingHorizontal: 24,
    paddingBottom: 24,
    alignItems: 'center',
  },
  back: {
    position: 'absolute',
    top: 48,
    left: 16,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  coverWrap: { width: 110, height: 148, borderRadius: 8, marginTop: 8, overflow: 'hidden' },
  heroCoverPh: {
    backgroundColor: AppColors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cover: { width: 110, height: 148, borderRadius: 8 },
  heroTitle: {
    fontFamily: Font.playfairBold,
    fontSize: 20,
    color: AppColors.background,
    textAlign: 'center',
    marginTop: 16,
  },
  heroAuthor: { fontFamily: Font.sans, fontSize: 14, color: AppColors.accent, marginTop: 8 },
  sheet: {
    flex: 1,
    backgroundColor: AppColors.background,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    marginTop: -16,
  },
  downloadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: AppColors.accent,
    borderRadius: 12,
    paddingVertical: 17,
    marginBottom: 22,
  },
  downloadBtnMuted: { opacity: 0.65 },
  downloadTxt: { fontFamily: Font.sansBold, fontSize: 16, color: '#fff' },
  body: { fontFamily: Font.sans, fontSize: 15, color: AppColors.textSecondary, lineHeight: 24 },
  section: {
    fontFamily: Font.sansBold,
    fontSize: 10,
    letterSpacing: 1.5,
    color: AppColors.textMuted,
    marginTop: 24,
    marginBottom: 8,
  },
  row: { borderBottomWidth: 1, borderColor: AppColors.border, paddingVertical: 12 },
  rowTitle: { fontFamily: Font.sansSemi, fontSize: 14, color: AppColors.textPrimary },
  rowYear: { fontFamily: Font.sans, fontSize: 12, color: AppColors.textMuted, marginTop: 4 },
});
