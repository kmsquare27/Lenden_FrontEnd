export interface Charge {
  minAmount: number;
  maxAmount: number;
  fixedCharge: number;
  chargeSelector: string;
  percentageCharge: number;
}

export interface CommissionSelectorType {
  selectorCode: number;
  selectorType: string;
}
