import { Gender, PremiumResult } from './types';
import { 
  getDecRate, 
  getXdeRate, 
  XHO_2B_RATES, 
  NIR_HI10_RATES,
  getFcaRate,
  U5_HS20_RATES,
  L6D01_RATES,
  getC2Rate,
  N2_PLAN2_OCC1_PREMIUM,
  getFd6Rate,
  getXtcRate
} from './data';

// Helper to get band key
const getAgeBand = (age: number, bands: string[]): string => {
  for (const band of bands) {
    if (band.includes('+')) {
      const min = parseInt(band.replace('+', ''));
      if (age >= min) return band;
    } else if (band.includes('-') && !band.includes('M') && !band.includes('F')) {
        const [min, max] = band.split('-').map(Number);
        if (age >= min && age <= max) return band;
    } else if (band.endsWith('-')) {
        const max = parseInt(band.replace('-', ''));
        if (age <= max) return band;
    }
  }
  return bands[bands.length - 1]; // Fallback
};

export const calculatePremiumForAge = (
  gender: Gender, 
  age: number, 
  lifeInsuranceWan: number = 0,
  ltcWan: number = 0
): PremiumResult => {
  const genderPrefix = gender === Gender.MALE ? 'M' : 'F';

  // --- BUNDLE 1 (Global Life) ---
  
  // 1. DEC (Level Premium): 200k (20 units of 10k)
  let decTermIndex = 0;
  if (age <= 40) { decTermIndex = 4; } // 30yr
  else if (age <= 45) { decTermIndex = 3; } // 25yr
  else if (age <= 50) { decTermIndex = 2; } // 20yr
  else if (age <= 55) { decTermIndex = 1; } // 15yr
  else { decTermIndex = 0; } // 10yr

  const decBaseRate = getDecRate(gender, age, decTermIndex);
  const decVal = decBaseRate * (200000 / 10000);

  // 2. XDE (YRT): 800k (80 units)
  const xdeRate = getXdeRate(gender, age);
  const xdeVal = xdeRate * 80;

  // 3. XHO (Medical): Plan 2B
  const xhoBands = ['0-4', '5-9', '10-14', '15-19', '20-24', '25-29', '30-34', '35-39', '40-44', '45-49', '50-54', '55-59', '60-64', '65-69'];
  const xhoBand = getAgeBand(age, xhoBands);
  const xhoKey = `${genderPrefix}_${xhoBand}`;
  const xhoVal = XHO_2B_RATES[xhoKey] || 0;

  // 4. NIR (Term Life): HI-10
  let nirKey = '';
  if (age <= 19) nirKey = `${genderPrefix}_0-19`;
  else if (age >= 65) nirKey = `${genderPrefix}_65+`;
  else {
      const nirBands = ['20-24', '25-29', '30-34', '35-39', '40-44', '45-49', '50-54', '55-59', '60-64'];
      const found = getAgeBand(age, nirBands);
      nirKey = `${genderPrefix}_${found}`;
  }
  const nirVal = NIR_HI10_RATES[nirKey] || NIR_HI10_RATES[`${genderPrefix}_60-64`];

  const b1Total = decVal + xdeVal + xhoVal + nirVal;

  // --- BUNDLE 2 (Shin Kong) ---

  // 1. FCA (Level Premium): 100k (10 units of 10k)
  let fcaTermIndex = 0;
  if (age <= 45) { fcaTermIndex = 2; } // 20yr
  else if (age <= 50) { fcaTermIndex = 1; } // 15yr
  else { fcaTermIndex = 0; } // 10yr

  const fcaBaseRate = getFcaRate(gender, age, fcaTermIndex);
  const fcaVal = fcaBaseRate * (100000 / 10000);

  // 2. U5 (Medical): HS-20
  let u5Band = '';
  if (age <= 19) u5Band = '0-19';
  else if (age >= 65) u5Band = '65-69';
  else {
      const lower = Math.floor(age / 5) * 5;
      u5Band = `${lower}-${lower+4}`;
  }
  const u5Key = `${genderPrefix}_${u5Band}`;
  const u5Val = U5_HS20_RATES[u5Key] || 0;

  // 3. L6D01 (Accident Med): 50k
  let l6dKey = '';
  if (age <= 15) l6dKey = '0-15';
  else if (age <= 50) l6dKey = '16-50';
  else l6dKey = '51-75';
  const l6dVal = L6D01_RATES[l6dKey as keyof typeof L6D01_RATES] || 0;

  // 4. C2 (Cancer YRT): 1 Million (10 units of 100k)
  const c2Rate = getC2Rate(gender, age);
  const c2Val = c2Rate * 10;

  // 5. N2 (Accident): 200k Plan 2
  const n2Val = N2_PLAN2_OCC1_PREMIUM;

  const b2Total = fcaVal + u5Val + l6dVal + c2Val + n2Val;

  // --- Optional Term Life (FD6) ---
  // Rate is per 100,000 (10 萬). 
  // lifeInsuranceWan input is in "Wan" (10,000). 
  // e.g. Input 100 Wan -> 100 / 10 = 10 units.
  let termLifeVal = 0;
  if (lifeInsuranceWan > 0) {
    const fd6Rate = getFd6Rate(gender, age);
    const units = lifeInsuranceWan / 10;
    termLifeVal = fd6Rate * units;
  }

  // --- Optional Long Term Care (XTC) ---
  // Rate is per 1,000 Sum Assured. Sum Assured = Monthly Benefit (Wan * 10,000).
  // Formula: (MonthlyBenefit / 1,000) * Rate
  let ltcVal = 0;
  if (ltcWan > 0) {
    const xtcRate = getXtcRate(gender, age);
    const monthlyAmt = ltcWan * 10000;
    ltcVal = (monthlyAmt / 1000) * xtcRate;
  }

  return {
    totalPremium: b1Total + b2Total + termLifeVal + ltcVal,
    lifeInsuranceAmount: lifeInsuranceWan,
    ltcAmount: ltcWan,
    breakdown: {
      bundle1: b1Total,
      bundle2: b2Total,
      termLife: termLifeVal,
      ltc: ltcVal
    }
  };
};