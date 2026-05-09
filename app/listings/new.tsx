import { ProtectedRoute } from '@/components/ProtectedRoute';
import { ListingEditorScreen } from '@/src/screens/ListingEditorScreen';

export default function NewListingScreen() {
  return (
    <ProtectedRoute allowedRoles={['agent', 'seller']}>
      <ListingEditorScreen mode="create" />
    </ProtectedRoute>
  );
}
