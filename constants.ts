import { ControlType, MotorBrand, QuoteRecord, SlatType } from './types';

// Data extracted manually from the OCR text provided in the prompt to serve as the "Archive".
// Enriched with Box Size, Control Type, and HasBox inferences.
export const INITIAL_DATA: QuoteRecord[] = [
  // Older Manual Entries (Assumed defaults)
  { id: '1', date: '2026-02-09', totalM2: 5.43, totalPriceEuro: 215.69, unitPriceEuro: 39.72, motorBrand: MotorBrand.Mosel, slatType: SlatType.Lamel55, hasBox: true, boxSize: '205', controlType: ControlType.Remote },
  { id: '2', date: '2026-02-12', totalM2: 4.87, totalPriceEuro: 255.38, unitPriceEuro: 52.44, motorBrand: MotorBrand.Mosel, slatType: SlatType.Lamel55, hasBox: true, boxSize: '205', controlType: ControlType.Remote },
  { id: '3', date: '2025-12-17', totalM2: 5.86, totalPriceEuro: 262.08, unitPriceEuro: 44.72, motorBrand: MotorBrand.Mosel, slatType: SlatType.Lamel55, hasBox: true, boxSize: '205', controlType: ControlType.Remote },
  { id: '4', date: '2025-12-09', totalM2: 6.38, totalPriceEuro: 331.66, unitPriceEuro: 51.98, motorBrand: MotorBrand.Mosel, slatType: SlatType.Lamel55, hasBox: true, boxSize: '205', controlType: ControlType.Remote },
  { id: '6', date: '2025-12-10', totalM2: 20.99, totalPriceEuro: 797.60, unitPriceEuro: 38.00, motorBrand: MotorBrand.Mosel, slatType: SlatType.Lamel55, hasBox: true, boxSize: '205', controlType: ControlType.Remote },
  { id: '10', date: '2025-12-08', totalM2: 75.86, totalPriceEuro: 2288.55, unitPriceEuro: 30.17, motorBrand: MotorBrand.Mosel, slatType: SlatType.Lamel55, hasBox: true, boxSize: '205', controlType: ControlType.Remote },
  { id: '11', date: '2026-02-10', totalM2: 174.93, totalPriceEuro: 5751.24, unitPriceEuro: 32.88, motorBrand: MotorBrand.Mosel, slatType: SlatType.Lamel55, hasBox: true, boxSize: '205', controlType: ControlType.Remote },
  { id: '16', date: '2026-01-29', totalM2: 30.99, totalPriceEuro: 1948.36, unitPriceEuro: 62.87, motorBrand: MotorBrand.Mosel, slatType: SlatType.Lamel77, hasBox: true, boxSize: '300', controlType: ControlType.Remote },
  { id: '17', date: '2026-01-19', totalM2: 25.13, totalPriceEuro: 2271.82, unitPriceEuro: 90.40, motorBrand: MotorBrand.Somfy, slatType: SlatType.Lamel77, hasBox: true, boxSize: '300', controlType: ControlType.Remote },

  // NEW BATCH (Verified against PDF/OCR Data provided - All had boxes in the samples)
  // 14.11.2025 - Mosel 55mm - "Toplama Kutusu 205 lik"
  { id: '22', date: '2025-11-14', totalM2: 5.90, totalPriceEuro: 310.01, unitPriceEuro: 52.54, motorBrand: MotorBrand.Mosel, slatType: SlatType.Lamel55, hasBox: true, boxSize: '205', controlType: ControlType.Remote },
  
  // 12.11.2025 - Mosel 55mm - "Toplama Kutusu 205 lik"
  { id: '23', date: '2025-11-12', totalM2: 12.05, totalPriceEuro: 462.11, unitPriceEuro: 38.35, motorBrand: MotorBrand.Mosel, slatType: SlatType.Lamel55, hasBox: true, boxSize: '205', controlType: ControlType.Remote },
  
  // 18.11.2025 - Mosel 55mm - "Toplama Kutusu 165 lik"
  { id: '24', date: '2025-11-18', totalM2: 4.40, totalPriceEuro: 261.47, unitPriceEuro: 59.42, motorBrand: MotorBrand.Mosel, slatType: SlatType.Lamel55, hasBox: true, boxSize: '165', controlType: ControlType.Remote },
  
  // 20.11.2025 - Mosel 55mm - "Toplama Kutusu 165 lik/205 lik"
  { id: '25', date: '2025-11-20', totalM2: 19.22, totalPriceEuro: 724.27, unitPriceEuro: 37.68, motorBrand: MotorBrand.Mosel, slatType: SlatType.Lamel55, hasBox: true, boxSize: '205', controlType: ControlType.Remote },
  
  // 11.11.2025 - Somfy 77mm - "Toplama Kutusu 300 lük"
  { id: '26', date: '2025-11-11', totalM2: 30.60, totalPriceEuro: 1953.78, unitPriceEuro: 63.85, motorBrand: MotorBrand.Somfy, slatType: SlatType.Lamel77, hasBox: true, boxSize: '300', controlType: ControlType.Remote },
  
  // 19.11.2025 - Mosel 55mm - "Toplama Kutusu 205 lik"
  { id: '27', date: '2025-11-19', totalM2: 4.55, totalPriceEuro: 166.21, unitPriceEuro: 36.53, motorBrand: MotorBrand.Mosel, slatType: SlatType.Lamel55, hasBox: true, boxSize: '205', controlType: ControlType.Remote },
  
  // 11.11.2025 - Mosel 55mm - "Toplama Kutusu 205 lik"
  { id: '28', date: '2025-11-11', totalM2: 5.79, totalPriceEuro: 196.66, unitPriceEuro: 33.96, motorBrand: MotorBrand.Mosel, slatType: SlatType.Lamel55, hasBox: true, boxSize: '205', controlType: ControlType.Remote },
  
  // 26.11.2025 - Mosel 55mm (Altinmese) - "Toplama Kutusu 205 lik"
  { id: '29', date: '2025-11-26', totalM2: 7.99, totalPriceEuro: 268.38, unitPriceEuro: 33.59, motorBrand: MotorBrand.Mosel, slatType: SlatType.Lamel55, hasBox: true, boxSize: '205', controlType: ControlType.Remote },
  
  // 21.11.2025 - Mosel 55mm - "Toplama Kutusu 205 lik"
  { id: '30', date: '2025-11-21', totalM2: 11.41, totalPriceEuro: 715.63, unitPriceEuro: 62.72, motorBrand: MotorBrand.Mosel, slatType: SlatType.Lamel55, hasBox: true, boxSize: '205', controlType: ControlType.Remote },
  
  // 21.11.2025 - Mosel 55mm - "Toplama Kutusu 205 lik"
  { id: '31', date: '2025-11-21', totalM2: 13.62, totalPriceEuro: 867.31, unitPriceEuro: 63.68, motorBrand: MotorBrand.Mosel, slatType: SlatType.Lamel55, hasBox: true, boxSize: '205', controlType: ControlType.Remote },

  // NEW ENTRY: 16.02.2026 - Onur Karaaslan
  // This quote has two options for the same dimensions (17.22 m2 total, 2 pieces of 400x200ish)
  // Option 1: Somfy Altus 60 RTS - 1330.80 Euro
  { id: '32', date: '2026-02-16', totalM2: 17.22, totalPriceEuro: 1330.80, unitPriceEuro: 77.28, motorBrand: MotorBrand.Somfy, slatType: SlatType.Lamel77, hasBox: true, boxSize: '300', controlType: ControlType.Remote, description: "Onur Karaaslan - 300'lük Kutu" },
  // Option 2: Mosel Kendinden Alicili - 1030.00 Euro
  { id: '33', date: '2026-02-16', totalM2: 17.22, totalPriceEuro: 1030.00, unitPriceEuro: 59.81, motorBrand: MotorBrand.Mosel, slatType: SlatType.Lamel77, hasBox: true, boxSize: '300', controlType: ControlType.Remote, description: "Onur Karaaslan - 300'lük Kutu" },
];