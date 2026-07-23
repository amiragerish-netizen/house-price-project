import { useEffect, useState } from "react";

import { fetchLocations } from "../api/predictionClient";
import type { Facing, Furnishing, Ownership, Transaction } from "../types/prediction";

export const FURNISHING_OPTIONS: Furnishing[] = ["Unfurnished", "Semi-Furnished", "Furnished"];
export const TRANSACTION_OPTIONS: Transaction[] = ["Resale", "New Property", "Other"];
export const OWNERSHIP_OPTIONS: Ownership[] = [
  "Freehold",
  "Leasehold",
  "Co-operative Society",
  "Power Of Attorney",
];
export const FACING_OPTIONS: Facing[] = [
  "East",
  "West",
  "North",
  "South",
  "North - East",
  "North - West",
  "South - East",
  "South -West",
];

export type FormState = {
  location: string;
  carpet_area_sqft: string;
  floor_num: string;
  bathroom: string;
  balcony: string;
  car_parking: string;
  furnishing: Furnishing;
  transaction: Transaction;
  ownership: Ownership;
  facing: Facing;
};

export const INITIAL_FORM_STATE: FormState = {
  location: "",
  carpet_area_sqft: "",
  floor_num: "",
  bathroom: "",
  balcony: "0",
  car_parking: "0",
  furnishing: "Semi-Furnished",
  transaction: "Resale",
  ownership: "Freehold",
  facing: "East",
};

export function usePredictionForm() {
  const [form, setForm] = useState<FormState>(INITIAL_FORM_STATE);
  const [locations, setLocations] = useState<string[]>([]);
  const [locationsError, setLocationsError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof FormState, string>>>({});

  useEffect(() => {
    let cancelled = false;

    fetchLocations()
      .then((data) => {
        if (!cancelled) setLocations(data);
      })
      .catch(() => {
        if (!cancelled) setLocationsError("Couldn't load the list of locations from the API.");
      });

    return () => {
      cancelled = true;
    };
  }, []);

  function updateField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setFieldErrors((prev) => ({ ...prev, [key]: undefined }));
  }

  function validate(): boolean {
    const errors: Partial<Record<keyof FormState, string>> = {};

    if (!form.location.trim()) {
      errors.location = "Enter a location.";
    }

    const area = Number(form.carpet_area_sqft);
    if (!form.carpet_area_sqft || Number.isNaN(area) || area <= 0) {
      errors.carpet_area_sqft = "Enter an area greater than 0.";
    }

    if (form.floor_num === "" || Number.isNaN(Number(form.floor_num))) {
      errors.floor_num = "Enter a floor number.";
    }

    if (form.bathroom === "" || Number(form.bathroom) < 0) {
      errors.bathroom = "Enter the number of bathrooms.";
    }

    if (form.balcony === "" || Number(form.balcony) < 0) {
      errors.balcony = "Enter the number of balconies (0 if none).";
    }

    if (form.car_parking === "" || Number(form.car_parking) < 0) {
      errors.car_parking = "Enter the number of parking spots (0 if none).";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  return {
    form,
    updateField,
    locations,
    locationsError,
    fieldErrors,
    validate,
  };
}
