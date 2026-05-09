import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

const US_STATES = [
  'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA',
  'HI', 'ID', 'IL', 'IN', 'IA', 'KS', 'KY', 'LA', 'ME', 'MD',
  'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ',
  'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC',
  'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY', 'DC',
] as const;

export type LicenseVerificationStepProps = {
  onSubmit: (data: { licenseNumber: string; licenseStateIssued: string; licenseBrokerage: string }) => Promise<void>;
  isLoading: boolean;
};

export function LicenseVerificationStep({ onSubmit, isLoading }: LicenseVerificationStepProps) {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  const [licenseNumber, setLicenseNumber] = useState('');
  const [licenseStateIssued, setLicenseStateIssued] = useState('');
  const [licenseBrokerage, setLicenseBrokerage] = useState('');

  const handleSubmit = async () => {
    await onSubmit({
      licenseNumber: licenseNumber.trim(),
      licenseStateIssued,
      licenseBrokerage: licenseBrokerage.trim(),
    });
  };

  const isValid = licenseNumber.trim().length >= 3 && !!licenseStateIssued;

  return (
    <View style={{ gap: 16 }}>
      <View style={[styles.callout, { borderColor: `${palette.primary}33`, backgroundColor: `${palette.primary}0D` }]}>
        <Ionicons name="shield-checkmark-outline" size={22} color={palette.primary} style={{ marginTop: 2 }} />
        <View style={{ flex: 1 }}>
          <Text style={[styles.calloutTitle, { color: palette.text }]}>Verify your license</Text>
          <Text style={[styles.calloutBody, { color: palette.icon }]}>
            To protect buyers and sellers, agents must verify their real estate license before creating listings.
          </Text>
        </View>
      </View>

      <View>
        <Label required>State issued</Label>
        <Select value={licenseStateIssued} onValueChange={setLicenseStateIssued}>
          <SelectTrigger>
            <SelectValue placeholder="Select state" />
          </SelectTrigger>
          <SelectContent>
            {US_STATES.map((state) => (
              <SelectItem key={state} value={state}>
                {state}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </View>

      <View>
        <Label nativeID="license_number" required>
          License number
        </Label>
        <Input
          nativeID="license_number"
          value={licenseNumber}
          onChangeText={(t) => setLicenseNumber(t.replace(/\D/g, '').slice(0, 11))}
          placeholder="Enter your license number"
          keyboardType="number-pad"
          maxLength={11}
        />
        <Text style={[styles.hint, { color: palette.icon }]}>Digits only. Up to 11 digits.</Text>
      </View>

      <View>
        <Label nativeID="license_brokerage">Brokerage (optional)</Label>
        <Input
          nativeID="license_brokerage"
          value={licenseBrokerage}
          onChangeText={setLicenseBrokerage}
          placeholder="Your brokerage name"
        />
      </View>

      <Button variant="hero" size="lg" onPress={handleSubmit} disabled={isLoading || !isValid} loading={isLoading} title="Submit for verification" />
    </View>
  );
}

const styles = StyleSheet.create({
  callout: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
  },
  calloutTitle: { fontSize: 16, fontWeight: '600' },
  calloutBody: { fontSize: 14, marginTop: 6, lineHeight: 20 },
  hint: { fontSize: 12, marginTop: 4 },
});
