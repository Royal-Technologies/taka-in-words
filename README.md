# Taka in Words & Cheque Print Helper (টাকা কথায় রূপান্তর)

A bilingual (English + বাংলা) Bangladeshi Taka-to-words converter supporting both **South Asian (Crore/Lakh / কোটি/লক্ষ)** and **International (Billion/Million)** numbering systems, paired with a millimetre-calibrated **Bank Cheque Preview & Print Helper**.

**Live Demo:** https://royal-technologies.github.io/taka-in-words/

## Key Features

- **Bilingual English + বাংলা Conversion:** Instant words in both English and Bengali using a verified 100-entry (`০–৯৯`) Bengali word dictionary.
- **South Asian & International Toggle:** Switch cleanly between `Crore / Lakh / Thousand / Hundred` (`কোটি / লক্ষ / হাজার / শত`) and `Billion / Million / Thousand / Hundred`.
- **Precision BigInt Engine:** Handles amounts up to 18 integer digits plus rounded `পয়সা` / `Paisa` decimals without floating-point errors.
- **Bangla & English Digit Support:** Accepts both `125500.50` and `১২৫৫০০.৫০` as input and displays formatted figures in both scripts.
- **Formatting Controls:** Toggle `"Taka" / "টাকা"`, `"Only" / "মাত্র"`, and English casing (`Title Case`, `UPPERCASE`, `Sentence case`), plus quick preset amounts and negative-number cheque guard.
- **Bank Cheque Preview & Print Helper:**
  - Payee Name, 8-digit spaced `DDMMYYYY` Date boxes, Amount, Words (English or বাংলা), and `"A/C PAYEE ONLY"` stamp toggle.
  - Default `175mm × 80mm` Bangladeshi cheque leaf dimensions (customizable).
  - Per-element X/Y offset calibration in `mm` saved automatically in `localStorage`.
  - Clean `@media print` stylesheet with blank-cheque print mode (text only).
- **Dark & Light Mode:** Persisted in `localStorage`.

## Credits

Developed by [Royal Technologies](https://www.royaltechbd.com/) — explore [More Free Tools](https://www.royaltechbd.com/free-tools/).
