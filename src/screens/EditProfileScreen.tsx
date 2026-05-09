import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Link, useRouter } from 'expo-router';

import { AvatarUpload } from '@/components/AvatarUpload';
import { LicenseSection } from '@/components/LicenseSection';
import { NavHeader } from '@/components/NavHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Colors } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';
import { useAgentLicenseStatus } from '@/hooks/useAgentLicenseStatus';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useIsAdmin } from '@/hooks/useIsAdmin';
import { useToast } from '@/hooks/use-toast';
import { getDisplayName, normalizeName, parseFullName, validateNameField } from '@/src/lib/name-utils';
import { supabase } from '@/src/integrations/supabase/client';

function validateYearsOfExperience(value: string): { valid: boolean; parsed: number | null } {
  if (!value.trim()) return { valid: true, parsed: null };
  const num = parseInt(value.trim(), 10);
  if (Number.isNaN(num) || num < 0 || num > 60) return { valid: false, parsed: null };
  return { valid: true, parsed: num };
}

function validatePassword(password: string): boolean {
  return password.length >= 8 && /[a-zA-Z]/.test(password) && /[0-9]/.test(password);
}

export function EditProfileScreen() {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { toast } = useToast();
  const { user, profile, refreshUser } = useAuth();
  const isAdmin = useIsAdmin();
  const {
    licenseStatus,
    licenseNumber,
    licenseStateIssued,
    licenseBrokerage,
    licenseRejectedReason,
    refetch: refetchLicense,
  } = useAgentLicenseStatus();

  const [isFetching, setIsFetching] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [licenseFullName, setLicenseFullName] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    phone: '',
    bio: '',
    brokerage: '',
    service_areas: '',
    years_of_experience: '',
  });
  const [firstNameError, setFirstNameError] = useState('');
  const [lastNameError, setLastNameError] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [isUpdatingEmail, setIsUpdatingEmail] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);

  useEffect(() => {
    async function load() {
      if (!user) return;
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select(
            'first_name, last_name, full_name, phone, bio, brokerage, service_areas, avatar_url, years_of_experience, license_full_name',
          )
          .eq('id', user.id)
          .maybeSingle();
        if (error) throw error;
        if (data) {
          setAvatarUrl(data.avatar_url || null);
          setLicenseFullName((data as { license_full_name?: string | null }).license_full_name || null);
          let firstName = data.first_name || '';
          let lastName = data.last_name || '';
          if (!firstName && data.full_name) {
            const parsed = parseFullName(data.full_name);
            firstName = parsed.first_name;
            lastName = parsed.last_name;
          }
          setFormData({
            first_name: firstName,
            last_name: lastName,
            phone: data.phone || '',
            bio: data.bio || '',
            brokerage: data.brokerage || '',
            service_areas: data.service_areas || '',
            years_of_experience: data.years_of_experience != null ? String(data.years_of_experience) : '',
          });
        }
      } catch (e) {
        console.error(e);
        toast({ title: 'Error loading profile', description: 'Please try again.', variant: 'destructive' });
      } finally {
        setIsFetching(false);
      }
    }
    void load();
  }, [user, toast]);

  const navRole = profile?.role ?? null;
  const sellerType =
    profile?.seller_type === 'for_sale_by_owner' ? 'for_sale_by_owner' : profile?.seller_type === 'listing_agent'
      ? 'listing_agent'
      : null;

  const profileFullName =
    getDisplayName({
      first_name: formData.first_name,
      last_name: formData.last_name,
      full_name: profile?.full_name as string | null | undefined,
    }) || 'User';

  const goHomeAfterSave = () => {
    if (isAdmin) {
      router.replace('/admin/dashboard' as never);
      return;
    }
    if (profile?.role === 'agent') router.replace('/agent/dashboard' as never);
    else if (profile?.role === 'seller') router.replace('/seller/listings' as never);
    else router.replace('/discover' as never);
  };

  const handleSaveProfile = async () => {
    if (!user || isSaving) return;
    const fv = validateNameField(formData.first_name, 'First name');
    const lv = validateNameField(formData.last_name, 'Last name');
    setFirstNameError(fv.error || '');
    setLastNameError(lv.error || '');
    if (!fv.valid || !lv.valid) return;

    if (profile?.role === 'agent') {
      const yearsResult = validateYearsOfExperience(formData.years_of_experience);
      if (!yearsResult.valid) {
        toast({
          title: 'Invalid years of experience',
          description: 'Enter a whole number from 0 to 60.',
          variant: 'destructive',
        });
        return;
      }
    }

    setIsSaving(true);
    try {
      const nFirst = normalizeName(formData.first_name);
      const nLast = normalizeName(formData.last_name);
      const updateData: Record<string, unknown> = {
        first_name: nFirst,
        last_name: nLast,
        full_name: `${nFirst} ${nLast}`.trim(),
        phone: formData.phone.trim() || null,
        bio: formData.bio.trim() || null,
        brokerage: formData.brokerage.trim() || null,
        service_areas: formData.service_areas.trim() || null,
        updated_at: new Date().toISOString(),
      };
      if (profile?.role === 'agent') {
        const yearsResult = validateYearsOfExperience(formData.years_of_experience);
        updateData.years_of_experience = yearsResult.parsed;
      }
      const { error } = await supabase.from('profiles').update(updateData).eq('id', user.id);
      if (error) throw error;
      await refreshUser();
      toast({ title: 'Profile updated', description: 'Your profile has been saved.' });
      goHomeAfterSave();
    } catch (e) {
      console.error(e);
      toast({ title: 'Error saving profile', description: 'Please try again.', variant: 'destructive' });
    } finally {
      setIsSaving(false);
    }
  };

  const handleUpdateEmail = async () => {
    if (!newEmail.trim()) {
      toast({ title: 'Email required', description: 'Enter a new email address.', variant: 'destructive' });
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(newEmail.trim())) {
      toast({ title: 'Invalid email', description: 'Enter a valid email address.', variant: 'destructive' });
      return;
    }
    setIsUpdatingEmail(true);
    try {
      const { error } = await supabase.auth.updateUser({ email: newEmail.trim() });
      if (error) throw error;
      toast({ title: 'Email update initiated', description: 'Check your email to confirm this change.' });
      setNewEmail('');
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Please try again.';
      toast({ title: 'Error updating email', description: msg, variant: 'destructive' });
    } finally {
      setIsUpdatingEmail(false);
    }
  };

  const handleUpdatePassword = async () => {
    if (!newPassword || !confirmPassword) {
      toast({ title: 'Password required', description: 'Enter and confirm your new password.', variant: 'destructive' });
      return;
    }
    if (newPassword !== confirmPassword) {
      toast({ title: "Passwords don't match", description: 'Ensure both passwords match.', variant: 'destructive' });
      return;
    }
    if (!validatePassword(newPassword)) {
      toast({
        title: 'Weak password',
        description: 'Use at least 8 characters with at least one letter and one number.',
        variant: 'destructive',
      });
      return;
    }
    setIsUpdatingPassword(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw error;
      toast({ title: 'Password updated', description: 'Your password has been changed.' });
      setNewPassword('');
      setConfirmPassword('');
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Please try again.';
      toast({ title: 'Error updating password', description: msg, variant: 'destructive' });
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  if (!user) return null;

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: palette.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.scroll, { paddingTop: insets.top, paddingBottom: insets.bottom + 24 }]}>
        <NavHeader userRole={navRole} sellerType={sellerType} isAdmin={isAdmin} />
        {isAdmin ? (
          <Link href="/admin/dashboard" asChild>
            <Button title="Admin home" variant="ghost" size="sm" />
          </Link>
        ) : null}

        <Text style={[styles.title, { color: palette.text }]}>Edit profile</Text>

        {isFetching ? (
          <ActivityIndicator style={{ marginVertical: 24 }} />
        ) : (
          <>
            <View style={styles.block}>
              <Label>Photo</Label>
              <AvatarUpload
                userId={user.id}
                currentAvatarUrl={avatarUrl}
                userName={profileFullName}
                onAvatarChange={(url) => setAvatarUrl(url)}
              />
            </View>

            <View style={styles.block}>
              <Label>First name</Label>
              <Input value={formData.first_name} onChangeText={(t) => setFormData((f) => ({ ...f, first_name: t }))} />
              {firstNameError ? <Text style={styles.err}>{firstNameError}</Text> : null}
            </View>
            <View style={styles.block}>
              <Label>Last name</Label>
              <Input value={formData.last_name} onChangeText={(t) => setFormData((f) => ({ ...f, last_name: t }))} />
              {lastNameError ? <Text style={styles.err}>{lastNameError}</Text> : null}
            </View>
            <View style={styles.block}>
              <Label>Phone</Label>
              <Input value={formData.phone} onChangeText={(t) => setFormData((f) => ({ ...f, phone: t }))} keyboardType="phone-pad" />
            </View>
            <View style={styles.block}>
              <Label>Bio</Label>
              <Textarea value={formData.bio} onChangeText={(t) => setFormData((f) => ({ ...f, bio: t }))} />
            </View>

            {profile?.role === 'agent' ? (
              <>
                <View style={styles.block}>
                  <Label>Brokerage</Label>
                  <Input value={formData.brokerage} onChangeText={(t) => setFormData((f) => ({ ...f, brokerage: t }))} />
                </View>
                <View style={styles.block}>
                  <Label>Service areas</Label>
                  <Input value={formData.service_areas} onChangeText={(t) => setFormData((f) => ({ ...f, service_areas: t }))} />
                </View>
                <View style={styles.block}>
                  <Label>Years of experience</Label>
                  <Input
                    value={formData.years_of_experience}
                    onChangeText={(t) => setFormData((f) => ({ ...f, years_of_experience: t }))}
                    keyboardType="number-pad"
                  />
                </View>
                {user ? (
                  <LicenseSection
                    userId={user.id}
                    licenseStatus={licenseStatus}
                    licenseNumber={licenseNumber}
                    licenseStateIssued={licenseStateIssued}
                    licenseBrokerage={licenseBrokerage}
                    licenseRejectedReason={licenseRejectedReason}
                    licenseFullName={licenseFullName}
                    profileFullName={profileFullName}
                    onStatusChange={() => void refetchLicense()}
                  />
                ) : null}
              </>
            ) : null}

            <Button title={isSaving ? 'Saving...' : 'Save profile'} variant="hero" onPress={() => void handleSaveProfile()} disabled={isSaving} />

            <Text style={[styles.sectionTitle, { color: palette.text }]}>Email</Text>
            <View style={styles.block}>
              <Label>New email</Label>
              <Input
                value={newEmail}
                onChangeText={setNewEmail}
                autoCapitalize="none"
                keyboardType="email-address"
                autoComplete="email"
              />
              <Button
                title={isUpdatingEmail ? 'Updating...' : 'Update email'}
                variant="outline"
                onPress={() => void handleUpdateEmail()}
                disabled={isUpdatingEmail}
              />
            </View>

            <Text style={[styles.sectionTitle, { color: palette.text }]}>Password</Text>
            <View style={styles.block}>
              <Label>New password</Label>
              <View style={styles.passwordRow}>
                <Input
                  style={{ flex: 1 }}
                  value={newPassword}
                  onChangeText={setNewPassword}
                  secureTextEntry={!showNewPassword}
                  autoComplete="new-password"
                />
                <Pressable onPress={() => setShowNewPassword((v) => !v)} accessibilityLabel="Toggle password visibility">
                  <Ionicons name={showNewPassword ? 'eye-off-outline' : 'eye-outline'} size={22} color={palette.icon} />
                </Pressable>
              </View>
            </View>
            <View style={styles.block}>
              <Label>Confirm password</Label>
              <View style={styles.passwordRow}>
                <Input
                  style={{ flex: 1 }}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  secureTextEntry={!showConfirmPassword}
                  autoComplete="new-password"
                />
                <Pressable onPress={() => setShowConfirmPassword((v) => !v)} accessibilityLabel="Toggle password visibility">
                  <Ionicons name={showConfirmPassword ? 'eye-off-outline' : 'eye-outline'} size={22} color={palette.icon} />
                </Pressable>
              </View>
              <Button
                title={isUpdatingPassword ? 'Updating...' : 'Update password'}
                variant="outline"
                onPress={() => void handleUpdatePassword()}
                disabled={isUpdatingPassword}
              />
            </View>

            <Link href="/account/delete" asChild>
              <Button title="Delete account" variant="outline" />
            </Link>
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingHorizontal: 16, gap: 12 },
  title: { fontSize: 24, fontWeight: '700', marginBottom: 8 },
  sectionTitle: { fontSize: 18, fontWeight: '600', marginTop: 16 },
  block: { gap: 6 },
  err: { color: '#b91c1c', fontSize: 13 },
  passwordRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});
