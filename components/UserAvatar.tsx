import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View, type ViewStyle } from 'react-native';

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

const SIZES = {
  xs: 24,
  sm: 32,
  md: 40,
  lg: 48,
  xl: 80,
} as const;

export type UserAvatarProps = {
  name?: string | null;
  avatarUrl?: string | null;
  size?: keyof typeof SIZES;
  style?: ViewStyle;
  showStatusDot?: boolean;
  statusDotColor?: string;
};

function getInitials(name: string | null | undefined): string {
  if (!name) return '';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return name.substring(0, 2).toUpperCase();
}

export function UserAvatar({
  name,
  avatarUrl,
  size = 'md',
  style,
  showStatusDot,
  statusDotColor,
}: UserAvatarProps) {
  const dim = SIZES[size];
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  const initials = getInitials(name);
  const hasAvatar = !!avatarUrl;
  const hasInitials = initials.length > 0;
  const dotColor = statusDotColor ?? palette.success;

  return (
    <View style={[styles.wrap, style]}>
      <Avatar style={{ width: dim, height: dim, borderRadius: dim / 2 }}>
        {hasAvatar ? (
          <AvatarImage source={{ uri: avatarUrl }} style={{ width: dim, height: dim }} />
        ) : null}
        <AvatarFallback style={StyleSheet.absoluteFill}>
          {hasInitials ? (
            <Text style={{ fontSize: dim * 0.35, fontWeight: '600', color: palette.text }}>{initials}</Text>
          ) : (
            <Ionicons name="person-outline" size={dim * 0.45} color={palette.icon} />
          )}
        </AvatarFallback>
      </Avatar>
      {showStatusDot ? (
        <View
          style={[
            styles.dot,
            {
              width: Math.max(8, dim / 5),
              height: Math.max(8, dim / 5),
              borderRadius: 99,
              backgroundColor: dotColor,
              borderColor: palette.background,
            },
          ]}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'relative',
    alignSelf: 'flex-start',
  },
  dot: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    borderWidth: 2,
  },
});
