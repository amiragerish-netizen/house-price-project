import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";

import { ApiError, predictPrice } from "../api/predictionClient";
import {
  FACING_OPTIONS,
  FURNISHING_OPTIONS,
  OWNERSHIP_OPTIONS,
  TRANSACTION_OPTIONS,
  type FormState,
} from "../hooks/usePredictionForm";
import type { Facing, Furnishing, Ownership, PredictionRequest, Transaction } from "../types/prediction";

interface PredictionFormProps {
  form: FormState;
  updateField: <K extends keyof FormState>(key: K, value: FormState[K]) => void;
  locations: string[];
  locationsError: string | null;
  fieldErrors: Partial<Record<keyof FormState, string>>;
  validate: () => boolean;
}

export function PredictionForm({
  form,
  updateField,
  locations,
  locationsError,
  fieldErrors,
  validate,
}: PredictionFormProps) {
  const navigate = useNavigate();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitError(null);

    if (!validate()) return;

    const payload: PredictionRequest = {
      location: form.location.trim(),
      carpet_area_sqft: Number(form.carpet_area_sqft),
      floor_num: Number(form.floor_num),
      bathroom: Number(form.bathroom),
      balcony: Number(form.balcony),
      car_parking: Number(form.car_parking),
      furnishing: form.furnishing,
      transaction: form.transaction,
      ownership: form.ownership,
      facing: form.facing,
    };

    setIsSubmitting(true);
    try {
      const result = await predictPrice(payload);
      navigate("/result", { state: { result, form: payload } });
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : "Couldn't reach the prediction service. Check that the backend is running.";
      setSubmitError(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="card" onSubmit={handleSubmit} noValidate>
      <p className="card__eyebrow">Property details</p>
      <h2 className="card__title">Estimate a sale price</h2>

      <div className="form-grid">
        {submitError && <div className="form-error-banner">{submitError}</div>}

        <div className={`field form-grid--full ${fieldErrors.location ? "field--error" : ""}`}>
          <label htmlFor="location">Location</label>
          <select
            id="location"
            value={form.location}
            onChange={(e) => updateField("location", e.target.value)}
          >
            <option value="">
              {locationsError ? "Type a location manually" : "Select a location…"}
            </option>
            {locations.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>
          {fieldErrors.location && <span className="field__error">{fieldErrors.location}</span>}
        </div>

        <div className={`field ${fieldErrors.carpet_area_sqft ? "field--error" : ""}`}>
          <label htmlFor="area">Carpet area (sqft)</label>
          <input
            id="area"
            type="number"
            min={1}
            inputMode="decimal"
            value={form.carpet_area_sqft}
            onChange={(e) => updateField("carpet_area_sqft", e.target.value)}
          />
          {fieldErrors.carpet_area_sqft && (
            <span className="field__error">{fieldErrors.carpet_area_sqft}</span>
          )}
        </div>

        <div className={`field ${fieldErrors.floor_num ? "field--error" : ""}`}>
          <label htmlFor="floor">Floor number</label>
          <input
            id="floor"
            type="number"
            value={form.floor_num}
            onChange={(e) => updateField("floor_num", e.target.value)}
            placeholder="0 = ground, -1 = basement"
          />
          {fieldErrors.floor_num && <span className="field__error">{fieldErrors.floor_num}</span>}
        </div>

        <div className={`field ${fieldErrors.bathroom ? "field--error" : ""}`}>
          <label htmlFor="bathroom">Bathrooms</label>
          <input
            id="bathroom"
            type="number"
            min={0}
            value={form.bathroom}
            onChange={(e) => updateField("bathroom", e.target.value)}
          />
          {fieldErrors.bathroom && <span className="field__error">{fieldErrors.bathroom}</span>}
        </div>

        <div className={`field ${fieldErrors.balcony ? "field--error" : ""}`}>
          <label htmlFor="balcony">Balconies</label>
          <input
            id="balcony"
            type="number"
            min={0}
            value={form.balcony}
            onChange={(e) => updateField("balcony", e.target.value)}
          />
          {fieldErrors.balcony && <span className="field__error">{fieldErrors.balcony}</span>}
        </div>

        <div className={`field ${fieldErrors.car_parking ? "field--error" : ""}`}>
          <label htmlFor="parking">Parking spots</label>
          <input
            id="parking"
            type="number"
            min={0}
            value={form.car_parking}
            onChange={(e) => updateField("car_parking", e.target.value)}
          />
          {fieldErrors.car_parking && <span className="field__error">{fieldErrors.car_parking}</span>}
        </div>

        <div className="field">
          <label htmlFor="furnishing">Furnishing</label>
          <select
            id="furnishing"
            value={form.furnishing}
            onChange={(e) => updateField("furnishing", e.target.value as Furnishing)}
          >
            {FURNISHING_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="transaction">Transaction type</label>
          <select
            id="transaction"
            value={form.transaction}
            onChange={(e) => updateField("transaction", e.target.value as Transaction)}
          >
            {TRANSACTION_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="ownership">Ownership</label>
          <select
            id="ownership"
            value={form.ownership}
            onChange={(e) => updateField("ownership", e.target.value as Ownership)}
          >
            {OWNERSHIP_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="facing">Facing</label>
          <select
            id="facing"
            value={form.facing}
            onChange={(e) => updateField("facing", e.target.value as Facing)}
          >
            {FACING_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div className="submit-row">
          <button type="submit" className="button" disabled={isSubmitting}>
            {isSubmitting && <span className="spinner" aria-hidden="true" />}
            {isSubmitting ? "Estimating…" : "Estimate price"}
          </button>
        </div>
      </div>
    </form>
  );
}
