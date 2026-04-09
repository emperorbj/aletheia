import { Platform, ViewStyle } from 'react-native';

/** Card lift — design doc §2.4 */
export const cardShadow: ViewStyle =
  Platform.OS === 'ios'
    ? {
        shadowColor: '#1B2E4B',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
      }
    : { elevation: 3 };

/** Covers / featured blocks */
export const elevatedShadow: ViewStyle =
  Platform.OS === 'ios'
    ? {
        shadowColor: '#1B2E4B',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.14,
        shadowRadius: 20,
      }
    : { elevation: 8 };
