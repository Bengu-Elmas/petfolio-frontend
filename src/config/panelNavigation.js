export const panelNavigation = {
  owner: {
    label: "Pet Owner Panel",
    links: [
      {
        label: "Dashboard",
        path: "/owner/dashboard",
        icon: "/dashboard.svg",
      },
      {
        label: "My Pets",
        path: "/owner/pets",
        icon: "/paw.svg",
      },
      {
        label: "Calendar",
        path: "/owner/calendar",
        icon: "/calendar.svg",
      },
      {
        label: "Nearby Clinics",
        path: "/owner/clinics",
        icon: "/nearby_clinics.svg",
      },
      {
        label: "Account",
        path: "/owner/account",
        icon: "/account.svg",
      },
    ],
  },

  veterinarian: {
    label: "Veterinary Panel",
    links: [
      {
        label: "Dashboard",
        path: "/vet/dashboard",
        icon: "/dashboard.svg",
      },
      {
        label: "Shared Records",
        path: "/vet/shared-records",
        icon: "/shared_records.svg",
      },
      {
        label: "Visit Records",
        path: "/vet/visit-records",
        icon: "/visit_records.svg",
      },
      {
        label: "Account",
        path: "/vet/account",
        icon: "/account.svg",
      },
    ],
  },

  admin: {
    label: "Admin Panel",
    links: [
      {
        label: "Dashboard",
        path: "/admin/dashboard",
        icon: "/dashboard.svg",
      },
      {
        label: "Users",
        path: "/admin/users",
        icon: "/users.svg",
      },
      {
        label: "Vets & Clinics",
        path: "/admin/clinics",
        icon: "/veterinarians_n_clinics.svg",
      },
      {
        label: "System Settings",
        path: "/admin/settings",
        icon: "/settings.svg",
      },
      {
        label: "Account",
        path: "/admin/account",
        icon: "/account.svg",
      },
    ],
  },
};
