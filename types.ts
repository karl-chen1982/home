export enum Gender {
  MALE = 'Male',
  FEMALE = 'Female'
}

export interface PremiumResult {
  totalPremium: number;
  lifeInsuranceAmount: number; // User added amount in Wan (e.g. 100)
  ltcAmount: number; // Long Term Care amount in Wan (e.g. 3)
  breakdown: {
    bundle1: number;
    bundle2: number;
    termLife: number; // Cost of the added term life
    ltc: number; // Cost of LTC
  };
}