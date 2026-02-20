export enum MotorBrand {
  Mosel = 'Mosel',
  Somfy = 'Somfy',
  Manual = 'Manuel/Yok',
}

export enum SlatType {
  Lamel55 = '55mm',
  Lamel77 = '77mm',
}

export enum ControlType {
  Remote = 'Kumandalı (RTS/Alıcılı)',
  Switch = 'Butonlu/Anahtarlı',
  Unknown = 'Belirsiz',
}

export interface QuoteRecord {
  id: string;
  date: string;
  totalM2: number;
  totalPriceEuro: number;
  unitPriceEuro: number; // Calculated field: totalPrice / totalM2
  motorBrand: MotorBrand;
  slatType: SlatType;
  boxSize?: string; // e.g., "205mm", "300mm"
  hasBox: boolean; // True if quote includes box, False if customer provides box (Kutusuz)
  controlType?: ControlType;
  description?: string;
}

export interface CalculationRequest {
  widthCm: number;
  heightCm: number;
  motorBrand: MotorBrand;
  slatType: SlatType;
}

export interface CalculationResult {
  totalM2: number;
  estimatedPriceEuro: number;
  averageUnitPrice: number;
  sampleSize: number;
  breakdown?: {
    material: number; // Slat + Box + Guide Rails
    motor: number; // Motor + Control
  };
}