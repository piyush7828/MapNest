import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import App from "./App";
import { Auth0Provider } from "@auth0/auth0-react";

// CRITICAL FIX: Hardcode redirect URI to frontend port (5173)
// DO NOT use port 3000 (backend) - Auth0 must redirect to frontend!
const REDIRECT_URI = "http://localhost:5173";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Auth0Provider
     domain={import.meta.env.VITE_AUTH0_DOMAIN || "mapnest.us.auth0.com"}
     clientId={import.meta.env.VITE_AUTH0_CLIENT_ID || "fRkAA3JHm2LNbpsgoF7QxuTFW90dKrza"}
     authorizationParams={{
      redirect_uri: REDIRECT_URI
     }}
     audience={import.meta.env.VITE_AUTH0_AUDIENCE || "http://localhost:8000"}
     scope="openid profile email"
     useRefreshTokens={false}
     cacheLocation="localstorage"
    >
      <App />
    </Auth0Provider>
  </React.StrictMode>
);
