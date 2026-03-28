import { useEffect, useState } from "react";
import { getSummaryForDateKey } from "../db/appDb.js";
import { getLocalDateKey } from "../utils/dateKey.js";
import { formatCurrency } from "../utils/changeCalculator";

export default function DailySummary({ country, onBack }) {
  const today = getLocalDateKey();
  const [dateKey, setDateKey] = useState(today);
  const [summary, setSummary] = useState(null);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let cancelled = false;
    setLoadError("");
    getSummaryForDateKey(dateKey)
      .then((s) => {
        if (!cancelled) setSummary(s);
      })
      .catch((e) => {
        if (!cancelled) setLoadError(e?.message || "Could not load summary.");
      });
    return () => {
      cancelled = true;
    };
  }, [dateKey]);

  return (
    <div className="summary-page">
      <div className="summary-card">
        <div className="summary-header">
          <h1 className="summary-title">End of day</h1>
          <label className="summary-date-field">
            <span className="summary-date-label">Day</span>
            <input
              type="date"
              className="summary-date-input"
              value={dateKey}
              onChange={(e) => setDateKey(e.target.value)}
            />
          </label>
        </div>

        {loadError && <p className="import-error">{loadError}</p>}

        {summary && (
          <>
            <div className="summary-kpis">
              <div className="summary-kpi">
                <span className="summary-kpi-label">Total sales (orders)</span>
                <span className="summary-kpi-val">{summary.totalSales}</span>
              </div>
              <div className="summary-kpi">
                <span className="summary-kpi-label">Revenue (subtotal + tax, no tips)</span>
                <span className="summary-kpi-val accent">
                  {formatCurrency(summary.totalRevenueExcludingTips, country)}
                </span>
              </div>
              <div className="summary-kpi">
                <span className="summary-kpi-label">Total tips</span>
                <span className="summary-kpi-val gold">
                  {formatCurrency(summary.totalTips, country)}
                </span>
              </div>
            </div>

            <div className="summary-section">
              <h2 className="summary-h2">What sold</h2>
              {summary.breakdown.length === 0 ? (
                <p className="summary-empty">No line items for this day.</p>
              ) : (
                <ul className="summary-lines">
                  {summary.breakdown.map((row, i) => (
                    <li key={i} className="summary-line">
                      <span className="summary-line-name">{row.name}</span>
                      <span className="summary-line-meta">
                        ×{row.qty} · {formatCurrency(row.revenue, country)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </>
        )}

        <button type="button" className="import-back" onClick={onBack}>
          ← Back to register
        </button>
      </div>
    </div>
  );
}
