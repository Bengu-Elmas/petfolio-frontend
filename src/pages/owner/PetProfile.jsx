import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Download,
  Pencil,
  Printer,
  QrCode,
  Trash2,
} from "lucide-react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import QRCode from "qrcode";
import { jsPDF } from "jspdf";
import { mockPets } from "../../data/mockDashboardData";
import EditPetProfile from "./EditPetProfile";
import PetHealthHistory, { HealthRecordDetails } from "./PetHealthHistory";
import PetProfileOverview from "./PetProfileOverview";
import {
  getPetAgeLabel,
  petTags,
  publicPetTag,
  recordDetails,
  getCreatedPets,
} from "./petProfileData";
import {
  backButton,
  dangerButton,
  inputClass,
  panelClass,
  panelSurface,
  Paw,
  PetAvatar,
  primaryButton,
  profileButton,
  softButton,
} from "./PetProfileUI";
import AlertDialog from "../../components/AlertDialog";

const hourMs = 60 * 60 * 1000;
const maxShareHours = 48;
const maxTagNoteLength = 300;
const defaultContact = { address: "" };
const defaultVisibility = {
  name: true,
  phone: false,
  address: false,
  microchip: false,
  description: false,
};

const tabs = ["Overview", "Health history", "Sharing"];
const expiryFormatter = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeStyle: "short",
});

const demoProfiles = {};

const emptyProfile = {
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

function profileSettingsKey(petId) {
  return `petfolio-demo-profile:${petId}`;
}

function publicTagKey(code) {
  return `petfolio-demo-tag:${code}`;
}

function petDetailsKey(petId) {
  return `petfolio-demo-pet:${petId}`;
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

function QrTagNote({ tagNote, onSaveTagNote }) {
  const [draft, setDraft] = useState(tagNote);
  const [noteStatus, setNoteStatus] = useState("");
  const trimmedNote = draft.trim();

  function handleTagNoteSubmit(event) {
    event.preventDefault();
    if (trimmedNote === tagNote) return;

    if (!onSaveTagNote(trimmedNote)) return;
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

function Sharing({
  pet,
  history,
  links,
  setLinks,
  veterinarians,
  setVeterinarians,
}) {
  const [selectedIds, setSelectedIds] = useState([]);
  const [includeAllergies, setIncludeAllergies] = useState(false);
  const [includeMedications, setIncludeMedications] = useState(false);
  const [duration, setDuration] = useState(24);
  const [status, setStatus] = useState("");
  const [showLinkError, setShowLinkError] = useState(false);
  const selected = history.filter((entry) => selectedIds.includes(entry.id));
  const allergies = petTags(pet.allergies);
  const medications = petTags(pet.medication);
  const summary = [
    includeAllergies && allergies.length
      ? { label: "Allergies", tags: allergies }
      : null,
    includeMedications && medications.length
      ? { label: "Medications", tags: medications }
      : null,
  ].filter(Boolean);
  const selectedCount = selected.length + summary.length;
  const [now, setNow] = useState(Date.now);
  const activeLinks = links.filter((link) => isShareActive(link, now));
  const [pendingStopToken, setPendingStopToken] = useState(null);
  const [pendingVet, setPendingVet] = useState(null);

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
    setStatus("");
    const createdAt = Date.now();
    const hours = Math.min(maxShareHours, Math.max(1, duration));
    const expiresAt = createdAt + hours * hourMs;

    try {
      const token = crypto.randomUUID();
      const key = shareKey(token);
      localStorage.setItem(
        key,
        JSON.stringify({
          petName: pet.name,
          records: selected,
          summary,
          createdAt,
          expiresAt,
        }),
      );
      if (
        !setLinks(
          [...links, { token, createdAt, expiresAt, count: selectedCount }],
          { reportError: false },
        )
      ) {
        localStorage.removeItem(key);
        setShowLinkError(true);
        return;
      }
    } catch {
      setShowLinkError(true);
      return;
    }

    setNow(createdAt);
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

    const rows = [
      ...summary.map(({ label, tags }) => `${label}: ${tags.join(", ")}`),
      ...selected.map((entry) =>
        [
          entry.date,
          entry.category,
          entry.title,
          entry.author,
          recordDetails(entry),
          entry.attachment?.name,
        ]
          .filter(Boolean)
          .join(" | "),
      ),
    ];
    rows.forEach((text) => {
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

          {[
            ["Allergies", allergies, includeAllergies, setIncludeAllergies],
            [
              "Medications",
              medications,
              includeMedications,
              setIncludeMedications,
            ],
          ].map(
            ([label, tags, checked, onChange]) =>
              tags.length > 0 && (
                <label
                  key={label}
                  className="flex items-center gap-2 text-sm text-ink"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={(event) => onChange(event.target.checked)}
                    className="size-4 accent-evergreen"
                  />
                  {label}
                </label>
              ),
          )}

          {!history.length && !allergies.length && !medications.length && (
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
            disabled={!selectedCount}
            onClick={createLink}
            className={primaryButton}
          >
            Create link
          </button>
          <button
            type="button"
            disabled={!selectedCount}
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
                          onClick={() => setPendingStopToken(link.token)}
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
                  onClick={() => setPendingVet(vet)}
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
      <AlertDialog
        open={showLinkError}
        variant="error"
        title="Couldn’t create the sharing link"
        message="Try creating the link again."
        onClose={() => setShowLinkError(false)}
      />
      <AlertDialog
        open={pendingStopToken !== null || pendingVet !== null}
        variant="warning"
        title={pendingVet ? "Revoke access?" : "Stop sharing?"}
        message={
          pendingVet
            ? `${pendingVet.name} will lose access to this pet’s shared records.`
            : "Anyone using this link will lose access to the shared records."
        }
        cancelLabel="Keep sharing"
        confirmLabel={pendingVet ? "Revoke access" : "Stop sharing"}
        onClose={() => {
          setPendingStopToken(null);
          setPendingVet(null);
        }}
        onConfirm={() => {
          if (pendingVet) {
            const updated = setVeterinarians(
              veterinarians.filter((vet) => vet.id !== pendingVet.id),
            );

            if (updated) setStatus(`Access revoked for ${pendingVet.name}.`);
            setPendingVet(null);
            return;
          }

          if (pendingStopToken !== null) {
            stopSharing(pendingStopToken);
            setPendingStopToken(null);
          }
        }}
      />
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
  editSearch,
}) {
  const dialogRef = useRef(null);
  const [imageUrl, setImageUrl] = useState("");
  const [qrError, setQrError] = useState(false);
  const [showQrError, setShowQrError] = useState(false);
  const [showPrintError, setShowPrintError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const url = new URL(path, window.location.origin).href;

    QRCode.toDataURL(url, {
      width: 512,
      margin: 4,
      color: { dark: "#18251d", light: "#ffffff" },
    })
      .then((dataUrl) => {
        if (cancelled) return;
        setImageUrl(dataUrl);
        setQrError(false);
        setShowQrError(false);
      })
      .catch(() => {
        if (cancelled) return;
        setImageUrl("");
        setQrError(true);
        setShowQrError(true);
      });

    return () => {
      cancelled = true;
    };
  }, [path]);

  const visibleFields = [
    visibility.name && "pet name",
    visibility.phone && pet.ownerPhone && "contact phone",
    visibility.microchip && pet.microchip && "microchip number",
    visibility.description &&
      (pet.color || pet.markings) &&
      "identifying features",
    visibility.address && contact.address.trim() && "address",
    tagNote && "owner’s note",
  ].filter(Boolean);

  function printTag() {
    const printWindow = window.open("", "_blank", "width=560,height=640");

    if (!printWindow) {
      setShowPrintError(true);
      return;
    }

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
              ["microchip", "Microchip number"],
              ["description", "Color and identifying features"],
            ].map(([field, label]) => (
              <div key={field}>
                <label className="flex items-center justify-between gap-3 text-sm text-ink">
                  <span>
                    {label}
                    {field === "microchip" && (
                      <span className="block text-xs text-ink-soft">
                        Not recommended
                      </span>
                    )}
                  </span>
                  <input
                    type="checkbox"
                    role="switch"
                    checked={Boolean(visibility[field])}
                    disabled={
                      (field === "microchip" && !pet.microchip) ||
                      (field === "description" && !pet.color && !pet.markings)
                    }
                    onChange={(event) =>
                      setVisibility({
                        ...visibility,
                        [field]: event.target.checked,
                      })
                    }
                    className="size-4 accent-evergreen"
                  />
                </label>

                {field === "address" && visibility.address && (
                  <input
                    aria-label={label}
                    autoComplete="street-address"
                    value={contact.address}
                    onChange={(event) =>
                      setContact({ ...contact, address: event.target.value })
                    }
                    className={inputClass}
                  />
                )}
                {field === "phone" && visibility.phone && (
                  <p className="mt-1 break-words text-sm text-ink-soft">
                    {pet.ownerPhone || "No owner phone saved."}{" "}
                    <Link
                      to={{ search: editSearch }}
                      className="font-bold text-sage-700 hover:underline"
                    >
                      Edit owner phone
                    </Link>
                  </p>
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
      <AlertDialog
        open={showQrError}
        variant="error"
        title="Couldn’t generate the QR code"
        message="Refresh the pet profile to try again."
        onClose={() => setShowQrError(false)}
      />
      <AlertDialog
        open={showPrintError}
        variant="error"
        title="Couldn’t open the print window"
        message="Allow pop-ups for PetFolio and try Print again. You can also download the QR code and print it separately."
        onClose={() => setShowPrintError(false)}
      />
    </>
  );
}

function Profile({ pet, editSearch }) {
  const profile = demoProfiles[pet.id] ?? emptyProfile;
  const code = `PF-${String(pet.id).padStart(4, "0")}`;
  const tagPath = `/pet-id/${code}`;
  const storageKey = profileSettingsKey(pet.id);

  const [data, setData] = useState(() => {
    const saved = readDemoData(storageKey, {});

    return {
      visibility: { ...defaultVisibility, ...saved.visibility },
      contact: { ...defaultContact, ...saved.contact },
      tagNote: saved.tagNote ?? "",
      history: saved.history ?? pet.initialHistory ?? profile.history,
      links: (saved.links ?? []).filter((link) => isShareActive(link)),
      veterinarians: saved.veterinarians ?? profile.veterinarians,
    };
  });
  const currentData = useRef(data);
  const [settingsError, setSettingsError] = useState("");
  const [tab, setTab] = useState("Overview");
  const tabRefs = useRef([]);

  const ageLabel = getPetAgeLabel(pet.birthDate, pet.birthDateApproximate);

  useEffect(() => {
    const key = publicTagKey(code);
    try {
      localStorage.setItem(key, JSON.stringify(publicPetTag(code, pet, data)));
    } catch {
      try {
        localStorage.removeItem(key);
      } catch {
        // Storage can be entirely unavailable.
      }
    }
  }, [code, data, pet]);
  const [showDeleteAlert, setShowDeleteAlert] = useState(false);

  function saveSettings(field, value) {
    const next = { ...currentData.current, [field]: value };
    localStorage.setItem(storageKey, JSON.stringify(next));
    currentData.current = next;
    setData(next);
  }

  function update(field, value, { reportError = true } = {}) {
    try {
      saveSettings(field, value);
      setSettingsError("");
      return true;
    } catch {
      if (reportError) {
        setSettingsError(
          "Your changes couldn’t be saved in this browser. Try again.",
        );
      }
      return false;
    }
  }

  function addHistoryEntry(entry) {
    saveSettings("history", [...currentData.current.history, entry]);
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
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8 lg:py-16">
      <Link to="/owner/pets" className={backButton}>
        <ArrowLeft size={24} aria-hidden="true" /> My Pets
      </Link>

      <div className="mt-5 flex flex-wrap items-center gap-4">
        <PetAvatar pet={pet} />

        <div className="min-w-0 flex-1">
          <h1 className="break-words text-4xl font-bold tracking-tight text-ink">
            {pet.name}
          </h1>
          <p className="mt-1 text-ink-soft">
            {[pet.species, pet.breed, ageLabel].filter(Boolean).join(" · ")}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to={{ search: editSearch }}
            className={`${profileButton} bg-evergreen text-page hover:bg-forest`}
          >
            <Pencil size={20} aria-hidden="true" /> Edit
          </Link>

          <button
            type="button"
            onClick={() => setShowDeleteAlert(true)}
            className={`${dangerButton} min-h-12 cursor-pointer`}
          >
            <Trash2 size={20} aria-hidden="true" /> Delete pet
          </button>
        </div>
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
          editSearch={editSearch}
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
                <PetProfileOverview pet={pet} history={data.history} />
              )}
              {label === "Health history" && (
                <PetHealthHistory
                  history={data.history}
                  onAdd={addHistoryEntry}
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
                    setLinks={(value, options) =>
                      update("links", value, options)
                    }
                    veterinarians={data.veterinarians}
                    setVeterinarians={(value) => update("veterinarians", value)}
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
      <AlertDialog
        open={Boolean(settingsError)}
        variant="error"
        title="Couldn’t save changes"
        message={settingsError}
        onClose={() => setSettingsError("")}
      />
      <AlertDialog
        open={showDeleteAlert}
        variant="warning"
        title={`Delete ${pet.name}’s profile?`}
        message="Are you sure you want to remove this pet from My Pets?"
        cancelLabel="Cancel"
        confirmLabel="Delete pet"
        onClose={() => setShowDeleteAlert(false)}
        onConfirm={() => setShowDeleteAlert(false)}
      />
    </main>
  );
}

export default function PetProfile() {
  const { petId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const demoPet =
    mockPets.find((item) => String(item.id) === petId) ??
    getCreatedPets().find((item) => item.id === petId);

  if (!demoPet) {
    return (
      <main className="mx-auto max-w-7xl px-4 py-8">
        <Link to="/owner/pets" className={backButton}>
          <ArrowLeft size={24} aria-hidden="true" /> My Pets
        </Link>
        <h1 className="mt-5 text-3xl font-bold text-ink">Pet not found</h1>
      </main>
    );
  }

  const demoProfile = demoProfiles[demoPet.id] ?? emptyProfile;
  const savedDetails = readDemoData(petDetailsKey(demoPet.id), {});
  const pet = {
    ...demoPet,
    allergies: demoProfile.allergies ?? "",
    medication: demoProfile.medication ?? "",
    notes: demoProfile.notes ?? "",
    ...savedDetails,
    ownerPhone:
      savedDetails.ownerPhone ??
      readDemoData(profileSettingsKey(demoPet.id), {}).contact?.phone ??
      "",
    id: demoPet.id,
  };
  const nextParams = new URLSearchParams(searchParams);
  const isEditing = searchParams.get("edit") === "1";

  if (isEditing) {
    nextParams.delete("edit");
  } else {
    nextParams.set("edit", "1");
  }

  return (
    <div className="bg-page bg-[url('/petfolio-profile-background.svg')] bg-[length:100%_100%] bg-right-bottom bg-no-repeat">
      {isEditing ? (
        <EditPetProfile
          key={pet.id}
          pet={pet}
          onSave={(details) =>
            localStorage.setItem(
              petDetailsKey(pet.id),
              JSON.stringify({ ...savedDetails, ...details }),
            )
          }
          onClose={() => setSearchParams(nextParams, { replace: true })}
        />
      ) : (
        <Profile key={pet.id} pet={pet} editSearch={`?${nextParams}`} />
      )}
    </div>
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
            {tag.microchip && (
              <div className="mt-4 rounded-2xl bg-page p-4 text-left">
                <h2 className="text-sm font-bold text-ink">Microchip number</h2>
                <p className="mt-1 break-all text-sm text-ink-soft">
                  {tag.microchip}
                </p>
              </div>
            )}
            {tag.description && (
              <div className="mt-4 rounded-2xl bg-page p-4 text-left">
                <h2 className="text-sm font-bold text-ink">
                  Identifying features
                </h2>
                <p className="mt-1 whitespace-pre-wrap break-words text-sm text-ink-soft">
                  {tag.description}
                </p>
              </div>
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
            {(share.summary ?? []).map(({ label, tags }) => (
              <li key={label} className="py-3">
                <p className="font-bold text-ink">{label}</p>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {tags.map((tag) => (
                    <li
                      key={tag}
                      className="break-all rounded-full bg-sage-200 px-3 py-1 text-sm text-sage-800"
                    >
                      {tag}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
            {share.records.map((entry) => (
              <li key={entry.id} className="py-3">
                <p className="font-bold text-ink">{entry.title}</p>
                <p className="text-sm text-ink-soft">
                  {entry.date} · {entry.category} · {entry.author}
                </p>
                <HealthRecordDetails entry={entry} />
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
