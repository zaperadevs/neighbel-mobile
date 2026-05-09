import { Switch as RNSwitch, type SwitchProps } from 'react-native';

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export function Switch(props: SwitchProps) {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  return (
    <RNSwitch
      trackColor={{ false: palette.border, true: palette.primary }}
      thumbColor="#FFFFFF"
      ios_backgroundColor={palette.border}
      {...props}
    />
  );
}
