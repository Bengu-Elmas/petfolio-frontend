import LegalPage from "../components/LegalPage";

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
        <p>Veterinary accounts are intended for veterinary professionals. Use your own professional details and access only the records you have been authorised to view. Record access is for the care purpose for which it was shared.</p>
      </>
    ),
  },
  {
    id: "your-records",
    heading: "Records you add",
    body: (
      <>
        <p>Keep information you enter as accurate and current as you can. Upload or share documents and photos only when you have permission. If you enter an emergency contact or anyone else’s details, tell them how you intend to use them and share only what is needed.</p>
        <p>Review who can see a record before sharing. Send sharing links only to intended recipients, stop shares when access is no longer needed and check the fields exposed on a QR tag before printing or displaying it. A recipient may retain a copy that you cannot withdraw through PetFolio.</p>
      </>
    ),
  },
  {
    id: "health-information",
    heading: "Veterinary care",
    body: (
      <p>PetFolio helps you keep records and follow up on care. Articles, dates, reminders and records in the app do not replace veterinary advice, diagnosis or treatment. Confirm care decisions, appointment dates and prescriptions directly with your veterinarian. In an emergency, contact a veterinarian or emergency clinic directly.</p>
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
    id: "availability",
    heading: "Availability and external services",
    body: (
      <>
        <p>Preview features can change or be temporarily unavailable. Data stored by the preview can be lost if the browser clears its site data. Check important records and reminders independently.</p>
        <p>Nearby Clinics opens an external map service. Confirm clinic hours, availability and location with the clinic before visiting. External sites have their own terms and privacy policies.</p>
      </>
    ),
  },
];

export default function Terms() {
  return (
    <LegalPage title="Terms of Use"
      introduction="How to use the PetFolio project preview and handle the records you add or receive."
      sections={sections} related={{ to: "/privacy", label: "Privacy Policy" }} />
  );
}
