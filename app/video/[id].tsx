import { Ionicons } from '@expo/vector-icons';
import * as Linking from 'expo-linking';
import { Image } from 'expo-image';
import { useLocalSearchParams, router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useEffect } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppColors } from '@/constants/colors';
import { Font } from '@/constants/fonts';
import { api } from '@/lib/api';
import { isProbablyYoutubeUrl, youtubeVideoId } from '@/lib/youtube';
import { useAuthStore } from '@/store/auth-store';

function DirectVideoPlayer({ uri }: { uri: string }) {
  const player = useVideoPlayer(uri, (p) => {
    p.loop = false;
  });
  return (
    <VideoView
      player={player}
      style={styles.video}
      nativeControls
      fullscreenOptions={{ enable: true }}
      allowsPictureInPicture
      contentFit="contain"
    />
  );
}

/** YouTube cannot play inside expo-video; avoid WebView so dev clients without native rebuild still work. */
function YoutubeLaunchpad({ watchUrl, thumbnailUrl }: { watchUrl: string; thumbnailUrl: string }) {
  async function openWatch() {
    try {
      await WebBrowser.openBrowserAsync(watchUrl);
    } catch {
      await Linking.openURL(watchUrl);
    }
  }

  const uri = thumbnailUrl.trim();
  const hasThumb = uri.startsWith('http');

  return (
    <Pressable style={styles.video} onPress={openWatch} accessibilityRole="button">
      {hasThumb ? (
        <Image source={{ uri }} style={StyleSheet.absoluteFillObject} contentFit="cover" />
      ) : (
        <View style={[styles.video, styles.ytFallbackBg]} />
      )}
      <View style={styles.ytOverlay}>
        <View style={styles.playBig}>
          <Ionicons name="play" size={34} color="#fff" />
        </View>
        <Text style={styles.ytHint}>Tap to watch</Text>
      </View>
    </Pressable>
  );
}

function VideoStage({ uri, thumb }: { uri: string; thumb: string }) {
  if (!uri) {
    return (
      <View style={[styles.video, styles.noVideo]}>
        <Text style={styles.noVideoTxt}>No video URL for this item.</Text>
      </View>
    );
  }
  if (isProbablyYoutubeUrl(uri)) {
    const ytId = youtubeVideoId(uri);
    const thumbResolved =
      thumb.trim().startsWith('http') && thumb.trim().length > 0
        ? thumb.trim()
        : ytId
          ? `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`
          : '';
    if (ytId) {
      return <YoutubeLaunchpad watchUrl={uri} thumbnailUrl={thumbResolved} />;
    }
    return (
      <View style={[styles.video, styles.noVideo]}>
        <Text style={styles.noVideoTxt}>Could not read this YouTube link.</Text>
        <Pressable style={styles.openLinkBtn} onPress={() => Linking.openURL(uri)}>
          <Text style={styles.openLinkTxt}>Open in browser</Text>
        </Pressable>
      </View>
    );
  }
  return <DirectVideoPlayer uri={uri} />;
}

export default function VideoDetailScreen() {
  const params = useLocalSearchParams<{
    id: string;
    title?: string;
    thumb?: string;
    videoUrl?: string;
    category?: string;
    duration?: string;
    date?: string;
    description?: string;
  }>();

  const id = String(params.id ?? '');
  const title = String(params.title ?? 'Video');
  const thumb = String(params.thumb ?? '');
  const videoUrl = String(params.videoUrl ?? '');
  const category = String(params.category ?? '');
  const duration = String(params.duration ?? '');
  const date = String(params.date ?? '');
  const description = String(params.description ?? '');
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn);

  useEffect(() => {
    if (isLoggedIn && id) {
      api(`/api/videos/${encodeURIComponent(id)}/watch`, { method: 'POST' });
    }
  }, [id, isLoggedIn]);

  return (
    <View style={styles.root}>
      <View style={styles.videoWrap}>
        <VideoStage uri={videoUrl} thumb={thumb} />
        <SafeAreaView edges={['top']} style={styles.safeTop}>
          <Pressable style={styles.back} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={20} color="#fff" />
          </Pressable>
        </SafeAreaView>
      </View>

      <SafeAreaView style={styles.sheet} edges={['bottom']}>
        <ScrollView contentContainerStyle={{ paddingHorizontal: 22, paddingTop: 8, paddingBottom: 40 }}>
          <Text style={styles.title}>{title}</Text>
          {category ? (
            <View style={styles.tagWrap}>
              <Text style={styles.tagText}>{category}</Text>
            </View>
          ) : null}
          <Text style={styles.meta}>
            {date}
            {duration ? ` · ${duration}` : ''}
          </Text>
          <View style={styles.divider} />
          {description ? (
            <>
              <Text style={styles.aboutKicker}>ABOUT THIS VIDEO</Text>
              <Text style={styles.desc}>{description}</Text>
            </>
          ) : null}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#000' },
  videoWrap: { position: 'relative', backgroundColor: '#000' },
  video: { width: '100%', aspectRatio: 16 / 9 },
  ytFallbackBg: { backgroundColor: '#1a1a1a' },
  ytOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  playBig: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: 'rgba(196,135,58,0.95)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingLeft: 4,
  },
  ytHint: {
    marginTop: 12,
    fontFamily: Font.sansSemi,
    fontSize: 13,
    color: '#fff',
  },
  noVideo: { backgroundColor: '#111', alignItems: 'center', justifyContent: 'center' },
  noVideoTxt: { fontFamily: Font.sans, color: AppColors.textMuted, textAlign: 'center', paddingHorizontal: 20 },
  openLinkBtn: {
    marginTop: 14,
    backgroundColor: AppColors.accent,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
  },
  openLinkTxt: { fontFamily: Font.sansBold, fontSize: 14, color: '#fff' },
  safeTop: { position: 'absolute', left: 0, top: 0, right: 0, zIndex: 2, backgroundColor: 'transparent' },
  back: {
    marginTop: 4,
    marginLeft: 12,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheet: {
    flex: 1,
    backgroundColor: AppColors.background,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    marginTop: -14,
    borderTopWidth: 1,
    borderColor: AppColors.border,
  },
  title: { fontFamily: Font.playfairBold, fontSize: 22, color: AppColors.primary, lineHeight: 28 },
  tagWrap: {
    alignSelf: 'flex-start',
    backgroundColor: AppColors.accentLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    marginTop: 10,
  },
  tagText: { fontFamily: Font.sansBold, fontSize: 11, color: AppColors.accent },
  meta: { fontFamily: Font.sans, fontSize: 12, color: AppColors.textMuted, marginTop: 10 },
  divider: { height: 1, backgroundColor: AppColors.border, marginVertical: 18 },
  aboutKicker: {
    fontFamily: Font.sansBold,
    fontSize: 10,
    letterSpacing: 1.5,
    color: AppColors.textMuted,
    marginBottom: 8,
  },
  desc: { fontFamily: Font.sans, fontSize: 15, color: AppColors.textSecondary, lineHeight: 24 },
});
