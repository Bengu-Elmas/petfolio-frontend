import { localDateInput } from "../owner/petProfileData";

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

export function createVisitPreview(now) {
  const hour = 3_600_000;
  const vet = {
    id: "preview-vet",
    status: "active",
    name: "Dr. Yılmaz",
    clinic: "Paws Veterinary Clinic",
  };
  const entries = [
    ["luna", "Luna", "PF-0002", "Can K.", "Annual check-up", "Visit", "Visit history", 0],
    ["milo", "Milo", "PF-0001", "Elif Y.", "Rabies booster", "Vaccination", "Vaccinations", 2],
    ["pati", "Pati", "PF-0014", "Ece T.", "Wound dressing", "Treatment", "Medications", 4],
    ["ada", "Ada", "PF-0003", "Deniz A.", "Aftercare notes", "Note", "Visit history", 9],
  ];

  const shares = entries.map(([id, petName, petId, owner, title, type, topic, daysAgo]) => {
    const date = new Date(now);
    date.setDate(date.getDate() - daysAgo);

    return {
      id,
      petId,
      petName,
      owner,
      status: id === "ada" ? "expired" : "active",
      expires_at: now + (id === "ada" ? -1 : 18) * hour,
      topics: [topic],
      records: [{
        id: `visit-${id}`,
        shareId: id,
        petId,
        petName,
        title,
        type,
        topic,
        date: localDateInput(date),
        created_at: date.getTime(),
        authorId: vet.id,
        author: `${vet.name} · ${vet.clinic}`,
      }],
    };
  });

  return { vet, shares, visits: shares.flatMap((share) => share.records) };
}
