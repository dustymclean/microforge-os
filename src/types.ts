export interface DimensionsMm {
  length: number;
  width: number;
  height: number;
  wallThickness: number;
  boreDiameter: number;
  toleranceMm?: number;
}

export interface SlicerConfig {
  infillPercent: number;
  infillPattern: string;
  perimeters: number;
  layerHeightMm: number;
  estimatedGrams: number;
  printTimeMinutes: number;
}

export interface PricingEconomics {
  unitMaterialCost: number;
  unitElectricityCost: number;
  suggestedUnitPrice: number;
  totalQuotePrice: number;
  estimatedNetProfit: number;
  profitMarginPercent: number;
  oemReplacementCost: number;
}

export interface PartSpec {
  partName: string;
  partSummary: string;
  category: string;
  recommendedMaterial: string;
  materialRationale: string;
  dimensionsMm: DimensionsMm;
  slicerConfig: SlicerConfig;
  pricingEconomics: PricingEconomics;
  qualityNotes: string[];
}

export interface SpoolInventory {
  id: string;
  name: string;
  material: 'PETG' | 'PLA_TOUGH' | 'TPU_FLEX' | 'CF_PETG' | 'FOOD_PETG';
  color: string;
  colorHex: string;
  spoolWeightGrams: number;
  remainingGrams: number;
  costPerKg: number;
  temperatureNozzle: number;
  temperatureBed: number;
  recommendedFor: string;
}

export interface ProductionOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  customerCompany: string;
  partName: string;
  category: string;
  material: string;
  quantity: number;
  estimatedGrams: number;
  printTimeMinutes: number;
  quotedPrice: number;
  materialCost: number;
  netMargin: number;
  status: 'QUEUED' | 'PRINTING' | 'COOLING' | 'QUALITY_CHECK' | 'DISPATCHED' | 'DELIVERED';
  progressPercent: number;
  reorderToken: string;
  createdAt: string;
  specs: {
    dimensions: string;
    infillPercent: number;
    wallPerimeters: number;
    layerHeightMm: number;
  };
}

export interface CatalogItem {
  id: string;
  title: string;
  targetBusiness: string;
  problemSolved: string;
  oemDelayOrPrice: string;
  microfactoryPrice: number;
  materialCost: number;
  printTimeMinutes: number;
  polymer: string;
  image: string;
  initialDimensions: DimensionsMm;
  category: 'Food Service & Pantry' | 'Warehouse & Logistics' | 'Industrial & Repair' | 'Automation & Fixtures';
}
