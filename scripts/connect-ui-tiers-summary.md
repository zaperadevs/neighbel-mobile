# Connect UI migration tiers (Step 3)

Classification rules:
- **Tier C**: `uses_router` = True OR basename is AdminRoute / ProtectedRoute / NavLink / RouteRestorer
- **Tier D**: recharts, embla, vaul, cmdk, next-themes (import flags), OR `ui/chart.tsx` / `ui/carousel.tsx` / `ui/command.tsx`
- **Tier A**: not under `components/ui/`, not C/D, and no `@/components/ui/*` imports in dependency CSV
- **Tier B**: default — `components/ui/*` primitives and feature components that depend on them

## Counts by tier
A: 4
B: 73
C: 23
D: 5

## Tier D paths
- neighbel-connect/src/components/ui/carousel.tsx
- neighbel-connect/src/components/ui/chart.tsx
- neighbel-connect/src/components/ui/command.tsx
- neighbel-connect/src/components/ui/drawer.tsx
- neighbel-connect/src/components/ui/sonner.tsx

## Tier C paths
- neighbel-connect/src/components/AdminRoute.tsx
- neighbel-connect/src/components/AgentNewFeedbackSection.tsx
- neighbel-connect/src/components/AgentRecentFeedbackSection.tsx
- neighbel-connect/src/components/AgentSearchResult.tsx
- neighbel-connect/src/components/AllFeedbackSection.tsx
- neighbel-connect/src/components/AppBootstrapGate.tsx
- neighbel-connect/src/components/AuthWallModal.tsx
- neighbel-connect/src/components/DiscoverAgentCard.tsx
- neighbel-connect/src/components/DiscoverOwnerCard.tsx
- neighbel-connect/src/components/FsboNewFeedbackSection.tsx
- neighbel-connect/src/components/FsboRecentFeedbackSection.tsx
- neighbel-connect/src/components/LicenseVerificationConfirmation.tsx
- neighbel-connect/src/components/LicenseVerificationRequiredModal.tsx
- neighbel-connect/src/components/ListingCard.tsx
- neighbel-connect/src/components/ListingCardCarousel.tsx
- neighbel-connect/src/components/ListingCardUnified.tsx
- neighbel-connect/src/components/NavHeader.tsx
- neighbel-connect/src/components/NavLink.tsx
- neighbel-connect/src/components/NewFeedbackSection.tsx
- neighbel-connect/src/components/OtherAgentsSection.tsx
- neighbel-connect/src/components/ProtectedRoute.tsx
- neighbel-connect/src/components/RealListingCard.tsx
- neighbel-connect/src/components/RouteRestorer.tsx

## Tier A paths
- neighbel-connect/src/components/FavoriteButton.tsx
- neighbel-connect/src/components/LicenseVerifiedBadge.tsx
- neighbel-connect/src/components/UnreadBadge.tsx
- neighbel-connect/src/components/UnreadDot.tsx

## Tier B paths
- neighbel-connect/src/components/AccountStatusGate.tsx
- neighbel-connect/src/components/AdminLicenseControls.tsx
- neighbel-connect/src/components/AgentSelectionModal.tsx
- neighbel-connect/src/components/AvatarUpload.tsx
- neighbel-connect/src/components/BuyerProposalCard.tsx
- neighbel-connect/src/components/ClearableInput.tsx
- neighbel-connect/src/components/ConnectionBadge.tsx
- neighbel-connect/src/components/DateInput.tsx
- neighbel-connect/src/components/DuplicatePropertyModal.tsx
- neighbel-connect/src/components/EmailVerificationBanner.tsx
- neighbel-connect/src/components/HomeTypeFilterPopover.tsx
- neighbel-connect/src/components/InviteSellerModal.tsx
- neighbel-connect/src/components/LicenseSection.tsx
- neighbel-connect/src/components/LicenseStatusBadge.tsx
- neighbel-connect/src/components/LicenseVerificationStep.tsx
- neighbel-connect/src/components/ListingGallery.tsx
- neighbel-connect/src/components/MultifamilyFields.tsx
- neighbel-connect/src/components/PhoneInput.tsx
- neighbel-connect/src/components/PriceFilterPopover.tsx
- neighbel-connect/src/components/PriceInput.tsx
- neighbel-connect/src/components/RepresentationStatusBadge.tsx
- neighbel-connect/src/components/RequestSellerLinkModal.tsx
- neighbel-connect/src/components/RequestTourModal.tsx
- neighbel-connect/src/components/SellerLinkStatus.tsx
- neighbel-connect/src/components/SqftFilterPopover.tsx
- neighbel-connect/src/components/StatusBadge.tsx
- neighbel-connect/src/components/SuggestTimesModal.tsx
- neighbel-connect/src/components/TourFeedbackModal.tsx
- neighbel-connect/src/components/ui/accordion.tsx
- neighbel-connect/src/components/ui/alert.tsx
- neighbel-connect/src/components/ui/alert-dialog.tsx
- neighbel-connect/src/components/ui/aspect-ratio.tsx
- neighbel-connect/src/components/ui/avatar.tsx
- neighbel-connect/src/components/ui/badge.tsx
- neighbel-connect/src/components/ui/breadcrumb.tsx
- neighbel-connect/src/components/ui/button.tsx
- neighbel-connect/src/components/ui/calendar.tsx
- neighbel-connect/src/components/ui/card.tsx
- neighbel-connect/src/components/ui/checkbox.tsx
- neighbel-connect/src/components/ui/collapsible.tsx
- neighbel-connect/src/components/ui/context-menu.tsx
- neighbel-connect/src/components/ui/dialog.tsx
- neighbel-connect/src/components/ui/dropdown-menu.tsx
- neighbel-connect/src/components/ui/form.tsx
- neighbel-connect/src/components/ui/hover-card.tsx
- neighbel-connect/src/components/ui/input.tsx
- neighbel-connect/src/components/ui/input-otp.tsx
- neighbel-connect/src/components/ui/label.tsx
- neighbel-connect/src/components/ui/menubar.tsx
- neighbel-connect/src/components/ui/navigation-menu.tsx
- neighbel-connect/src/components/ui/pagination.tsx
- neighbel-connect/src/components/ui/popover.tsx
- neighbel-connect/src/components/ui/progress.tsx
- neighbel-connect/src/components/ui/radio-group.tsx
- neighbel-connect/src/components/ui/resizable.tsx
- neighbel-connect/src/components/ui/scroll-area.tsx
- neighbel-connect/src/components/ui/select.tsx
- neighbel-connect/src/components/ui/separator.tsx
- neighbel-connect/src/components/ui/sheet.tsx
- neighbel-connect/src/components/ui/sidebar.tsx
- neighbel-connect/src/components/ui/skeleton.tsx
- neighbel-connect/src/components/ui/slider.tsx
- neighbel-connect/src/components/ui/switch.tsx
- neighbel-connect/src/components/ui/table.tsx
- neighbel-connect/src/components/ui/tabs.tsx
- neighbel-connect/src/components/ui/textarea.tsx
- neighbel-connect/src/components/ui/toast.tsx
- neighbel-connect/src/components/ui/toaster.tsx
- neighbel-connect/src/components/ui/toggle.tsx
- neighbel-connect/src/components/ui/toggle-group.tsx
- neighbel-connect/src/components/ui/tooltip.tsx
- neighbel-connect/src/components/UnlinkSellerModal.tsx
- neighbel-connect/src/components/UserAvatar.tsx

## Output files
- connect-ui-tiers.csv
- connect-ui-tiers-summary.md
