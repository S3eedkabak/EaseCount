import { useEffect, useState } from "react";
import { calculateChange, formatCurrency } from "../utils/changeCalculator";
import { speak, stopSpeaking } from "../utils/speech";

function getQuickAmounts(country) {
  if (!country) return [5, 10, 20, 50, 100];
  const bills = country.denominations
    .filter((d) => d.type === "bill")
    .map((d) => d.value)
    .slice(0, 6)
    .reverse();
  return bills;
}

function DenomCard({ denom, country }) {
  const [imgFailed, setImgFailed] = useState(false);
  const assetPath = denom.asset ? `/assets/currency/${denom.asset}` : null;
  const isBill = denom.type === "bill";

  return (
    <div className={`denom-row ${isBill ? "is-bill" : "is-coin"}`}>
      <div className="denom-visual-stack">
        {Array.from({ length: Math.min(denom.count, 4) }).map((_, i) => (
          <div
            key={i}
            className="denom-unit"
            style={{ transform: `rotate(${(i - 1) * 2}deg) translateY(${i * -3}px)` }}
          >
            {assetPath && !imgFailed ? (
              <img
                src={assetPath}
                alt={denom.label}
                className="denom-img"
                onError={() => setImgFailed(true)}
              />
            ) : (
              <div className="denom-fallback">
                <span className="denom-fallback-sym">{country?.symbol}</span>
                <span className="denom-fallback-val">{denom.label}</span>
              </div>
            )}
          </div>
        ))}
        {denom.count > 4 && <span className="denom-overflow">+{denom.count - 4}</span>}
      </div>
      <div className="denom-info">
        <span className="denom-label-text">{denom.label}</span>
        <span className="denom-count-text">× {denom.count}</span>
      </div>
    </div>
  );
}

const PAD_KEYS = [
  ["1", "2", "3"],
  ["4", "5", "6"],
  ["7", "8", "9"],
  [".", "0", "⌫"],
];

function Numpad({ onDigit, onDecimal, onBackspace, onClear, disabled }) {
  return (
    <div className="numpad" role="group" aria-label="Number pad">
      {PAD_KEYS.map((row, ri) => (
        <div key={ri} className="numpad-row">
          {row.map((key) => (
            <button
              key={key}
              type="button"
              className={`numpad-key${key === "⌫" ? " numpad-key--wide" : ""}`}
              disabled={disabled}
              onClick={() => {
                if (key === "⌫") onBackspace();
                else if (key === ".") onDecimal();
                else onDigit(key);
              }}
            >
              {key}
            </button>
          ))}
        </div>
      ))}
      <button type="button" className="numpad-clear" disabled={disabled} onClick={onClear}>
        Clear
      </button>
    </div>
  );
}

export default function ChangeVisual({ total, country, onComplete, onBack }) {
  const [amountStr, setAmountStr] = useState("");
  const [result, setResult] = useState(null);

  const amount = parseFloat(amountStr) || 0;
  const changeResult = amountStr
    ? calculateChange(total, amount, country?.denominations ?? [])
    : null;

  const quickAmounts = getQuickAmounts(country);

  useEffect(() => () => stopSpeaking(), []);

  function appendDigit(d) {
    setAmountStr((prev) => {
      if (prev === "0" && d !== ".") return d;
      if (prev.includes(".")) {
        const dec = prev.split(".")[1];
        if (dec && dec.length >= 2) return prev;
      }
      return prev + d;
    });
  }

  function pressDecimal() {
    setAmountStr((prev) => {
      if (prev.includes(".")) return prev;
      return prev === "" ? "0." : `${prev}.`;
    });
  }

  function handleCharge() {
    if (!changeResult?.valid) return;
    setResult(changeResult);
  }

  function handleNext() {
    setResult(null);
    setAmountStr("");
    onComplete();
  }

  function speakTotal() {
    speak(`Customer owes ${formatCurrency(total, country)}.`);
  }

  function speakChangeDue() {
    if (!result) return;
    if (result.change === 0) {
      speak("Exact payment. No change.");
    } else {
      speak(`Give back ${formatCurrency(result.change, country)}.`);
    }
  }

  /* ---- POST-CHARGE: Show change guide ---- */
  if (result) {
    return (
      <div className="checkout-modal checkout-modal--wide">
        <div className="checkout-step" aria-hidden="true">
          Step 2 — Give change
        </div>
        <div className="chg-header">
          <span className="chg-label">Change to give the customer</span>
          <span className="chg-amount" aria-live="polite">
            {formatCurrency(result.change, country)}
          </span>
        </div>

        <button type="button" className="speak-chip" onClick={speakChangeDue}>
          Hear this amount
        </button>

        {result.change === 0 ? (
          <div className="exact-panel">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="exact-icon">
              <path d="M22 11.08V12a10 10 0 11-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
            <p>They paid the exact amount. You do not need to give change.</p>
          </div>
        ) : (
          <>
            <p className="visual-currency-hint">
              Below: which bills and coins to hand back (pictures when available).
            </p>
            <div className="breakdown-list">
              {result.breakdown.map((denom, i) => (
                <DenomCard key={i} denom={denom} country={country} />
              ))}
            </div>
          </>
        )}

        <button type="button" className="next-cta" onClick={handleNext}>
          Done — next customer
        </button>
      </div>
    );
  }

  /* ---- PRE-CHARGE: Payment input ---- */
  return (
    <div className="checkout-modal checkout-modal--wide">
      <button type="button" className="back-link" onClick={onBack}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M19 12H5M12 19l-7-7 7-7" />
        </svg>
        Back to order
      </button>

      <div className="checkout-step">Step 1 — How much did they give you?</div>

      <div className="pay-total-block">
        <span className="pay-total-label">Customer pays (total)</span>
        <span className="pay-total-amt" aria-live="polite">
          {formatCurrency(total, country)}
        </span>
        <button type="button" className="speak-chip speak-chip--inline" onClick={speakTotal}>
          Hear total
        </button>
      </div>

      <div className="quick-section">
        <span className="section-hdr">Quick: common bills</span>
        <div className="quick-grid">
          {quickAmounts.map((val) => (
            <button
              key={val}
              type="button"
              className={`quick-btn${amount === val ? " selected" : ""}`}
              disabled={val < total}
              onClick={() => setAmountStr(String(val))}
            >
              {formatCurrency(val, country)}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="exact-pay-btn"
          onClick={() => setAmountStr(total.toFixed(2))}
        >
          They paid exactly {formatCurrency(total, country)}
        </button>
      </div>

      <div className="manual-section">
        <span className="section-hdr">Or type / tap the amount they gave you</span>
        <div className="amount-field">
          <span className="field-sym">{country?.symbol ?? "$"}</span>
          <input
            type="text"
            inputMode="decimal"
            className="field-input"
            placeholder="0.00"
            value={amountStr}
            onChange={(e) => {
              const v = e.target.value.replace(/[^0-9.]/g, "");
              const parts = v.split(".");
              if (parts.length > 2) return;
              if (parts[1] && parts[1].length > 2) return;
              setAmountStr(v);
            }}
            aria-label="Amount customer paid"
          />
        </div>
      </div>

      <Numpad
        onDigit={appendDigit}
        onDecimal={pressDecimal}
        onBackspace={() => setAmountStr((s) => s.slice(0, -1))}
        onClear={() => setAmountStr("")}
        disabled={false}
      />

      {changeResult && (
        <div className={`change-preview${changeResult.valid ? " valid" : " invalid"}`}>
          {changeResult.valid ? (
            <>
              Give back: <strong>{formatCurrency(changeResult.change, country)}</strong>
            </>
          ) : (
            <>That is less than the total — ask for more.</>
          )}
        </div>
      )}

      <button type="button" className="charge-cta" onClick={handleCharge} disabled={!changeResult?.valid}>
        Confirm payment — {formatCurrency(total, country)}
      </button>
    </div>
  );
}
