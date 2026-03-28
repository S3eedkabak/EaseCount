import { useEffect, useState } from "react";
import { formatCurrency } from "../utils/changeCalculator";

export default function MenuGrid({ onAddItem, country, menu }) {
  const categories = menu?.categories ?? [];
  const firstId = categories[0]?.id ?? "";
  const [activeCategory, setActiveCategory] = useState(firstId);

  useEffect(() => {
    const cats = menu?.categories ?? [];
    if (!cats.length) return;
    setActiveCategory((prev) => (cats.some((c) => c.id === prev) ? prev : cats[0].id));
  }, [menu]);

  const current = categories.find((c) => c.id === activeCategory) ?? categories[0];

  if (!categories.length || !current) {
    return (
      <div className="menu-empty">
        <p>No menu loaded. Import a menu to get started.</p>
      </div>
    );
  }

  return (
    <div className="menu-root">
      {/* Category Rail */}
      <nav className="cat-rail">
        {categories.map((cat) => (
          <button
            key={cat.id}
            className={`cat-pill${activeCategory === cat.id ? " active" : ""}`}
            style={{ "--cat-accent": cat.accent }}
            onClick={() => setActiveCategory(cat.id)}
          >
            {cat.label}
          </button>
        ))}
      </nav>

      {/* Items */}
      <div className="items-grid">
        {(current.items ?? []).map((item, i) => (
          <button
            key={item.id}
            className="item-tile"
            style={{ "--accent": item.accent, animationDelay: `${i * 40}ms` }}
            onClick={() => onAddItem(item)}
          >
            <div className="tile-shine" />
            <span className="tile-name">{item.name}</span>
            <span className="tile-price">{formatCurrency(item.price, country)}</span>
            <div className="tile-bar" />
          </button>
        ))}
      </div>
    </div>
  );
}
