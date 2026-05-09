import type { ReactNode } from 'react';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';

import { EmailVerificationBanner } from '@/components/EmailVerificationBanner';
import { LicenseStatusBadge } from '@/components/LicenseStatusBadge';
import { MultifamilyFields } from '@/components/MultifamilyFields';
import { NavHeader } from '@/components/NavHeader';
import { PriceInput } from '@/components/PriceInput';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Colors } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';
import { useAgentLicenseStatus } from '@/hooks/useAgentLicenseStatus';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useToast } from '@/hooks/use-toast';
import { HOME_TYPES, assertValidHomeType } from '@/src/lib/listing-enums';
import {
  LISTING_LIMITS,
  validateBaths,
  validateBeds,
  validateMultifamilyFields,
  validatePrice,
  validateSqft,
} from '@/src/lib/listing-validation';
import { finalizeNewListingCanonicalAndScore } from '@/src/lib/listing-canonical';
import { supabase } from '@/src/integrations/supabase/client';

type PickedPhoto = { uri: string; sortKey: number };

async function uploadPhotosForListing(userId: string, listingId: string, photos: PickedPhoto[], toast: ReturnType<typeof useToast>['toast']) {
  for (let i = 0; i < photos.length; i++) {
    const p = photos[i];
    const res = await fetch(p.uri);
    const blob = await res.blob();
    const ext = p.uri.split('.').pop()?.split('?')[0] || 'jpg';
    const filename = `${Date.now()}-${i}.${ext}`;
    const tempPath = `${userId}/${listingId}/${filename}`;
    const { error: upErr } = await supabase.storage.from('listing-photos-temp').upload(tempPath, blob);
    if (upErr) {
      console.error(upErr);
      continue;
    }
    const { data: modResult, error: modError } = await supabase.functions.invoke('moderate-listing-photo', {
      body: { temp_path: tempPath, listing_id: listingId, sort_order: i },
    });
    if (modError) {
      toast({ title: 'Photo upload failed', variant: 'destructive' });
      continue;
    }
    if (modResult && typeof modResult === 'object' && 'success' in modResult && modResult.success === false) {
      toast({
        title: 'Photo rejected',
        description: String((modResult as { error?: string }).error || 'Policy violation'),
        variant: 'destructive',
      });
    }
  }
}

type Mode = 'create' | 'edit';

export function ListingEditorScreen({ mode, listingId }: { mode: Mode; listingId?: string }) {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { toast } = useToast();
  const { user, profile, isEmailVerified } = useAuth();
  const { isVerified: isLicenseVerified, licenseStatus, isLoading: licLoading } = useAgentLicenseStatus();

  const isFsbo = profile?.role === 'seller' && profile?.seller_type === 'for_sale_by_owner';
  const isAgent = profile?.role === 'agent';
  const canPublishActive = isFsbo ? isEmailVerified : isAgent ? isLicenseVerified : true;

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(mode === 'edit');
  const [showVerBanner, setShowVerBanner] = useState(false);
  const [photos, setPhotos] = useState<PickedPhoto[]>([]);
  const [form, setForm] = useState({
    address_line1: '',
    city: '',
    state: '',
    zip: '',
    price: '',
    property_type: '',
    beds: '',
    baths: '',
    sqft: '',
    description: '',
    status: 'active',
    is_single_story: false,
  });
  const [mfTotal, setMfTotal] = useState('');
  const [mfScope, setMfScope] = useState('');
  const [mfLabel, setMfLabel] = useState('');
  const [sellerEmail, setSellerEmail] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (mode !== 'edit' || !listingId || !user) return;
    let cancelled = false;
    void (async () => {
      const { data: row, error } = await supabase.from('listings').select('*').eq('id', listingId).maybeSingle();
      if (cancelled) return;
      if (error || !row) {
        toast({ title: 'Not found', variant: 'destructive' });
        router.back();
        return;
      }
      if (row.owner_user_id !== user.id && row.agent_user_id !== user.id) {
        toast({ title: 'Access denied', variant: 'destructive' });
        router.back();
        return;
      }
      setForm({
        address_line1: row.address_line1,
        city: row.city,
        state: row.state,
        zip: row.zip,
        price: String(row.price),
        property_type: row.property_type || '',
        beds: String(row.beds),
        baths: String(row.baths),
        sqft: String(row.sqft),
        description: row.description || '',
        status: row.status,
        is_single_story: row.is_single_story,
      });
      setMfTotal(row.multifamily_total_units != null ? String(row.multifamily_total_units) : '');
      setMfScope(row.multifamily_sale_scope || '');
      setMfLabel(row.multifamily_unit_label || '');
      setFetching(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [mode, listingId, user, router, toast]);

  const validate = useCallback(() => {
    const e: Record<string, string> = {};
    if (form.address_line1.trim().length < 5) e.address_line1 = 'Address at least 5 characters';
    if (!form.city.trim()) e.city = 'City required';
    if (!/^[A-Z]{2}$/i.test(form.state.trim())) e.state = 'State: 2 letters';
    if (!/^\d{5}$/.test(form.zip.trim())) e.zip = 'ZIP 5 digits';
    const pe = validatePrice(form.price);
    if (pe) e.price = pe;
    if (!form.property_type) e.property_type = 'Select property type';
    else {
      try {
        assertValidHomeType(form.property_type);
      } catch {
        e.property_type = 'Invalid type';
      }
    }
    const be = validateBeds(form.beds);
    if (be) e.beds = be;
    const ba = validateBaths(form.baths);
    if (ba) e.baths = ba;
    const sq = validateSqft(form.sqft);
    if (sq) e.sqft = sq;
    if (form.description.length > LISTING_LIMITS.descriptionMax) e.description = 'Description too long';
    Object.assign(e, validateMultifamilyFields(form.property_type, mfTotal, mfScope, mfLabel));
    setErrors(e);
    return Object.keys(e).length === 0;
  }, [form, mfTotal, mfScope, mfLabel]);

  const pickImages = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return;
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      quality: 0.85,
    });
    if (res.canceled || !res.assets?.length) return;
    const next = res.assets.slice(0, 12 - photos.length).map((a, i) => ({ uri: a.uri, sortKey: Date.now() + i }));
    setPhotos((p) => [...p, ...next].slice(0, 12));
  };

  const submitCreate = async (effectiveStatus: string, existingCanonicalId: string | null) => {
    if (!user || !profile) return;
    const isMulti = form.property_type === 'multi_family_2_4';
    const mfFields = isMulti
      ? {
          multifamily_total_units: parseInt(mfTotal, 10),
          multifamily_sale_scope: mfScope,
          multifamily_unit_label: mfScope === 'single_unit' ? mfLabel.trim() : null,
        }
      : { multifamily_total_units: null, multifamily_sale_scope: null, multifamily_unit_label: null };

    setLoading(true);
    try {
      const { data: listing, error: insErr } = await supabase
        .from('listings')
        .insert({
          owner_user_id: user.id,
          agent_user_id: profile.role === 'agent' ? user.id : null,
          seller_user_id: isFsbo ? user.id : null,
          is_fsbo: isFsbo,
          address_line1: form.address_line1.trim(),
          city: form.city.trim(),
          state: form.state.trim().toUpperCase(),
          zip: form.zip.trim(),
          price: parseFloat(form.price),
          property_type: form.property_type,
          beds: parseFloat(form.beds),
          baths: parseFloat(form.baths),
          sqft: parseFloat(form.sqft),
          is_single_story: form.is_single_story,
          description: form.description.trim() || null,
          status: effectiveStatus,
          canonical_property_id: null,
          representation_status: 'default',
          is_default_representation: true,
          default_reason: 'sole_submission',
          ...mfFields,
        } as never)
        .select()
        .single();

      if (insErr) throw insErr;
      const lid = (listing as { id: string }).id;
      try {
        await finalizeNewListingCanonicalAndScore(
          lid,
          {
            address_line1: form.address_line1,
            city: form.city,
            state: form.state,
            zip: form.zip,
            price: parseFloat(form.price),
            beds: parseFloat(form.beds),
            baths: parseFloat(form.baths),
            sqft: parseFloat(form.sqft),
            description: form.description.trim() || null,
          },
          existingCanonicalId,
        );
      } catch (e) {
        console.warn('listing canonical/score:', e);
      }
      if (photos.length) await uploadPhotosForListing(user.id, lid, photos, toast);

      if (profile.role === 'agent' && sellerEmail.trim()) {
        await supabase.rpc('link_seller_to_listing', {
          p_listing_id: lid,
          p_seller_email: sellerEmail.trim(),
        } as never);
      }

      toast({ title: effectiveStatus === 'inactive' ? 'Draft saved' : 'Listing created' });
      router.replace((profile.role === 'agent' ? '/agent/dashboard' : '/seller/listings') as never);
    } catch (err) {
      console.error(err);
      toast({ title: 'Error', description: 'Save failed', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async () => {
    if (!user || !profile || loading) return;
    if (!validate()) return;
    const effectiveStatus =
      !canPublishActive && form.status === 'active' ? 'inactive' : form.status;
    if (!canPublishActive && form.status === 'active') {
      setShowVerBanner(true);
      toast({
        title: isAgent ? 'License required' : 'Email verification',
        description: 'Saved as inactive until verified.',
      });
    }

    const isMulti = form.property_type === 'multi_family_2_4';
    const mfFields = isMulti
      ? {
          multifamily_total_units: parseInt(mfTotal, 10),
          multifamily_sale_scope: mfScope,
          multifamily_unit_label: mfScope === 'single_unit' ? mfLabel.trim() : null,
        }
      : { multifamily_total_units: null, multifamily_sale_scope: null, multifamily_unit_label: null };

    if (mode === 'create') {
      const { data: matches, error: matchErr } = await supabase.rpc('find_address_matches', {
        p_address_line1: form.address_line1.trim(),
        p_city: form.city.trim(),
        p_state: form.state.trim().toUpperCase(),
        p_zip: form.zip.trim(),
      });
      if (!matchErr && matches && matches.length > 0) {
        const m0 = matches[0];
        const summary = `${m0.address_line1}, ${m0.city}, ${m0.state} ${m0.zip}`;
        Alert.alert(
          'Similar address on file',
          `We found a similar property (${summary}). Link this listing to that property record, or keep it as a separate listing.`,
          [
            { text: 'Separate listing', onPress: () => void submitCreate(effectiveStatus, null) },
            {
              text: 'Link to existing',
              onPress: () =>
                void (async () => {
                  const { data: row } = await supabase
                    .from('listings')
                    .select('canonical_property_id')
                    .eq('id', m0.id)
                    .maybeSingle();
                  const cid = (row as { canonical_property_id?: string | null } | null)?.canonical_property_id ?? null;
                  await submitCreate(effectiveStatus, cid);
                })(),
            },
          ],
        );
        return;
      }
      await submitCreate(effectiveStatus, null);
      return;
    }

    if (mode === 'edit' && listingId) {
      setLoading(true);
      try {
        const { error: upErr } = await supabase
          .from('listings')
          .update({
            address_line1: form.address_line1.trim(),
            city: form.city.trim(),
            state: form.state.trim().toUpperCase(),
            zip: form.zip.trim(),
            price: parseFloat(form.price),
            property_type: form.property_type,
            beds: parseFloat(form.beds),
            baths: parseFloat(form.baths),
            sqft: parseFloat(form.sqft),
            is_single_story: form.is_single_story,
            description: form.description.trim() || null,
            status: effectiveStatus,
            ...mfFields,
          } as never)
          .eq('id', listingId);

        if (upErr) throw upErr;
        if (photos.length) await uploadPhotosForListing(user.id, listingId, photos, toast);
        if (profile.role === 'agent' && sellerEmail.trim()) {
          await supabase.rpc('link_seller_to_listing', {
            p_listing_id: listingId,
            p_seller_email: sellerEmail.trim(),
          } as never);
        }
        toast({ title: 'Listing updated' });
        router.back();
      } catch (err) {
        console.error(err);
        toast({ title: 'Error', description: 'Save failed', variant: 'destructive' });
      } finally {
        setLoading(false);
      }
    }
  };

  if (fetching) {
    return (
      <View style={[styles.center, { paddingTop: insets.top }]}>
        <NavHeader userRole={profile?.role ?? null} sellerType={profile?.seller_type ?? null} />
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <View style={[styles.root, { paddingTop: insets.top, backgroundColor: palette.background }]}>
      <NavHeader userRole={profile?.role ?? null} sellerType={profile?.seller_type ?? null} />
      <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
        <Text style={[styles.h1, { color: palette.text }]}>{mode === 'create' ? 'New listing' : 'Edit listing'}</Text>

        {isAgent ? (
          <View style={{ gap: 8, marginBottom: 12 }}>
            <Text style={{ color: palette.icon }}>License</Text>
            {licLoading ? <ActivityIndicator /> : <LicenseStatusBadge status={licenseStatus} />}
          </View>
        ) : null}

        {showVerBanner ? (
          <EmailVerificationBanner
            blockedAction="publish as active"
            onDismiss={() => setShowVerBanner(false)}
          />
        ) : null}

        <Field label="Street address" error={errors.address_line1}>
          <Input value={form.address_line1} onChangeText={(v) => setForm((f) => ({ ...f, address_line1: v }))} />
        </Field>
        <Field label="City" error={errors.city}>
          <Input value={form.city} onChangeText={(v) => setForm((f) => ({ ...f, city: v }))} />
        </Field>
        <View style={styles.row2}>
          <View style={{ flex: 1 }}>
            <Field label="State" error={errors.state}>
              <Input value={form.state} onChangeText={(v) => setForm((f) => ({ ...f, state: v }))} maxLength={2} autoCapitalize="characters" />
            </Field>
          </View>
          <View style={{ flex: 1 }}>
            <Field label="ZIP" error={errors.zip}>
              <Input value={form.zip} onChangeText={(v) => setForm((f) => ({ ...f, zip: v }))} keyboardType="number-pad" maxLength={5} />
            </Field>
          </View>
        </View>
        <Field label="Price" error={errors.price}>
          <PriceInput value={form.price} onChange={(v) => setForm((f) => ({ ...f, price: v }))} />
        </Field>

        <Label>Property type</Label>
        <View style={styles.typeRow}>
          {HOME_TYPES.map((t) => (
            <Pressable
              key={t.value}
              onPress={() => setForm((f) => ({ ...f, property_type: t.value }))}
              style={[
                styles.typeChip,
                { borderColor: palette.border, backgroundColor: form.property_type === t.value ? palette.primary + '33' : palette.card },
              ]}>
              <Text style={{ color: palette.text }}>{t.label}</Text>
            </Pressable>
          ))}
        </View>
        {errors.property_type ? <Text style={{ color: palette.destructive }}>{errors.property_type}</Text> : null}

        <View style={styles.row2}>
          <View style={{ flex: 1 }}>
            <Field label="Beds" error={errors.beds}>
              <Input value={form.beds} onChangeText={(v) => setForm((f) => ({ ...f, beds: v }))} keyboardType="decimal-pad" />
            </Field>
          </View>
          <View style={{ flex: 1 }}>
            <Field label="Baths" error={errors.baths}>
              <Input value={form.baths} onChangeText={(v) => setForm((f) => ({ ...f, baths: v }))} keyboardType="decimal-pad" />
            </Field>
          </View>
        </View>
        <Field label="Sq ft" error={errors.sqft}>
          <Input value={form.sqft} onChangeText={(v) => setForm((f) => ({ ...f, sqft: v }))} keyboardType="number-pad" />
        </Field>

        <View style={styles.checkRow}>
          <Checkbox
            checked={form.is_single_story}
            onCheckedChange={(c) => setForm((f) => ({ ...f, is_single_story: c === true }))}
          />
          <Text style={{ color: palette.text }}>Single story</Text>
        </View>

        {form.property_type === 'multi_family_2_4' ? (
          <MultifamilyFields
            totalUnits={mfTotal}
            saleScope={mfScope}
            unitLabel={mfLabel}
            onTotalUnitsChange={setMfTotal}
            onSaleScopeChange={setMfScope}
            onUnitLabelChange={setMfLabel}
            errors={errors}
          />
        ) : null}

        <Field label="Description" error={errors.description}>
          <Textarea value={form.description} onChangeText={(v) => setForm((f) => ({ ...f, description: v }))} />
        </Field>

        {mode === 'create' && isAgent ? (
          <Field label="Seller email (optional)">
            <Input value={sellerEmail} onChangeText={setSellerEmail} autoCapitalize="none" keyboardType="email-address" />
          </Field>
        ) : null}

        {mode === 'edit' && isAgent ? (
          <Field label="Link seller by email (optional)">
            <Input value={sellerEmail} onChangeText={setSellerEmail} autoCapitalize="none" keyboardType="email-address" />
          </Field>
        ) : null}

        <Label>Photos (max 12)</Label>
        <Button title="Add photos" variant="outline" onPress={() => void pickImages()} />
        <Text style={{ color: palette.icon, marginTop: 4 }}>{photos.length} selected</Text>

        <View style={{ height: 24 }} />
        <Button title={loading ? 'Saving…' : 'Save'} variant="hero" onPress={() => void onSubmit()} disabled={loading} />
      </ScrollView>
    </View>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
  const palette = Colors[useColorScheme() ?? 'light'];
  return (
    <View style={{ marginBottom: 12 }}>
      <Label>{label}</Label>
      {children}
      {error ? <Text style={{ color: palette.destructive, fontSize: 12 }}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  body: { padding: 16, paddingBottom: 48 },
  h1: { fontSize: 22, fontWeight: '700', marginBottom: 16 },
  row2: { flexDirection: 'row', gap: 12 },
  typeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 8 },
  typeChip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8, borderWidth: 1 },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginVertical: 8 },
});
