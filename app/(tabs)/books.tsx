import { Ionicons } from '@expo/vector-icons';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useInfiniteQuery } from '@tanstack/react-query';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppColors } from '@/constants/colors';
import { Font } from '@/constants/fonts';
import { cardShadow, elevatedShadow } from '@/constants/shadows';
import { api } from '@/lib/api';
import type { BookRow, BooksSearchJson } from '@/lib/api-types';
import { mapApologiaSearchBook } from '@/lib/apologia-books-map';
import { fetchOpenLibraryApologeticsPage } from '@/lib/open-library-books';

const SUBJECT_PAGE_SIZE = 20;

export default function BooksScreen() {
  const [search, setSearch] = useState('');

  const subjectQ = useInfiniteQuery({
    queryKey: ['books-ol-apologetics'],
    enabled: !search.trim(),
    initialPageParam: 0,
    queryFn: ({ pageParam }) => fetchOpenLibraryApologeticsPage(SUBJECT_PAGE_SIZE, pageParam),
    getNextPageParam: (last) => (last.hasMore ? last.offset + last.rows.length : undefined),
  });

  const searchQ = useInfiniteQuery({
    queryKey: ['books-apologia-search', search.trim()],
    enabled: !!search.trim(),
    initialPageParam: 1,
    queryFn: async ({ pageParam }) => {
      const res = await api(
        `/api/ebooks/search?q=${encodeURIComponent(search.trim())}&page=${pageParam}`
      );
      const json = (await res.json()) as BooksSearchJson;
      const raw = Array.isArray(json.books) ? json.books : [];
      const rows = raw.map(mapApologiaSearchBook);
      const total = typeof json.total === 'number' ? json.total : 0;
      const page = typeof json.page === 'number' ? json.page : pageParam;
      return { rows, page, total: total > 0 ? total : 0 };
    },
    getNextPageParam: (last, allPages) => {
      if (last.rows.length === 0) return undefined;
      if (last.total > 0) {
        const loaded = allPages.reduce((n, p) => n + p.rows.length, 0);
        if (loaded >= last.total) return undefined;
      }
      return last.page + 1;
    },
  });

  const list = useMemo(() => {
    if (search.trim()) {
      return searchQ.data?.pages.flatMap((p) => p.rows) ?? [];
    }
    return subjectQ.data?.pages.flatMap((p) => p.rows) ?? [];
  }, [search, subjectQ.data, searchQ.data]);

  const isLoading = search.trim() ? searchQ.isPending : subjectQ.isPending;
  const isRefetching = search.trim() ? searchQ.isRefetching : subjectQ.isRefetching;
  const fetchNextPage = search.trim() ? searchQ.fetchNextPage : subjectQ.fetchNextPage;
  const hasNextPage = search.trim() ? searchQ.hasNextPage : subjectQ.hasNextPage;
  const isFetchingNextPage = search.trim()
    ? searchQ.isFetchingNextPage
    : subjectQ.isFetchingNextPage;
  const refetch = search.trim() ? searchQ.refetch : subjectQ.refetch;

  const showingFeatured = !search.trim() && list.length > 0;
  const featured = showingFeatured ? list[0] : null;
  const gridData = showingFeatured ? list.slice(1) : list;
  const showGridEmpty = !isLoading && gridData.length === 0 && !(showingFeatured && list.length === 1);

  const onEndReached = useCallback(() => {
    if (!hasNextPage || isFetchingNextPage) return;
    fetchNextPage();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  function openBook(item: BookRow) {
    const workId = item.workId ?? '';
    if (!workId) return;
    const archiveId = item.internetArchiveId ?? item.lendingIdentifier ?? '';
    router.push({
      pathname: '/ebook/[workId]',
      params: {
        workId,
        prefillTitle: item.title ?? '',
        prefillAuthor: authorsLine(item),
        prefillCover: item.coverUrl ?? '',
        prefillArchiveId: archiveId,
      },
    });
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
      <View style={styles.header}>
        <Text style={styles.title}>Library</Text>
        <Text style={styles.sub}>Apologetics books & resources</Text>
      </View>
      <View style={styles.searchRow}>
        <Ionicons name="search" size={18} color={AppColors.textMuted} style={styles.searchIcon} />
        <TextInput
          style={styles.search}
          placeholder="Search by title or author…"
          placeholderTextColor={AppColors.textMuted}
          value={search}
          onChangeText={setSearch}
          onSubmitEditing={() => refetch()}
          returnKeyType="search"
        />
      </View>

      {isLoading ? (
        <ActivityIndicator style={{ marginTop: 32 }} size="large" color={AppColors.primary} />
      ) : (
        <FlatList
          data={gridData}
          keyExtractor={(item, i) => `${item.workId ?? 'x'}-${i}`}
          numColumns={2}
          columnWrapperStyle={styles.columnWrap}
          contentContainerStyle={{ paddingBottom: 100, paddingTop: 8 }}
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => refetch()} />}
          onEndReached={onEndReached}
          onEndReachedThreshold={0.35}
          ListHeaderComponent={
            featured ? (
              <Pressable
                style={[styles.featured, elevatedShadow]}
                onPress={() => openBook(featured)}>
                <View style={styles.featuredInner}>
                  <View style={styles.featuredCoverFrame}>
                    {coverUri(featured) ? (
                      <Image source={{ uri: coverUri(featured)! }} style={styles.featuredCover} contentFit="cover" />
                    ) : (
                      <View style={[styles.featuredCover, styles.ph]}>
                        <MaterialCommunityIcons name="book-outline" size={32} color={AppColors.accent} />
                      </View>
                    )}
                    {featured.canDownload === false ? (
                      <View style={styles.badgeFeatured}>
                        <Text style={styles.badgeText}>No IA lend</Text>
                      </View>
                    ) : null}
                  </View>
                  <View style={styles.featuredText}>
                    <Text style={styles.featuredKicker}>FEATURED EBOOK</Text>
                    <Text numberOfLines={2} style={styles.featuredTitle}>
                      {featured.title ?? 'Untitled'}
                    </Text>
                    <Text numberOfLines={2} style={styles.featuredAuthor}>
                      {authorsLine(featured)}
                    </Text>
                    <View style={styles.featuredBtn}>
                      <Text style={styles.featuredBtnTxt}>Open details</Text>
                      <Ionicons name="arrow-forward" size={16} color="#fff" />
                    </View>
                  </View>
                </View>
              </Pressable>
            ) : null
          }
          ListFooterComponent={
            isFetchingNextPage ? (
              <ActivityIndicator style={{ marginVertical: 20 }} color={AppColors.primary} />
            ) : null
          }
          ListEmptyComponent={
            showGridEmpty ? (
              <View style={styles.emptyWrap}>
                <MaterialCommunityIcons name="book-open-outline" size={52} color={AppColors.border} />
                <Text style={styles.emptyTitle}>No books found</Text>
                <Text style={styles.emptySub}>Try another search.</Text>
              </View>
            ) : null
          }
          renderItem={({ item }) => (
            <Pressable
              style={[styles.cell, cardShadow, styles.cellShell]}
              onPress={() => openBook(item)}>
              <View style={styles.cellBody}>
                <View style={styles.coverFrame}>
                  {coverUri(item) ? (
                    <Image source={{ uri: coverUri(item)! }} style={styles.cover} contentFit="cover" />
                  ) : (
                    <View style={[styles.cover, styles.ph]}>
                      <MaterialCommunityIcons name="book-outline" size={28} color={AppColors.textMuted} />
                    </View>
                  )}
                  {item.canDownload === false ? (
                    <View style={styles.noDlBadge}>
                      <Text style={styles.noDlBadgeTxt}>No download</Text>
                    </View>
                  ) : null}
                  <View style={styles.cornerHint}>
                    <Ionicons name="arrow-forward" size={12} color={AppColors.primary} />
                  </View>
                </View>
                <Text numberOfLines={2} style={styles.bookTitle}>
                  {item.title ?? 'Untitled'}
                </Text>
                <Text numberOfLines={1} style={styles.author}>
                  {authorsLine(item)}
                </Text>
              </View>
            </Pressable>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: AppColors.background },
  header: { paddingHorizontal: 20, paddingTop: 14 },
  title: { fontFamily: Font.playfairBold, fontSize: 28, color: AppColors.primary, letterSpacing: -0.5 },
  sub: { fontFamily: Font.sans, fontSize: 13, color: AppColors.textMuted, marginTop: 4 },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginTop: 16,
    backgroundColor: AppColors.surface,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: AppColors.border,
  },
  searchIcon: { marginLeft: 14 },
  search: {
    flex: 1,
    fontFamily: Font.sans,
    fontSize: 15,
    paddingVertical: 14,
    paddingHorizontal: 10,
    color: AppColors.textPrimary,
  },
  featured: {
    marginHorizontal: 16,
    marginBottom: 14,
    borderRadius: 14,
    backgroundColor: AppColors.primary,
    overflow: 'hidden',
  },
  featuredInner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    gap: 12,
  },
  featuredCoverFrame: {
    borderRadius: 8,
    overflow: 'hidden',
    ...elevatedShadow,
    position: 'relative',
  },
  featuredCover: {
    width: 68,
    height: 91,
    backgroundColor: AppColors.primaryLight,
  },
  ph: { alignItems: 'center', justifyContent: 'center' },
  badgeFeatured: {
    position: 'absolute',
    bottom: 4,
    left: 4,
    right: 4,
    backgroundColor: 'rgba(0,0,0,0.65)',
    paddingVertical: 3,
    borderRadius: 4,
    alignItems: 'center',
  },
  badgeText: { fontFamily: Font.sansBold, fontSize: 8, color: '#fff' },
  featuredText: { flex: 1, minWidth: 0 },
  featuredKicker: {
    fontFamily: Font.sansBold,
    fontSize: 9,
    color: AppColors.accent,
    letterSpacing: 1.3,
    marginBottom: 4,
  },
  featuredTitle: {
    fontFamily: Font.playfairBold,
    fontSize: 15,
    color: AppColors.background,
    lineHeight: 19,
  },
  featuredAuthor: {
    fontFamily: Font.sans,
    fontSize: 11,
    color: 'rgba(250,250,247,0.72)',
    marginTop: 4,
    lineHeight: 15,
  },
  featuredBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    marginTop: 10,
    backgroundColor: AppColors.accent,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  featuredBtnTxt: { fontFamily: Font.sansBold, fontSize: 13, color: '#fff' },
  columnWrap: { justifyContent: 'space-between', paddingHorizontal: 16, marginBottom: 2 },
  cell: {
    width: '48%',
    marginBottom: 10,
    borderRadius: 12,
    overflow: 'hidden',
  },
  cellShell: {
    backgroundColor: AppColors.surface,
  },
  cellBody: { padding: 7 },
  coverFrame: {
    position: 'relative',
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: AppColors.surfaceAlt,
  },
  cover: {
    width: '100%',
    aspectRatio: 0.72,
    backgroundColor: AppColors.surfaceAlt,
  },
  noDlBadge: {
    position: 'absolute',
    top: 6,
    left: 6,
    backgroundColor: 'rgba(27,46,75,0.88)',
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 4,
    maxWidth: '90%',
  },
  noDlBadgeTxt: { fontFamily: Font.sansBold, fontSize: 8, color: AppColors.accentLight },
  cornerHint: {
    position: 'absolute',
    bottom: 5,
    right: 5,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: AppColors.accentLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bookTitle: {
    fontFamily: Font.playfairSemi,
    fontSize: 12,
    color: AppColors.primary,
    marginTop: 7,
    lineHeight: 16,
  },
  author: { fontFamily: Font.sans, fontSize: 10, color: AppColors.textMuted, marginTop: 3, lineHeight: 14 },
  emptyWrap: { alignItems: 'center', paddingTop: 48, paddingHorizontal: 24 },
  emptyTitle: { fontFamily: Font.playfairSemi, fontSize: 18, color: AppColors.textSecondary, marginTop: 16 },
  emptySub: { fontFamily: Font.sans, fontSize: 13, color: AppColors.textMuted, marginTop: 8, textAlign: 'center' },
});
