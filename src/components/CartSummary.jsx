import { formatCurrency } from "../utils/changeCalculator";
import { speak } from "../utils/speech";

const TIP_OPTIONS = [0, 10, 15, 20];

export default function CartSummary({
  cart,
  subtotal,
  tax,
  tipPercent,
  tipAmount,
  total,
  onUpdateQty,
  onSetTip,
  onClearCart,
  onCheckout,
  country,
  usingSampleMenu,
}) {
  function hearTotal() {
    speak(`Total to collect: ${formatCurrency(total, country)}.`);
  }

  return (
    <aside className="cart-panel">
      <div className="cart-top">
        <span className="cart-label">This order</span>
        {cart.length > 0 && (
          <button type="button" className="void-btn" onClick={onClearCart}>
            Clear order
          </button>
        )}
      </div>

      {usingSampleMenu && (
        <p className="cart-hint">
          Using the built-in sample menu. Tap <strong>Menus</strong> below to import yours.
        </p>
      )}

      <div className="cart-lines">
        {cart.length === 0 ? (
          <div className="cart-empty-state">
            <div className="empty-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2">
                <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
                <line x1="3" y1="6" x2="21" y2="6" />
                <path d="M16 10a4 4 0 01-8 0" />
              </svg>
            </div>
            <p>Tap items on the left to add them</p>
          </div>
        ) : (
          cart.map((item) => (
            <div key={item.id} className="cart-line">
              <div className="line-meta">
                <span className="line-name">{item.name}</span>
                <span className="line-unit">{formatCurrency(item.price, country)} each</span>
              </div>
              <div className="line-right">
                <div className="qty-control">
                  <button
                    type="button"
                    className="qty-dec"
                    aria-label={`Decrease ${item.name}`}
                    onClick={() => onUpdateQty(item.id, item.qty - 1)}
                  >
                    −
                  </button>
                  <span className="qty-val">{item.qty}</span>
                  <button
                    type="button"
                    className="qty-inc"
                    aria-label={`Increase ${item.name}`}
                    onClick={() => onUpdateQty(item.id, item.qty + 1)}
                  >
                    +
                  </button>
                </div>
                <span className="line-total">{formatCurrency(item.price * item.qty, country)}</span>
              </div>
            </div>
          ))
        )}
      </div>

      {cart.length > 0 && (
        <div className="totals-block">
          <div className="totals-divider" />

          <div className="totals-row">
            <span>Items subtotal</span>
            <span>{formatCurrency(subtotal, country)}</span>
          </div>
          <div className="totals-row">
            <span>{country?.taxLabel ?? "Tax"}</span>
            <span>{formatCurrency(tax, country)}</span>
          </div>

          <div className="tip-section">
            <span className="tip-label">Tip (optional — we calculate it)</span>
            <div className="tip-pills">
              {TIP_OPTIONS.map((pct) => (
                <button
                  key={pct}
                  type="button"
                  className={`tip-pill${tipPercent === pct ? " active" : ""}`}
                  onClick={() => onSetTip(pct)}
                >
                  {pct === 0 ? "None" : `${pct}%`}
                </button>
              ))}
            </div>
          </div>

          {tipAmount > 0 && (
            <div className="totals-row tip-line">
              <span>Tip amount</span>
              <span>{formatCurrency(tipAmount, country)}</span>
            </div>
          )}

          <div className="totals-divider" />
          <div className="totals-row grand">
            <span>Customer pays</span>
            <span>{formatCurrency(total, country)}</span>
          </div>

          <button type="button" className="hear-total-btn" onClick={hearTotal}>
            Hear total aloud
          </button>

          <button type="button" className="checkout-cta" onClick={onCheckout}>
            <span>Go to payment and change</span>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      )}
    </aside>
  );
}
