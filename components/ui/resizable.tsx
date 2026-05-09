import type { ReactNode } from 'react';
import { View, type ViewProps } from 'react-native';

export function ResizablePanelGroup({ children, style, ...rest }: ViewProps & { children?: ReactNode }) {
  return (
    <View style={[{ flexDirection: 'row', flex: 1 }, style]} {...rest}>
      {children}
    </View>
  );
}

export function ResizablePanel({ children, style, ...rest }: ViewProps & { children?: ReactNode }) {
  return (
    <View style={[{ flex: 1 }, style]} {...rest}>
      {children}
    </View>
  );
}

export function ResizableHandle(_props: ViewProps) {
  return <View style={{ width: 4 }} />;
}
