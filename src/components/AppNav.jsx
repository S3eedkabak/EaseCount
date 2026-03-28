/**
 * Persistent bottom navigation — same stack on every screen so users never get lost.
 */
export default function AppNav({ screen, onScreenChange }) {
  const items = [
    { id: "pos", label: "Register", sub: "Take orders" },
    { id: "import", label: "Menus", sub: "Import or photo" },
    { id: "summary", label: "Day end", sub: "Sales & tips" },
  ];

  return (
    <nav className="app-bottom-nav" aria-label="Main">
      {items.map((item) => {
        const active = screen === item.id;
        return (
          <button
            key={item.id}
            type="button"
            className={`app-nav-btn${active ? " app-nav-btn--active" : ""}`}
            onClick={() => onScreenChange(item.id)}
            aria-current={active ? "page" : undefined}
          >
            <span className="app-nav-btn-label">{item.label}</span>
            <span className="app-nav-btn-sub">{item.sub}</span>
          </button>
        );
      })}
    </nav>
  );
}
