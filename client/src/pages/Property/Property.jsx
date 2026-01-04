import React, { useContext, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "react-query";
import { useLocation, useNavigate } from "react-router-dom";
import { getProperty, removeBooking, deleteProperty } from "../../utils/api";
import { PuffLoader } from "react-spinners";
import "./Property.css";

import { FaShower } from "react-icons/fa";
import { AiTwotoneCar } from "react-icons/ai";
import { MdLocationPin, MdMeetingRoom, MdEmail, MdPhone, MdPerson } from "react-icons/md";
import Map from "../../components/Map/Map";
import useAuthCheck from "../../hooks/useAuthCheck";
import { useAuth0 } from "@auth0/auth0-react";
import BookingModal from "../../components/BookingModal/BookingModal";
import UserDetailContext from "../../context/UserDetailContext.js";
import { Button } from "@mantine/core";
import { toast } from "react-toastify";
import Heart from "../../components/Heart/Heart";
const Property = () => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const id = pathname.split("/").slice(-1)[0];
  const { data, isLoading, isError } = useQuery(["resd", id], () =>
    getProperty(id)
  );

  const [modalOpened, setModalOpened] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const { validateLogin } = useAuthCheck();
  const { user } = useAuth0();

  const {
    userDetails: { token, bookings },
    setUserDetails,
  } = useContext(UserDetailContext);

  const { mutate: cancelBooking, isLoading: cancelling } = useMutation({
    mutationFn: () => removeBooking(id, user?.email, token),
    onSuccess: () => {
      setUserDetails((prev) => ({
        ...prev,
        bookings: prev.bookings.filter((booking) => booking?.id !== id),
      }));

      toast.success("Booking cancelled", { position: "bottom-right" });
    },
  });

  const { mutate: deleteProp, isLoading: deleting } = useMutation({
    mutationFn: () => deleteProperty(id),
    onSuccess: () => {
      toast.success("Property deleted successfully", { position: "bottom-right" });
      queryClient.invalidateQueries(["properties"]);
      navigate("/properties");
    },
    onError: (error) => {
      toast.error("Failed to delete property", { position: "bottom-right" });
    },
  });

  // Get all images - use images array if available, otherwise use single image
  const allImages = data?.images && data.images.length > 0 
    ? data.images 
    : (data?.image ? [data.image] : ["/hero-image.png"]);

  if (isLoading) {
    return (
      <div className="wrapper">
        <div className="flexCenter paddings">
          <PuffLoader />
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="wrapper">
        <div className="flexCenter paddings">
          <span>Error while fetching the property details</span>
        </div>
      </div>
    );
  }

  return (
    <div className="wrapper">
      <div className="flexColStart paddings innerWidth property-container">
        {/* like button */}
        <div className="like">
          <Heart id={id}/>
        </div>

        {/* Delete button */}
        <div style={{ position: "absolute", top: "20px", right: "20px", zIndex: 10 }}>
          <Button
            variant="filled"
            color="red"
            onClick={() => {
              if (window.confirm("Are you sure you want to delete this property?")) {
                deleteProp();
              }
            }}
            disabled={deleting}
            size="sm"
          >
            {deleting ? "Deleting..." : "Delete Property"}
          </Button>
        </div>

        {/* Images gallery */}
        <div style={{ width: "100%", position: "relative", marginBottom: "2rem" }}>
          <img 
            src={allImages[currentImageIndex]} 
            alt="home image" 
            style={{ width: "100%", height: "500px", objectFit: "cover", borderRadius: "8px" }}
          />
          {allImages.length > 1 && (
            <>
              <button
                onClick={() => setCurrentImageIndex((prev) => (prev > 0 ? prev - 1 : allImages.length - 1))}
                style={{
                  position: "absolute",
                  left: "10px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  background: "rgba(0,0,0,0.5)",
                  color: "white",
                  border: "none",
                  borderRadius: "50%",
                  width: "40px",
                  height: "40px",
                  cursor: "pointer",
                  fontSize: "20px"
                }}
              >
                ‹
              </button>
              <button
                onClick={() => setCurrentImageIndex((prev) => (prev < allImages.length - 1 ? prev + 1 : 0))}
                style={{
                  position: "absolute",
                  right: "10px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  background: "rgba(0,0,0,0.5)",
                  color: "white",
                  border: "none",
                  borderRadius: "50%",
                  width: "40px",
                  height: "40px",
                  cursor: "pointer",
                  fontSize: "20px"
                }}
              >
                ›
              </button>
              <div style={{
                position: "absolute",
                bottom: "10px",
                left: "50%",
                transform: "translateX(-50%)",
                background: "rgba(0,0,0,0.7)",
                color: "white",
                padding: "5px 15px",
                borderRadius: "20px",
                fontSize: "0.9rem"
              }}>
                {currentImageIndex + 1} / {allImages.length}
              </div>
            </>
          )}
          {/* Thumbnail gallery */}
          {allImages.length > 1 && (
            <div style={{ 
              display: "flex", 
              gap: "10px", 
              marginTop: "10px",
              overflowX: "auto",
              padding: "10px 0"
            }}>
              {allImages.map((img, index) => (
                <img
                  key={index}
                  src={img}
                  alt={`Thumbnail ${index + 1}`}
                  onClick={() => setCurrentImageIndex(index)}
                  style={{
                    width: "100px",
                    height: "100px",
                    objectFit: "cover",
                    borderRadius: "8px",
                    cursor: "pointer",
                    border: currentImageIndex === index ? "3px solid #4066ff" : "3px solid transparent",
                    opacity: currentImageIndex === index ? 1 : 0.7
                  }}
                />
              ))}
            </div>
          )}
        </div>

        <div className="flexCenter property-details">
          {/* left */}
          <div className="flexColStart left">
            {/* head */}
            <div className="flexStart head">
              <span className="primaryText">{data?.title}</span>
              <span className="orangeText" style={{ fontSize: "1.5rem" }}>
                $ {data?.price}
              </span>
            </div>

            {/* facilities */}
            <div className="flexStart facilities">
              {/* bathrooms */}
              <div className="flexStart facility">
                <FaShower size={20} color="#1F3E72" />
                <span>{data?.facilities?.bathrooms} Bathrooms</span>
              </div>

              {/* parkings */}
              <div className="flexStart facility">
                <AiTwotoneCar size={20} color="#1F3E72" />
                <span>{data?.facilities.parkings} Parking</span>
              </div>

              {/* rooms */}
              <div className="flexStart facility">
                <MdMeetingRoom size={20} color="#1F3E72" />
                <span>{data?.facilities.bedrooms} Room/s</span>
              </div>
            </div>

            {/* description */}

            <span className="secondaryText" style={{ textAlign: "justify" }}>
              {data?.description}
            </span>

            {/* address */}

            <div className="flexStart" style={{ gap: "1rem" }}>
              <MdLocationPin size={25} />
              <span className="secondaryText">
                {data?.address?.split('_')[0] || data?.address}{" "}
                {data?.city}{" "}
                {data?.country}
              </span>
            </div>

            {/* Owner Contact Information */}
            {(data?.ownerName || data?.ownerEmail || data?.ownerPhone) && (
              <div style={{ 
                marginTop: "2rem", 
                padding: "1.5rem", 
                background: "#f0f4f8", 
                borderRadius: "8px",
                width: "100%"
              }}>
                <span className="primaryText" style={{ fontSize: "1.2rem", marginBottom: "1rem", display: "block" }}>
                  Owner Contact Information
                </span>
                {data?.ownerName && (
                  <div className="flexStart" style={{ gap: "1rem", marginBottom: "0.5rem" }}>
                    <MdPerson size={20} color="#1F3E72" />
                    <span className="secondaryText">{data.ownerName}</span>
                  </div>
                )}
                {data?.ownerEmail && (
                  <div className="flexStart" style={{ gap: "1rem", marginBottom: "0.5rem" }}>
                    <MdEmail size={20} color="#1F3E72" />
                    <a href={`mailto:${data.ownerEmail}`} className="secondaryText" style={{ textDecoration: "none", color: "#4066ff" }}>
                      {data.ownerEmail}
                    </a>
                  </div>
                )}
                {data?.ownerPhone && (
                  <div className="flexStart" style={{ gap: "1rem" }}>
                    <MdPhone size={20} color="#1F3E72" />
                    <a href={`tel:${data.ownerPhone}`} className="secondaryText" style={{ textDecoration: "none", color: "#4066ff" }}>
                      {data.ownerPhone}
                    </a>
                  </div>
                )}
              </div>
            )}

            {/* booking button */}
            {bookings?.map((booking) => booking.id).includes(id) ? (
              <>
                <Button
                  variant="outline"
                  w={"100%"}
                  color="red"
                  onClick={() => cancelBooking()}
                  disabled={cancelling}
                >
                  <span>Cancel booking</span>
                </Button>
                <span>
                  Your visit already booked for date{" "}
                  {bookings?.filter((booking) => booking?.id === id)[0].date}
                </span>
              </>
            ) : (
              <button
                className="button"
                onClick={() => {
                  validateLogin() && setModalOpened(true);
                }}
              >
                Book your visit
              </button>
            )}

            <BookingModal
              opened={modalOpened}
              setOpened={setModalOpened}
              propertyId={id}
              email={user?.email}
            />
          </div>

          {/* right side */}
          <div className="map">
            <Map
              address={data?.address}
              city={data?.city}
              country={data?.country}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Property;
