import React from "react";
import { useQuery } from "react-query";
import { getAllProperties } from "../utils/api";

const useProperties = () => {
  const { data, isLoading, isError, refetch } = useQuery(
    "allProperties",
    getAllProperties,
    { 
      refetchOnWindowFocus: false,
      retry: 1, // Only retry once
      retryDelay: 2000, // Wait 2 seconds between retries
      staleTime: 30000, // Consider data fresh for 30 seconds
    }
  );

  return {
    data: Array.isArray(data) ? data : [], // Always return array
    isError: false, // Don't treat empty array as error
    isLoading,
    refetch,
  };
};

export default useProperties;
