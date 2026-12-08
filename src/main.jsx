import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, RouterProvider, useLocation, useMatch } from "react-router-dom";
import App from "./App.jsx";
import Footer from "./components/Footer.jsx";
import "./index.css";

export function SiteFooter() {
  const loginRoute = useMatch("/login");
  const signupRoute = useMatch("/signup");

  const { pathname } = useLocation();

  if (loginRoute || signupRoute) return null;

  const isPanelPage = /^\/(owner|vet|admin|app)(\/|$)/.test(pathname);
  return <Footer compact={isPanelPage} />;
}

const router = createBrowserRouter([
  {
    path: "*",
    element: (
      <div className="flex min-h-screen flex-col">
        <div className="flex-1">
          <App />
        </div>
        <SiteFooter />
      </div>
    ),
  },
]);

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
