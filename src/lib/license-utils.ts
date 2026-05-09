/**
 * Canonical license UI status derived from agent_licenses.status field.
 * This is the SINGLE source of truth for all license badge displays.
 * 
 * Note: agent_licenses uses 'approved' while UI shows 'verified'.
 * The mapping is: approved -> verified, rejected -> rejected, pending -> pending, null/undefined -> unverified
 */
export interface LicenseUiStatus {
  isVerified: boolean;
  label: string;
  variant: "success" | "warning";
}

/**
 * Map agent_licenses.status to legacy UI status format
 */
export function mapLicenseStatusToUi(dbStatus: string | null | undefined): "unverified" | "pending" | "verified" | "rejected" {
  if (dbStatus === "approved") return "verified";
  if (dbStatus === "rejected") return "rejected";
  if (dbStatus === "pending") return "pending";
  // Legacy support: if somehow "verified" is passed, return it
  if (dbStatus === "verified") return "verified";
  return "unverified";
}

/**
 * Get the canonical license UI status from a profile record.
 * ONLY returns verified if license_status === 'verified' or 'approved'.
 * Everything else (null/empty/unverified/pending/rejected) shows as not verified.
 * 
 * @param profile - The profile object containing license_status
 */
export function getLicenseUiStatus(profile: { license_status?: string | null } | null | undefined): LicenseUiStatus {
  const licenseStatus = profile?.license_status;
  const mappedStatus = mapLicenseStatusToUi(licenseStatus);
  const isVerified = mappedStatus === "verified";

  return {
    isVerified,
    label: isVerified ? "License Verified" : "License not verified",
    variant: isVerified ? "success" : "warning",
  };
}

/**
 * Mask a license number to show only the last 4 characters
 * Example: "ABC123456" -> "••••3456"
 */
export function maskLicenseNumber(licenseNumber: string | null): string | null {
  if (!licenseNumber) return null;
  
  const trimmed = licenseNumber.trim();
  if (trimmed.length <= 4) {
    return trimmed; // Don't mask if 4 chars or less
  }
  
  const last4 = trimmed.slice(-4);
  const maskedPart = "••••";
  return `${maskedPart}${last4}`;
}

/**
 * Get tooltip text for license status
 */
export function getLicenseStatusTooltip(status: string): string {
  switch (status) {
    case "verified":
    case "approved":
      return "Your license is verified. You can create and publish listings.";
    case "pending":
      return "Your license is pending review. You can continue exploring, but listing creation is locked until approved.";
    case "rejected":
      return "Your license was rejected. Update your license info and resubmit for review.";
    case "unverified":
    default:
      return "Your license hasn't been verified yet. Submit for verification in Edit Profile.";
  }
}
