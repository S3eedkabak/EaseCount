import { useState } from "react";
import { createWorker, PSM } from "tesseract.js";
import { parseMenuJson } from "../utils/menuSchema.js";
import { parseOcrTextToMenu } from "../utils/ocrMenuParser.js";
import { upsertEstablishment } from "../db/appDb.js";
import { preprocessImageForOcr } from "../utils/imagePreprocess.js";
import { OCR_LANGUAGE_OPTIONS, DEFAULT_OCR_LANG } from "../utils/ocrLanguages.js";

export default function MenuImport({ onDone, onBack = () => {} }) {
  const [establishmentName, setEstablishmentName] = useState("");
  const [tab, setTab] = useState("json");
  const [jsonText, setJsonText] = useState("");
  const [ocrText, setOcrText] = useState("");
  const [ocrStatus, setOcrStatus] = useState("");
  const [ocrLang, setOcrLang] = useState(DEFAULT_OCR_LANG);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function handleJsonFile(e) {
    const f = e.target.files?.[0];
    if (!f) return;
    setError("");
    const reader = new FileReader();
    reader.onload = () => {
      setJsonText(String(reader.result || ""));
    };
    reader.readAsText(f);
  }

  async function handlePhoto(e) {
    const f = e.target.files?.[0];
    if (!f) return;
    setError("");
    setOcrStatus("Preparing image…");
    setBusy(true);
    try {
      let image;
      try {
        image = await preprocessImageForOcr(f);
      } catch {
        image = f;
      }
      setOcrStatus("Loading OCR (first run may download language data)…");

      const worker = await createWorker(ocrLang, 1, {
        logger: (m) => {
          if (m.status === "recognizing text") {
            const p = m.progress != null ? Math.round(m.progress * 100) : "";
            setOcrStatus(p ? `Reading text… ${p}%` : "Reading text…");
          } else if (m.status === "loading tesseract core") {
            setOcrStatus("Loading OCR engine…");
          } else if (m.status === "loading language traineddata") {
            setOcrStatus("Downloading language data (once per language)…");
          } else if (m.status === "initializing api") {
            setOcrStatus("Starting recognition…");
          }
        },
      });

      try {
        await worker.setParameters({
          tessedit_pageseg_mode: PSM.AUTO,
          preserve_interword_spaces: "1",
        });

        const {
          data: { text },
        } = await worker.recognize(image);
        setOcrText(text);
        setOcrStatus(
          "Done. The text may still need cleanup — especially for handwritten or very small print. Edit it, then tap “Build menu from text”."
        );
      } finally {
        await worker.terminate();
      }
    } catch (err) {
      setError(
        err?.message ||
          "OCR failed. Try another language, a flatter photo with even light, or paste JSON."
      );
      setOcrStatus("");
    } finally {
      setBusy(false);
    }
  }

  async function saveFromJson() {
    setError("");
    try {
      const parsed = parseMenuJson(jsonText);
      const name =
        establishmentName.trim() ||
        parsed.establishmentName ||
        "My establishment";
      const menu = { ...parsed, establishmentName: name };
      const row = await upsertEstablishment({ name, menu });
      onDone(row);
    } catch (err) {
      setError(err?.message || "Could not parse menu.");
    }
  }

  async function buildFromOcrText() {
    setError("");
    try {
      const name = establishmentName.trim() || "My establishment";
      const parsed = parseOcrTextToMenu(ocrText, name);
      const menu = { ...parsed, establishmentName: name };
      const row = await upsertEstablishment({ name, menu });
      onDone(row);
    } catch (err) {
      setError(err?.message || "Could not build menu from text.");
    }
  }

  return (
    <div className="import-page">
      <div className="import-card">
        <div className="import-header">
          <h1 className="import-title">Import menu</h1>
          <p className="import-sub">
            JSON is always exact. For photos, OCR works best when you pick the <strong>menu language</strong>,
            use good light, and hold the camera flat. You can always fix the text before building the menu.
          </p>
        </div>

        <label className="import-field">
          <span className="import-label">Establishment name</span>
          <input
            type="text"
            className="import-input"
            placeholder="e.g. North Cafe"
            value={establishmentName}
            onChange={(e) => setEstablishmentName(e.target.value)}
          />
        </label>

        <div className="import-tabs">
          <button
            type="button"
            className={`import-tab${tab === "json" ? " active" : ""}`}
            onClick={() => setTab("json")}
          >
            JSON file / paste
          </button>
          <button
            type="button"
            className={`import-tab${tab === "photo" ? " active" : ""}`}
            onClick={() => setTab("photo")}
          >
            Photo (OCR)
          </button>
        </div>

        {tab === "json" && (
          <div className="import-panel">
            <div className="import-row">
              <label className="file-pill">
                <input type="file" accept="application/json,.json" onChange={handleJsonFile} hidden />
                Choose JSON file
              </label>
            </div>
            <textarea
              className="import-textarea"
              placeholder='Paste JSON: { "categories": [ { "label": "Drinks", "items": [ { "name": "Coffee", "price": 3.5 } ] } ] }'
              value={jsonText}
              onChange={(e) => setJsonText(e.target.value)}
              spellCheck={false}
            />
            <button type="button" className="import-primary" onClick={saveFromJson}>
              Save menu & continue
            </button>
          </div>
        )}

        {tab === "photo" && (
          <div className="import-panel">
            <label className="import-field import-field--inline">
              <span className="import-label">Menu language (OCR)</span>
              <select
                className="import-input import-select"
                value={ocrLang}
                onChange={(e) => setOcrLang(e.target.value)}
                disabled={busy}
              >
                {OCR_LANGUAGE_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>
            <p className="import-hint import-hint--tight">
              English-only OCR misreads Slovak and other languages. For this menu, use <strong>Slovak + English</strong>.
            </p>
            <div className="import-row">
              <label className="file-pill">
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handlePhoto}
                  disabled={busy}
                  hidden
                />
                {busy ? "Working…" : "Choose menu photo"}
              </label>
            </div>
            {ocrStatus && <p className="import-hint">{ocrStatus}</p>}
            <textarea
              className="import-textarea import-textarea--tall"
              placeholder="Recognized text appears here. Each line should end with a price like 4,90€ or 3.50. Edit mistakes, then build."
              value={ocrText}
              onChange={(e) => setOcrText(e.target.value)}
              spellCheck={false}
            />
            <button
              type="button"
              className="import-primary"
              onClick={buildFromOcrText}
              disabled={!ocrText.trim()}
            >
              Build menu from text
            </button>
          </div>
        )}

        {error && <p className="import-error">{error}</p>}

        <button type="button" className="import-back" onClick={onBack}>
          ← Back to register
        </button>
      </div>
    </div>
  );
}
