import React, { useContext, useEffect } from "react";
import Header from "../Header/Header";
import Footer from "../Footer/Footer";
import { Outlet } from "react-router-dom";
import { useAuth0 } from "@auth0/auth0-react";
import UserDetailContext from "../../context/UserDetailContext";
import { useMutation } from "react-query";
import { createUser } from "../../utils/api";
import useFavourites from "../../hooks/useFavourites";
import useBookings from "../../hooks/useBookings";

const Layout = () => {

  useFavourites()
  useBookings()

  const { isAuthenticated, user, getAccessTokenWithPopup, getAccessTokenSilently } = useAuth0();
  const { setUserDetails } = useContext(UserDetailContext);

  const { mutate } = useMutation({
    mutationKey: [user?.email],
    mutationFn: (token) => createUser(user?.email, token),
  });

  useEffect(() => {
    const getTokenAndRegsiter = async () => {
      if (!isAuthenticated || !user) return;
      
      try {
        // Try to get token silently first
        let token;
        try {
          // First try without audience (basic Auth0 token)
          token = await getAccessTokenSilently({
            authorizationParams: {
              scope: "openid profile email",
            },
          });
        } catch (silentError) {
          // If that fails, try with audience
          try {
            const audience = import.meta.env.VITE_AUTH0_AUDIENCE || "http://localhost:8000";
            token = await getAccessTokenSilently({
              authorizationParams: {
                audience: audience,
                scope: "openid profile email",
              },
            });
          } catch (audienceError) {
            // If audience fails, don't automatically show popup
            // User is already logged in, just get token if available
            console.log("Silent token fetch failed, will try on next interaction:", audienceError);
            return;
          }
        }
        localStorage.setItem("access_token", token);
        setUserDetails((prev) => ({ ...prev, token: token }));
        mutate(token);
      } catch (error) {
        console.error("Error getting access token:", error);
      }
    };

    isAuthenticated && user && getTokenAndRegsiter();
  }, [isAuthenticated, user, getAccessTokenSilently, mutate, setUserDetails]);

  return (
    <>
      <div style={{ background: "var(--black)", overflow: "hidden" }}>
        <Header />
        <Outlet />
      </div>
      <Footer />
    </>
  );
};

export default Layout;
