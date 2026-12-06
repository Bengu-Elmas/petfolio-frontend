import { useState } from "react";
import { Plus } from "lucide-react";
import { Link } from "react-router-dom";
import PetSelector from "../../components/dashboard/PetSelector";
import { mockUser, mockPets } from "../../data/mockDashboardData";
import ComingUp from "../../components/dashboard/ComingUp";
import QuickActions from "../../components/dashboard/QuickActions";
import ActiveShares from "../../components/dashboard/ActiveShares";
import { mockHealthEvents } from "../../data/mockDashboardData";
import AlertDialog from "../../components/AlertDialog";

export default function OwnerDashboard() {
  const [selectedPetId, setSelectedPetId] = useState(mockPets[0]?.id ?? null);
  const selectedPet = mockPets.find((pet) => pet.id === selectedPetId);
  const [pendingRevoke, setPendingRevoke] = useState(null);

  const selectedPetEvents = mockHealthEvents.filter(
    (event) => event.petId === selectedPetId,
  );

  const [shares, setShares] = useState(() => [
    {
      id: "demo-luna",
      petName: "Luna",
      recordLabel: "Vaccination records",
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    },
  ]);

  function handleRevokeShare(shareId) {
    setShares((currentShares) =>
      currentShares.filter((share) => share.id !== shareId),
    );
  }

  return (
    <main
      className="mx-auto max-w-7xl px-4 py-8
      sm:px-6 sm:py-12 lg:px-8 lg:py-16"
    >
      <section aria-labelledby="dashboard-heading">
        <h1
          id="dashboard-heading"
          className="flex flex-wrap items-center gap-3 text-3xl font-bold
      tracking-tight text-ink sm:text-4xl lg:text-5xl"
        >
          Hello, {mockUser.name}!
          <span
            aria-hidden="true"
            className="size-8 shrink-0 bg-sage-700 sm:size-10 lg:size-12"
            style={{
              mask: "url(/paw.svg) center / contain no-repeat",
              WebkitMask: "url(/paw.svg) center / contain no-repeat",
            }}
          />
        </h1>

        <p className="mt-3 text-base text-ink-soft sm:text-lg">
          Let's see what's coming up for your little companions.
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <div className="min-w-0 max-w-full">
            <PetSelector
              pets={mockPets}
              selectedPetId={selectedPetId}
              onSelect={setSelectedPetId}
            />
          </div>

          <Link
            to="/owner/pets"
            className="inline-flex min-h-12 shrink-0 items-center justify-center
  gap-2 rounded-full border border-dashed border-sage-700
  bg-sage-200 px-6 py-3 text-base font-bold text-sage-800
  hover:bg-sage-300 focus-visible:outline-2
  focus-visible:outline-offset-2 focus-visible:outline-sage-700
  motion-safe:transition-colors motion-safe:duration-200"
          >
            <Plus size={22} aria-hidden="true" />
            Add pet
          </Link>
        </div>
      </section>

      <div
        className="mt-8 grid items-stretch gap-6
        lg:mt-10
        lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]"
      >
        <ComingUp pet={selectedPet} events={selectedPetEvents} />
        <QuickActions />
      </div>

      <div className="mt-6 empty:hidden">
        <ActiveShares shares={shares} onRevoke={setPendingRevoke} />
      </div>
      <AlertDialog
        open={pendingRevoke !== null}
        variant="warning"
        title="Revoke access?"
        message="Anyone using this shared link will lose access to the records."
        cancelLabel="Keep sharing"
        confirmLabel="Revoke access"
        onClose={() => setPendingRevoke(null)}
        onConfirm={() => {
          if (pendingRevoke === null) return;

          handleRevokeShare(pendingRevoke);
          setPendingRevoke(null);
        }}
      />
    </main>
  );
}
