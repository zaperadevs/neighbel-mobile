import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, type PressableProps } from 'react-native';

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export type FavoriteButtonProps = Omit<PressableProps, 'children'> & {
  isSaved: boolean;
};

export function FavoriteButton({ isSaved, style, ...rest }: FavoriteButtonProps) {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={isSaved ? 'Unsave listing' : 'Save listing'}
      style={(s) => [
        styles.hit,
        {
          backgroundColor: scheme === 'light' ? 'rgba(252,250,247,0.9)' : 'rgba(28,39,48,0.9)',
          opacity: s.pressed ? 0.85 : 1,
        },
        typeof style === 'function' ? style(s) : style,
      ]}
      {...rest}>
      <Ionicons
        name={isSaved ? 'heart' : 'heart-outline'}
        size={18}
        color={isSaved ? palette.destructive : palette.text}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  hit: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
