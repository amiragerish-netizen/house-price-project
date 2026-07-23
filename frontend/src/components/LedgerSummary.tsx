import type { FormState } from "../hooks/usePredictionForm";

interface LedgerSummaryProps {
  form: FormState;
}

function displayOrDash(value: string): string {
  return value.trim() === "" ? "—" : value;
}

export function LedgerSummary({ form }: LedgerSummaryProps) {
  const rows: Array<[string, string]> = [
    ["Location", displayOrDash(form.location)],
    ["Carpet area", form.carpet_area_sqft ? `${form.carpet_area_sqft} sqft` : "—"],
    ["Floor", displayOrDash(form.floor_num)],
    ["Bathrooms", displayOrDash(form.bathroom)],
    ["Balconies", displayOrDash(form.balcony)],
    ["Parking", displayOrDash(form.car_parking)],
    ["Furnishing", form.furnishing],
    ["Transaction", form.transaction],
    ["Ownership", form.ownership],
    ["Facing", form.facing],
  ];

  return (
    <aside className="ledger">
      <p className="ledger__title">Valuation slip — draft</p>
      {rows.map(([label, value]) => (
        <div className="ledger__row" key={label}>
          <span className="ledger__label">{label}</span>
          <span className="ledger__value">{value}</span>
        </div>
      ))}
    </aside>
  );
}
