export const dateFormatter = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
});

export function localDate(value) {
  return new Date(`${value}T00:00:00`);
}

export function localDateInput(date = new Date()) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function isPetDate(value) {
  return (
    typeof value === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    localDateInput(localDate(value)) === value
  );
}

export function getPetAgeLabel(
  birthDate,
  approximate,
  today = localDateInput(),
) {
  if (!isPetDate(birthDate) || birthDate > today) return "";

  const [year, month, day] = birthDate.split("-").map(Number);
  const [currentYear, currentMonth, currentDay] = today.split("-").map(Number);
  const months =
    (currentYear - year) * 12 + currentMonth - month - Number(currentDay < day);
  const years = Math.floor(months / 12);
  const age = years
    ? `${years} ${years === 1 ? "yr" : "yrs"}`
    : months
      ? `${months} ${months === 1 ? "month" : "months"}`
      : "Under 1 month";
  return approximate ? `Approx. ${age.toLowerCase()}` : age;
}

export function petTags(value) {
  const values = Array.isArray(value)
    ? value
    : String(value ?? "").split(/[\n,;]+/);
  const unique = new Map();

  for (const item of values) {
    const tag = String(item).trim();
    if (tag && !unique.has(tag.toLowerCase()))
      unique.set(tag.toLowerCase(), tag);
  }

  return [...unique.values()];
}

export function getNextHealthEvent(history, today = localDateInput()) {
  return history
    .filter(
      ({ category, nextDate }) =>
        (category === "Vaccines" || category === "Parasite control") &&
        isPetDate(nextDate) &&
        nextDate >= today,
    )
    .sort((a, b) => a.nextDate.localeCompare(b.nextDate))[0];
}

export function publicPetTag(code, pet, { visibility, contact, tagNote }) {
  return {
    code,
    name: visibility.name ? pet.name : null,
    phone: visibility.phone ? pet.ownerPhone?.trim() || null : null,
    address: visibility.address ? contact.address?.trim() || null : null,
    microchip: visibility.microchip ? pet.microchip || null : null,
    description: visibility.description
      ? [pet.color, pet.markings].filter(Boolean).join(" · ") || null
      : null,
    note: tagNote || null,
  };
}

export function recordDetails(entry) {
  return [
    entry.parasiteType,
    Number.isFinite(entry.weight) ? `${entry.weight} kg` : "",
    isPetDate(entry.nextDate)
      ? `Next due ${dateFormatter.format(localDate(entry.nextDate))}`
      : "",
  ]
    .filter(Boolean)
    .join(" · ");
}
export function getCreatedPets() {
  try {
    return Object.keys(localStorage)
      .filter((key) => key.startsWith("petfolio-demo-pet:"))
      .map((key) => JSON.parse(localStorage.getItem(key)))
      .filter((pet) => pet?.id && Number.isFinite(pet.createdAt))
      .sort((a, b) => a.createdAt - b.createdAt);
  } catch {
    return [];
  }
}

export function saveCreatedPet(details, initialHistory = []) {
  const pet = {
    ...details,
    id: crypto.randomUUID(),
    createdAt: Date.now(),
    initialHistory,
  };

  localStorage.setItem(`petfolio-demo-pet:${pet.id}`, JSON.stringify(pet));
  return pet;
}
