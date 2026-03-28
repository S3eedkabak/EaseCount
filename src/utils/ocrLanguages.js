/**
 * Tesseract.js language codes (traineddata on CDN).
 * Use "+" to combine, e.g. "slk+eng" for Slovak menus with Latin numbers.
 */

export const OCR_LANGUAGE_OPTIONS = [
  { id: "slk+eng", label: "Slovak + English (menus in Slovakia)", hint: "Best for SK/CZ-style menus" },
  { id: "ces+eng", label: "Czech + English", hint: "" },
  { id: "pol+eng", label: "Polish + English", hint: "" },
  { id: "deu+eng", label: "German + English", hint: "" },
  { id: "hun+eng", label: "Hungarian + English", hint: "" },
  { id: "eng", label: "English only", hint: "Use only for English menus" },
  { id: "slk", label: "Slovak only", hint: "" },
];

export const DEFAULT_OCR_LANG = "slk+eng";
