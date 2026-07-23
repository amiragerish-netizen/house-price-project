interface ValuationStampProps {
  formattedPrice: string;
  currency: string;
}

const RING_TEXT = "ESTIMATED VALUATION • MODEL PREDICTION • ";

export function ValuationStamp({ formattedPrice, currency }: ValuationStampProps) {
  return (
    <svg viewBox="0 0 280 280" className="stamp" role="img" aria-label={`Estimated valuation ${formattedPrice} ${currency}`}>
      <defs>
        <path id="stamp-ring-path" d="M 140,140 m -110,0 a 110,110 0 1,1 220,0 a 110,110 0 1,1 -220,0" />
      </defs>

      <circle cx="140" cy="140" r="128" className="stamp__circle" />
      <circle cx="140" cy="140" r="108" className="stamp__circle" />

      <text className="stamp__ring-text">
        <textPath href="#stamp-ring-path" startOffset="0%">
          {RING_TEXT.repeat(2)}
        </textPath>
      </text>

      <text x="140" y="135" textAnchor="middle" className="stamp__price">
        {formattedPrice}
      </text>
      <text x="140" y="158" textAnchor="middle" className="stamp__currency">
        {currency}
      </text>
    </svg>
  );
}
