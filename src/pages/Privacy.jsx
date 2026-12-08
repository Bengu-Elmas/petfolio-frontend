import LegalPage from "../components/LegalPage";

const sections = [
  {
    id: "scope",
    heading: "Scope of this notice",
    body: (
      <>
        <p>PetFolio is a university project for organising pet records and managing access to them. This notice explains what the current browser preview uses and what information the account and record features are designed to handle.</p>
        <p>The preview is for testing with example information. Account registration and sign-in are not connected to an account service in this version.</p>
      </>
    ),
  },
  {
    id: "information",
    heading: "Information entered in PetFolio",
    body: (
      <ul>
        <li><strong>Accounts and preferences.</strong> Name, email or work email, account role, city and district at registration, and a password in the sign-in or registration form. Depending on the role, profile settings can also include an optional phone number, preferred clinic, emergency contact name and phone, and reminder or notification preferences.</li>
        <li><strong>Veterinary and clinic details.</strong> Clinic name and location, professional registration number if provided, professional title, display name and optional specialty. The administration interface can also use account and approval status, clinic assignments, clinic requests and relevant dates.</li>
        <li><strong>Pets and care.</strong> Pet name, species, breed, birth date or estimated age, sex, reproductive status and optional photo. Owners may also enter identifying features, microchip number, weight, diet, allergies, medications, visit and vaccination history, care notes and supporting files.</li>
        <li><strong>Sharing choices.</strong> The records selected for a share, the link’s expiration, changes to access and the fields the owner chooses to show on a QR tag.</li>
      </ul>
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
    id: "sharing",
    heading: "Shared records and public QR tags",
    body: (
      <>
        <p>When you generate a record-sharing link, it includes the records and details you select. Treat the link as sensitive. A recipient may be able to forward it or keep a copy of what they have already seen. Links created in PetFolio can have a duration of up to 48 hours. You can stop a share before it expires.</p>
        <p>A QR tag is designed for public viewing and shows the Pet ID. Depending on what you enable or write, it may also show the pet’s name, a contact phone number, an address, a microchip number, identifying features or an owner’s note. Check the preview before printing or sharing the tag. Only show contact details you are authorised to publish.</p>
        <p>The veterinary interface is designed to give approved veterinarians access to records shared with them. The admin interface is for account, clinic and verification management.</p>
      </>
    ),
  },
  {
    id: "storage",
    heading: "Browser storage and retention",
    body: (
      <>
        <p>The current preview can keep pet profiles, health entries, tag settings and generated shares in this browser’s local site storage. Those records are browser-specific. Clearing site data removes the locally stored copies and may make links created in this preview unavailable. This can also affect your ability to recover the records.</p>
        <p>A share’s access expiry controls how long it can be opened. It does not set a retention period for the underlying record or copies already made by recipients. Server retention and deletion procedures will be documented before a hosted service accepts real account and pet data.</p>
      </>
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
];

export default function Privacy() {
  return (
    <LegalPage title="Privacy Policy"
      introduction="How information is entered, used and shared in the PetFolio project preview."
      sections={sections} related={{ to: "/terms", label: "Terms of Use" }} />
  );
}
