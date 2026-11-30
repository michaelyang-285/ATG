// directory_public marks a listing premium while premium_until is in the future.
export function hasActiveDirectoryPlan(paidThrough?: string | null) {
  return paidThrough === "infinity" || (!!paidThrough && Date.parse(paidThrough) > Date.now());
}

export function canUpgradeDirectoryListing(listing: {
  profilePath?: string | null;
  deletion_due_at: string | null;
  billing: boolean;
  premium_until: string | null;
}) {
  return !!listing.profilePath && !listing.deletion_due_at && !listing.billing &&
    !hasActiveDirectoryPlan(listing.premium_until);
}
