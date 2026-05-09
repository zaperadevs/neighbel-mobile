import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

type LicenseStatus = 'unverified' | 'pending' | 'rejected';

export type LicenseVerificationRequiredModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  licenseStatus: LicenseStatus;
};

export function LicenseVerificationRequiredModal({
  open,
  onOpenChange,
  licenseStatus,
}: LicenseVerificationRequiredModalProps) {
  const router = useRouter();
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  const isPending = licenseStatus === 'pending';

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <View style={[styles.iconWrap, { backgroundColor: `${palette.warning}22` }]}>
            <Ionicons name="shield-outline" size={28} color={palette.warning} />
          </View>
          <DialogTitle style={{ textAlign: 'center' }}>License verification required</DialogTitle>
          <DialogDescription style={{ textAlign: 'center' }}>
            To protect buyers and sellers, you must verify your license before creating listings.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter style={{ gap: 8 }}>
          <Button
            variant="hero"
            title={isPending ? 'View status' : 'Verify now'}
            onPress={() => {
              onOpenChange(false);
              router.push('/profile/edit' as never);
            }}
          />
          <Button variant="ghost" title="Close" onPress={() => onOpenChange(false)} />
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

const styles = StyleSheet.create({
  iconWrap: {
    alignSelf: 'center',
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
});
