import { dateFormatter, getNextHealthEvent, isPetDate, localDate, localDateInput, petTags } from "./petProfileData";
import { panelClass } from "./PetProfileUI";

const cardClass = "min-w-0 rounded-2xl bg-page p-4";
const textClass = "mt-1 whitespace-pre-wrap break-words text-sm leading-relaxed text-ink-soft";

function Card({ title, children }) {
  return (
    <div className={cardClass}>
      <h2 className="font-bold text-ink">{title}</h2>
      {children}
    </div>
  );
}

function TagList({ tags, empty }) {
  return tags.length ? (
    <ul className="mt-2 flex flex-wrap gap-2">
      {tags.map((tag) => <li key={tag} className="break-all rounded-full bg-sage-200 px-3 py-1 text-sm text-sage-800">{tag}</li>)}
    </ul>
  ) : <p className={textClass}>{empty}</p>;
}

function WeightTrend({ history, previousWeight }) {
  const points = history
    .filter((entry) => entry.category === "Weight" && isPetDate(entry.date) && Number.isFinite(entry.weight) && entry.weight > 0)
    .sort((a, b) => a.date.localeCompare(b.date));
  const latest = points.at(-1);

  if (!latest) {
    return (
      <Card title="Weight trend">
        <p className={textClass}>
          {previousWeight == null ? "No weight measurements yet." : `Previous weight: ${previousWeight} kg (date unavailable).`}
        </p>
        <p className={textClass}>Add dated measurements in Health history.</p>
      </Card>
    );
  }

  const weights = points.map((entry) => entry.weight);
  const min = Math.min(...weights);
  const max = Math.max(...weights);
  const dates = points.map((entry) => Date.parse(entry.date));
  const start = dates[0];
  const end = dates.at(-1);
  const coordinates = points.map((entry, index) => ({
    ...entry,
    x: start === end ? 130 : 10 + 240 * (dates[index] - start) / (end - start),
    y: min === max ? 36 : 62 - 52 * ((entry.weight - min) / (max - min)),
  }));

  return (
    <Card title="Weight trend">
      <p className={textClass}>
        <strong className="text-ink">{latest.weight} kg</strong> · {dateFormatter.format(localDate(latest.date))}
      </p>
      {points.length > 1 ? (
        <svg
          viewBox="0 0 260 72"
          role="img"
          aria-label={`Weight trend in kilograms from ${points[0].weight} to ${latest.weight}`}
          className="mt-3 h-20 w-full text-sage-700"
        >
          <polyline
            points={coordinates.map(({ x, y }) => `${x},${y}`).join(" ")}
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {coordinates.map(({ date, id, weight, x, y }) => (
            <circle key={id} cx={x} cy={y} r="3" fill="currentColor">
              <title>{`${date}: ${weight} kg`}</title>
            </circle>
          ))}
        </svg>
      ) : <p className={textClass}>Add another measurement to see a trend.</p>}
    </Card>
  );
}

function Details({ rows }) {
  return (
    <dl className="grid gap-3 sm:grid-cols-2">
      {rows.map(([label, value]) => (
        <div key={label} className="min-w-0">
          <dt className="text-sm font-bold text-ink">{label}</dt>
          <dd className={textClass}>{value || "Not recorded."}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function PetProfileOverview({ pet, history }) {
  const today = localDateInput();
  const next = getNextHealthEvent(history, today);
  const lastVaccine = history
    .filter((entry) => entry.category === "Vaccines" && isPetDate(entry.date) && entry.date <= today)
    .sort((a, b) => b.date.localeCompare(a.date))[0];
  const sexLabel = { female: "Female", male: "Male" }[pet.sex];
  const statusLabel = pet.reproductiveStatus === "altered"
    ? ({ female: "Spayed", male: "Neutered" }[pet.sex] ?? "Spayed or neutered")
    : pet.reproductiveStatus === "intact" ? "Not spayed or neutered" : "";
  const birthDate = isPetDate(pet.birthDate)
    ? `${dateFormatter.format(localDate(pet.birthDate))}${pet.birthDateApproximate ? " (approximate)" : ""}`
    : "";

  const additionalCards = [
    ["Height", pet.height != null && `${pet.height} cm`],
    ["Blood type", pet.bloodType],
    ["Diet", [pet.foodBrand, pet.dailyFood, pet.dietNotes].filter(Boolean).join("\n")],
    ["Behavior notes", pet.behaviorNotes],
    ["Insurance", [pet.insuranceProvider, pet.policyNumber].filter(Boolean).join(" · ")],
  ].filter(([, value]) => value);

  return (
    <section className={`${panelClass} grid gap-3 sm:grid-cols-2`}>
      <div className={`${cardClass} sm:col-span-2`}>
        <Details rows={[
          ["Sex", sexLabel],
          ["Spay/neuter status", statusLabel],
          ["Date of birth", birthDate],
          ["Microchip", pet.microchip],
          ...(pet.color ? [["Color", pet.color]] : []),
          ...(pet.markings ? [["Identifying features", pet.markings]] : []),
        ]} />
      </div>
      <Card title="Allergies"><TagList tags={petTags(pet.allergies)} empty="None recorded." /></Card>
      <Card title="Medications"><TagList tags={petTags(pet.medication)} empty="None recorded." /></Card>
      <Card title="Coming up">
        {next ? (
          <>
            <p className={textClass}>{dateFormatter.format(localDate(next.nextDate))} · {next.title}</p>
            {next.parasiteType && <p className={textClass}>{next.parasiteType}</p>}
          </>
        ) : <p className={textClass}>No upcoming vaccine or parasite treatment due dates.</p>}
      </Card>
      <Card title="Last vaccine">
        <p className={textClass}>
          {lastVaccine ? `${lastVaccine.title} · ${dateFormatter.format(localDate(lastVaccine.date))}` : "No vaccines recorded."}
        </p>
      </Card>
      <WeightTrend history={history} previousWeight={pet.weight} />
      <Card title="Important notes"><p className={textClass}>{pet.notes || "No important notes yet."}</p></Card>
      {[
        ["Chronic conditions", petTags(pet.conditions)],
        ["Past surgeries", petTags(pet.surgeries)],
      ].map(([title, tags]) => tags.length > 0 && <Card key={title} title={title}><TagList tags={tags} /></Card>)}
      {additionalCards.map(([title, value]) => (
        <Card key={title} title={title}><p className={textClass}>{value}</p></Card>
      ))}
      <div className={`${cardClass} sm:col-span-2`}>
        <h2 className="mb-3 font-bold text-ink">Emergency contact</h2>
        <Details rows={[
          ["Owner phone", pet.ownerPhone],
          ["Second contact", [pet.secondaryContactName, pet.secondaryPhone].filter(Boolean).join(" · ")],
          ["Preferred vet or clinic", [pet.preferredClinic, pet.clinicPhone].filter(Boolean).join(" · ")],
        ]} />
      </div>
    </section>
  );
}
