import { useState } from "react";
import { Plus } from "lucide-react";
import { dateFormatter, isPetDate, localDate, localDateInput, recordDetails } from "./petProfileData";
import { inputClass, panelClass, primaryButton, softButton } from "./PetProfileUI";

const categories = ["Vaccines", "Parasite control", "Visits", "Medication", "Weight", "Documents", "Notes"];
const documentTypes = ["application/pdf", "image/jpeg", "image/png", "image/webp"];
const maxDocumentBytes = 1024 * 1024;

function readDocument(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

export function HealthRecordDetails({ entry }) {
  const details = recordDetails(entry);
  const attachment = entry.attachment;
  return (
    <>
      {details && <p className="text-sm text-ink-soft">{details}</p>}
      {attachment && /^data:(application\/pdf|image\/(jpeg|png|webp));base64,/.test(attachment.url) && (
        <a
          href={attachment.url}
          download={attachment.name}
          className="inline-block max-w-full break-all text-sm font-bold text-sage-700 hover:underline"
        >
          Download {attachment.name}
        </a>
      )}
    </>
  );
}

export default function PetHealthHistory({ history, onAdd }) {
  const [filter, setFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [category, setCategory] = useState("Vaccines");
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const tracksNextDate = category === "Vaccines" || category === "Parasite control";
  const recordsCompletedAction = tracksNextDate || category === "Weight";
  const entries = history
    .filter((entry) => filter === "All" || entry.category === filter)
    .sort((a, b) => b.date.localeCompare(a.date));

  async function handleSubmit(event) {
    event.preventDefault();
    if (isSaving) return;
    setError("");

    const data = new FormData(event.currentTarget);
    const date = data.get("date");
    const nextDate = data.get("nextDate");
    const weight = Number(data.get("weight"));
    const title = category === "Weight" ? "Weight measurement" : String(data.get("title") ?? "").trim();
    const file = data.get("document");

    if (!title || !isPetDate(date)) {
      setError("Enter a name and a valid record date.");
      return;
    }
    if (recordsCompletedAction && date > localDateInput()) {
      setError("Enter a record date on or before today.");
      return;
    }
    if (nextDate && (!isPetDate(nextDate) || nextDate < date)) {
      setError("The next due date must be on or after the record date.");
      return;
    }
    if (category === "Weight" && (!Number.isFinite(weight) || weight <= 0)) {
      setError("Enter a positive weight in kilograms.");
      return;
    }
    if (category === "Documents" && (!file?.size || !documentTypes.includes(file.type) || file.size > maxDocumentBytes)) {
      setError("Choose a PDF, JPG, PNG, or WebP file up to 1 MB.");
      return;
    }

    setIsSaving(true);
    try {
      const entry = { id: crypto.randomUUID(), title, category, date, author: "You" };
      if (tracksNextDate && nextDate) entry.nextDate = nextDate;
      if (category === "Parasite control") entry.parasiteType = data.get("parasiteType");
      if (category === "Weight") entry.weight = weight;
      if (category === "Documents") entry.attachment = { name: file.name, url: await readDocument(file) };

      onAdd(entry);
      setFilter("All");
      setShowForm(false);
    } catch {
      setError("This entry could not be saved. Check the file and available browser storage.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <section className={panelClass}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold text-ink">Health history</h2>
        {!showForm && (
          <button type="button" onClick={() => setShowForm(true)} className={primaryButton}>
            <Plus size={17} aria-hidden="true" /> Add entry
          </button>
        )}
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="mt-4 grid gap-3 rounded-2xl bg-page p-4">
          <label className="text-sm font-semibold text-ink">
            Type
            <select
              value={category}
              onChange={(event) => { setCategory(event.target.value); setError(""); }}
              disabled={isSaving}
              className={inputClass}
            >
              {categories.map((option) => <option key={option} value={option}>{option}</option>)}
            </select>
          </label>
          {category !== "Weight" && (
            <label className="text-sm font-semibold text-ink">
              {category === "Vaccines" ? "Vaccine name" : category === "Parasite control" ? "Treatment name" : "Title"}
              <input name="title" required maxLength={100} className={inputClass} />
            </label>
          )}
          {category === "Parasite control" && (
            <label className="text-sm font-semibold text-ink">
              Parasite treatment type
              <select name="parasiteType" className={inputClass}>
                <option>Internal parasites</option>
                <option>External parasites</option>
                <option>Internal and external parasites</option>
              </select>
            </label>
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-sm font-semibold text-ink">
              Date
              <input
                name="date"
                type="date"
                required
                max={recordsCompletedAction ? localDateInput() : undefined}
                className={inputClass}
              />
            </label>
            {tracksNextDate && (
              <label className="text-sm font-semibold text-ink">
                Next due date
                <input name="nextDate" type="date" className={inputClass} />
              </label>
            )}
            {category === "Weight" && (
              <label className="text-sm font-semibold text-ink">
                Weight (kg)
                <input name="weight" type="number" required min={0} step="any" className={inputClass} />
              </label>
            )}
          </div>
          {category === "Documents" && (
            <label className="text-sm font-semibold text-ink">
              Document (PDF, JPG, PNG, or WebP up to 1 MB)
              <input name="document" type="file" accept={documentTypes.join(",")} required className={inputClass} />
            </label>
          )}

          {error && <p role="alert" className="text-sm text-danger">{error}</p>}
          <div className="flex flex-wrap gap-2">
            <button type="submit" disabled={isSaving} className={primaryButton}>Save entry</button>
            <button
              type="button"
              disabled={isSaving}
              onClick={() => { setShowForm(false); setError(""); }}
              className={softButton}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div role="group" aria-label="Filter health records" className="mt-4 flex flex-wrap gap-2">
        {["All", ...categories].map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={filter === option}
            onClick={() => setFilter(option)}
            className={filter === option ? primaryButton : softButton}
          >
            {option}
          </button>
        ))}
      </div>

      {entries.length > 0 ? (
        <ol className="mt-5 space-y-4 border-l border-sage-200 pl-4">
          {entries.map((entry) => (
            <li key={entry.id}>
              <p className="text-sm text-sage-700">
                <time dateTime={entry.date}>{dateFormatter.format(localDate(entry.date))}</time> · {entry.category}
              </p>
              <h3 className="break-words font-bold text-ink">{entry.title}</h3>
              <HealthRecordDetails entry={entry} />
              <p className="mt-0.5 text-sm text-ink-soft">Added by {entry.author}</p>
            </li>
          ))}
        </ol>
      ) : (
        <p className="mt-5 text-sm text-ink-soft">No entries in this category.</p>
      )}
    </section>
  );
}
