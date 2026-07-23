import { Link, Navigate, useLocation } from "react-router-dom";

import { ValuationStamp } from "../components/ValuationStamp";
import type { PredictionRequest, PredictionResponse } from "../types/prediction";

interface ResultLocationState {
  result: PredictionResponse;
  form: PredictionRequest;
}

function formatCompactPrice(price: number): string {
  if (price >= 1e7) return `₹${(price / 1e7).toFixed(2)} Cr`;
  if (price >= 1e5) return `₹${(price / 1e5).toFixed(2)} Lac`;
  return `₹${price.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;
}

export function ResultPage() {
  const location = useLocation();
  const state = location.state as ResultLocationState | null;

  if (!state) {
    // Direct visits to /result without a submitted form have nothing to show.
    return <Navigate to="/" replace />;
  }

  const { result, form } = state;

  return (
    <div className="page">
      <header className="masthead">
        <h1 className="masthead__title">House Price Estimator</h1>
        <span className="masthead__subtitle">Result</span>
      </header>

      <div className="result-page">
        <p className="result-page__label">Estimated sale price for {form.location || "this property"}</p>

        <ValuationStamp formattedPrice={formatCompactPrice(result.predicted_price)} currency={result.currency} />

        <p style={{ color: "var(--color-ink-muted)", fontSize: 14, maxWidth: 460 }}>
          This figure comes from a machine-learning model trained on historical listings.
          Treat it as a starting point for negotiation, not a certified valuation.
        </p>

        <div className="result-page__actions">
          <Link to="/" className="button button--ghost">
            Estimate another property
          </Link>
        </div>
      </div>
    </div>
  );
}
