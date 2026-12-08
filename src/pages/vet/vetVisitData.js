export function shareAccess(share, now) {
  if (share?.status === "revoked" || share?.status === "expired") {
    return share.status;
  }

  if (share?.status === "active") {
    const until = new Date(share.expires_at).getTime();
    if (Number.isFinite(until)) return until > now ? "active" : "expired";
  }

  return "unavailable";
}
