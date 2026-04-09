import { Ionicons } from '@expo/vector-icons';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useQuery } from '@tanstack/react-query';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppColors } from '@/constants/colors';
import { Font } from '@/constants/fonts';
import { cardShadow, elevatedShadow } from '@/constants/shadows';
import { api } from '@/lib/api';
import type { BookRow, VideoRow, VideosListJson } from '@/lib/api-types';
import { fetchOpenLibraryApologeticsPage } from '@/lib/open-library-books';
import { useAuthStore } from '@/store/auth-store';
import { useSheetStore } from '@/store/sheet-store';

export default function HomeScreen() {
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn);
  const openLogin = useSheetStore((s) => s.openLogin);

  const videosQuery = useQuery({
    queryKey: ['home-videos'],
    queryFn: async () => {
      const res = await api('/api/videos?latest=new&limit=6');
      const json = (await res.json()) as VideosListJson;
      return json.videos ?? [];
    },
  });

  const booksQuery = useQuery({
    queryKey: ['home-books'],
    queryFn: async () => {
      const { rows } = await fetchOpenLibraryApologeticsPage(6, 0);
      return rows;
    },
  });

  function openVideo(item: VideoRow) {
    router.push({
      pathname: '/video/[id]',
      params: {
        id: String(item._id ?? ''),
        title: item.title ?? 'Untitled',
        thumb: item.thumbnailUrl ?? '',
        videoUrl: item.youtubeUrl ?? '',
        category: item.category ?? '',
        duration: item.duration ?? '',
        date: item.createdAt ?? '',
        description: item.description ?? '',
      },
    });
  }

  function openBook(item: BookRow) {
    const workId = item.workId ?? '';
    if (!workId) return;
    router.push({
      pathname: '/ebook/[workId]',
      params: {
        workId,
        prefillTitle: item.title ?? '',
        prefillAuthor: authorsLine(item),
        prefillCover: item.coverUrl ?? '',
        prefillArchiveId: item.internetArchiveId ?? item.lendingIdentifier ?? '',
      },
    });
  }

  function thumbUri(item: VideoRow): string | null {
    const u = item.thumbnailUrl;
    return u && u.startsWith('http') ? u : null;
  }

  function coverUri(item: BookRow): string | null {
    const u = item.coverUrl;
    return u && u.startsWith('http') ? u : null;
  }

  function authorsLine(item: BookRow): string {
    const a = item.authors;
    return Array.isArray(a) ? a.filter((x): x is string => typeof x === 'string').join(', ') : '';
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}>
        <View style={styles.topRow}>
          <View style={styles.brandBlock}>
            <Text style={styles.brandCross}>✛</Text>
            <Text style={styles.brand}>APOLOGIA</Text>
          </View>
          {isLoggedIn ? (
            <Pressable
              onPress={() => router.push('/(tabs)/profile')}
              style={styles.avatar}
              android_ripple={{ color: 'rgba(255,255,255,0.2)' }}>
              <Ionicons name="person" size={18} color={AppColors.background} />
            </Pressable>
          ) : (
            <Pressable onPress={() => openLogin()} hitSlop={8}>
              <Text style={styles.signIn}>Sign in</Text>
            </Pressable>
          )}
        </View>

        <View style={styles.hero}>
          <Text style={styles.heroWatermark}>?</Text>
          <Text style={styles.heroKicker}>VERSE OF REFLECTION</Text>
          <Text style={styles.heroQuote}>
            &ldquo;Always be prepared to give an answer to everyone who asks you to give the reason for the hope that you
            have.&rdquo;
          </Text>
          <View style={styles.heroRule} />
          <Text style={styles.heroAttr}>— 1 Peter 3:15</Text>
        </View>

        <View style={styles.sectionHead}>
          <Text style={styles.sectionTitle}>FEATURED VIDEOS</Text>
          <Pressable onPress={() => router.push('/(tabs)/videos')}>
            <Text style={styles.seeAll}>See all →</Text>
          </Pressable>
        </View>
        <View style={styles.rule} />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.hScrollContent}>
          {videosQuery.data?.map((item, i) => {
            const dur = item.duration ?? '';
            const featured = i === 0;
            return (
              <Pressable
                key={i}
                style={[styles.vCard, cardShadow, { backgroundColor: AppColors.surface }, featured && styles.vCardFeatured]}
                onPress={() => openVideo(item)}>
                <View style={styles.vThumbWrap}>
                  {thumbUri(item) ? (
                    <Image source={{ uri: thumbUri(item)! }} style={styles.vThumb} contentFit="cover" />
                  ) : (
                    <View style={[styles.vThumb, styles.ph]} />
                  )}
                  {dur ? (
                    <View style={styles.durBadge}>
                      <Text style={styles.durText}>{dur}</Text>
                    </View>
                  ) : null}
                  <View style={styles.playCircle}>
                    <View style={styles.playCircleInner}>
                      <Ionicons name="play" size={18} color="#fff" />
                    </View>
                  </View>
                </View>
                <View style={styles.vBody}>
                  <Text numberOfLines={2} style={styles.vTitle}>
                    {item.title ?? 'Untitled'}
                  </Text>
                  <Text style={styles.vMeta} numberOfLines={1}>
                    {item.createdAt ?? ''}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={styles.sectionHead}>
          <Text style={styles.sectionTitle}>APOLOGETICS BOOKS</Text>
          <Pressable onPress={() => router.push('/(tabs)/books')}>
            <Text style={styles.seeAll}>See all →</Text>
          </Pressable>
        </View>
        <View style={styles.rule} />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.hScrollContent}>
          {booksQuery.data?.map((item, i) => (
            <Pressable
              key={i}
              style={[styles.bCard, cardShadow, styles.bCardShell]}
              onPress={() => openBook(item)}>
              <View style={styles.bCardInner}>
                <View style={styles.bCoverFrame}>
                  {coverUri(item) ? (
                    <Image source={{ uri: coverUri(item)! }} style={styles.bCover} contentFit="cover" />
                  ) : (
                    <View style={[styles.bCover, styles.ph]}>
                      <MaterialCommunityIcons name="book-outline" size={26} color={AppColors.textMuted} />
                    </View>
                  )}
                  {item.canDownload === false ? (
                    <View style={styles.homeNoDlBadge}>
                      <Text style={styles.homeNoDlTxt}>No download</Text>
                    </View>
                  ) : null}
                  <View style={styles.bookFab}>
                    <Ionicons name="chevron-forward" size={12} color="#fff" />
                  </View>
                </View>
                <Text numberOfLines={2} style={styles.bTitle}>
                  {item.title ?? 'Untitled'}
                </Text>
                <Text numberOfLines={1} style={styles.bAuthor}>
                  {authorsLine(item)}
                </Text>
              </View>
            </Pressable>
          ))}
        </ScrollView>

        <Pressable
          style={[styles.aiBanner, cardShadow]}
          onPress={() => router.push('/(tabs)/ai')}
          android_ripple={{ color: AppColors.accent + '33' }}>
          <View style={{ flex: 1 }}>
            <Text style={styles.aiKicker}>AI APOLOGIST</Text>
            <Text style={styles.aiText}>Have a tough question? Ask our AI assistant.</Text>
          </View>
          <View style={styles.aiFab}>
            <MaterialCommunityIcons name="head-question" size={22} color="#fff" />
          </View>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: AppColors.background },
  scroll: { paddingBottom: 108 },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 6,
  },
  brandBlock: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  brandCross: { fontFamily: Font.playfairBold, fontSize: 15, color: AppColors.accent, marginBottom: 2 },
  brand: { fontFamily: Font.sansBold, fontSize: 16, letterSpacing: 3, color: AppColors.primary },
  signIn: { fontFamily: Font.sansBold, fontSize: 14, color: AppColors.accent },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: AppColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: AppColors.accent + '55',
  },
  hero: {
    marginHorizontal: 16,
    marginTop: 18,
    backgroundColor: AppColors.primary,
    borderRadius: 20,
    padding: 28,
    overflow: 'hidden',
    position: 'relative',
  },
  heroWatermark: {
    position: 'absolute',
    right: -28,
    top: -20,
    fontFamily: Font.playfairBold,
    fontSize: 140,
    color: '#FFFFFF',
    opacity: 0.04,
  },
  heroKicker: {
    fontFamily: Font.sansBold,
    fontSize: 10,
    color: AppColors.accent,
    letterSpacing: 2,
  },
  heroQuote: {
    fontFamily: Font.playfairItalic,
    fontSize: 18,
    lineHeight: 28,
    color: AppColors.background,
    marginTop: 10,
  },
  heroRule: {
    width: 40,
    height: 1,
    backgroundColor: AppColors.accent,
    marginTop: 14,
    opacity: 0.9,
  },
  heroAttr: { fontFamily: Font.sans, fontSize: 12, color: AppColors.textMuted, marginTop: 10 },
  sectionHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingHorizontal: 20,
    marginTop: 30,
    marginBottom: 8,
  },
  sectionTitle: {
    fontFamily: Font.sansBold,
    fontSize: 11,
    letterSpacing: 1.2,
    color: AppColors.primary,
  },
  seeAll: { fontFamily: Font.sansSemi, fontSize: 13, color: AppColors.accent },
  rule: {
    height: 1,
    backgroundColor: AppColors.border,
    marginHorizontal: 20,
    marginBottom: 12,
    opacity: 0.9,
  },
  hScrollContent: { paddingLeft: 20, paddingRight: 8 },
  vCard: {
    width: 200,
    marginRight: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: AppColors.border,
    overflow: 'hidden',
  },
  vCardFeatured: {
    borderLeftWidth: 3,
    borderLeftColor: AppColors.accent,
  },
  vThumbWrap: { position: 'relative' },
  vThumb: { width: 200, height: 112, backgroundColor: AppColors.surfaceAlt },
  ph: { alignItems: 'center', justifyContent: 'center' },
  durBadge: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    backgroundColor: 'rgba(0,0,0,0.78)',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 4,
  },
  durText: { fontFamily: Font.sansBold, fontSize: 11, color: '#fff' },
  playCircle: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playCircleInner: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(27,46,75,0.85)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  vBody: { padding: 12 },
  vTitle: { fontFamily: Font.playfairSemi, fontSize: 14, color: AppColors.primary, lineHeight: 19 },
  vMeta: { fontFamily: Font.sans, fontSize: 11, color: AppColors.textMuted, marginTop: 6 },
  bCard: {
    width: 132,
    marginRight: 10,
    borderRadius: 12,
    overflow: 'hidden',
  },
  bCardShell: {
    backgroundColor: AppColors.surface,
  },
  bCardInner: { padding: 8 },
  bCoverFrame: {
    position: 'relative',
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: AppColors.surfaceAlt,
  },
  bCover: {
    width: '100%',
    aspectRatio: 0.72,
    backgroundColor: AppColors.surfaceAlt,
  },
  bookFab: {
    position: 'absolute',
    bottom: 5,
    right: 5,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: AppColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...elevatedShadow,
  },
  homeNoDlBadge: {
    position: 'absolute',
    top: 4,
    left: 4,
    backgroundColor: 'rgba(27,46,75,0.9)',
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 4,
  },
  homeNoDlTxt: { fontFamily: Font.sansBold, fontSize: 7, color: AppColors.accentLight },
  bTitle: {
    fontFamily: Font.playfairSemi,
    fontSize: 13,
    color: AppColors.primary,
    marginTop: 7,
    lineHeight: 17,
  },
  bAuthor: { fontFamily: Font.sans, fontSize: 10, color: AppColors.textMuted, marginTop: 3 },
  aiBanner: {
    marginHorizontal: 16,
    marginTop: 32,
    backgroundColor: AppColors.accentLight,
    borderLeftWidth: 4,
    borderLeftColor: AppColors.accent,
    borderRadius: 14,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderWidth: 1,
    borderColor: AppColors.border,
  },
  aiKicker: { fontFamily: Font.sansBold, fontSize: 10, color: AppColors.accent, letterSpacing: 1.5 },
  aiText: { fontFamily: Font.playfairSemi, fontSize: 15, color: AppColors.primary, marginTop: 6, lineHeight: 21 },
  aiFab: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: AppColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...elevatedShadow,
  },
});
