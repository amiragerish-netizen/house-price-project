import { LedgerSummary } from "../components/LedgerSummary";
import { PredictionForm } from "../components/PredictionForm";
import { usePredictionForm } from "../hooks/usePredictionForm";

export function HomePage() {
  const { form, updateField, locations, locationsError, fieldErrors, validate } =
    usePredictionForm();

  return (
    <div className="page">
      <header className="masthead">
        <div>
          <h1 className="masthead__title">House Price Estimator</h1>
        </div>
        <span className="masthead__subtitle">Model-based estimate, not a legal valuation</span>
      </header>

      <div className="layout">
        <PredictionForm
          form={form}
          updateField={updateField}
          locations={locations}
          locationsError={locationsError}
          fieldErrors={fieldErrors}
          validate={validate}
        />
        <LedgerSummary form={form} />
      </div>
    </div>
  );
}
