import { Link } from "react-router-dom";

export function NotFoundPage() {
  return (
    <div className="page">
      <div className="not-found">
        <p className="not-found__code">ERROR 404</p>
        <h1 className="not-found__title">This page isn't on file.</h1>
        <p style={{ color: "var(--color-ink-muted)" }}>
          The address you followed doesn't match any page in this app.
        </p>
        <p style={{ marginTop: 24 }}>
          <Link to="/" className="button">
            Back to the estimator
          </Link>
        </p>
      </div>
    </div>
  );
}
