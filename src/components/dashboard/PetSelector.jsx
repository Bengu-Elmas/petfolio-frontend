import { Cat, Dog, Check } from "lucide-react";

export default function PetSelector({ pets, selectedPetId, onSelect }) {
  return (
    <div
      role="group"
      aria-label="Select your pet"
      className="flex flex-wrap items-center gap-3"
    >
      {pets.map((pet) => {
        const isSelected = selectedPetId === pet.id;
        const PetIcon = pet.species === "Cat" ? Cat : Dog;

        return (
          <button
            key={pet.id}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onSelect(pet.id)}
            className={`flex min-h-12 cursor-pointer
              items-center gap-3 rounded-full border
              px-3 py-2 pr-5 font-bold
              motion-safe:transition-colors
              motion-safe:duration-200
              ${
                isSelected
                  ? "border-evergreen bg-evergreen text-page"
                  : "border-sage-200 bg-band text-ink hover:bg-sage-100"
              }`}
          >
            <span
              className="grid size-10 shrink-0
              place-items-center overflow-hidden
              rounded-full bg-hero-card text-sage-700"
            >
              {pet.avatar ? (
                <img
                  src={pet.avatar}
                  alt=""
                  className="size-full object-cover"
                />
              ) : (
                <PetIcon size={23} aria-hidden="true" />
              )}
            </span>

            <span>{pet.name}</span>

            {isSelected && <Check size={18} aria-hidden="true" />}
          </button>
        );
      })}
    </div>
  );
}
