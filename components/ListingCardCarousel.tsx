import { ListingCardUnified, type ListingCardData } from '@/components/ListingCardUnified';

export type ListingCardCarouselProps = {
  listing: {
    id: string;
    address: string;
    city: string;
    state?: string;
    zipCode?: string;
    price: number;
    beds: number;
    baths: number;
    sqft: number;
    images: string[];
    status?: 'active' | 'inactive' | 'sold';
    propertyType?: string;
    multifamily_total_units?: number | null;
    multifamily_sale_scope?: string | null;
    multifamily_unit_label?: string | null;
  };
  agentName?: string | null;
  agentUserId?: string | null;
  ownerName?: string | null;
  ownerUserId?: string | null;
  linkBase?: string;
  linkState?: Record<string, unknown>;
};

export function ListingCardCarousel({ listing }: ListingCardCarouselProps) {
  const unified: ListingCardData = {
    id: listing.id,
    address_line1: listing.address,
    city: listing.city,
    state: listing.state ?? '',
    zip: listing.zipCode ?? '',
    price: listing.price,
    beds: listing.beds,
    baths: listing.baths,
    sqft: listing.sqft,
    status: listing.status ?? 'active',
    property_type: listing.propertyType ?? null,
    photos: listing.images.map((url) => ({ url })),
    multifamily_total_units: listing.multifamily_total_units ?? null,
    multifamily_sale_scope: listing.multifamily_sale_scope ?? null,
    multifamily_unit_label: listing.multifamily_unit_label ?? null,
  };

  return <ListingCardUnified listing={unified} showStatus />;
}
