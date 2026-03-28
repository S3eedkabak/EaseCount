import countriesData from "../data/countries.json";

export default function CountrySelector({ selected, onSelect, onClose }) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-panel country-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <span className="modal-title">Region / Currency</span>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="country-grid">
          {countriesData.countries.map((c) => (
            <button
              key={c.code}
              className={`country-card${selected.code === c.code ? " active" : ""}`}
              onClick={() => { onSelect(c); onClose(); }}
            >
              <span className="cc-code">{c.code}</span>
              <span className="cc-name">{c.name}</span>
              <span className="cc-currency">{c.symbol} {c.currency}</span>
              <span className="cc-tax">{c.taxLabel}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
