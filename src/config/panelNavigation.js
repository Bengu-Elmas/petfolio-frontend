export const panelNavigation = {
  owner: {
    label: "Pet Owner Panel",
    links: [
      { label: "Dashboard", path: "/owner/dashboard" },
      { label: "My Pets", path: "/owner/pets" },
      { label: "Calendar", path: "/owner/calendar" },
      { label: "Nearby Clinics", path: "/owner/clinics" },
      { label: "Account", path: "/owner/account" },
    ],
  },

  veterinarian: {
    label: "Veterinary Panel",
    links: [
      { label: "Dashboard", path: "/vet/dashboard" },
      { label: "Shared Records", path: "/vet/shared-records" },
      { label: "Visit Records", path: "/vet/visit-records" },
      { label: "Account", path: "/vet/account" },
    ],
  },

  admin: {
    label: "Admin Panel",
    links: [
      { label: "Dashboard", path: "/admin/dashboard" },
      { label: "Users", path: "/admin/users" },
      { label: "Veterinarians & Clinics", path: "/admin/clinics" },
      { label: "System Settings", path: "/admin/settings" },
      { label: "Account", path: "/admin/account" },
    ],
  },
};
