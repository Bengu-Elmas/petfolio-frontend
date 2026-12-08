import LegalPage, { LegalCallout, LegalTable } from "../components/LegalPage";

const sections = [
  {
    id: "scope",
    heading: "Scope of this notice",
    body: (
      <>
        <p>PetFolio is a university project for organising pet records and managing access to them. This notice explains what the current browser preview uses and what information the account and record features are designed to handle.</p>
        <p>The preview is for testing with example information. Please do not enter real personal information or real health records. Account registration and sign-in are not connected to an account service in this version.</p>
      </>
    ),
  },
  {
    id: "information",
    heading: "Information entered in PetFolio",
    body: (
      <>
        <p>What you enter depends on your role and the features you use.</p>
        <LegalTable
          caption="Information entered by feature and how it is used"
          columns={["Type", "What may be entered", "Used for"]}
          rows={[
            ["Accounts and preferences", "Name, email or work email, role, city, district and password. Optional fields include a phone number, preferred clinic, emergency contact and notification preferences.", "Signing in, nearby clinics and reminders"],
            ["Veterinary and clinic details", "Clinic and location, professional registration number if supplied, title, display name, specialty, approval status and clinic assignments or requests.", "Verification and clinic assignment"],
            ["Pets and care", "Name, species, breed, birth date or estimated age, sex, reproductive status, photo, identifying features, microchip number, weight, diet, allergies, medication, care history, notes and supporting files.", "Pet profiles and the care timeline"],
            ["Visit records", "Date, type, title, note and next due date entered by a veterinarian with active access.", "The pet’s care history"],
            ["Sharing choices", "Selected records, expiry, changes to access and fields the owner enables on the QR tag.", "Controlling who can see each record"],
          ]}
        />
      </>
    ),
  },
  {
    id: "purposes",
    heading: "Why this information is used",
    body: (
      <p>PetFolio’s features use the information entered to organise pet profiles and care timelines, show upcoming care, identify pets through QR tags and let owners control record sharing. Account tools are designed to manage access, process veterinarian approvals and clinic assignments, and deliver requested account messages or reminders when those services are connected.</p>
    ),
  },
  {
    id: "access",
    heading: "Who can see what",
    body: (
      <>
        <p>The table describes how access is designed to work when account services are connected.</p>
        <LegalTable
          caption="Access by role"
          columns={["Information", "Pet owner", "Veterinarian", "Admin", "Anyone with the QR"]}
          rows={[
            ["Own account details", "Yes", "Yes", "Yes", "No"],
            ["Pet health records", "Own pets", "Only records shared by the owner, until access ends", "No", "No"],
            ["Pet name and QR contact details", "Own pets", "Only if shared", "No access through pet records", "Only fields the owner enabled"],
            ["Accounts, clinics and approvals", "No", "Own profile", "Yes", "No"],
          ]}
        />
      </>
    ),
  },
  {
    id: "sharing",
    heading: "Shared records and public QR tags",
    body: (
      <>
        <p>A sharing link includes the records and details you select. Links default to 24 hours and can last up to 48 hours. You can stop a share before it expires. Once it ends, the veterinarian can no longer use that share to view records or add new ones.</p>
        <LegalCallout warning>
          <strong>Treat sharing links as sensitive.</strong> A recipient may forward a link or keep a copy of what they have already seen.
        </LegalCallout>
        <p>A public QR tag shows the Pet ID. Depending on your settings, it can also show the pet’s name, a phone number, an address, a microchip number, identifying features or a note. Pet health records are shared separately.</p>
        <LegalCallout>
          <strong>Check the QR preview before printing or sharing the tag.</strong> Only show contact details you are authorised to publish.
        </LegalCallout>
      </>
    ),
  },
  {
    id: "retention",
    heading: "Retention and deletion",
    body: (
      <p>A share’s expiry controls how long it can be opened. The underlying record and any copies already made by recipients may remain after access ends. Server retention and deletion procedures will be documented before a hosted service accepts real account and pet data.</p>
    ),
  },
  {
    id: "storage",
    heading: "Browser storage",
    body: (
      <p>The preview can keep pet profiles, health entries, tag settings and generated shares in this browser’s local site storage. Clearing site data removes those local copies and may make links created in the preview unavailable.</p>
    ),
  },
  {
    id: "external-services",
    heading: "External services",
    body: (
      <>
        <p>Nearby Clinics opens Google Maps when you choose a search action. Google receives that search, which can include the city, district or clinic name you submitted. The nearby search opens Google Maps, where location use is governed by your device settings and Google’s service.</p>
        <p>The site loads fonts from Google Fonts. Your browser connects to Google to request those fonts. See <a href="https://policies.google.com/privacy">Google’s Privacy Policy</a> for how Google handles information in its services.</p>
      </>
    ),
  },
  {
    id: "rights",
    heading: "Privacy rights and contact",
    body: (
      <>
        <p>Where Türkiye’s Personal Data Protection Law No. 6698 applies, Article 11 gives you rights that include asking whether your personal data is processed and why, requesting information about recipients, seeking correction or deletion when applicable, asking recipients to be told about corrections or deletions, objecting to adverse results produced solely by automated analysis, and seeking compensation for unlawful processing.</p>
        <p>The data controller’s identity, request channel, lawful bases, hosting arrangements, recipients and any international transfers will be set out in the launch notice once the deployment is confirmed. See the <a href="https://www.kvkk.gov.tr/Icerik/2036/Ilgili-Kisinin-Haklari">Turkish Personal Data Protection Authority’s guide to data subject rights</a> for more information.</p>
      </>
    ),
  },
  {
    id: "changes",
    heading: "Changes to this notice",
    body: <p>This notice may change as PetFolio develops. The last updated date at the top identifies the current version.</p>,
  },
];

export default function Privacy() {
  return (
    <LegalPage title="Privacy Policy"
      introduction="How information is entered, used and shared in the PetFolio project preview."
      sections={sections} related={{ to: "/terms", label: "Terms of Use" }} />
  );
}
