# Currency Bill & Coin Images

Place your bill and coin images inside this directory structure.
EaseCount will automatically load them in the Change Guide screen.
If an image is missing, the app gracefully falls back to a styled label card — no crash.

---

## Directory Structure

```
public/assets/currency/
├── usd/         ← US Dollar
├── eur/         ← Euro
├── gbp/         ← British Pound
├── chf/         ← Swiss Franc
├── jpy/         ← Japanese Yen
├── cad/         ← Canadian Dollar
└── aud/         ← Australian Dollar
```

---

## Required File Names (match exactly)

### USD — United States Dollar
| File              | Denomination |
|-------------------|--------------|
| `usd/100.png`     | $100 bill    |
| `usd/50.png`      | $50 bill     |
| `usd/20.png`      | $20 bill     |
| `usd/10.png`      | $10 bill     |
| `usd/5.png`       | $5 bill      |
| `usd/1.png`       | $1 bill      |
| `usd/coin_25.png` | Quarter (25¢)|
| `usd/coin_10.png` | Dime (10¢)   |
| `usd/coin_5.png`  | Nickel (5¢)  |
| `usd/coin_1.png`  | Penny (1¢)   |

### EUR — Euro
| File               | Denomination |
|--------------------|--------------|
| `eur/500.png`      | €500 bill    |
| `eur/200.png`      | €200 bill    |
| `eur/100.png`      | €100 bill    |
| `eur/50.png`       | €50 bill     |
| `eur/20.png`       | €20 bill     |
| `eur/10.png`       | €10 bill     |
| `eur/5.png`        | €5 bill      |
| `eur/coin_2.png`   | €2 coin      |
| `eur/coin_1.png`   | €1 coin      |
| `eur/coin_50.png`  | 50¢ coin     |
| `eur/coin_20.png`  | 20¢ coin     |
| `eur/coin_10.png`  | 10¢ coin     |
| `eur/coin_5.png`   | 5¢ coin      |
| `eur/coin_2c.png`  | 2¢ coin      |
| `eur/coin_1c.png`  | 1¢ coin      |

### GBP — British Pound
| File               | Denomination |
|--------------------|--------------|
| `gbp/50.png`       | £50 note     |
| `gbp/20.png`       | £20 note     |
| `gbp/10.png`       | £10 note     |
| `gbp/5.png`        | £5 note      |
| `gbp/coin_2.png`   | £2 coin      |
| `gbp/coin_1.png`   | £1 coin      |
| `gbp/coin_50.png`  | 50p coin     |
| `gbp/coin_20.png`  | 20p coin     |
| `gbp/coin_10.png`  | 10p coin     |
| `gbp/coin_5.png`   | 5p coin      |

### CHF — Swiss Franc
| File               | Denomination |
|--------------------|--------------|
| `chf/1000.png`     | Fr.1000 note |
| `chf/200.png`      | Fr.200 note  |
| `chf/100.png`      | Fr.100 note  |
| `chf/50.png`       | Fr.50 note   |
| `chf/20.png`       | Fr.20 note   |
| `chf/10.png`       | Fr.10 note   |
| `chf/coin_5.png`   | Fr.5 coin    |
| `chf/coin_2.png`   | Fr.2 coin    |
| `chf/coin_1.png`   | Fr.1 coin    |
| `chf/coin_50.png`  | 50 Rappen    |
| `chf/coin_20.png`  | 20 Rappen    |
| `chf/coin_10.png`  | 10 Rappen    |
| `chf/coin_5.png`   | 5 Rappen     |

### JPY — Japanese Yen
| File                | Denomination |
|---------------------|--------------|
| `jpy/10000.png`     | ¥10,000 note |
| `jpy/5000.png`      | ¥5,000 note  |
| `jpy/1000.png`      | ¥1,000 note  |
| `jpy/coin_500.png`  | ¥500 coin    |
| `jpy/coin_100.png`  | ¥100 coin    |
| `jpy/coin_50.png`   | ¥50 coin     |
| `jpy/coin_10.png`   | ¥10 coin     |
| `jpy/coin_5.png`    | ¥5 coin      |
| `jpy/coin_1.png`    | ¥1 coin      |

### CAD — Canadian Dollar
(same naming as USD folder, use `cad/` prefix)

### AUD — Australian Dollar
(same naming as USD folder, use `aud/` prefix)

---

## Image Specs (Recommended)

| Type  | Dimensions      | Format | Notes                          |
|-------|-----------------|--------|--------------------------------|
| Bill  | 240 × 110 px    | PNG    | Transparent or white bg okay   |
| Coin  | 80 × 80 px      | PNG    | Transparent bg preferred       |

---

## Free Image Sources

| Source | Notes |
|--------|-------|
| [Wikimedia Commons](https://commons.wikimedia.org) | Search "Euro banknote", "USD bill" etc. Public domain images available. |
| [European Central Bank](https://www.ecb.europa.eu/euro/banknotes) | Official Euro banknote images, free for informational use. |
| [Bank of England](https://www.bankofengland.co.uk) | Official GBP note images. |
| [U.S. Bureau of Engraving](https://www.moneyfactory.gov) | Official USD images. |

---

## Notes

- The app references images via `asset` fields in `src/data/countries.json`.
- To add a new country, add its entry to `countries.json` and drop images here.
- PNG with transparency looks best — the dark glass UI shows through the edges.
- Rename images to match the filename table exactly (case-sensitive).
