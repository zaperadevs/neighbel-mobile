import { ProtectedRoute } from '@/components/ProtectedRoute';
import { ListingEditorScreen } from '@/src/screens/ListingEditorScreen';
import { useLocalSearchParams } from 'expo-router';

export default function EditListingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const listingId = typeof id === 'string' ? id : Array.isArray(id) ? id[0] : undefined;

  return (
    <ProtectedRoute allowedRoles={['agent', 'seller']}>
      <ListingEditorScreen mode="edit" listingId={listingId} />
    </ProtectedRoute>
  );
}
