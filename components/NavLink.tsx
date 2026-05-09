import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, type PressableProps, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { Link, usePathname } from 'expo-router';

export type NavLinkProps = Omit<PressableProps, 'style' | 'children'> & {
  href: string;
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
  activeStyle?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  activeTextStyle?: StyleProp<TextStyle>;
};

/**
 * Expo Router stand-in for react-router `NavLink`.
 */
export function NavLink({ href, children, style, activeStyle, textStyle, activeTextStyle, ...rest }: NavLinkProps) {
  const pathname = usePathname();
  const active = pathname === href || pathname.startsWith(`${href}/`);

  return (
    <Link href={href as never} asChild>
      <Pressable style={({ pressed }) => [styles.row, style, active && activeStyle, pressed && { opacity: 0.85 }]} {...rest}>
        {typeof children === 'string' || typeof children === 'number' ? (
          <Text style={[textStyle, active && activeTextStyle]}>{children}</Text>
        ) : (
          children
        )}
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
