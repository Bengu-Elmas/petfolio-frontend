# PetFolio Frontend

PetFolio is a university design project that helps pet owners organise care information and share selected records with veterinarians. This repository contains the React interface for pet owners, veterinarians, and administrators.

## Contents

- [User roles and features](#user-roles-and-features)
- [Technology stack](#technology-stack)
- [Getting started](#getting-started)
- [Application routes](#application-routes)
- [Project structure](#project-structure)
- [Data, access, and backend integration](#data-access-and-backend-integration)
- [Artwork and copyright](#artwork-and-copyright)

## User roles and features

### Pet owners

- **Dashboard** brings together pet profiles, upcoming care, and shortcuts to common tasks.
- **My Pets** provides access to pet profiles, health histories, QR tags, and record sharing. The new pet form includes input validation for pet details and optional care information.
- **Calendar** shows care and follow-up dates available in the browser’s saved records.
- **Nearby Clinics** opens Google Maps searches using the selected city, district, or preferred clinic.
- **Account** includes contact details, location, emergency contact information, and reminder preferences.

### Veterinarians

- **Dashboard** provides an overview of shared records and visits.
- **Shared Records** shows which records have been shared and whether access is still active.
- **Visit Records** provides a visit list and forms for adding, editing, or deleting entries.
- **Account** displays professional details, clinic assignment, verification status, and notification preferences.

### Administrators

- **Dashboard** shows counts for users, pet owners, veterinarians, and clinics, along with recent sign-ups and items awaiting review.
- **Users** supports search, role and status filters, column sorting, pagination, and an account detail panel.
- **Vets & Clinics** provides workflows for veterinarian approvals, clinic assignments, clinic management, and clinic requests. Dashboard links can open the relevant section or record.
- **Account** uses the shared profile and security components and includes administrator notification preferences.

## Technology stack

| Technology                    | Usage                                                  |
| ----------------------------- | ------------------------------------------------------ |
| React 19, JavaScript, and JSX | Screens, forms, and interface state                    |
| Vite 8                        | Development server and production builds               |
| React Router 7                | Application routes and role-based navigation           |
| Tailwind CSS 4                | Design tokens and responsive layouts                   |
| Lucide React and Motion       | Icons and interface animations                         |
| qrcode and jsPDF              | QR code generation and PDF export for selected records |
| ESLint                        | JavaScript and React Hooks checks                      |

## Getting started

Use Node.js 22.13 or later in the 22.x series, or Node.js 24.x, with npm.

```bash
git clone https://github.com/Bengu-Elmas/petfolio-frontend.git
cd petfolio-frontend
npm ci
npm run dev
```

Open the address printed by Vite, typically [http://localhost:5173](http://localhost:5173). The current frontend preview runs without an API key or environment variables.

### Preview a role locally

The login and registration forms are still waiting for an authentication service. To open a panel during development, set the initial role in `src/App.jsx`:

```jsx
const [role, setRole] = useState(import.meta.env.DEV ? "owner" : null);
```

Choose `"owner"`, `"veterinarian"`, or `"admin"`, then open that role’s dashboard route below. The production build starts without a role. A connected authentication service will supply the signed-in user’s role.

### Commands

| Command           | Description                                |
| ----------------- | ------------------------------------------ |
| `npm run dev`     | Starts the development server              |
| `npm run build`   | Writes a production build to `dist/`       |
| `npm run preview` | Serves the latest production build locally |
| `npm run lint`    | Runs ESLint across the frontend            |

## Application routes

| Area                         | Routes                                                                                      |
| ---------------------------- | ------------------------------------------------------------------------------------------- |
| Public pages                 | `/home`, `/about`, `/articles`, `/privacy`, `/terms`                                        |
| Login and registration       | `/login`, `/signup`                                                                         |
| Pet owner panel              | `/owner/dashboard`, `/owner/pets`, `/owner/calendar`, `/owner/clinics`, `/owner/account`    |
| Pet creation and profile     | `/app/pets/new`, `/app/pets/:petId`                                                         |
| Veterinary panel             | `/vet/dashboard`, `/vet/shared`, `/vet/shared/:petId`, `/vet/visit-records`, `/vet/account` |
| Admin panel                  | `/admin/dashboard`, `/admin/users`, `/admin/clinics`, `/admin/account`                      |
| Public QR and record sharing | `/pet-id/:code`, `/share/pets/:token`                                                       |

The menu reserves `/admin/settings` for System Settings, whose scope is still under review. For static deployments, configure the host to serve `index.html` for client-side routes so direct links and page refreshes work.

## Project structure

```text
public/                       Logos, icons, and backgrounds
src/
  App.jsx                     Application routes and panel access
  main.jsx                    Router setup and footer selection
  index.css                   Tailwind configuration and colour tokens
  components/                 Shared navigation, account fields, and dialogs
    dashboard/                Pet owner dashboard components
  config/
    panelNavigation.js        Panel navigation by role
  pages/
    admin/                    Admin pages and shared list components
    owner/                    Owner pages, pet records, and sharing
    vet/                      Veterinary pages and visit records
    articles/                 Pet care and educational articles
    AuthPage.jsx              Login and registration forms
    Privacy.jsx               Draft Privacy Policy
    Terms.jsx                 Draft Terms of Use
```

`AlertDialog.jsx` provides confirmation, error, and success dialogs. `AccountField.jsx` and `AccountSecurity.jsx` share profile fields and security forms across roles. `AdminUI.jsx` provides the common table, status badge, filter, and detail panel components used in the admin screens.

## Data, access, and backend integration

- Lists start empty until data is supplied. The project ships without seeded sample accounts, pets, or visits.
- The owner preview uses browser storage for certain existing pet profiles, edits, QR settings, and shares. The new pet form’s save action and cross-device synchronisation still need backend integration. Records saved only in one browser are available only in that browser.
- The public QR tag displays the Pet ID. Optional details such as the pet’s name and contact information are managed through tag settings. Health records are shared separately, using the records selected by the owner. A share link can be issued for up to **48 hours**.
- Veterinary and admin screens receive data and action handlers through component props. Veterinary record screens accept `data`, `onSave`, and `onDelete`. Clinic management accepts `onAction`. The interface shows success after the supplied action completes.
- Authentication, session management, persistent records, email delivery, and clinic approvals require backend integration. Before deployment with real user data, the backend must verify the user’s role, record ownership, share scope, and expiration.
- The Privacy Policy and Terms of Use are drafts for the project preview. Before publication, the team needs to confirm the data controller, the contact channel for rights requests, and the actual data-processing arrangements.

## Artwork and copyright

Most of the images and icons used in PetFolio are original illustrations drawn by **Bengü Elmas**. The copyright in that original artwork belongs to **Bengü Elmas**.

**Original PetFolio artwork © 2026 Bengü Elmas. All rights reserved.**

Third-party assets, fonts, and libraries remain subject to their respective licenses.
