import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppColors } from '@/constants/colors';

type Props = {
  /** Same navy as detail hero */
  heroBg: string;
};

export function EbookDetailSkeleton({ heroBg }: Props) {
  const opacity = useSharedValue(0.38);
  useEffect(() => {
    opacity.value = withRepeat(
      withSequence(withTiming(0.58, { duration: 650 }), withTiming(0.38, { duration: 650 })),
      -1,
      false
    );
  }, []);
  const pulse = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <View style={[styles.root, { backgroundColor: heroBg }]}>
      <View style={styles.hero}>
        <Animated.View style={[styles.coverBone, pulse]} />
        <Animated.View style={[styles.titleBone, pulse]} />
        <Animated.View style={[styles.authorBone, pulse]} />
      </View>

      <SafeAreaView style={styles.sheet} edges={['bottom']}>
        <View style={styles.sheetInner}>
          <Animated.View style={[styles.btnBone, pulse]} />
          {LINE_WIDTHS.map((w, i) => (
            <Animated.View key={i} style={[styles.lineBone, pulse, { width: w }]} />
          ))}
        </View>
      </SafeAreaView>
    </View>
  );
}

const LINE_WIDTHS = ['100%', '100%', '92%', '100%', '55%'] as const;

const styles = StyleSheet.create({
  root: { flex: 1 },
  hero: {
    paddingTop: 56,
    paddingHorizontal: 24,
    paddingBottom: 24,
    alignItems: 'center',
  },
  coverBone: {
    width: 110,
    height: 148,
    borderRadius: 8,
    marginTop: 8,
    backgroundColor: 'rgba(255,255,255,0.22)',
  },
  titleBone: {
    height: 22,
    width: '88%',
    maxWidth: 280,
    borderRadius: 6,
    marginTop: 16,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  authorBone: {
    height: 14,
    width: '48%',
    maxWidth: 160,
    borderRadius: 5,
    marginTop: 10,
    backgroundColor: 'rgba(255,255,255,0.16)',
  },
  sheet: {
    flex: 1,
    backgroundColor: AppColors.background,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    marginTop: -16,
  },
  sheetInner: { padding: 24, paddingBottom: 48, gap: 12 },
  btnBone: {
    height: 54,
    borderRadius: 12,
    marginBottom: 10,
    backgroundColor: AppColors.surfaceAlt,
  },
  lineBone: {
    height: 14,
    borderRadius: 5,
    backgroundColor: AppColors.surfaceAlt,
    alignSelf: 'flex-start',
  },
});
