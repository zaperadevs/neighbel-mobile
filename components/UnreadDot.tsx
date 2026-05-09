import { StyleSheet, View, type ViewProps } from 'react-native';

const UNREAD_BLUE = '#0A84FF';

export type UnreadDotProps = ViewProps & {
  hasUnread: boolean;
};

/**
 * Apple Messages-style unread indicator dot.
 */
export function UnreadDot({ hasUnread, style, ...rest }: UnreadDotProps) {
  if (!hasUnread) return null;

  return (
    <View
      accessibilityLabel="Unread messages"
      style={[styles.dot, { backgroundColor: UNREAD_BLUE }, style]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
});
