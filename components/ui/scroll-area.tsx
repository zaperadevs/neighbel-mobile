import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, type ScrollViewProps } from 'react-native';

export type ScrollAreaProps = ScrollViewProps & {
  children?: ReactNode;
};

export function ScrollArea({ style, contentContainerStyle, children, ...rest }: ScrollAreaProps) {
  return (
    <ScrollView
      style={[styles.root, style]}
      contentContainerStyle={contentContainerStyle}
      keyboardShouldPersistTaps="handled"
      {...rest}>
      {children}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: {
    flexGrow: 0,
  },
});
