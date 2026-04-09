import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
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
import { cardShadow } from '@/constants/shadows';
import { api } from '@/lib/api';
import type { VideoRow, VideosListJson } from '@/lib/api-types';
export default function VideosScreen() {
  const [search, setSearch] = useState('');
  const [latest, setLatest] = useState<'new' | 'old'>('new');

  const query = useQuery({
    queryKey: ['videos', search, latest],
    queryFn: async () => {
      const q = new URLSearchParams({ limit: '20', page: '1', latest });
      if (search.trim()) q.set('search', search.trim());
      const res = await api(`/api/videos?${q}`);
      const json = (await res.json()) as VideosListJson;
      return json.videos ?? [];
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

  const count = query.data?.length ?? 0;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Videos</Text>
        <Text style={styles.sub}>Explore apologetics content</Text>
      </View>
      <View style={styles.searchRow}>
        <Ionicons name="search" size={18} color={AppColors.textMuted} style={styles.searchIcon} />
        <TextInput
          style={styles.search}
          placeholder="Search videos…"
          placeholderTextColor={AppColors.textMuted}
          value={search}
          onChangeText={setSearch}
          onSubmitEditing={() => query.refetch()}
          returnKeyType="search"
        />
      </View>
      <View style={styles.sortRow}>
        <Pressable
          onPress={() => setLatest('new')}
          style={[styles.pill, latest === 'new' && styles.pillOn]}>
          <Text style={[styles.pillText, latest === 'new' && styles.pillTextOn]}>Newest first</Text>
        </Pressable>
        <Pressable
          onPress={() => setLatest('old')}
          style={[styles.pill, latest === 'old' && styles.pillOn]}>
          <Text style={[styles.pillText, latest === 'old' && styles.pillTextOn]}>Oldest first</Text>
        </Pressable>
      </View>

      {!query.isLoading ? (
        <Text style={styles.count}>
          {count} video{count === 1 ? '' : 's'}
        </Text>
      ) : null}

      {query.isLoading ? (
        <ActivityIndicator style={{ marginTop: 32 }} size="large" color={AppColors.primary} />
      ) : (
        <FlatList
          data={query.data}
          keyExtractor={(_, i) => String(i)}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 100 }}
          refreshControl={<RefreshControl refreshing={query.isRefetching} onRefresh={() => query.refetch()} />}
          ListEmptyComponent={
            <View style={styles.emptyWrap}>
              <Ionicons name="film-outline" size={52} color={AppColors.border} />
              <Text style={styles.emptyTitle}>No videos found</Text>
              <Text style={styles.emptySub}>Try a different search or sort order.</Text>
            </View>
          }
          renderItem={({ item }) => {
            const uri = item.thumbnailUrl;
            const dur = item.duration ?? '';
            return (
              <Pressable
                style={[styles.card, cardShadow, { backgroundColor: AppColors.surface }]}
                onPress={() => openVideo(item)}>
                <View style={styles.thumbBox}>
                  {uri && uri.startsWith('http') ? (
                    <Image source={{ uri }} style={styles.thumb} contentFit="cover" />
                  ) : (
                    <View style={[styles.thumb, { backgroundColor: AppColors.surfaceAlt }]} />
                  )}
                  {dur ? (
                    <View style={styles.durBadge}>
                      <Text style={styles.durText}>{dur}</Text>
                    </View>
                  ) : null}
                  <View style={styles.playWrap}>
                    <View style={styles.playInner}>
                      <Ionicons name="play" size={18} color="#fff" />
                    </View>
                  </View>
                </View>
                <View style={styles.cardBody}>
                  {item.category ? (
                    <View style={styles.tagWrap}>
                      <Text style={styles.tagText}>{item.category}</Text>
                    </View>
                  ) : null}
                  <Text style={styles.cardTitle}>{item.title ?? 'Untitled'}</Text>
                  <Text style={styles.meta}>
                    {item.createdAt ?? ''}
                    {dur ? ` · ${dur}` : ''}
                  </Text>
                </View>
              </Pressable>
            );
          }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: AppColors.background },
  header: { paddingHorizontal: 20, paddingTop: 14 },
  title: { fontFamily: Font.playfairBold, fontSize: 28, color: AppColors.primary, letterSpacing: -0.5 },
  sub: { fontFamily: Font.sans, fontSize: 13, color: AppColors.textMuted, marginTop: 4, lineHeight: 18 },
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
  sortRow: { flexDirection: 'row', gap: 10, paddingHorizontal: 16, marginTop: 14 },
  pill: {
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 24,
    backgroundColor: AppColors.surface,
    borderWidth: 1,
    borderColor: AppColors.border,
  },
  pillOn: { backgroundColor: AppColors.primary, borderColor: AppColors.primary },
  pillText: { fontFamily: Font.sansSemi, fontSize: 13, color: AppColors.textSecondary },
  pillTextOn: { color: AppColors.surface },
  count: {
    fontFamily: Font.sans,
    fontSize: 13,
    color: AppColors.textMuted,
    paddingHorizontal: 20,
    marginTop: 14,
    marginBottom: 6,
  },
  card: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: AppColors.border,
    marginBottom: 14,
    overflow: 'hidden',
  },
  thumbBox: { position: 'relative' },
  thumb: { width: '100%', aspectRatio: 16 / 9 },
  durBadge: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    backgroundColor: 'rgba(0,0,0,0.78)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  durText: { fontFamily: Font.sansBold, fontSize: 12, color: '#fff' },
  playWrap: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
  playInner: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(27,46,75,0.85)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardBody: { padding: 16 },
  tagWrap: {
    alignSelf: 'flex-start',
    backgroundColor: AppColors.accentLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    marginBottom: 8,
  },
  tagText: { fontFamily: Font.sansBold, fontSize: 11, color: AppColors.accent, letterSpacing: 0.3 },
  cardTitle: { fontFamily: Font.playfairSemi, fontSize: 17, color: AppColors.primary, lineHeight: 22 },
  meta: { fontFamily: Font.sans, fontSize: 12, color: AppColors.textMuted, marginTop: 8 },
  emptyWrap: { alignItems: 'center', paddingTop: 56, paddingHorizontal: 32 },
  emptyTitle: {
    fontFamily: Font.playfairSemi,
    fontSize: 18,
    color: AppColors.textSecondary,
    marginTop: 16,
    textAlign: 'center',
  },
  emptySub: {
    fontFamily: Font.sans,
    fontSize: 13,
    color: AppColors.textMuted,
    marginTop: 8,
    textAlign: 'center',
    lineHeight: 20,
  },
});
