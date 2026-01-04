import React, { useContext, useEffect, useRef } from "react";
import UserDetailContext from "../context/UserDetailContext";
import { useQuery } from "react-query";
import { useAuth0 } from "@auth0/auth0-react";
import { getAllBookings } from "../utils/api";

const useBookings = () => {
  const { userDetails, setUserDetails } = useContext(UserDetailContext);
  const queryRef = useRef();
  const { user, isAuthenticated } = useAuth0();

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["allBookings", user?.email],
    queryFn: () => getAllBookings(user?.email, userDetails?.token),
    onSuccess: (data) => {
      if (data) {
        setUserDetails((prev) => ({ ...prev, bookings: data }));
      }
    },
    onError: (error) => {
      // Silently handle errors - don't show popups
      console.log("Failed to fetch bookings:", error.message);
    },
    enabled: isAuthenticated && !!user && !!userDetails?.token,
    staleTime: 30000,
    retry: false, // Don't retry on error to avoid multiple popups
    refetchOnWindowFocus: false, // Don't refetch on window focus
  });

  queryRef.current = refetch;

  useEffect(() => {
    // Only refetch if user is authenticated and token exists
    if (isAuthenticated && user && userDetails?.token && queryRef.current) {
      queryRef.current();
    }
  }, [userDetails?.token, isAuthenticated, user]);

  return { data, isError, isLoading, refetch };
};

export default useBookings;
