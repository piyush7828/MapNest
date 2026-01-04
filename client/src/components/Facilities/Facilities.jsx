import { Box, Button, Group, NumberInput } from "@mantine/core";
import { useForm } from "@mantine/form";
import React from "react";
import useProperties from "../../hooks/useProperties.jsx";
import { useMutation } from "react-query";
import { toast } from "react-toastify";
import { createResidency } from "../../utils/api";
const Facilities = ({
  prevStep,
  propertyDetails,
  setPropertyDetails,
  setOpened,
  setActiveStep,
}) => {
  const form = useForm({
    initialValues: {
      bedrooms: propertyDetails.facilities.bedrooms,
      parkings: propertyDetails.facilities.parkings,
      bathrooms: propertyDetails.facilities.bathrooms,
    },
    validate: {
      bedrooms: (value) => (value < 1 ? "Must have atleast one room" : null),
      bathrooms: (value) =>
        value < 1 ? "Must have atleast one bathroom" : null,
    },
  });

  const { bedrooms, parkings, bathrooms } = form.values;

  const handleSubmit = () => {
    const { hasErrors } = form.validate();
    if (!hasErrors) {
      setPropertyDetails((prev) => ({
        ...prev,
        facilities: { bedrooms, parkings, bathrooms },
      }));
      mutate();
    }
  };

  // ==================== Simple property creation - no authentication required
  const { refetch: refetchProperties } = useProperties();

  const {mutate, isLoading} = useMutation({
    mutationFn: async ()=> {
      // Prepare data in JavaScript format
      const propertyData = {
        title: propertyDetails.title,
        description: propertyDetails.description,
        price: propertyDetails.price,
        address: propertyDetails.address,
        city: propertyDetails.city,
        country: propertyDetails.country,
        image: propertyDetails.image || "/hero-image.png",
        images: propertyDetails.images || [], // Array of base64 images
        ownerName: propertyDetails.ownerName || "",
        ownerEmail: propertyDetails.ownerEmail || "",
        ownerPhone: propertyDetails.ownerPhone || "",
        facilities: {
          bedrooms: bedrooms,
          parkings: parkings,
          bathrooms: bathrooms
        }
      };
      
      console.log("📤 Sending property data (JavaScript format):", propertyData);
      return createResidency(propertyData);
    },
    onSuccess: (data) => {
      console.log("✅ Property created successfully:", data);
      toast.success("Property added successfully!", {position: "bottom-right"});
      setTimeout(() => {
        refetchProperties();
      }, 500);
    },
    onError: (error) => {
      console.error("❌ Property creation error:", error);
      console.error("Error response:", error.response?.data);
      const errorMessage = error.response?.data?.message || error.message || "Failed to add property. Check console for details.";
      toast.error(errorMessage, {position: "bottom-right"});
    },
    onSettled: ()=> {
      setPropertyDetails({
        title: "",
        description: "",
        price: 0,
        country: "",
        city: "",
        address: "",
        image: "/hero-image.png", // Default image
        images: [], // Reset images array
        ownerName: "",
        ownerEmail: "",
        ownerPhone: "",
        facilities: {
          bedrooms: 0,
          parkings: 0,
          bathrooms: 0,
        },
      })
      setOpened(false)
      setActiveStep(0)
    }

  })

  return (
    <Box maw="30%" mx="auto" my="sm">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSubmit();
        }}
      >
        <NumberInput
          withAsterisk
          label="No of Bedrooms"
          min={0}
          {...form.getInputProps("bedrooms")}
        />
        <NumberInput
          label="No of Parkings"
          min={0}
          {...form.getInputProps("parkings")}
        />
        <NumberInput
          withAsterisk
          label="No of Bathrooms"
          min={0}
          {...form.getInputProps("bathrooms")}
        />
        <Group position="center" mt="xl">
          <Button variant="default" onClick={prevStep}>
            Back
          </Button>
          <Button type="submit" color="green" disabled={isLoading}>
            {isLoading ? "Submitting" : "Add Property"}
          </Button>
        </Group>
      </form>
    </Box>
  );
};

export default Facilities;
