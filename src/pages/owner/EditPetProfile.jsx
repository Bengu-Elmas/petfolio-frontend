import { useEffect, useRef, useState } from "react";
import { ArrowLeft } from "lucide-react";
import {
  backButton,
  inputClass,
  panelClass,
  PetAvatar,
  primaryButton,
  softButton,
} from "./PetProfileUI";
import { isPetDate, localDateInput, petTags } from "./petProfileData";

const maxAvatarBytes = 1024 * 1024;
const avatarTypes = ["image/jpeg", "image/png", "image/webp"];
const listFields = [
  ["allergies", "Allergies"],
  ["medication", "Medications"],
  ["conditions", "Chronic conditions"],
  ["surgeries", "Past surgeries"],
];

const identityFields = [
  ["microchip", "Microchip number"],
  ["color", "Color"],
  ["markings", "Identifying features"],
];
const healthFields = [
  ["foodBrand", "Food brand"],
  ["dailyFood", "Daily amount"],
  ["bloodType", "Blood type"],
];
const emergencyFields = [
  ["ownerPhone", "Owner phone"],
  ["secondaryContactName", "Second contact name"],
  ["secondaryPhone", "Second contact phone"],
  ["preferredClinic", "Preferred vet or clinic"],
  ["clinicPhone", "Clinic phone"],
];
const insuranceFields = [
  ["insuranceProvider", "Insurance provider"],
  ["policyNumber", "Policy number"],
];
const noteFields = [
  ["dietNotes", "Diet notes"],
  ["behaviorNotes", "Behavior notes"],
  ["notes", "Important notes"],
];
const textFields = [
  ...identityFields,
  ...healthFields,
  ...emergencyFields,
  ...insuranceFields,
  ...noteFields,
];

const fieldsetClass = "space-y-4 border-t border-sage-200 pt-4";
const legendClass = "pr-3 text-lg font-bold text-ink";
const fieldGrid = "grid gap-4 sm:grid-cols-2";

function TextField({
  name,
  label,
  value,
  type = "text",
  required = false,
  multiline = false,
}) {
  return (
    <label className="block text-sm font-bold text-ink">
      {label}
      {multiline ? (
        <textarea
          name={name}
          defaultValue={value ?? ""}
          rows={2}
          maxLength={1000}
          className={`${inputClass} block resize-y font-normal`}
        />
      ) : (
        <input
          name={name}
          type={type}
          defaultValue={value ?? ""}
          required={required}
          maxLength={name === "microchip" ? 32 : 120}
          className={inputClass}
        />
      )}
    </label>
  );
}

function TagField({ name, label, tags, onChange }) {
  const [draft, setDraft] = useState("");

  function addTag() {
    if (!draft.trim()) return;
    onChange(petTags([...tags, draft]));
    setDraft("");
  }

  return (
    <div>
      <label
        htmlFor={`profile-tag-${name}`}
        className="text-sm font-bold text-ink"
      >
        {label}
      </label>
      <div className="mt-1 flex items-center gap-2">
        <input
          id={`profile-tag-${name}`}
          name={`${name}Draft`}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.nativeEvent.isComposing) {
              event.preventDefault();
              addTag();
            }
          }}
          maxLength={100}
          className={inputClass}
        />
        <button type="button" onClick={addTag} className={softButton}>
          Add
        </button>
      </div>
      {tags.length > 0 && (
        <ul className="mt-2 flex flex-wrap gap-2">
          {tags.map((tag) => (
            <li
              key={tag}
              className="flex items-center gap-1 rounded-full bg-sage-200 py-1 pl-3 pr-1 text-sm text-sage-800"
            >
              <span className="break-all">{tag}</span>
              <button
                type="button"
                aria-label={`Remove ${tag} from ${label.toLowerCase()}`}
                onClick={() => onChange(tags.filter((item) => item !== tag))}
                className="grid size-7 shrink-0 place-items-center rounded-full hover:bg-sage-300"
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function EditPetProfile({ pet, onSave, onClose }) {
  const [avatar, setAvatar] = useState(pet.avatar);
  const [isReadingPhoto, setIsReadingPhoto] = useState(false);
  const [photoName, setPhotoName] = useState(
    pet.avatar ? "Current photo" : "No file chosen",
  );
  const [lists, setLists] = useState(() =>
    Object.fromEntries(listFields.map(([name]) => [name, petTags(pet[name])])),
  );
  const [photoError, setPhotoError] = useState("");
  const [saveError, setSaveError] = useState("");
  const photoReader = useRef(null);
  const fileInput = useRef(null);

  useEffect(() => () => photoReader.current?.abort(), []);

  function handlePhotoChange(event) {
    photoReader.current?.abort();
    setIsReadingPhoto(false);
    setPhotoError("");
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!avatarTypes.includes(file.type) || file.size > maxAvatarBytes) {
      setPhotoError(
        "Photo wasn’t added. Choose a JPG, PNG, or WebP up to 1 MB.",
      );
      return;
    }

    const reader = new FileReader();
    photoReader.current = reader;
    setIsReadingPhoto(true);

    reader.onload = () => {
      setAvatar(reader.result);
      setPhotoName(file.name);
      setIsReadingPhoto(false);
    };
    reader.onerror = () => {
      setPhotoError("This photo could not be opened. Try another file.");
      setIsReadingPhoto(false);
    };
    reader.readAsDataURL(file);
  }

  function removePhoto() {
    photoReader.current?.abort();
    setIsReadingPhoto(false);
    setPhotoError("");
    setAvatar(null);
    setPhotoName("No file chosen");
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (isReadingPhoto) return;

    const form = new FormData(event.currentTarget);
    const name = form.get("name").trim();
    const species = form.get("species").trim();
    const breed = form.get("breed").trim();
    const birthDate = form.get("birthDate") ?? "";
    const heightInput = form.get("height") ?? "";
    const height = heightInput ? Number(heightInput) : null;

    if (!name || !species || !breed) {
      setSaveError("Enter a name, species, and breed.");
      return;
    }

    if (birthDate && (!isPetDate(birthDate) || birthDate > localDateInput())) {
      setSaveError("Enter a birth date on or before today.");
      return;
    }

    if (height !== null && (!Number.isFinite(height) || height <= 0)) {
      setSaveError("Enter a positive height, or leave it blank.");
      return;
    }

    const details = Object.fromEntries(
      textFields.map(([field]) => [
        field,
        String(form.get(field) ?? "").trim(),
      ]),
    );
    const tags = Object.fromEntries(
      listFields.map(([field]) => [
        field,
        petTags([...lists[field], form.get(`${field}Draft`) ?? ""]),
      ]),
    );

    try {
      onSave({
        name,
        species,
        breed,
        avatar,
        birthDate,
        height,
        birthDateApproximate: Boolean(
          birthDate && form.has("birthDateApproximate"),
        ),
        sex: form.get("sex") ?? "",
        reproductiveStatus: form.get("reproductiveStatus") ?? "",
        ...details,
        ...tags,
      });
    } catch {
      setSaveError(
        "Changes could not be saved in this browser. Try a smaller photo.",
      );
      return;
    }

    onClose();
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-8 [font-variant-ligatures:none] sm:px-6 sm:py-12">
      <button
        type="button"
        onClick={onClose}
        className={`${backButton} [font-variant-ligatures:none]`}
      >
        <ArrowLeft size={24} aria-hidden="true" /> Back to profile
      </button>

      <h1 className="mt-3 text-3xl font-bold tracking-tight text-ink [font-variant-ligatures:none] sm:text-4xl">
        Edit pet profile
      </h1>
      <form onSubmit={handleSubmit} className={`${panelClass} mt-6 space-y-6`}>
        <fieldset className={fieldsetClass}>
          <legend className={legendClass}>Basic info</legend>
          <div className="flex flex-wrap items-center gap-4">
            <PetAvatar pet={{ avatar }} />
            <div className="min-w-0">
              <span className="block font-bold text-ink">Profile photo</span>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <input
                  ref={fileInput}
                  id="edit-pet-photo"
                  type="file"
                  accept={avatarTypes.join(",")}
                  onChange={handlePhotoChange}
                  hidden
                />
                <button
                  type="button"
                  onClick={() => fileInput.current.click()}
                  aria-describedby="edit-pet-photo-help"
                  className={softButton}
                >
                  Choose photo
                </button>
                <p role="status" className="break-all text-sm text-ink-soft">
                  {isReadingPhoto ? "Reading photo…" : photoName}
                </p>
              </div>
              <p
                id="edit-pet-photo-help"
                className="mt-1 text-sm text-ink-soft"
              >
                JPG, PNG, or WebP up to 1 MB.
              </p>
              {(avatar || isReadingPhoto) && (
                <button
                  type="button"
                  onClick={removePhoto}
                  className="mt-2 text-sm font-bold text-sage-700 hover:underline"
                >
                  Remove photo
                </button>
              )}
              {photoError && (
                <p role="alert" className="mt-2 text-sm text-danger">
                  {photoError}
                </p>
              )}
            </div>
          </div>
          <div className={fieldGrid}>
            {[
              ["name", "Pet name"],
              ["species", "Species"],
              ["breed", "Breed"],
            ].map(([name, label]) => (
              <TextField
                key={name}
                name={name}
                label={label}
                value={pet[name]}
                required
              />
            ))}
            <div>
              <label className="block text-sm font-bold text-ink">
                Date of birth
                <input
                  name="birthDate"
                  type="date"
                  max={localDateInput()}
                  defaultValue={pet.birthDate ?? ""}
                  className={inputClass}
                />
              </label>
              <label className="mt-2 flex items-center gap-2 text-sm text-ink-soft">
                <input
                  name="birthDateApproximate"
                  type="checkbox"
                  defaultChecked={Boolean(pet.birthDateApproximate)}
                  className="size-4 accent-evergreen"
                />
                Approximate date
              </label>
            </div>
          </div>
        </fieldset>

        <fieldset className={fieldsetClass}>
          <legend className={legendClass}>Identity</legend>
          <div className={fieldGrid}>
            <label className="text-sm font-bold text-ink">
              Sex
              <select
                name="sex"
                defaultValue={pet.sex ?? ""}
                className={inputClass}
              >
                <option value="">Unknown</option>
                <option value="female">Female</option>
                <option value="male">Male</option>
              </select>
            </label>
            <label className="text-sm font-bold text-ink">
              Spay/neuter status
              <select
                name="reproductiveStatus"
                defaultValue={pet.reproductiveStatus ?? ""}
                className={inputClass}
              >
                <option value="">Unknown</option>
                <option value="altered">Spayed or neutered</option>
                <option value="intact">Not spayed or neutered</option>
              </select>
            </label>
            {identityFields.map(([name, label]) => (
              <TextField
                key={name}
                name={name}
                label={label}
                value={pet[name]}
              />
            ))}
          </div>
        </fieldset>

        <fieldset className={fieldsetClass}>
          <legend className={legendClass}>Health details</legend>
          <div className={fieldGrid}>
            <label className="text-sm font-bold text-ink">
              Height (cm, optional)
              <input
                name="height"
                type="number"
                min={0}
                step="any"
                defaultValue={pet.height ?? ""}
                className={inputClass}
              />
            </label>
            <TextField
              name="bloodType"
              label="Blood type"
              value={pet.bloodType}
            />
            {listFields.map(([name, label]) => (
              <TagField
                key={name}
                name={name}
                label={label}
                tags={lists[name]}
                onChange={(tags) =>
                  setLists((current) => ({ ...current, [name]: tags }))
                }
              />
            ))}
            <TextField
              name="foodBrand"
              label="Food brand"
              value={pet.foodBrand}
            />
            <TextField
              name="dailyFood"
              label="Daily amount"
              value={pet.dailyFood}
            />
          </div>
          {noteFields.map(([name, label]) => (
            <TextField
              key={name}
              name={name}
              label={label}
              value={pet[name]}
              multiline
            />
          ))}
        </fieldset>

        <fieldset className={fieldsetClass}>
          <legend className={legendClass}>Emergency contact</legend>
          <div className={fieldGrid}>
            {emergencyFields.map(([name, label]) => (
              <TextField
                key={name}
                name={name}
                label={label}
                value={pet[name]}
                type={name.endsWith("Phone") ? "tel" : "text"}
              />
            ))}
          </div>
        </fieldset>

        <fieldset className={fieldsetClass}>
          <legend className={legendClass}>Insurance</legend>
          <div className={fieldGrid}>
            <TextField
              name="insuranceProvider"
              label="Insurance provider"
              value={pet.insuranceProvider}
            />
            <TextField
              name="policyNumber"
              label="Policy number"
              value={pet.policyNumber}
            />
          </div>
        </fieldset>

        {saveError && (
          <p role="alert" className="text-sm text-danger">
            {saveError}
          </p>
        )}
        <div className="flex flex-wrap justify-end gap-3">
          <button type="button" onClick={onClose} className={softButton}>
            Cancel
          </button>
          <button
            type="submit"
            disabled={isReadingPhoto}
            className={primaryButton}
          >
            Save changes
          </button>
        </div>
      </form>
    </main>
  );
}
