import type { ReactNode } from 'react';
import { useState } from 'react';
import { LayoutChangeEvent, View, type ViewProps } from 'react-native';

export function AspectRatio({
  ratio = 4 / 3,
  style,
  children,
  ...rest
}: ViewProps & { ratio?: number; children?: ReactNode }) {
  const [width, setWidth] = useState(0);

  const onLayout = (e: LayoutChangeEvent) => {
    setWidth(e.nativeEvent.layout.width);
  };

  return (
    <View style={style} onLayout={onLayout} {...rest}>
      <View style={{ height: width > 0 ? width / ratio : 0, overflow: 'hidden' }}>{children}</View>
    </View>
  );
}
