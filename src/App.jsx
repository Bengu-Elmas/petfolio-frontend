import { useLayoutEffect, useState } from "react";
import {
  Navigate,
  Route,
  Routes,
  useLocation,
  useMatch,
} from "react-router-dom";
import Header from "./components/Header";
import Home from "./pages/Home";
import Privacy from "./pages/Privacy";
import Terms from "./pages/Terms";
import About from "./pages/About";
import Articles from "./pages/Articles";
import PlayingWithYourPet from "./pages/articles/PlayingWithYourPet";
import CatsAndDogs from "./pages/articles/CatsAndDogs";
import HeartHealth from "./pages/articles/HeartHealth";
import PetsAndMentalHealth from "./pages/articles/PetsAndMentalHealth";
import ChoosingPetFood from "./pages/articles/ChoosingPetFood";
import PetVaccinations from "./pages/articles/PetVaccinations";
import RegularCheckups from "./pages/articles/RegularCheckups";
import CatLitter from "./pages/articles/CatLitter";
import PetShedding from "./pages/articles/PetShedding";
import CatNeutering from "./pages/articles/CatNeutering";
import AuthPage from "./pages/AuthPage";
import { panelNavigation } from "./config/panelNavigation";
import OwnerDashboard from "./pages/owner/OwnerDashboard";
import MyPets from "./pages/owner/MyPets";
import PetProfile, {
  PublicPetTag,
  PublicPetShare,
} from "./pages/owner/PetProfile";
import AddPet from "./pages/owner/AddPet";
import AlertDialog from "./components/AlertDialog";
import OwnerCalendar from "./pages/owner/OwnerCalendar";
import NearbyClinics from "./pages/owner/NearbyClinics";
import OwnerAccount from "./pages/owner/OwnerAccount";
import VetDashboard from "./pages/vet/VetDashboard";
import VetShared from "./pages/vet/VetShared";
import VetVisitRecords from "./pages/vet/VetVisitRecords";
import VetAccount from "./pages/vet/VetAccount";
import AdminUsers from "./pages/admin/AdminUsers";
import { mockAdminUsers } from "./pages/admin/mockAdminUsers";
import AdminDashboard from "./pages/admin/AdminDashboard";

function Page({ title }) {
  return (
    <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-slate-800">{title}</h1>
    </main>
  );
}

function ArticleScrollToTop() {
  const { pathname } = useLocation();

  useLayoutEffect(() => {
    if (pathname.startsWith("/articles/")) {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }, [pathname]);

  return null;
}

export default function App() {
  const [role, setRole] = useState("admin");
  const [account, setAccount] = useState({
    name: "",
    email: "",
    city: "",
    district: "",
  });
  const loginRoute = useMatch("/login");
  const signupRoute = useMatch("/signup");
  const isAuthPage = Boolean(loginRoute || signupRoute);
  const [showLogoutAlert, setShowLogoutAlert] = useState(false);
  function handleLogout() {
    setRole(null);
  }

  return (
    <>
      {!isAuthPage && (
        <Header role={role} onLogout={() => setShowLogoutAlert(true)} />
      )}
      <ArticleScrollToTop />
      <Routes>
        <Route path="/" element={<Navigate to="/home" replace />} />
        <Route path="/home" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/articles" element={<Articles />} />
        <Route
          path="/articles/playing-with-your-pet"
          element={<PlayingWithYourPet />}
        />
        <Route path="/articles/cats-and-dogs" element={<CatsAndDogs />} />
        <Route path="/articles/heart-health" element={<HeartHealth />} />
        <Route
          path="/articles/pets-and-mental-health"
          element={<PetsAndMentalHealth />}
        />
        <Route
          path="/articles/choosing-pet-food"
          element={<ChoosingPetFood />}
        />
        <Route path="/articles/vaccinations" element={<PetVaccinations />} />
        <Route
          path="/articles/regular-checkups"
          element={<RegularCheckups />}
        />
        <Route path="/articles/cat-litter" element={<CatLitter />} />
        <Route path="/articles/shedding" element={<PetShedding />} />
        <Route path="/articles/neutering" element={<CatNeutering />} />
        <Route path="/login" element={<AuthPage />} />
        <Route path="/signup" element={<AuthPage />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/terms" element={<Terms />} />

        {Object.entries(panelNavigation).flatMap(([panelRole, panel]) =>
          panel.links.map((link) => (
            <Route
              key={link.path}
              path={link.path}
              element={
                role === panelRole ? (
                  link.path === "/owner/dashboard" ? (
                    <OwnerDashboard />
                  ) : link.path === "/owner/pets" ? (
                    <MyPets />
                  ) : link.path === "/owner/calendar" ? (
                    <OwnerCalendar />
                  ) : link.path === "/owner/clinics" ? (
                    <NearbyClinics savedLocation={account} />
                  ) : link.path === "/owner/account" ? (
                    <OwnerAccount
                      account={account}
                      onSave={setAccount}
                      onLogout={handleLogout}
                    />
                  ) : link.path === "/vet/dashboard" ? (
                    <VetDashboard />
                  ) : link.path === "/vet/shared" ? (
                    <VetShared />
                  ) : link.path === "/vet/visit-records" ? (
                    <VetVisitRecords />
                  ) : link.path === "/vet/account" ? (
                    <VetAccount onLogout={handleLogout} />
                  ) : link.path === "/admin/dashboard" ? (
                    <AdminDashboard
                      users={import.meta.env.DEV ? mockAdminUsers : undefined}
                      adminName={import.meta.env.DEV ? "Zehra" : undefined}
                    />
                  ) : link.path === "/admin/users" ? (
                    <AdminUsers
                      users={import.meta.env.DEV ? mockAdminUsers : undefined}
                    />
                  ) : (
                    <Page title={link.label} />
                  )
                ) : (
                  <Navigate to={role ? "/home" : "/login"} replace />
                )
              }
            />
          )),
        )}
        <Route
          path="/vet/shared/:petId"
          element={
            role === "veterinarian" ? (
              <VetShared />
            ) : (
              <Navigate to={role ? "/home" : "/login"} replace />
            )
          }
        />
        <Route
          path="/app/pets/new"
          element={
            role === "owner" ? (
              <AddPet />
            ) : (
              <Navigate to={role ? "/home" : "/login"} replace />
            )
          }
        />
        <Route
          path="/app/pets/:petId"
          element={
            role === "owner" ? (
              <PetProfile />
            ) : (
              <Navigate to={role ? "/home" : "/login"} replace />
            )
          }
        />
        <Route path="/pet-id/:code" element={<PublicPetTag />} />
        <Route path="/share/pets/:token" element={<PublicPetShare />} />
        <Route path="*" element={<Page title="Page not found" />} />
      </Routes>
      <AlertDialog
        open={showLogoutAlert}
        variant="warning"
        title="Log out?"
        message="You’ll be signed out. Any unsaved changes will be lost."
        cancelLabel="Stay signed in"
        confirmLabel="Log out"
        onClose={() => setShowLogoutAlert(false)}
        onConfirm={() => {
          setShowLogoutAlert(false);
          handleLogout();
        }}
      />
    </>
  );
}
