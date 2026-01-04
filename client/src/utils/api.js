import axios from "axios";
import dayjs from "dayjs";
import { toast } from "react-toastify";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:3000/api",
});

export const getAllProperties = async () => {
  try {
    const response = await api.get("/residency/allresd", {
      timeout: 10 * 1000,
    });

    // Always return an array, even if empty
    if (response.status === 200) {
      return Array.isArray(response.data) ? response.data : [];
    }
    
    if (response.status === 400 || response.status === 500) {
      // If server returns empty array, use that
      if (Array.isArray(response.data)) {
        return response.data;
      }
      throw response.data;
    }
    return response.data || [];
  } catch (error) {
    // If error response contains data that's an array, return it
    if (error.response?.data && Array.isArray(error.response.data)) {
      return error.response.data;
    }
    
    // For connection errors, return empty array instead of throwing
    if (error.message?.includes("connection") || error.code === 'ERR_NETWORK') {
      console.error("Database connection error - returning empty array:", error.message);
      return [];
    }
    
    // Log other errors but don't show toast
    console.error("Failed to fetch properties:", error.message);
    // Return empty array so UI doesn't break
    return [];
  }
};

export const getProperty = async (id) => {
  try {
    const response = await api.get(`/residency/${id}`, {
      timeout: 10 * 1000,
    });

    if (response.status === 400 || response.status === 500) {
      throw response.data;
    }
    return response.data;
  } catch (error) {
    toast.error("Something went wrong");
    throw error;
  }
};

export const createUser = async (email, token) => {
  try {
    await api.post(
      `/user/register`,
      { email },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
  } catch (error) {
    toast.error("Something went wrong, Please try again");
    throw error;
  }
};

export const bookVisit = async (date, propertyId, email, token) => {
  try {
    await api.post(
      `/user/bookVisit/${propertyId}`,
      {
        email,
        id: propertyId,
        date: dayjs(date).format("DD/MM/YYYY"),
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
  } catch (error) {
    toast.error("Something went wrong, Please try again");
    throw error;
  }
};

export const removeBooking = async (id, email, token) => {
  try {
    await api.post(
      `/user/removeBooking/${id}`,
      {
        email,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
  } catch (error) {
    toast.error("Something went wrong, Please try again");

    throw error;
  }
};

export const toFav = async (id, email, token) => {
  try {
    await api.post(
      `/user/toFav/${id}`,
      {
        email,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
  } catch (e) {
    throw e;
  }
};


export const getAllFav = async (email, token) => {
  if(!token) return [];
  try{
    const res = await api.post(
      `/user/allFav`,
      {
        email,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    return res.data["favResidenciesID"] || [];
  }catch(e)
  {
    // Silently handle errors - don't show popups
    console.log("Failed to fetch favourites:", e.message);
    return [];
  }
} 


export const getAllBookings = async (email, token) => {
  if(!token) return [];
  try {
    const res = await api.post(
      `/user/allBookings`,
      {
        email,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    return res.data["bookedVisits"] || [];
  } catch (error) {
    // Silently handle errors - don't show popups
    console.log("Failed to fetch bookings:", error.message);
    return [];
  }
}


export const createResidency = async (data) => {
  console.log("Creating residency with data:", data);
  
  try{
    const res = await api.post(
      `/residency/create`,
      {
        data
      }
    );
    return res.data;
  }catch(error)
  {
    console.error("Create residency error:", error);
    
    // Check if server is not running
    if (error.code === 'ERR_NETWORK' || error.message?.includes('Network Error') || error.message?.includes('ECONNREFUSED')) {
      throw new Error("Cannot connect to server. Please make sure the backend server is running on port 3000.");
    }
    
    // Provide helpful error messages
    if (error.response?.status === 400) {
      throw new Error(error.response?.data?.message || "Invalid property data. Please check all fields.");
    }
    
    throw new Error(error.response?.data?.message || error.message || "Failed to create property. Please try again.");
  }
}

export const deleteProperty = async (id) => {
  try {
    const response = await api.delete(`/residency/${id}`, {
      timeout: 10 * 1000,
    });

    if (response.status === 400 || response.status === 500) {
      throw response.data;
    }
    return response.data;
  } catch (error) {
    toast.error("Something went wrong while deleting property");
    throw error;
  }
};
