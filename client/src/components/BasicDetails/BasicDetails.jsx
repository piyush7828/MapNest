import React from "react";
import { TextInput, Box, Textarea, Group, Button, NumberInput } from "@mantine/core";
import { useForm } from "@mantine/form";
import { validateString } from "../../utils/common";

const BasicDetails = ({ prevStep, nextStep, propertyDetails, setPropertyDetails }) => {
  const form = useForm({
    initialValues: {
      title: propertyDetails.title,
      description: propertyDetails.description,
      price: propertyDetails.price,
      ownerName: propertyDetails.ownerName || "",
      ownerEmail: propertyDetails.ownerEmail || "",
      ownerPhone: propertyDetails.ownerPhone || "",
    },
    validate: {
      title: (value) => validateString(value),
      description: (value) => validateString(value),
      price: (value) =>
          value < 1000 ? "Must be greater than 999 dollars" : null,
      ownerName: (value) => validateString(value),
      ownerEmail: (value) => 
          value && !/^\S+@\S+$/.test(value) ? "Invalid email" : null,
      ownerPhone: (value) => 
          value && value.length < 10 ? "Phone number must be at least 10 digits" : null,
    },
  });

  const {title, description, price, ownerName, ownerEmail, ownerPhone} = form.values


  const handleSubmit = ()=> {
    const {hasErrors} = form.validate()
    if(!hasErrors) {
     setPropertyDetails((prev)=> ({...prev, title, description, price, ownerName, ownerEmail, ownerPhone}))
     nextStep()
    }
   }
  return (
    <Box maw="50%" mx="auto" my="md">
      <form  onSubmit={(e) => {
          e.preventDefault();
          handleSubmit();
        }}>
        <TextInput
          withAsterisk
          label="Title"
          placeholder="Property Name"
          {...form.getInputProps("title")}
        />
        <Textarea
          placeholder="Description"
          label="Description"
          withAsterisk
          {...form.getInputProps("description")}
        />
        <NumberInput
          withAsterisk
          label="Price"
          placeholder="1000"
          min={0}
          {...form.getInputProps("price")}
        />
        
        <TextInput
          withAsterisk
          label="Owner Name"
          placeholder="John Doe"
          mt="md"
          {...form.getInputProps("ownerName")}
        />
        <TextInput
          withAsterisk
          label="Owner Email"
          placeholder="owner@example.com"
          mt="md"
          {...form.getInputProps("ownerEmail")}
        />
        <TextInput
          withAsterisk
          label="Owner Phone"
          placeholder="+1234567890"
          mt="md"
          {...form.getInputProps("ownerPhone")}
        />
        <Group position="center" mt="xl">
          <Button variant="default" onClick={prevStep}>
            Back
          </Button>
          <Button type="submit">
            Next step
          </Button>
        </Group>
      </form>
    </Box>
  );
};

export default BasicDetails;
