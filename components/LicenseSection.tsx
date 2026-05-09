import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { AdminLicenseControls } from '@/components/AdminLicenseControls';
import { LicenseStatusBadge, type LicenseStatus } from '@/components/LicenseStatusBadge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useIsAdmin } from '@/hooks/useIsAdmin';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/src/integrations/supabase/client';

const US_STATES = [
  'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA',
  'HI', 'ID', 'IL', 'IN', 'IA', 'KS', 'KY', 'LA', 'ME', 'MD',
  'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ',
  'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC',
  'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY', 'DC',
] as const;

export type LicenseSectionProps = {
  userId: string;
  licenseStatus: LicenseStatus;
  licenseNumber: string | null;
  licenseStateIssued: string | null;
  licenseBrokerage: string | null;
  licenseRejectedReason: string | null;
  licenseFullName: string | null;
  profileFullName: string;
  onStatusChange: () => void;
};

export function LicenseSection({
  userId,
  licenseStatus,
  licenseNumber,
  licenseStateIssued,
  licenseBrokerage,
  licenseRejectedReason,
  licenseFullName,
  profileFullName,
  onStatusChange,
}: LicenseSectionProps) {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  const { toast } = useToast();
  const isAdmin = useIsAdmin();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [licenseNameError, setLicenseNameError] = useState('');
  const [formData, setFormData] = useState({
    license_full_name: licenseFullName || profileFullName || '',
    license_number: licenseNumber || '',
    license_state_issued: licenseStateIssued || '',
    license_brokerage: licenseBrokerage || '',
  });

  const isEditable = licenseStatus === 'unverified' || licenseStatus === 'rejected';

  const handleSubmit = async () => {
    const trimmedName = formData.license_full_name.trim();
    if (!trimmedName) {
      setLicenseNameError('Full name as shown on license is required.');
      return;
    }
    setLicenseNameError('');

    if (!formData.license_number.trim() || !formData.license_state_issued) {
      toast({
        title: 'Missing information',
        description: 'Please enter your license number and state.',
        variant: 'destructive',
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const { data: existingSubmission } = await supabase
        .from('agent_license_submissions')
        .select('id')
        .eq('agent_user_id', userId)
        .order('submitted_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (existingSubmission) {
        const { error: upsertError } = await supabase
          .from('agent_license_submissions')
          .update({
            license_number: formData.license_number.trim(),
            license_state_issued: formData.license_state_issued,
            license_brokerage: formData.license_brokerage.trim() || null,
            status: 'pending',
            submitted_at: new Date().toISOString(),
            reviewed_at: null,
            reviewed_by: null,
            rejected_reason: null,
          })
          .eq('id', existingSubmission.id);

        if (upsertError) throw upsertError;
      } else {
        const { error: insertError } = await supabase.from('agent_license_submissions').insert({
          agent_user_id: userId,
          license_number: formData.license_number.trim(),
          license_state_issued: formData.license_state_issued,
          license_brokerage: formData.license_brokerage.trim() || null,
          status: 'pending',
        });

        if (insertError) throw insertError;
      }

      const { data: existingLicense } = await supabase
        .from('agent_licenses')
        .select('id')
        .eq('agent_user_id', userId)
        .maybeSingle();

      if (existingLicense) {
        await supabase
          .from('agent_licenses')
          .update({
            license_number: formData.license_number.trim(),
            license_state: formData.license_state_issued,
            license_brokerage: formData.license_brokerage.trim() || null,
          })
          .eq('agent_user_id', userId);
      } else {
        await supabase.from('agent_licenses').insert({
          agent_user_id: userId,
          license_number: formData.license_number.trim(),
          license_state: formData.license_state_issued,
          license_brokerage: formData.license_brokerage.trim() || null,
        });
      }

      await supabase
        .from('profiles')
        .update({
          license_status: 'pending',
          license_number: formData.license_number.trim(),
          license_state_issued: formData.license_state_issued,
          license_brokerage: formData.license_brokerage.trim() || null,
          license_full_name: formData.license_full_name.trim(),
          license_last_submitted_at: new Date().toISOString(),
          license_rejected_reason: null,
        })
        .eq('id', userId);

      const { data: agentProfile } = await supabase
        .from('profiles')
        .select('full_name')
        .eq('id', userId)
        .single();

      const {
        data: { user: currentUser },
      } = await supabase.auth.getUser();

      supabase.functions
        .invoke('notify-admin-license-submission', {
          body: {
            agentName: agentProfile?.full_name || 'Unknown',
            agentEmail: currentUser?.email || 'N/A',
            brokerageName: formData.license_brokerage.trim() || null,
            state: formData.license_state_issued,
            licenseNumber: formData.license_number.trim(),
            submittedAt: new Date().toISOString(),
          },
        })
        .catch((err) => console.error('Admin notification email failed:', err));

      toast({
        title: 'Verification submitted',
        description: "We're reviewing your license. You'll be notified when it's approved.",
      });

      onStatusChange();
    } catch (err) {
      console.error('Error submitting license:', err);
      toast({
        title: 'Error submitting',
        description: 'Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <View style={styles.root}>
      <View style={styles.rowBetween}>
        <Text style={[styles.h3, { color: palette.text }]}>License Status</Text>
        <LicenseStatusBadge status={licenseStatus} />
      </View>

      {licenseStatus === 'rejected' && licenseRejectedReason ? (
        <Alert variant="destructive">
          <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-start' }}>
            <Ionicons name="alert-circle-outline" size={18} color={palette.destructive} style={{ marginTop: 2 }} />
            <AlertDescription style={{ flex: 1 }}>{licenseRejectedReason}</AlertDescription>
          </View>
        </Alert>
      ) : null}

      <View style={{ gap: 14 }}>
        <View>
          <Label nativeID="license_full_name">Full Name (as shown on license)</Label>
          <Input
            nativeID="license_full_name"
            value={formData.license_full_name}
            onChangeText={(t) => {
              setFormData({ ...formData, license_full_name: t });
              if (licenseNameError) setLicenseNameError('');
            }}
            placeholder="Enter your name exactly as it appears on your license"
            editable={isEditable}
            style={[!isEditable ? { opacity: 0.7 } : undefined, licenseNameError ? { borderColor: palette.destructive } : undefined]}
          />
          {licenseNameError ? (
            <Text style={[styles.err, { color: palette.destructive }]}>{licenseNameError}</Text>
          ) : isEditable ? (
            <Text style={[styles.hint, { color: palette.icon }]}>
              Enter your name exactly as it appears on your real estate license.
            </Text>
          ) : null}
        </View>

        <View>
          <Label>State issued</Label>
          {isEditable ? (
            <Select value={formData.license_state_issued} onValueChange={(v) => setFormData({ ...formData, license_state_issued: v })}>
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
          ) : (
            <Input value={formData.license_state_issued} editable={false} style={{ opacity: 0.7 }} />
          )}
        </View>

        <View>
          <Label nativeID="license_number">License number</Label>
          <Input
            nativeID="license_number"
            value={formData.license_number}
            onChangeText={(t) => {
              const digits = t.replace(/\D/g, '').slice(0, 11);
              setFormData({ ...formData, license_number: digits });
            }}
            placeholder="Enter your license number"
            editable={isEditable}
            keyboardType="number-pad"
            maxLength={11}
            style={!isEditable ? { opacity: 0.7 } : undefined}
          />
          {isEditable ? (
            <Text style={[styles.hint, { color: palette.icon }]}>Digits only. Up to 11 digits.</Text>
          ) : null}
        </View>

        {isEditable ? (
          <Button
            variant="hero"
            onPress={handleSubmit}
            disabled={
              isSubmitting ||
              !formData.license_full_name.trim() ||
              !formData.license_number.trim() ||
              !formData.license_state_issued
            }
            loading={isSubmitting}
            title={
              isSubmitting
                ? 'Submitting...'
                : licenseStatus === 'rejected'
                  ? 'Resubmit for verification'
                  : 'Submit for verification'
            }
          />
        ) : null}

        {licenseStatus === 'pending' ? (
          <Text style={[styles.center, { color: palette.icon }]}>
            Your license is being reviewed. This usually takes 1-2 business days.
          </Text>
        ) : null}

        {licenseStatus === 'verified' ? (
          <Text style={[styles.center, { color: palette.success }]}>
            Your license has been verified. You can create listings.
          </Text>
        ) : null}

        {isAdmin ? (
          <AdminLicenseControls agentUserId={userId} currentStatus={licenseStatus} onStatusChange={onStatusChange} />
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: 14 },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  h3: { fontSize: 14, fontWeight: '600' },
  hint: { fontSize: 12, marginTop: 4 },
  err: { fontSize: 12, marginTop: 4 },
  center: { textAlign: 'center', fontSize: 14 },
});
