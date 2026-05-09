/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import { Platform } from 'react-native';

const tintColorLight = '#1A6D12';
const tintColorDark = '#5AC34F';

export const Colors = {
  light: {
    text: '#1B2530',
    background: '#FCFAF7',
    tint: tintColorLight,
    icon: '#6A727C',
    tabIconDefault: '#6A727C',
    tabIconSelected: tintColorLight,
    card: '#FFFFFF',
    border: '#E4DFD7',
    primary: '#1A6D12',
    accent: '#E89E2F',
    muted: '#F0ECE7',
    success: '#1A6D12',
    warning: '#E89E2F',
    destructive: '#D33F3F',
  },
  dark: {
    text: '#F5F2ED',
    background: '#0F151A',
    tint: tintColorDark,
    icon: '#A8ADB5',
    tabIconDefault: '#A8ADB5',
    tabIconSelected: tintColorDark,
    card: '#1C2730',
    border: '#26333D',
    primary: '#5AC34F',
    accent: '#E6AB52',
    muted: '#2A333B',
    success: '#5AC34F',
    warning: '#E6AB52',
    destructive: '#D14A4A',
  },
};

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
