import { supabase } from '@/src/integrations/supabase/client';

type AddressForm = {
  address_line1: string;
  city: string;
  state: string;
  zip: string;
  price: number;
  beds: number;
  baths: number;
  sqft: number;
  description: string | null;
};

/**
 * After a new listing row exists: attach or create canonical property, set defaults, run scoring RPCs (Connect parity).
 */
export async function finalizeNewListingCanonicalAndScore(
  listingId: string,
  form: AddressForm,
  existingCanonicalId: string | null,
): Promise<void> {
  let finalCanonicalId = existingCanonicalId;

  if (!finalCanonicalId) {
    const { data: normalizedKey } = await supabase.rpc('normalize_address', {
      p_address_line1: form.address_line1.trim(),
      p_city: form.city.trim(),
      p_state: form.state.trim().toUpperCase(),
      p_zip: form.zip.trim(),
    });

    const { data: newCanonical, error: canonicalError } = await supabase
      .from('canonical_properties')
      .insert({
        normalized_address_key: normalizedKey || '',
        address_line1: form.address_line1.trim(),
        city: form.city.trim(),
        state: form.state.trim().toUpperCase(),
        zip: form.zip.trim(),
        canonical_price: form.price,
        canonical_beds: form.beds,
        canonical_baths: form.baths,
        canonical_sqft: form.sqft,
        canonical_description: form.description?.trim() || null,
      })
      .select('id')
      .single();

    if (canonicalError) {
      console.warn('canonical_properties insert:', canonicalError.message);
    } else if (newCanonical?.id) {
      finalCanonicalId = newCanonical.id;
    }
  }

  const isFirstRepresentation = !existingCanonicalId;

  if (finalCanonicalId) {
    const { error: upErr } = await supabase
      .from('listings')
      .update({
        canonical_property_id: finalCanonicalId,
        representation_status: isFirstRepresentation ? 'default' : 'active',
        is_default_representation: isFirstRepresentation,
        default_reason: isFirstRepresentation ? 'sole_submission' : null,
      })
      .eq('id', listingId);
    if (upErr) console.warn('listing canonical update:', upErr.message);
  }

  if (isFirstRepresentation && finalCanonicalId) {
    await supabase.from('canonical_properties').update({ default_listing_id: listingId }).eq('id', finalCanonicalId);
  }

  await supabase.rpc('calculate_representation_score', { p_listing_id: listingId });

  if (existingCanonicalId) {
    await supabase.rpc('select_default_representation', { p_canonical_property_id: existingCanonicalId });
  }
}
