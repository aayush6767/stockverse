import React from "react";
import ReactDOM from "react-dom/client";
import { ClerkProvider, useAuth } from "@clerk/react";
import App from "./App.jsx";
import "./index.css";
import { setApiTokenGetter } from "./services/api";
import { hasClerkKey } from "./context/AuthContext";

const ClerkApiTokenBridge = ({ children }) => {
  const { getToken, isLoaded } = useAuth();

  React.useEffect(() => {
    if (!isLoaded) return;
    setApiTokenGetter(async () => getToken());
  }, [getToken, isLoaded]);

  return children;
};

const publishableKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    {hasClerkKey ? (
      <ClerkProvider publishableKey={publishableKey} afterSignOutUrl="/">
        <ClerkApiTokenBridge>
          <App />
        </ClerkApiTokenBridge>
      </ClerkProvider>
    ) : (
      <App />
    )}
  </React.StrictMode>
);
