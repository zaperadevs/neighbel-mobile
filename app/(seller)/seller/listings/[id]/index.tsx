import { useLocalSearchParams } from 'expo-router';

import { ListingDetailScreen } from '@/src/screens/ListingDetailScreen';

export default function SellerListingDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const listingId = typeof id === 'string' ? id : Array.isArray(id) ? id[0] : undefined;
  return <ListingDetailScreen listingId={listingId} />;
}
