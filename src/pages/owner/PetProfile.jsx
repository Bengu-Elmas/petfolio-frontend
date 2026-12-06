import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Download,
  Pencil,
  Plus,
  Printer,
  QrCode,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";
import QRCode from "qrcode";
import { jsPDF } from "jspdf";
import { mockHealthEvents, mockPets } from "../../data/mockDashboardData";

const hourMs = 60 * 60 * 1000;
const maxShareHours = 48;
const maxTagNoteLength = 300;
const defaultContact = { phone: "", address: "" };
const defaultVisibility = { name: true, phone: false, address: false };

const tabs = ["Overview", "Health history", "Sharing"];
const filters = ["All", "Vaccines", "Visits", "Medication", "Notes"];

const panelSurface =
  "rounded-3xl border border-sage-200 bg-band shadow-sm shadow-forest/5";
const panelClass = `${panelSurface} p-4 sm:p-6`;

const buttonLayout =
  "inline-flex items-center justify-center gap-2 rounded-xl font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage-700";
const buttonClass = `${buttonLayout} min-h-10 px-3 text-sm`;
const profileButton = `${buttonLayout} min-h-12 px-4 text-base sm:px-5`;
const backButton = `${profileButton} border border-sage-300 bg-band text-sage-800 hover:bg-sage-200`;

const softButton = `${buttonClass} bg-page text-sage-800 hover:bg-sage-200`;
const primaryButton = `${buttonClass} bg-evergreen text-page hover:bg-forest disabled:cursor-not-allowed disabled:opacity-50`;
const dangerButton = `${buttonClass} border border-rose-200 bg-rose-50 text-rose-800 hover:bg-rose-100`;

const inputClass =
  "mt-1 w-full rounded-xl border border-sage-200 bg-page px-3 py-2 text-ink";

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
});

const expiryFormatter = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeStyle: "short",
});

const demoProfiles = {
  1: {
    allergies: "Chicken",
    medication: "No current medication recorded.",
    notes: "Prefers a quiet carrier.",
    history: [
      {
        id: "luna-visit",
        category: "Visits",
        title: "Routine checkup",
        date: "2026-11-24",
        author: "Dr. Kaya · Pati Clinic",
      },
      {
        id: "luna-note",
        category: "Notes",
        title: "Switched to chicken-free food",
        date: "2026-11-20",
        author: "You",
      },
    ],
    veterinarians: [{ id: "kaya", name: "Dr. Kaya", clinic: "Pati Clinic" }],
  },
  2: {
    allergies: "None recorded.",
    medication: "No current medication recorded.",
    notes: "Bring his favorite treats to visits.",
    history: [
      {
        id: "max-vaccine",
        category: "Vaccines",
        title: "Annual vaccination",
        date: "2026-11-18",
        author: "Dr. Kaya · Pati Clinic",
      },
    ],
    veterinarians: [],
  },
};

const emptyProfile = {
  allergies: "None recorded.",
  medication: "No current medication recorded.",
  notes: "No important notes yet.",
  history: [],
  veterinarians: [],
};

function readDemoData(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function localDate(value) {
  return new Date(`${value}T00:00:00`);
}

function publicTagKey(code) {
  return `petfolio-demo-tag:${code}`;
}

function shareKey(token) {
  return `petfolio-demo-share:${token}`;
}

function isShareActive(share, now = Date.now()) {
  if (
    !share ||
    !Number.isFinite(share.createdAt) ||
    !Number.isFinite(share.expiresAt)
  ) {
    return false;
  }

  const lifetime = share.expiresAt - share.createdAt;
  return (
    lifetime > 0 && lifetime <= maxShareHours * hourMs && share.expiresAt > now
  );
}

function Paw({ className = "size-9" }) {
  return (
    <span
      aria-hidden="true"
      className={`${className} shrink-0 bg-sage-700`}
      style={{
        mask: "url(/paw.svg) center / contain no-repeat",
        WebkitMask: "url(/paw.svg) center / contain no-repeat",
      }}
    />
  );
}

function Overview({ profile, nextEvent }) {
  const cards = [
    ["Allergies", profile.allergies],
    ["Medications", profile.medication],
    ["Important notes", profile.notes],
    [
      "Coming up",
      nextEvent
        ? `${dateFormatter.format(localDate(nextEvent.date))} · ${nextEvent.title}`
        : "No upcoming health events.",
    ],
  ];

  return (
    <section className={`${panelClass} grid gap-3 sm:grid-cols-2`}>
      {cards.map(([label, value]) => (
        <div key={label} className="rounded-2xl bg-page p-4">
          <h2 className="font-bold text-ink">{label}</h2>
          <p className="mt-1 text-sm leading-relaxed text-ink-soft">{value}</p>
        </div>
      ))}
    </section>
  );
}

function QrTagNote({ tagNote, onSaveTagNote }) {
  const [draft, setDraft] = useState(tagNote);
  const [noteStatus, setNoteStatus] = useState("");
  const trimmedNote = draft.trim();

  function handleTagNoteSubmit(event) {
    event.preventDefault();
    if (trimmedNote === tagNote) return;

    onSaveTagNote(trimmedNote);
    setDraft(trimmedNote);
    setNoteStatus(trimmedNote ? "QR tag note saved." : "QR tag note removed.");
  }

  return (
    <form
      onSubmit={handleTagNoteSubmit}
      className={`${panelSurface} p-5 sm:p-7`}
    >
      <label htmlFor="qr-tag-note" className="block text-lg font-bold text-ink">
        QR tag note{" "}
        <span className="text-sm font-normal text-ink-soft">(optional)</span>
      </label>
      <p
        id="qr-tag-note-help"
        className="mt-2 text-sm leading-relaxed text-ink-soft"
      >
        Anyone who scans this tag can read your saved note.
        {tagNote && " Clear the field and save to remove it."}
      </p>
      <textarea
        id="qr-tag-note"
        value={draft}
        onChange={(event) => {
          setDraft(event.target.value);
          setNoteStatus("");
        }}
        rows={4}
        maxLength={maxTagNoteLength}
        aria-describedby="qr-tag-note-help qr-tag-note-count"
        placeholder="I sometimes go for walks with my owner. If you see us together, I’m safe."
        className="mt-4 block w-full resize-y rounded-xl border border-sage-200 bg-page px-4 py-3 leading-relaxed text-ink"
      />
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p id="qr-tag-note-count" className="text-sm text-ink-soft">
          {draft.length}/{maxTagNoteLength} characters
        </p>
        <button
          type="submit"
          disabled={trimmedNote === tagNote}
          className={primaryButton}
        >
          Save QR note
        </button>
      </div>
      <p
        role="status"
        className={noteStatus ? "mt-2 text-sm text-ink-soft" : "sr-only"}
      >
        {noteStatus}
      </p>
    </form>
  );
}

function HealthHistory({ history, onAdd }) {
  const [filter, setFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);

  const entries = history
    .filter((entry) => filter === "All" || entry.category === filter)
    .sort((a, b) => b.date.localeCompare(a.date));

  function handleSubmit(event) {
    event.preventDefault();

    const data = new FormData(event.currentTarget);
    const title = data.get("title").trim();

    if (!title) return;

    onAdd({
      id: crypto.randomUUID(),
      title,
      category: data.get("category"),
      date: data.get("date"),
      author: "You",
    });

    setFilter("All");
    setShowForm(false);
  }

  return (
    <section className={panelClass}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold text-ink">Health history</h2>

        {!showForm && (
          <button
            type="button"
            onClick={() => setShowForm(true)}
            className={primaryButton}
          >
            <Plus size={17} aria-hidden="true" />
            Add entry
          </button>
        )}
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="mt-4 grid gap-3 rounded-2xl bg-page p-4"
        >
          <label className="text-sm font-semibold text-ink">
            Title
            <input
              name="title"
              required
              maxLength={100}
              className={inputClass}
            />
          </label>

          <label className="text-sm font-semibold text-ink">
            Type
            <select name="category" className={inputClass}>
              {filters.slice(1).map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          </label>

          <label className="text-sm font-semibold text-ink">
            Date
            <input name="date" type="date" required className={inputClass} />
          </label>

          <div className="flex flex-wrap gap-2">
            <button type="submit" className={primaryButton}>
              Save entry
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className={softButton}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div
        role="group"
        aria-label="Filter health records"
        className="mt-4 flex flex-wrap gap-2"
      >
        {filters.map((option) => (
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

      {entries.length ? (
        <ol className="mt-5 space-y-4 border-l border-sage-200 pl-4">
          {entries.map((entry) => (
            <li key={entry.id}>
              <p className="text-sm text-sage-700">
                <time dateTime={entry.date}>
                  {dateFormatter.format(localDate(entry.date))}
                </time>
                {" · "}
                {entry.category}
              </p>
              <h3 className="font-bold text-ink">{entry.title}</h3>
              <p className="mt-0.5 text-sm text-ink-soft">
                Added by {entry.author}
              </p>
            </li>
          ))}
        </ol>
      ) : (
        <p className="mt-5 text-sm text-ink-soft">
          No entries in this category.
        </p>
      )}
    </section>
  );
}

function Sharing({
  pet,
  history,
  links,
  setLinks,
  veterinarians,
  setVeterinarians,
}) {
  const [selectedIds, setSelectedIds] = useState([]);
  const [duration, setDuration] = useState(24);
  const [status, setStatus] = useState("");
  const selected = history.filter((entry) => selectedIds.includes(entry.id));
  const [now, setNow] = useState(Date.now);
  const activeLinks = links.filter((link) => isShareActive(link, now));

  useEffect(() => {
    const currentTime = Date.now();
    const nextExpiry = Math.min(
      ...links
        .filter((link) => isShareActive(link, currentTime))
        .map((link) => link.expiresAt),
    );

    if (!Number.isFinite(nextExpiry)) return undefined;

    const timeout = window.setTimeout(
      () => setNow(Date.now()),
      nextExpiry - currentTime + 1,
    );
    return () => window.clearTimeout(timeout);
  }, [links, now]);

  function toggleRecord(id) {
    setSelectedIds((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    );
  }

  function createLink() {
    const token = crypto.randomUUID();
    const createdAt = Date.now();
    const hours = Math.min(maxShareHours, Math.max(1, duration));
    const expiresAt = createdAt + hours * hourMs;

    localStorage.setItem(
      shareKey(token),
      JSON.stringify({
        petName: pet.name,
        records: selected,
        createdAt,
        expiresAt,
      }),
    );

    setNow(createdAt);
    setLinks([
      ...links,
      { token, createdAt, expiresAt, count: selected.length },
    ]);
    setStatus("Temporary link created.");
  }

  function stopSharing(token) {
    localStorage.removeItem(shareKey(token));
    setLinks(links.filter((link) => link.token !== token));
    setStatus("Sharing stopped.");
  }

  async function copyLink(token) {
    const url = new URL(`/share/pets/${token}`, window.location.origin).href;

    try {
      await navigator.clipboard.writeText(url);
      setStatus("Link copied.");
    } catch {
      setStatus(`Copy this link: ${url}`);
    }
  }

  function exportPdf() {
    const pdf = new jsPDF();
    pdf.setFontSize(17);
    pdf.text(`${pet.name} — Health records`, 15, 18);
    pdf.setFontSize(11);

    let y = 31;

    selected.forEach((entry) => {
      const text = `${entry.date} | ${entry.category} | ${entry.title} | ${entry.author}`;
      const lines = pdf.splitTextToSize(text, 175);
      const height = lines.length * 6 + 3;

      if (y + height > 280) {
        pdf.addPage();
        y = 18;
      }

      pdf.text(lines, 15, y);
      y += height;
    });

    pdf.save(`pet-${pet.id}-health-records.pdf`);
    setStatus("PDF downloaded.");
  }

  return (
    <div className="grid gap-4">
      <section className={panelClass}>
        <h2 className="text-xl font-bold text-ink">Create a share</h2>
        <fieldset className="mt-4 space-y-2">
          <legend className="mb-2 text-sm font-semibold text-ink">
            Choose health records
          </legend>

          {history.map((entry) => (
            <label
              key={entry.id}
              className="flex items-center gap-2 text-sm text-ink"
            >
              <input
                type="checkbox"
                checked={selectedIds.includes(entry.id)}
                onChange={() => toggleRecord(entry.id)}
                className="size-4 accent-evergreen"
              />
              {entry.title}
            </label>
          ))}

          {!history.length && (
            <p className="text-sm text-ink-soft">
              No health records to share yet.
            </p>
          )}
        </fieldset>

        <div className="mt-5 flex flex-wrap items-end gap-2">
          <label className="text-sm font-semibold text-ink">
            Link expires in
            <select
              value={duration}
              onChange={(event) => setDuration(Number(event.target.value))}
              className={inputClass}
            >
              <option value={1}>1 hour</option>
              <option value={24}>24 hours</option>
              <option value={maxShareHours}>48 hours</option>
            </select>
          </label>

          <button
            type="button"
            disabled={!selected.length}
            onClick={createLink}
            className={primaryButton}
          >
            Create link
          </button>
          <button
            type="button"
            disabled={!selected.length}
            onClick={exportPdf}
            className={`${softButton} disabled:opacity-50`}
          >
            Export PDF
          </button>
        </div>
      </section>

      <section className={panelClass}>
        <h2 className="text-xl font-bold text-ink">Active links</h2>

        {activeLinks.length ? (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-ink-soft">
                <tr>
                  <th scope="col" className="pr-4 pb-2">
                    Records
                  </th>
                  <th scope="col" className="pr-4 pb-2">
                    Expires
                  </th>
                  <th scope="col" className="pb-2">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sage-200">
                {activeLinks.map((link) => (
                  <tr key={link.token}>
                    <td className="py-2 pr-4">{link.count}</td>
                    <td className="py-2 pr-4">
                      {expiryFormatter.format(link.expiresAt)}
                    </td>
                    <td className="py-2">
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => copyLink(link.token)}
                          className={softButton}
                        >
                          Copy link
                        </button>
                        <button
                          type="button"
                          onClick={() => stopSharing(link.token)}
                          className={dangerButton}
                        >
                          Stop sharing
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="mt-2 text-sm text-ink-soft">No active links.</p>
        )}
      </section>

      <section className={panelClass}>
        <h2 className="text-xl font-bold text-ink">
          Veterinarians with access
        </h2>

        {veterinarians.length ? (
          <ul className="mt-3 divide-y divide-sage-200">
            {veterinarians.map((vet) => (
              <li
                key={vet.id}
                className="flex flex-wrap items-center justify-between gap-2 py-3"
              >
                <div>
                  <p className="font-bold text-ink">{vet.name}</p>
                  <p className="text-sm text-ink-soft">{vet.clinic}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setVeterinarians(
                      veterinarians.filter((item) => item.id !== vet.id),
                    );
                    setStatus(`Access revoked for ${vet.name}.`);
                  }}
                  className={dangerButton}
                >
                  Revoke
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-ink-soft">
            No veterinarians have direct access.
          </p>
        )}
      </section>

      <p role="status" className="break-all text-sm text-sage-700">
        {status}
      </p>
    </div>
  );
}

function PetIdPanel({
  pet,
  code,
  path,
  visibility,
  setVisibility,
  contact,
  setContact,
  tagNote,
}) {
  const dialogRef = useRef(null);
  const [imageUrl, setImageUrl] = useState("");
  const [qrError, setQrError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const url = new URL(path, window.location.origin).href;

    QRCode.toDataURL(url, {
      width: 512,
      margin: 4,
      color: { dark: "#18251d", light: "#ffffff" },
    })
      .then((dataUrl) => {
        if (!cancelled) setImageUrl(dataUrl);
      })
      .catch(() => {
        if (!cancelled) setQrError(true);
      });

    return () => {
      cancelled = true;
    };
  }, [path]);

  const visibleFields = [
    visibility.name && "pet name",
    visibility.phone && contact.phone.trim() && "contact phone",
    visibility.address && contact.address.trim() && "address",
    tagNote && "owner’s note",
  ].filter(Boolean);

  function printTag() {
    const printWindow = window.open("", "_blank", "width=560,height=640");

    if (!printWindow) return;

    const doc = printWindow.document;
    doc.title = `${code} · Pet ID`;
    const tag = doc.createElement("main");
    tag.style.cssText =
      "width:65mm;margin:15mm auto;text-align:center;font:14pt system-ui;color:#18251d";
    const image = doc.createElement("img");
    image.alt = "Pet ID QR code";
    image.style.cssText = "display:block;width:100%;height:auto";
    const caption = doc.createElement("p");
    caption.textContent = code;
    tag.append(image, caption);
    doc.body.append(tag);
    image.addEventListener("load", () => printWindow.print(), { once: true });
    image.src = imageUrl;
  }

  function renderQrContent() {
    return (
      <>
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={`QR tag for ${pet.name}`}
            className="mx-auto mt-4 aspect-square w-44 rounded-xl bg-white sm:w-48"
          />
        ) : (
          <p role="status" className="mt-4 text-sm text-ink-soft">
            {qrError ? "QR code unavailable." : "Loading QR code…"}
          </p>
        )}

        <p className="mt-2 text-center font-bold text-ink">
          {pet.name} · {code}
        </p>

        {imageUrl && (
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            <a href={imageUrl} download={`${code}.png`} className={softButton}>
              <Download size={16} aria-hidden="true" /> Download
            </a>
            <button type="button" onClick={printTag} className={softButton}>
              <Printer size={16} aria-hidden="true" /> Print
            </button>
          </div>
        )}

        <div className="mt-5 border-t border-sage-200 pt-4">
          <p className="text-sm text-ink">
            Anyone who scans sees only:{" "}
            <strong>{["Pet ID", ...visibleFields].join(", ")}</strong>
          </p>

          <div className="mt-3 space-y-3">
            {[
              ["name", "Pet name"],
              ["phone", "Contact phone"],
              ["address", "Address"],
            ].map(([field, label]) => (
              <div key={field}>
                <label className="flex items-center justify-between gap-3 text-sm text-ink">
                  {label}
                  <input
                    type="checkbox"
                    role="switch"
                    checked={Boolean(visibility[field])}
                    onChange={(event) =>
                      setVisibility({
                        ...visibility,
                        [field]: event.target.checked,
                      })
                    }
                    className="size-4 accent-evergreen"
                  />
                </label>

                {field !== "name" && visibility[field] && (
                  <input
                    aria-label={label}
                    type={field === "phone" ? "tel" : "text"}
                    autoComplete={field === "phone" ? "tel" : "street-address"}
                    value={contact[field]}
                    onChange={(event) =>
                      setContact({ ...contact, [field]: event.target.value })
                    }
                    className={inputClass}
                  />
                )}
              </div>
            ))}
          </div>

          <Link
            to={path}
            className="mt-4 inline-block text-sm font-bold text-sage-700 hover:underline"
          >
            Preview public page
          </Link>

          <p className="mt-2 text-sm text-ink-soft">
            Medical records are never shown through the QR.
          </p>
        </div>
      </>
    );
  }

  return (
    <>
      <aside
        className={`${panelClass} hidden lg:sticky lg:top-6 lg:col-start-2 lg:row-start-2 lg:block lg:self-start`}
      >
        <h2 className="text-xl font-bold text-ink">Pet ID</h2>
        {renderQrContent()}
      </aside>

      <div
        className={`${panelClass} flex items-center justify-between gap-3 lg:hidden`}
      >
        <div>
          <h2 className="font-bold text-ink">Pet ID</h2>
          <p className="text-sm text-ink-soft">{code}</p>
        </div>
        <button
          type="button"
          onClick={() => dialogRef.current.showModal()}
          className={softButton}
        >
          <QrCode size={17} aria-hidden="true" /> Show QR
        </button>
      </div>

      <dialog
        ref={dialogRef}
        aria-labelledby="qr-dialog-title"
        className="m-0 h-dvh max-h-none w-screen max-w-none bg-band p-5 text-ink"
      >
        <div className="mx-auto max-w-sm">
          <div className="flex items-center justify-between gap-3">
            <h2 id="qr-dialog-title" className="text-xl font-bold">
              Pet ID
            </h2>
            <form method="dialog">
              <button className={softButton}>Close</button>
            </form>
          </div>
          {renderQrContent()}
        </div>
      </dialog>
    </>
  );
}

function Profile({ pet }) {
  const profile = demoProfiles[pet.id] ?? emptyProfile;
  const code = `PF-${String(pet.id).padStart(4, "0")}`;
  const tagPath = `/pet-id/${code}`;
  const storageKey = `petfolio-demo-profile:${pet.id}`;

  const [data, setData] = useState(() => {
    const saved = readDemoData(storageKey, {});

    return {
      visibility: { ...defaultVisibility, ...saved.visibility },
      contact: { ...defaultContact, ...saved.contact },
      tagNote: saved.tagNote ?? "",
      history: saved.history ?? profile.history,
      links: (saved.links ?? []).filter((link) => isShareActive(link)),
      veterinarians: saved.veterinarians ?? profile.veterinarians,
    };
  });
  const [tab, setTab] = useState("Overview");
  const tabRefs = useRef([]);

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const nextEvent = mockHealthEvents
    .filter((event) => event.petId === pet.id && localDate(event.date) >= today)
    .sort((a, b) => a.date.localeCompare(b.date))[0];

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(data));

    localStorage.setItem(
      publicTagKey(code),
      JSON.stringify({
        code,
        name: data.visibility.name ? pet.name : null,
        phone: data.visibility.phone ? data.contact.phone.trim() || null : null,
        address: data.visibility.address
          ? data.contact.address.trim() || null
          : null,
        note: data.tagNote || null,
      }),
    );
  }, [code, data, pet.name, storageKey]);

  function update(field, value) {
    setData((current) => ({ ...current, [field]: value }));
  }

  function handleTabNavigation(event, index) {
    const nextIndex = {
      ArrowLeft: (index + tabs.length - 1) % tabs.length,
      ArrowRight: (index + 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    }[event.key];

    if (nextIndex === undefined) return;

    event.preventDefault();
    setTab(tabs[nextIndex]);
    tabRefs.current[nextIndex]?.focus();
  }

  return (
    <div className="bg-page bg-[url('/petfolio-profile-background.svg')] bg-[length:100%_100%] bg-right-bottom bg-no-repeat">
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8 lg:py-16">
        <Link
          to="/owner/pets"
          className={`${profileButton} text-sage-800 hover:underline`}
        >
          <ArrowLeft size={20} aria-hidden="true" /> My Pets
        </Link>

        <div className="mt-5 flex flex-wrap items-center gap-4">
          <div className="grid size-20 shrink-0 place-items-center overflow-hidden rounded-3xl bg-sage-200">
            {pet.avatar ? (
              <img src={pet.avatar} alt="" className="size-full object-cover" />
            ) : (
              <Paw />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <h1 className="break-words text-4xl font-bold tracking-tight text-ink">
              {pet.name}
            </h1>
            <p className="mt-1 text-ink-soft">
              {pet.species} · {pet.breed} · {pet.age}{" "}
              {Number(pet.age) === 1 ? "yr" : "yrs"}
            </p>
          </div>

          <Link
            to={`/app/pets/${pet.id}/edit`}
            className={`${profileButton} bg-evergreen text-page hover:bg-forest`}
          >
            <Pencil size={20} aria-hidden="true" /> Edit
          </Link>
        </div>

        <div className="mt-6 grid items-start gap-x-5 gap-y-4 lg:grid-cols-[minmax(0,1fr)_minmax(17rem,21rem)]">
          <PetIdPanel
            pet={pet}
            code={code}
            path={tagPath}
            visibility={data.visibility}
            setVisibility={(value) => update("visibility", value)}
            contact={data.contact}
            setContact={(value) => update("contact", value)}
            tagNote={data.tagNote}
          />

          <div
            role="tablist"
            aria-label="Pet profile"
            className="flex gap-4 overflow-x-auto border-b border-sage-200 lg:col-start-1 lg:row-start-1"
          >
            {tabs.map((label, index) => (
              <button
                key={label}
                ref={(element) => {
                  tabRefs.current[index] = element;
                }}
                type="button"
                role="tab"
                id={`pet-tab-${index}`}
                aria-controls={`pet-panel-${index}`}
                aria-selected={tab === label}
                tabIndex={tab === label ? 0 : -1}
                onClick={() => setTab(label)}
                onKeyDown={(event) => handleTabNavigation(event, index)}
                className={`shrink-0 border-b-2 px-1 pb-2 text-sm font-bold sm:text-base ${
                  tab === label
                    ? "border-evergreen text-evergreen"
                    : "border-transparent text-ink-soft"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="min-w-0 lg:col-start-1 lg:row-start-2">
            {tabs.map((label, index) => (
              <div
                key={label}
                id={`pet-panel-${index}`}
                role="tabpanel"
                aria-labelledby={`pet-tab-${index}`}
                hidden={tab !== label}
              >
                {label === "Overview" && (
                  <Overview profile={profile} nextEvent={nextEvent} />
                )}
                {label === "Health history" && (
                  <HealthHistory
                    history={data.history}
                    onAdd={(entry) =>
                      update("history", [...data.history, entry])
                    }
                  />
                )}
                {label === "Sharing" && (
                  <div className="space-y-6">
                    <QrTagNote
                      tagNote={data.tagNote}
                      onSaveTagNote={(value) => update("tagNote", value)}
                    />
                    <Sharing
                      pet={pet}
                      history={data.history}
                      links={data.links}
                      setLinks={(value) => update("links", value)}
                      veterinarians={data.veterinarians}
                      setVeterinarians={(value) =>
                        update("veterinarians", value)
                      }
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}

export default function PetProfile() {
  const { petId } = useParams();
  const pet = mockPets.find((item) => String(item.id) === petId);

  return pet ? (
    <Profile key={pet.id} pet={pet} />
  ) : (
    <main className="mx-auto max-w-7xl px-4 py-8">
      <Link to="/owner/pets" className={backButton}>
        <ArrowLeft size={20} aria-hidden="true" /> My Pets
      </Link>
      <h1 className="mt-5 text-3xl font-bold text-ink">Pet not found</h1>
    </main>
  );
}

export function PublicPetTag() {
  const { code } = useParams();
  const tag = readDemoData(publicTagKey(code), null);

  return (
    <main className="mx-auto max-w-lg px-4 py-10">
      <section className={`${panelClass} text-center`}>
        <div className="mx-auto mb-4 grid size-16 place-items-center rounded-2xl bg-sage-200">
          <Paw />
        </div>
        <h1 className="break-words text-3xl font-bold text-ink">
          {tag?.name ?? "Pet ID"}
        </h1>
        {tag ? (
          <>
            <p className="mt-2 text-ink-soft">{tag.code}</p>
            {tag.note && (
              <div className="mt-4 rounded-2xl bg-page p-4 text-left">
                <h2 className="text-sm font-bold text-ink">Owner’s note</h2>
                <p className="mt-1 whitespace-pre-wrap break-words text-sm text-ink-soft">
                  {tag.note}
                </p>
              </div>
            )}
            {tag.phone && (
              <a
                href={`tel:${tag.phone.replace(/[^\d+]/g, "")}`}
                className={`${primaryButton} mt-5 w-full`}
              >
                Call owner
              </a>
            )}
            {tag.address && (
              <div className="mt-4 rounded-2xl bg-page p-4 text-left">
                <h2 className="text-sm font-bold text-ink">Address</h2>
                <p className="mt-1 break-words text-sm text-ink-soft">
                  {tag.address}
                </p>
              </div>
            )}
          </>
        ) : (
          <p className="mt-2 text-ink-soft">
            This demo tag is unavailable in this browser.
          </p>
        )}
      </section>
    </main>
  );
}

function SharedRecords({ token }) {
  const key = shareKey(token);
  const [share, setShare] = useState(() => readDemoData(key, null));
  const active = isShareActive(share);

  useEffect(() => {
    function handleStorage(event) {
      if (event.key === key || event.key === null) {
        setShare(readDemoData(key, null));
      }
    }

    window.addEventListener("storage", handleStorage);
    const timeout = active
      ? window.setTimeout(
          () => setShare(null),
          Math.max(0, share.expiresAt - Date.now() + 1),
        )
      : undefined;

    return () => {
      window.removeEventListener("storage", handleStorage);
      window.clearTimeout(timeout);
    };
  }, [active, key, share]);

  return (
    <main className="mx-auto max-w-lg px-4 py-10">
      <section className={panelClass}>
        <h1 className="text-3xl font-bold text-ink">
          {active ? `${share.petName} · Shared records` : "Share unavailable"}
        </h1>
        {active ? (
          <ul className="mt-4 divide-y divide-sage-200">
            {share.records.map((entry) => (
              <li key={entry.id} className="py-3">
                <p className="font-bold text-ink">{entry.title}</p>
                <p className="text-sm text-ink-soft">
                  {entry.date} · {entry.category} · {entry.author}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-ink-soft">
            This link has expired, was stopped, or is unavailable in this
            browser.
          </p>
        )}
      </section>
    </main>
  );
}

export function PublicPetShare() {
  const { token } = useParams();
  return <SharedRecords key={token} token={token} />;
}
