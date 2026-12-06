import { ArrowLeft } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import {
  backButton,
  inputClass,
  panelClass,
  PetAvatar,
  primaryButton,
  softButton,
} from "./PetProfileUI";
import { TagField } from "./EditPetProfile";
import AlertDialog from "../../components/AlertDialog";

function getFormSnapshot(form) {
  return JSON.stringify([...new FormData(form).entries()]);
}

export default function AddPet() {
  const [species, setSpecies] = useState("");
  const [approximateAge, setApproximateAge] = useState(false);
  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState("");
  const [photoError, setPhotoError] = useState("");
  const photoInput = useRef(null);
  const formRef = useRef(null);
  const initialFormValues = useRef(null);
  const [allergies, setAllergies] = useState([]);
  const [medications, setMedications] = useState([]);
  const [pastRecords, setPastRecords] = useState([]);
  const [fieldErrors, setFieldErrors] = useState({});
  const [isDirty, setIsDirty] = useState(false);
  const [activeAlert, setActiveAlert] = useState(null);
  const navigate = useNavigate();

  const now = new Date();
  const today = new Date(now.getTime() - now.getTimezoneOffset() * 60_000)
    .toISOString()
    .slice(0, 10);

  useEffect(() => {
    if (!photo) return;

    const url = URL.createObjectURL(photo);
    setPhotoPreview(url);

    return () => URL.revokeObjectURL(url);
  }, [photo]);

  useEffect(() => {
    if (formRef.current) {
      initialFormValues.current = getFormSnapshot(formRef.current);
    }
  }, []);

  function handlePhotoChange(event) {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type) || file.size > 1024 * 1024) {
      setPhotoError("Choose a JPG, PNG, or WebP file up to 1 MB.");
      return;
    }

    setPhotoError("");
    setPhoto(file);
    setIsDirty(true);
  }

  function handleSubmit(event) {
    event.preventDefault();

    const form = event.currentTarget;
    const data = new FormData(form);
    const errors = {};

    if (!String(data.get("name") ?? "").trim()) {
      errors.name = "Please enter your pet’s name.";
    }

    if (!species) {
      errors.species = "Please select a species.";
    } else if (
      species === "Other" &&
      !String(data.get("otherSpecies") ?? "").trim()
    ) {
      errors.otherSpecies = "Please enter your pet’s species.";
    }

    if (approximateAge) {
      const years = data.get("ageYears");
      const months = data.get("ageMonths");

      if (
        years === "" ||
        !Number.isSafeInteger(Number(years)) ||
        Number(years) < 0
      ) {
        errors.ageYears = "Enter the approximate age in whole years.";
      }

      if (
        months === "" ||
        !Number.isInteger(Number(months)) ||
        Number(months) < 0 ||
        Number(months) > 11
      ) {
        errors.ageMonths = "Enter a number from 0 to 11.";
      }
    } else {
      const birthDate = data.get("birthDate");

      if (!birthDate) {
        errors.birthDate =
          "Please enter a birth date or choose an approximate age.";
      } else if (birthDate > today) {
        errors.birthDate = "Birth date cannot be in the future.";
      }
    }

    const microchip = String(data.get("microchip") ?? "").trim();

    if (microchip && !/^\d{15}$/.test(microchip)) {
      errors.microchip = "Enter 15 digits or leave this field blank.";
    }

    for (const { id } of pastRecords) {
      const date = data.get(`pastDate-${id}`);
      const nextDate = data.get(`pastNextDate-${id}`);

      if (date && nextDate && nextDate < date) {
        errors[`pastNextDate-${id}`] =
          "Choose a date on or after the record date.";
      }
    }

    setFieldErrors(errors);

    const firstInvalidField = Object.keys(errors)[0];

    if (firstInvalidField) {
      const field = form.elements.namedItem(firstInvalidField);
      field?.closest("details")?.setAttribute("open", "");
      requestAnimationFrame(() => field?.focus());
      return;
    }

    setActiveAlert("save");
  }

  function errorProps(name, hintId) {
    const errorId = fieldErrors[name] ? `add-pet-error-${name}` : undefined;

    return {
      "aria-invalid": errorId ? true : undefined,
      "aria-describedby":
        [hintId, errorId].filter(Boolean).join(" ") || undefined,
    };
  }

  function showError(name) {
    return fieldErrors[name] ? (
      <span
        id={`add-pet-error-${name}`}
        className="mt-1 block text-sm font-normal text-danger"
      >
        {fieldErrors[name]}
      </span>
    ) : null;
  }

  function handleLeave(event) {
    const formChanged =
      formRef.current &&
      initialFormValues.current !== null &&
      getFormSnapshot(formRef.current) !== initialFormValues.current;

    if (!isDirty && !formChanged) return;

    event.preventDefault();
    setActiveAlert("discard");
  }

  return (
    <div className="bg-page bg-[url('/petfolio-profile-background.svg')] bg-[length:100%_100%] bg-right-bottom bg-no-repeat">
      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
        <Link to="/owner/pets" onClick={handleLeave} className={backButton}>
          <ArrowLeft size={24} aria-hidden="true" /> My Pets
        </Link>

        <h1 className="mt-3 text-3xl font-bold text-ink sm:text-4xl">
          Add pet
        </h1>

        <form
          ref={formRef}
          className={`${panelClass} mt-6`}
          onSubmit={handleSubmit}
          onChange={() => setIsDirty(true)}
          noValidate
        >
          <fieldset>
            <legend className="text-xl font-bold text-ink">Basic info</legend>

            <div className="mt-4 flex flex-wrap items-center gap-4">
              <PetAvatar pet={{ avatar: photoPreview }} />

              <div className="min-w-0">
                <p className="font-bold text-ink">Profile photo</p>
                <input
                  ref={photoInput}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handlePhotoChange}
                  hidden
                />

                <button
                  type="button"
                  onClick={() => photoInput.current.click()}
                  className={`${softButton} mt-2 min-h-11`}
                  aria-invalid={Boolean(photoError)}
                  aria-describedby={
                    photoError ? "add-photo-error" : "add-photo-help"
                  }
                >
                  Choose photo
                </button>

                <p
                  id="add-photo-help"
                  className="mt-1 break-all text-sm text-ink-soft"
                >
                  {photo ? photo.name : "JPG, PNG, or WebP up to 1 MB."}
                </p>

                {photoError && (
                  <p
                    id="add-photo-error"
                    role="alert"
                    className="mt-1 text-sm text-danger"
                  >
                    {photoError}
                  </p>
                )}
              </div>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <label className="text-sm font-bold text-ink">
                Pet name (required)
                <input
                  name="name"
                  required
                  maxLength={80}
                  {...errorProps("name")}
                  className={`${inputClass} min-h-11 text-base`}
                />
                {showError("name")}
              </label>

              <label className="text-sm font-bold text-ink">
                Species (required)
                <select
                  name="species"
                  value={species}
                  onChange={(event) => setSpecies(event.target.value)}
                  required
                  className={`${inputClass} min-h-11 text-base`}
                  {...errorProps("species")}
                >
                  <option value="" disabled>
                    Select species
                  </option>
                  <option>Cat</option>
                  <option>Dog</option>
                  <option>Bird</option>
                  <option>Other</option>
                </select>
                {showError("species")}
              </label>

              {species === "Other" && (
                <label className="text-sm font-bold text-ink">
                  Specify species (required)
                  <input
                    name="otherSpecies"
                    required
                    maxLength={80}
                    className={`${inputClass} min-h-11 text-base`}
                    {...errorProps("otherSpecies")}
                  />
                  {showError("otherSpecies")}
                </label>
              )}

              <label className="text-sm font-bold text-ink sm:col-span-2">
                Breed (optional)
                <input
                  name="breed"
                  list="add-pet-breeds"
                  maxLength={80}
                  className={`${inputClass} min-h-11 text-base`}
                />
                <datalist id="add-pet-breeds">
                  <option value="Mixed / Unknown" />
                </datalist>
              </label>

              <div className="sm:col-span-2">
                {approximateAge ? (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="text-sm font-bold text-ink">
                      Approximate age (years)
                      <input
                        name="ageYears"
                        type="number"
                        min={0}
                        step={1}
                        required
                        className={`${inputClass} min-h-11 text-base`}
                        {...errorProps("ageYears")}
                      />
                      {showError("ageYears")}
                    </label>

                    <label className="text-sm font-bold text-ink">
                      Additional months
                      <input
                        name="ageMonths"
                        type="number"
                        min={0}
                        max={11}
                        step={1}
                        required
                        className={`${inputClass} min-h-11 text-base`}
                        {...errorProps("ageMonths")}
                      />
                      {showError("ageMonths")}
                    </label>
                  </div>
                ) : (
                  <label className="block text-sm font-bold text-ink">
                    Birth date (required)
                    <input
                      name="birthDate"
                      type="date"
                      max={today}
                      required
                      className={`${inputClass} min-h-11 text-base`}
                      {...errorProps("birthDate")}
                    />
                    {showError("birthDate")}
                  </label>
                )}

                <label className="flex min-h-11 items-center gap-2 text-sm font-bold text-ink">
                  <input
                    type="checkbox"
                    name="approximateAge"
                    checked={approximateAge}
                    onChange={(event) =>
                      setApproximateAge(event.target.checked)
                    }
                    className="size-4 accent-evergreen"
                  />
                  I don’t know the exact date
                </label>
              </div>

              <label className="text-sm font-bold text-ink">
                Sex
                <select
                  name="sex"
                  defaultValue=""
                  className={`${inputClass} min-h-11 text-base`}
                >
                  <option value="">Unknown</option>
                  <option value="female">Female</option>
                  <option value="male">Male</option>
                </select>
              </label>

              <label className="text-sm font-bold text-ink">
                Neutered / Spayed
                <select
                  name="reproductiveStatus"
                  defaultValue=""
                  className={`${inputClass} min-h-11 text-base`}
                >
                  <option value="">Unknown</option>
                  <option value="altered">Yes</option>
                  <option value="intact">No</option>
                </select>
              </label>
            </div>
          </fieldset>

          <details className="mt-6 rounded-2xl border border-sage-200 bg-page">
            <summary className="cursor-pointer px-4 py-3 text-lg font-bold text-ink">
              More details
            </summary>

            <div className="grid gap-4 p-4 sm:grid-cols-2">
              {[
                ["microchip", "Microchip number"],
                ["color", "Color"],
                ["markings", "Identifying features"],
                ["preferredClinic", "Preferred vet or clinic"],
                ["bloodType", "Blood type (if known)"],
                ["foodBrand", "Food brand or prescribed diet"],
                ["dailyFood", "Daily amount"],
                ["dietNotes", "Diet notes"],
              ].map(([name, label]) => (
                <label key={name} className="text-sm font-bold text-ink">
                  {label}
                  <input
                    name={name}
                    maxLength={name === "microchip" ? 15 : 120}
                    className={`${inputClass} min-h-11 text-base`}
                    {...(name === "microchip" && {
                      inputMode: "numeric",
                      pattern: "[0-9]{15}",
                      onChange: (event) => {
                        event.currentTarget.value = event.currentTarget.value
                          .replace(/[^0-9]/g, "")
                          .slice(0, 15);
                      },
                      ...errorProps("microchip", "add-pet-microchip-help"),
                    })}
                  />

                  {name === "microchip" && (
                    <>
                      <span
                        id="add-pet-microchip-help"
                        className="mt-1 block text-sm font-normal text-ink-soft"
                      >
                        15 digits, optional.
                      </span>
                      {showError("microchip")}
                    </>
                  )}
                </label>
              ))}

              <label className="text-sm font-bold text-ink">
                Weight (kg)
                <input
                  name="weight"
                  type="number"
                  min={0}
                  step="any"
                  className={`${inputClass} min-h-11 text-base`}
                />
              </label>

              <label className="text-sm font-bold text-ink">
                Measurement date
                <input
                  name="weightDate"
                  type="date"
                  defaultValue={today}
                  max={today}
                  className={`${inputClass} min-h-11 text-base`}
                />
              </label>

              <TagField
                name="allergies"
                label="Allergies"
                tags={allergies}
                onChange={setAllergies}
              />

              <TagField
                name="medication"
                label="Medications"
                tags={medications}
                onChange={setMedications}
              />

              <label className="text-sm font-bold text-ink sm:col-span-2">
                Important notes
                <textarea
                  name="notes"
                  rows={3}
                  maxLength={1000}
                  className={`${inputClass} resize-y text-base`}
                />
              </label>
            </div>
          </details>

          <details className="mt-4 rounded-2xl border border-sage-200 bg-page">
            <summary className="cursor-pointer px-4 py-3 text-lg font-bold text-ink">
              Add past health records
            </summary>

            <div className="space-y-4 p-4">
              {pastRecords.map(({ id, category }) => (
                <div
                  key={id}
                  className="grid gap-3 rounded-xl bg-band p-4 sm:grid-cols-2"
                >
                  <label className="text-sm font-bold text-ink">
                    Record type
                    <select
                      value={category}
                      onChange={(event) => {
                        const value = event.target.value;

                        setPastRecords((records) =>
                          records.map((record) =>
                            record.id === id
                              ? { ...record, category: value }
                              : record,
                          ),
                        );
                      }}
                      className={`${inputClass} min-h-11 text-base`}
                    >
                      <option value="Vaccines">Vaccination</option>
                      <option value="Parasite control">
                        Parasite treatment
                      </option>
                      <option value="Visits">Vet visit or surgery</option>
                      <option value="Medication">Medication</option>
                      <option value="Documents">Document</option>
                    </select>
                  </label>

                  <label className="text-sm font-bold text-ink">
                    Record name
                    <input
                      name={`pastTitle-${id}`}
                      list={`past-record-names-${id}`}
                      className={`${inputClass} min-h-11 text-base`}
                    />
                    <datalist id={`past-record-names-${id}`}>
                      {category === "Vaccines" && (
                        <>
                          <option value="Rabies" />
                          <option value="Combination vaccine" />
                        </>
                      )}

                      {category === "Parasite control" && (
                        <>
                          <option value="Deworming" />
                          <option value="Flea and tick treatment" />
                        </>
                      )}
                    </datalist>
                  </label>

                  <label className="text-sm font-bold text-ink">
                    Date
                    <input
                      name={`pastDate-${id}`}
                      type="date"
                      max={today}
                      className={`${inputClass} min-h-11 text-base`}
                    />
                  </label>

                  {(category === "Vaccines" ||
                    category === "Parasite control") && (
                    <label className="text-sm font-bold text-ink">
                      Next due date (if known)
                      <input
                        name={`pastNextDate-${id}`}
                        type="date"
                        className={`${inputClass} min-h-11 text-base`}
                        {...errorProps(`pastNextDate-${id}`)}
                      />
                      {showError(`pastNextDate-${id}`)}
                    </label>
                  )}

                  {category === "Documents" && (
                    <label className="text-sm font-bold text-ink">
                      Document
                      <input
                        name={`pastFile-${id}`}
                        type="file"
                        accept="application/pdf,image/jpeg,image/png,image/webp"
                        className={`${inputClass} min-h-11 text-base`}
                      />
                    </label>
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      setPastRecords((records) =>
                        records.filter((record) => record.id !== id),
                      )
                    }
                    className={`${softButton} min-h-11 justify-self-start sm:col-span-2`}
                  >
                    Remove record
                  </button>
                </div>
              ))}

              <button
                type="button"
                onClick={() =>
                  setPastRecords((records) => [
                    ...records,
                    { id: crypto.randomUUID(), category: "Vaccines" },
                  ])
                }
                className={`${softButton} min-h-11 border border-sage-700`}
              >
                <span aria-hidden="true">+</span> Add a past record
              </button>
            </div>
          </details>

          <div className="mt-6 border-t border-sage-200 pt-5">
            <p className="mt-6 text-sm text-ink-soft">
              A QR code is created automatically. You can choose what it shows
              later.
            </p>

            <div className="sticky bottom-0 z-10 mt-4 grid grid-cols-2 gap-3 border-t border-sage-200 bg-band py-3 sm:static sm:flex sm:justify-end sm:pb-0">
              <Link
                to="/owner/pets"
                onClick={handleLeave}
                className={`${softButton} min-h-11`}
              >
                Cancel
              </Link>

              <button type="submit" className={`${primaryButton} min-h-11`}>
                Save pet
              </button>
            </div>
          </div>
        </form>

        <AlertDialog
          open={activeAlert !== null}
          variant={activeAlert === "save" ? "info" : "warning"}
          title={activeAlert === "save" ? "Save this pet?" : "Discard changes?"}
          message={
            activeAlert === "save"
              ? "Are you sure you want to save this pet profile?"
              : "If you leave, you’ll lose the information you entered."
          }
          cancelLabel="Keep editing"
          confirmLabel={activeAlert === "save" ? "Save pet" : "Discard changes"}
          onClose={() => setActiveAlert(null)}
          onConfirm={() => {
            setActiveAlert(null);
            if (activeAlert === "discard") navigate("/owner/pets");
          }}
        />
      </main>
    </div>
  );
}
