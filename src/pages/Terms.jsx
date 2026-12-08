import LegalPage, { LegalCallout } from "../components/LegalPage";

const sections = [
  {
    id: "the-project",
    heading: "About PetFolio",
    body: (
      <p>PetFolio is a university project for organising pet profiles, care reminders and health records. In the current project preview, account and veterinary workflows are being tested. Use sample records and keep your original documents outside the preview.</p>
    ),
  },
  {
    id: "accounts",
    heading: "Accounts and responsibilities",
    body: (
      <>
        <p>Use your own account and provide accurate information when an account service is available. Keep your sign-in details private. If you notice unauthorised access or information entered under your name that you did not provide, report it through the support channel when available.</p>
      </>
    ),
  },
  {
    id: "veterinary-accounts",
    heading: "Veterinary accounts and verification",
    body: (
      <>
        <p>Veterinary accounts are for veterinary professionals. Use your own professional details and keep your clinic information accurate. The veterinary workflow requires approval before access to shared records.</p>
        <p>Access records only for the care purpose for which they were shared. Obtain the owner’s permission before copying or forwarding them.</p>
      </>
    ),
  },
  {
    id: "visit-records",
    heading: "Records veterinarians add",
    body: (
      <>
        <p>Veterinarians are responsible for the accuracy of their entries. The visit form shows the name and clinic recorded as the author.</p>
        <p>New entries can be added only while the share is active. When an owner stops the share or it expires, access ends.</p>
      </>
    ),
  },
  {
    id: "your-records",
    heading: "Records you add",
    body: (
      <p>Keep information accurate and up to date. Upload photos or documents only when you have permission. Tell any emergency contacts how you plan to use their details and share only what is needed.</p>
    ),
  },
  {
    id: "sharing",
    heading: "Sharing and QR tags",
    body: (
      <>
        <p>Review who can see your records before sharing them. Send links only to intended recipients and stop access when it is no longer needed. A recipient may keep a copy you cannot withdraw through PetFolio.</p>
        <LegalCallout><strong>Check what your QR tag shows before printing it.</strong> Anyone who scans the tag can see the fields you made public.</LegalCallout>
      </>
    ),
  },
  {
    id: "health-information",
    heading: "Veterinary care",
    body: (
      <>
        <p>PetFolio helps you keep records and follow up on care. Articles, reminders and records cannot replace veterinary advice, diagnosis or treatment. Confirm care decisions, appointment dates and prescriptions with your veterinarian.</p>
        <LegalCallout warning><strong>In an emergency, contact a veterinarian or an emergency clinic directly.</strong></LegalCallout>
      </>
    ),
  },
  {
    id: "acceptable-use",
    heading: "Acceptable use",
    body: (
      <ul>
        <li>Respect other people’s privacy and use only the accounts, records and links you are authorised to access.</li>
        <li>Do not impersonate an owner or veterinarian, submit fraudulent records or use the platform to harass others.</li>
        <li>Do not distribute malware, interfere with the service or attempt to bypass access controls or sharing restrictions.</li>
      </ul>
    ),
  },
  {
    id: "artwork",
    heading: "Artwork and ownership",
    body: <p>Original PetFolio illustrations and icons drawn by Bengü Elmas are her copyrighted artwork. Ask for permission before reusing or redistributing them.</p>,
  },
  {
    id: "availability",
    heading: "Availability and external services",
    body: (
      <>
        <p>Preview features can change or be temporarily unavailable. Data stored by the preview can be lost if the browser clears its site data. Check important records and reminders independently.</p>
        <p>Nearby Clinics opens an external map service. Confirm clinic hours, availability and location with the clinic before visiting. External sites have their own terms and privacy policies.</p>
      </>
    ),
  },
  {
    id: "changes",
    heading: "Changes to these terms",
    body: <p>These terms may change as PetFolio develops. The last updated date at the top identifies the current version.</p>,
  },
];

export default function Terms() {
  return (
    <LegalPage title="Terms of Use"
      introduction="How to use the PetFolio project preview and handle the records you add or receive."
      sections={sections} related={{ to: "/privacy", label: "Privacy Policy" }} />
  );
}
