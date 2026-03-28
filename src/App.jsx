import { useCallback, useEffect, useMemo, useState } from "react";
import LoadingScreen from "./components/LoadingScreen";
import CountrySelector from "./components/CountrySelector";
import MenuGrid from "./components/MenuGrid";
import CartSummary from "./components/CartSummary";
import ChangeVisual from "./components/ChangeVisual";
import MenuImport from "./components/MenuImport";
import DailySummary from "./components/DailySummary";
import AppNav from "./components/AppNav";
import { calculateTax, calculateTip } from "./utils/changeCalculator";
import countriesData from "./data/countries.json";
import defaultMenuJson from "./data/menu.json";
import {
  initDb,
  getAllEstablishments,
  getActiveEstablishmentId,
  setActiveEstablishmentId,
  getPreference,
  setPreference,
  addTransaction,
} from "./db/appDb.js";
import "./App.css";

const DEFAULT_COUNTRY = countriesData.countries[0];

function countryByCode(code) {
  return countriesData.countries.find((c) => c.code === code) ?? DEFAULT_COUNTRY;
}

export default function App() {
  const [loading, setLoading] = useState(true);
  const [country, setCountry] = useState(DEFAULT_COUNTRY);
  const [showCountry, setShowCountry] = useState(false);
  const [cart, setCart] = useState([]);
  const [tipPercent, setTipPercent] = useState(0);
  const [posView, setPosView] = useState("pos");
  const [screen, setScreen] = useState("pos");

  const [easyMode, setEasyMode] = useState(true);
  const [highContrast, setHighContrast] = useState(false);

  const [establishments, setEstablishments] = useState([]);
  const [activeEstablishmentId, setActiveId] = useState(null);

  const syncEstablishments = useCallback(async () => {
    await initDb();
    const list = await getAllEstablishments();
    setEstablishments(list);
    let id = await getActiveEstablishmentId();
    if (id && list.some((e) => e.id === id)) {
      setActiveId(id);
    } else if (list.length) {
      setActiveId(list[0].id);
      await setActiveEstablishmentId(list[0].id);
    } else {
      setActiveId(null);
      await setActiveEstablishmentId(null);
    }
  }, []);

  useEffect(() => {
    if (loading) return;
    let cancelled = false;
    (async () => {
      await initDb();
      const list = await getAllEstablishments();
      if (cancelled) return;
      setEstablishments(list);
      let id = await getActiveEstablishmentId();
      if (id && list.some((e) => e.id === id)) {
        setActiveId(id);
      } else if (list.length) {
        setActiveId(list[0].id);
        await setActiveEstablishmentId(list[0].id);
      } else {
        setActiveId(null);
      }
      setEasyMode(await getPreference("easyMode", true));
      setHighContrast(await getPreference("highContrast", false));
      const savedCountry = await getPreference("countryCode", null);
      if (savedCountry) setCountry(countryByCode(savedCountry));
    })();
    return () => {
      cancelled = true;
    };
  }, [loading]);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("app-easy-mode", easyMode);
    root.classList.toggle("app-high-contrast", highContrast);
  }, [easyMode, highContrast]);

  const activeEstablishment = useMemo(
    () => establishments.find((e) => e.id === activeEstablishmentId) ?? null,
    [establishments, activeEstablishmentId]
  );

  const menu = activeEstablishment?.menu ?? defaultMenuJson;
  const usingSampleMenu = !activeEstablishment;

  async function selectEstablishment(id) {
    setActiveId(id);
    await setActiveEstablishmentId(id);
  }

  function navigateScreen(next) {
    setPosView("pos");
    setScreen(next);
  }

  async function handleImportDone() {
    await syncEstablishments();
    navigateScreen("pos");
  }

  function addItem(item) {
    setCart((prev) => {
      const ex = prev.find((i) => i.id === item.id);
      return ex
        ? prev.map((i) => (i.id === item.id ? { ...i, qty: i.qty + 1 } : i))
        : [...prev, { ...item, qty: 1 }];
    });
  }

  function updateQty(id, qty) {
    setCart((prev) =>
      qty <= 0 ? prev.filter((i) => i.id !== id) : prev.map((i) => (i.id === id ? { ...i, qty } : i))
    );
  }

  function clearCart() {
    setCart([]);
    setTipPercent(0);
    setPosView("pos");
  }

  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const tax = calculateTax(subtotal, country.taxRate);
  const tipAmount = calculateTip(subtotal, tipPercent);
  const total = Math.round((subtotal + tax + tipAmount) * 100) / 100;

  function handlePaymentComplete() {
    const payload = {
      establishmentId: activeEstablishment?.id ?? null,
      establishmentName: activeEstablishment?.name ?? (usingSampleMenu ? "Sample menu" : ""),
      countryCode: country.code,
      lines: cart.map((i) => ({
        id: i.id,
        name: i.name,
        price: i.price,
        qty: i.qty,
      })),
      subtotal,
      tax,
      tipAmount,
      total,
      ts: Date.now(),
    };
    addTransaction(payload).catch((err) => console.error("Failed to save transaction", err));
    clearCart();
  }

  if (loading) return <LoadingScreen onComplete={() => setLoading(false)} />;

  return (
    <div className="app-shell app-shell--nav">
      <header className="topbar">
        <div className="topbar-left">
          <div className="brand">
            <span className="brand-line" />
            <span className="brand-name">ClearCount</span>
          </div>
          <span className="topbar-divider" />
          <span className="topbar-clock">
            {new Date().toLocaleTimeString(country.locale, { hour: "2-digit", minute: "2-digit" })}
          </span>
          {establishments.length > 0 ? (
            <>
              <span className="topbar-divider" />
              <label className="est-picker-wrap">
                <span className="est-picker-label">Menu</span>
                <select
                  className="est-picker"
                  value={activeEstablishmentId ?? ""}
                  onChange={(e) => selectEstablishment(e.target.value)}
                >
                  {establishments.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.name}
                    </option>
                  ))}
                </select>
              </label>
            </>
          ) : (
            <>
              <span className="topbar-divider" />
              <span className="sample-menu-pill" title="Import your own menu from Menus">
                Sample menu
              </span>
            </>
          )}
        </div>
        <div className="topbar-right">
          <div className="topbar-toggles" role="group" aria-label="Display">
            <button
              type="button"
              className={`toggle-chip${easyMode ? " toggle-chip--on" : ""}`}
              onClick={() => {
                setEasyMode((v) => {
                  const next = !v;
                  setPreference("easyMode", next).catch(() => {});
                  return next;
                });
              }}
              aria-pressed={easyMode}
              title="Larger text and buttons"
            >
              Easy view
            </button>
            <button
              type="button"
              className={`toggle-chip${highContrast ? " toggle-chip--on" : ""}`}
              onClick={() => {
                setHighContrast((v) => {
                  const next = !v;
                  setPreference("highContrast", next).catch(() => {});
                  return next;
                });
              }}
              aria-pressed={highContrast}
              title="Stronger contrast"
            >
              High contrast
            </button>
          </div>
          <button type="button" className="region-btn" onClick={() => setShowCountry(true)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <circle cx="12" cy="12" r="10" />
              <path d="M2 12h20M12 2a15.3 15.3 0 010 20M12 2a15.3 15.3 0 000 20" />
            </svg>
            <span>
              {country.code} · {country.symbol} · {country.taxLabel}
            </span>
          </button>
        </div>
      </header>

      <main className={`main-stack${screen !== "pos" ? " main-stack--sub" : ""}`}>
        {screen === "import" && (
          <MenuImport onDone={handleImportDone} onBack={() => navigateScreen("pos")} />
        )}

        {screen === "summary" && (
          <DailySummary country={country} onBack={() => navigateScreen("pos")} />
        )}

        {screen === "pos" && (
          <>
            {posView === "pos" ? (
              <div className="main-body">
                <section className="menu-area">
                  <MenuGrid onAddItem={addItem} country={country} menu={menu} />
                </section>
                <CartSummary
                  cart={cart}
                  subtotal={subtotal}
                  tax={tax}
                  tipPercent={tipPercent}
                  tipAmount={tipAmount}
                  total={total}
                  country={country}
                  onUpdateQty={updateQty}
                  onSetTip={setTipPercent}
                  onClearCart={clearCart}
                  onCheckout={() => setPosView("checkout")}
                  usingSampleMenu={usingSampleMenu}
                />
              </div>
            ) : (
              <div className="checkout-area">
                <ChangeVisual
                  total={total}
                  country={country}
                  onComplete={handlePaymentComplete}
                  onBack={() => setPosView("pos")}
                />
              </div>
            )}
          </>
        )}
      </main>

      <AppNav screen={screen} onScreenChange={navigateScreen} />

      {showCountry && (
        <CountrySelector
          selected={country}
          onSelect={(c) => {
            setCountry(c);
            setPreference("countryCode", c.code).catch(() => {});
          }}
          onClose={() => setShowCountry(false)}
        />
      )}
    </div>
  );
}
