import { ListingCardUnified, type ListingCardData } from '@/components/ListingCardUnified';

export type RealListingData = {
  id: string;
  address_line1: string;
  city: string;
  state: string;
  zip: string;
  price: number;
  beds: number;
  baths: number;
  sqft: number;
  property_type: string | null;
  photos: string[];
  status?: string;
  multifamily_total_units?: number | null;
  multifamily_sale_scope?: string | null;
  multifamily_unit_label?: string | null;
  agent?: { id: string; full_name: string | null } | null;
};

export type RealListingCardProps = {
  listing: RealListingData;
  hideAttribution?: boolean;
  showSoldBadge?: boolean;
  linkSuffix?: string;
  linkState?: Record<string, unknown>;
};

export function RealListingCard({ listing, hideAttribution = false, showSoldBadge = false, linkSuffix = '' }: RealListingCardProps) {
  const unified: ListingCardData = {
    id: listing.id,
    address_line1: listing.address_line1,
    city: listing.city,
    state: listing.state,
    zip: listing.zip,
    price: listing.price,
    beds: listing.beds,
    baths: listing.baths,
    sqft: listing.sqft,
    property_type: listing.property_type,
    photos: listing.photos.map((p) => ({ url: p })),
    status: showSoldBadge ? 'sold' : listing.status ?? 'active',
    agentName: listing.agent?.full_name ?? undefined,
    agentUserId: listing.agent?.id ?? undefined,
    multifamily_total_units: listing.multifamily_total_units ?? null,
    multifamily_sale_scope: listing.multifamily_sale_scope ?? null,
    multifamily_unit_label: listing.multifamily_unit_label ?? null,
  };
  return (
    <ListingCardUnified
      listing={unified}
      showStatus
      hideAttribution={hideAttribution}
      linkTo={`/listing/${listing.id}${linkSuffix}`}
    />
  );
}
