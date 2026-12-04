export type MethodId = 'hamilton' | 'jefferson' | 'adams' | 'webster';

export interface EntityInput {
  id: string;
  name: string;
  population: number;
}

export interface EntityApportionment {
  id: string;
  name: string;
  population: number;
  populationSharePct: number;
  standardQuota: number;
  lowerQuota: number;
  upperQuota: number;
  remainder: number;
  remainderRank: number | null;
  extraSeatFromRemainder: boolean;
  modifiedQuota: number | null;
  seats: number;
  seatSharePct: number;
  quotaDiff: number;
  quotaStatus: 'within' | 'upper_violation' | 'lower_violation';
}

export interface MethodResult {
  method: MethodId;
  label: string;
  feasible: boolean;
  infeasibleReason?: string;
  standardDivisor: number;
  modifiedDivisor: number | null;
  divisorRange: {
    min: number;
    max: number | null; // null represents +Infinity
  } | null;
  usedStandardDivisor: boolean;
  hasTie: boolean;
  tieNote?: string;
  totalSeatsAllocated: number;
  withinQuotaRule: boolean;
  upperViolations: number;
  lowerViolations: number;
  gallagherIndex: number;
  totalAbsDeviation: number;
  rows: EntityApportionment[];
}

export interface AllMethodsSummary {
  totalPopulation: number;
  totalSeats: number;
  standardDivisor: number;
  hamilton: MethodResult;
  jefferson: MethodResult;
  adams: MethodResult;
  webster: MethodResult;
}

export interface PresetDataset {
  id: string;
  name: string;
  shortLabel: string;
  description: string;
  totalSeats: number;
  entities: EntityInput[];
}

export const PRESET_DATASETS: PresetDataset[] = [
  {
    id: 'us-1792',
    name: '1792 U.S. House Apportionment (15 States)',
    shortLabel: '1792 U.S. House',
    description:
      'The first U.S. congressional apportionment using 1790 census apportionment populations—where George Washington vetoed Hamilton’s bill and Jefferson’s method was enacted.',
    totalSeats: 105,
    entities: [
      { id: 'va', name: 'Virginia', population: 630560 },
      { id: 'ma', name: 'Massachusetts', population: 475327 },
      { id: 'pa', name: 'Pennsylvania', population: 432879 },
      { id: 'nc', name: 'North Carolina', population: 353523 },
      { id: 'ny', name: 'New York', population: 331589 },
      { id: 'md', name: 'Maryland', population: 278514 },
      { id: 'ct', name: 'Connecticut', population: 236841 },
      { id: 'sc', name: 'South Carolina', population: 206236 },
      { id: 'nj', name: 'New Jersey', population: 179570 },
      { id: 'nh', name: 'New Hampshire', population: 141822 },
      { id: 'vt', name: 'Vermont', population: 85533 },
      { id: 'ga', name: 'Georgia', population: 70835 },
      { id: 'ky', name: 'Kentucky', population: 68705 },
      { id: 'ri', name: 'Rhode Island', population: 68446 },
      { id: 'de', name: 'Delaware', population: 55540 },
    ],
  },
  {
    id: 'quota-violation',
    name: 'Quota Rule Violation Demo (5 States)',
    shortLabel: 'Quota Violation',
    description:
      'At 100 seats, Jefferson violates the Upper Quota for Alpha (72 vs. 71) while Adams violates the Lower Quota (68 vs. 70). Hamilton and Webster both stay within quota.',
    totalSeats: 100,
    entities: [
      { id: 'alpha', name: 'State Alpha', population: 70200 },
      { id: 'beta', name: 'State Beta', population: 7600 },
      { id: 'gamma', name: 'State Gamma', population: 7500 },
      { id: 'delta', name: 'State Delta', population: 7400 },
      { id: 'epsilon', name: 'State Epsilon', population: 7300 },
    ],
  },
  {
    id: 'alabama-paradox',
    name: 'Alabama Paradox Demo (3 States)',
    shortLabel: 'Alabama Paradox',
    description:
      'Increase Total Seats from 10 to 11: under Hamilton’s method, State C drops from 2 seats down to 1 seat even though total house size grew.',
    totalSeats: 10,
    entities: [
      { id: 'state-a', name: 'State A', population: 431 },
      { id: 'state-b', name: 'State B', population: 429 },
      { id: 'state-c', name: 'State C', population: 140 },
    ],
  },
  {
    id: 'student-senate',
    name: 'University Student Senate (6 Departments)',
    shortLabel: 'Student Senate',
    description:
      'Allocating 25 representative seats across six academic divisions by enrolled student headcount.',
    totalSeats: 25,
    entities: [
      { id: 'eng', name: 'Engineering', population: 4820 },
      { id: 'artsci', name: 'Arts & Sciences', population: 3910 },
      { id: 'bus', name: 'Business', population: 2640 },
      { id: 'health', name: 'Health Sciences', population: 1980 },
      { id: 'edu', name: 'Education', population: 1150 },
      { id: 'arch', name: 'Architecture', population: 740 },
    ],
  },
];

export const METHOD_META: Record<
  MethodId,
  {
    name: string;
    shortName: string;
    subtitle: string;
    roundingLabel: string;
    biasSummary: string;
    historicalNote: string;
    formulaText: string;
  }
> = {
  hamilton: {
    name: "Hamilton's Method",
    shortName: 'Hamilton',
    subtitle: 'Largest Remainder Method',
    roundingLabel: 'Floor + Largest Remainders',
    biasSummary: 'Neutral to state size; always satisfies the Quota Rule, but susceptible to Alabama, Population, and New States paradoxes.',
    historicalNote: 'Proposed by Alexander Hamilton in 1792 and passed by Congress before receiving the first presidential veto by George Washington.',
    formulaText: 'qᵢ = pᵢ / D, assign ⌊qᵢ⌋, then +1 to largest (qᵢ − ⌊qᵢ⌋)',
  },
  jefferson: {
    name: "Jefferson's Method",
    shortName: 'Jefferson',
    subtitle: 'Greatest Divisors (D’Hondt)',
    roundingLabel: 'Round Down ⌊pᵢ / d⌋',
    biasSummary: 'Favors larger states; immune to apportionment paradoxes, but can violate the Upper Quota.',
    historicalNote: 'Devised by Thomas Jefferson and used for U.S. Congressional apportionment from 1792 through 1832.',
    formulaText: 'Find modified d < D such that ∑ ⌊pᵢ / d⌋ = S',
  },
  adams: {
    name: "Adams's Method",
    shortName: 'Adams',
    subtitle: 'Smallest Divisors',
    roundingLabel: 'Round Up ⌈pᵢ / d⌉',
    biasSummary: 'Favors smaller states (guarantees ≥1 seat when S ≥ n); immune to paradoxes, but can violate the Lower Quota.',
    historicalNote: 'Proposed by John Quincy Adams in 1832 as a counterbalance to Jefferson’s large-state bias.',
    formulaText: 'Find modified d > D such that ∑ ⌈pᵢ / d⌉ = S',
  },
  webster: {
    name: "Webster's Method",
    shortName: 'Webster',
    subtitle: 'Major Fractions (Sainte-Laguë)',
    roundingLabel: 'Nearest Integer round(pᵢ / d)',
    biasSummary: 'Unbiased between large and small states; immune to paradoxes and rarely violates the Quota Rule in practice.',
    historicalNote: 'Advocated by Senator Daniel Webster and enacted for the 1840, 1910, and 1930 U.S. apportionments.',
    formulaText: 'Find modified d ≈ D such that ∑ round(pᵢ / d) = S',
  },
};

export function roundQuotaValue(value: number, method: 'jefferson' | 'adams' | 'webster'): number {
  const EPS = 1e-12;
  if (method === 'jefferson') {
    return Math.floor(value + EPS);
  }
  if (method === 'adams') {
    if (value <= EPS) return 0;
    return Math.ceil(value - EPS);
  }
  // Webster: standard half-up rounding
  return Math.floor(value + 0.5 + EPS);
}

function getQuotaStatus(
  seats: number,
  lowerQuota: number,
  upperQuota: number
): 'within' | 'upper_violation' | 'lower_violation' {
  if (seats > upperQuota) return 'upper_violation';
  if (seats < lowerQuota) return 'lower_violation';
  return 'within';
}

function computeDisproportionality(
  rows: { population: number; seats: number; standardQuota: number }[],
  totalPop: number,
  totalSeats: number
): { gallagherIndex: number; totalAbsDeviation: number } {
  if (totalPop <= 0 || totalSeats <= 0) {
    return { gallagherIndex: 0, totalAbsDeviation: 0 };
  }
  let sqSum = 0;
  let absSum = 0;
  for (const r of rows) {
    const popPct = (r.population / totalPop) * 100;
    const seatPct = (r.seats / totalSeats) * 100;
    sqSum += (seatPct - popPct) ** 2;
    absSum += Math.abs(r.seats - r.standardQuota);
  }
  return {
    gallagherIndex: Math.sqrt(0.5 * sqSum),
    totalAbsDeviation: absSum,
  };
}

export function calculateHamilton(entities: EntityInput[], totalSeats: number): MethodResult {
  const totalPop = entities.reduce((acc, e) => acc + Math.max(0, e.population), 0);
  if (entities.length === 0 || totalPop <= 0 || totalSeats <= 0) {
    return {
      method: 'hamilton',
      label: METHOD_META.hamilton.name,
      feasible: false,
      infeasibleReason: 'Provide at least one entity with positive population and at least 1 seat.',
      standardDivisor: 0,
      modifiedDivisor: null,
      divisorRange: null,
      usedStandardDivisor: true,
      hasTie: false,
      totalSeatsAllocated: 0,
      withinQuotaRule: true,
      upperViolations: 0,
      lowerViolations: 0,
      gallagherIndex: 0,
      totalAbsDeviation: 0,
      rows: [],
    };
  }

  const D = totalPop / totalSeats;
  const EPS = 1e-12;

  const base = entities.map((e, idx) => {
    const pop = Math.max(0, e.population);
    const q = pop / D;
    const lower = Math.floor(q + EPS);
    const upper = Math.ceil(q - EPS);
    const rem = Math.max(0, q - lower);
    return { idx, e, pop, q, lower, upper, rem };
  });

  const floorSum = base.reduce((acc, item) => acc + item.lower, 0);
  const remaining = Math.max(0, totalSeats - floorSum);

  const sortedByRem = [...base].sort((a, b) => {
    if (Math.abs(b.rem - a.rem) > 1e-11) return b.rem - a.rem;
    if (b.pop !== a.pop) return b.pop - a.pop;
    return a.idx - b.idx;
  });

  const rankByIdx = new Map<number, number>();
  const extraByIdx = new Map<number, boolean>();

  sortedByRem.forEach((item, rankIdx) => {
    rankByIdx.set(item.idx, rankIdx + 1);
    extraByIdx.set(item.idx, rankIdx < remaining);
  });

  let hasTie = false;
  let tieNote: string | undefined;
  if (remaining > 0 && remaining < sortedByRem.length) {
    const lastWinner = sortedByRem[remaining - 1];
    const firstLoser = sortedByRem[remaining];
    if (Math.abs(lastWinner.rem - firstLoser.rem) <= 1e-10) {
      hasTie = true;
      tieNote = `Exact remainder tie at ${lastWinner.rem.toFixed(4)} between ${lastWinner.e.name} and ${firstLoser.e.name}; broken by larger population.`;
    }
  }

  const rows: EntityApportionment[] = base.map((item) => {
    const extra = extraByIdx.get(item.idx) ?? false;
    const seats = item.lower + (extra ? 1 : 0);
    const status = getQuotaStatus(seats, item.lower, item.upper);
    return {
      id: item.e.id,
      name: item.e.name,
      population: item.pop,
      populationSharePct: (item.pop / totalPop) * 100,
      standardQuota: item.q,
      lowerQuota: item.lower,
      upperQuota: item.upper,
      remainder: item.rem,
      remainderRank: rankByIdx.get(item.idx) ?? null,
      extraSeatFromRemainder: extra,
      modifiedQuota: null,
      seats,
      seatSharePct: (seats / totalSeats) * 100,
      quotaDiff: seats - item.q,
      quotaStatus: status,
    };
  });

  const { gallagherIndex, totalAbsDeviation } = computeDisproportionality(rows, totalPop, totalSeats);

  return {
    method: 'hamilton',
    label: METHOD_META.hamilton.name,
    feasible: true,
    standardDivisor: D,
    modifiedDivisor: null,
    divisorRange: null,
    usedStandardDivisor: true,
    hasTie,
    tieNote,
    totalSeatsAllocated: rows.reduce((s, r) => s + r.seats, 0),
    withinQuotaRule: true,
    upperViolations: 0,
    lowerViolations: 0,
    gallagherIndex,
    totalAbsDeviation,
    rows,
  };
}

export function evaluateDivisorSeats(
  entities: EntityInput[],
  divisor: number,
  method: 'jefferson' | 'adams' | 'webster'
): number[] {
  if (divisor <= 0) return entities.map(() => 0);
  return entities.map((e) => {
    const pop = Math.max(0, e.population);
    if (pop === 0) return 0;
    return roundQuotaValue(pop / divisor, method);
  });
}

function computeExactDivisorRange(
  entities: EntityInput[],
  seats: number[],
  method: 'jefferson' | 'adams' | 'webster'
): { min: number; max: number | null } {
  let minD = 0;
  let maxD: number | null = null;

  for (let i = 0; i < entities.length; i++) {
    const pop = Math.max(0, entities[i].population);
    const s = seats[i];
    if (pop === 0) continue;

    if (method === 'jefferson') {
      // s <= pop / d < s + 1  =>  pop / (s + 1) < d <= pop / s
      const lower = pop / (s + 1);
      if (lower > minD) minD = lower;
      if (s > 0) {
        const upper = pop / s;
        if (maxD === null || upper < maxD) maxD = upper;
      }
    } else if (method === 'adams') {
      // s - 1 < pop / d <= s  =>  pop / s <= d < pop / (s - 1)
      if (s > 0) {
        const lower = pop / s;
        if (lower > minD) minD = lower;
      }
      if (s > 1) {
        const upper = pop / (s - 1);
        if (maxD === null || upper < maxD) maxD = upper;
      }
    } else {
      // Webster: s - 0.5 <= pop / d < s + 0.5  =>  pop / (s + 0.5) < d <= pop / (s - 0.5)
      const lower = pop / (s + 0.5);
      if (lower > minD) minD = lower;
      if (s > 0) {
        const upper = pop / (s - 0.5);
        if (maxD === null || upper < maxD) maxD = upper;
      }
    }
  }

  return { min: minD, max: maxD };
}

export function calculateDivisorMethod(
  entities: EntityInput[],
  totalSeats: number,
  method: 'jefferson' | 'adams' | 'webster'
): MethodResult {
  const totalPop = entities.reduce((acc, e) => acc + Math.max(0, e.population), 0);
  const positiveCount = entities.filter((e) => e.population > 0).length;

  if (entities.length === 0 || totalPop <= 0 || totalSeats <= 0) {
    return {
      method,
      label: METHOD_META[method].name,
      feasible: false,
      infeasibleReason: 'Provide at least one entity with positive population and at least 1 seat.',
      standardDivisor: 0,
      modifiedDivisor: null,
      divisorRange: null,
      usedStandardDivisor: false,
      hasTie: false,
      totalSeatsAllocated: 0,
      withinQuotaRule: true,
      upperViolations: 0,
      lowerViolations: 0,
      gallagherIndex: 0,
      totalAbsDeviation: 0,
      rows: [],
    };
  }

  if (method === 'adams' && totalSeats < positiveCount) {
    return {
      method,
      label: METHOD_META.adams.name,
      feasible: false,
      infeasibleReason: `Adams’s method rounds every positive population up to at least 1 seat, requiring at least ${positiveCount} seats (currently ${totalSeats}).`,
      standardDivisor: totalPop / totalSeats,
      modifiedDivisor: null,
      divisorRange: null,
      usedStandardDivisor: false,
      hasTie: false,
      totalSeatsAllocated: 0,
      withinQuotaRule: false,
      upperViolations: 0,
      lowerViolations: 0,
      gallagherIndex: 0,
      totalAbsDeviation: 0,
      rows: [],
    };
  }

  const D = totalPop / totalSeats;

  // First check if Standard Divisor D itself works!
  const stdSeats = evaluateDivisorSeats(entities, D, method);
  const stdSum = stdSeats.reduce((a, b) => a + b, 0);

  let chosenSeats: number[] | null = null;
  let chosenDivisor: number | null = null;
  let usedStandardDivisor = false;
  let hasTie = false;
  let tieNote: string | undefined;

  if (stdSum === totalSeats) {
    chosenSeats = stdSeats;
    usedStandardDivisor = true;
  } else {
    // Monotonic binary search over d > 0 (as d increases, total seats decreases or stays flat)
    let lo = D;
    let hi = D;
    const sumAt = (d: number) => evaluateDivisorSeats(entities, d, method).reduce((a, b) => a + b, 0);

    let guard = 0;
    while (sumAt(lo) < totalSeats && guard < 120) {
      lo *= 0.5;
      guard++;
    }
    guard = 0;
    while (sumAt(hi) > totalSeats && guard < 120) {
      hi *= 2;
      guard++;
    }

    for (let iter = 0; iter < 90; iter++) {
      const mid = (lo + hi) / 2;
      const seatsAtMid = evaluateDivisorSeats(entities, mid, method);
      const sMid = seatsAtMid.reduce((a, b) => a + b, 0);
      if (sMid === totalSeats) {
        chosenSeats = seatsAtMid;
        break;
      }
      if (sMid > totalSeats) {
        lo = mid;
      } else {
        hi = mid;
      }
    }

    if (!chosenSeats) {
      // Check slightly left or right, or handle an exact critical-point tie
      const leftSeats = evaluateDivisorSeats(entities, lo, method);
      const rightSeats = evaluateDivisorSeats(entities, hi, method);
      const sLeft = leftSeats.reduce((a, b) => a + b, 0);
      const sRight = rightSeats.reduce((a, b) => a + b, 0);

      if (sLeft === totalSeats) {
        chosenSeats = leftSeats;
      } else if (sRight === totalSeats) {
        chosenSeats = rightSeats;
      } else {
        // Exact tie at boundary divisor ~ (lo + hi)/2: break tie deterministically
        hasTie = true;
        const dTie = (lo + hi) / 2;
        chosenDivisor = dTie;
        // Start from rightSeats (strictly <= totalSeats) and award remaining seats to tied entities
        const baseSeats = [...rightSeats];
        const needed = totalSeats - sRight;
        const candidates = entities
          .map((e, idx) => ({
            idx,
            pop: Math.max(0, e.population),
            delta: leftSeats[idx] - rightSeats[idx],
          }))
          .filter((c) => c.delta > 0)
          .sort((a, b) => b.pop - a.pop || a.idx - b.idx);

        for (let k = 0; k < needed && k < candidates.length; k++) {
          baseSeats[candidates[k].idx] += 1;
        }
        chosenSeats = baseSeats;
        tieNote = `Exact divisor boundary tie at d ≈ ${formatDivisor(dTie)}; tied seats allocated by larger population.`;
      }
    }
  }

  const finalSeats = chosenSeats!;
  const range = hasTie ? null : computeExactDivisorRange(entities, finalSeats, method);

  if (usedStandardDivisor) {
    chosenDivisor = D;
  } else if (range) {
    if (range.max === null) {
      chosenDivisor = range.min * 1.15;
    } else {
      chosenDivisor = (range.min + range.max) / 2;
    }
  }

  const EPS = 1e-12;
  let upperViolations = 0;
  let lowerViolations = 0;

  const rows: EntityApportionment[] = entities.map((e, idx) => {
    const pop = Math.max(0, e.population);
    const q = pop / D;
    const lower = Math.floor(q + EPS);
    const upper = Math.ceil(q - EPS);
    const seats = finalSeats[idx];
    const status = getQuotaStatus(seats, lower, upper);
    if (status === 'upper_violation') upperViolations++;
    if (status === 'lower_violation') lowerViolations++;

    const modQ = chosenDivisor && chosenDivisor > 0 ? pop / chosenDivisor : null;

    return {
      id: e.id,
      name: e.name,
      population: pop,
      populationSharePct: (pop / totalPop) * 100,
      standardQuota: q,
      lowerQuota: lower,
      upperQuota: upper,
      remainder: Math.max(0, q - lower),
      remainderRank: null,
      extraSeatFromRemainder: false,
      modifiedQuota: modQ,
      seats,
      seatSharePct: (seats / totalSeats) * 100,
      quotaDiff: seats - q,
      quotaStatus: status,
    };
  });

  const { gallagherIndex, totalAbsDeviation } = computeDisproportionality(rows, totalPop, totalSeats);

  return {
    method,
    label: METHOD_META[method].name,
    feasible: true,
    standardDivisor: D,
    modifiedDivisor: chosenDivisor,
    divisorRange: range,
    usedStandardDivisor,
    hasTie,
    tieNote,
    totalSeatsAllocated: rows.reduce((s, r) => s + r.seats, 0),
    withinQuotaRule: upperViolations === 0 && lowerViolations === 0,
    upperViolations,
    lowerViolations,
    gallagherIndex,
    totalAbsDeviation,
    rows,
  };
}

export function calculateAllMethods(entities: EntityInput[], totalSeats: number): AllMethodsSummary {
  const totalPopulation = entities.reduce((acc, e) => acc + Math.max(0, e.population), 0);
  const standardDivisor = totalSeats > 0 ? totalPopulation / totalSeats : 0;

  return {
    totalPopulation,
    totalSeats,
    standardDivisor,
    hamilton: calculateHamilton(entities, totalSeats),
    jefferson: calculateDivisorMethod(entities, totalSeats, 'jefferson'),
    adams: calculateDivisorMethod(entities, totalSeats, 'adams'),
    webster: calculateDivisorMethod(entities, totalSeats, 'webster'),
  };
}

export interface DivisorCurvePoint {
  divisor: number;
  totalSeats: number;
}

export function computeDivisorCurve(
  entities: EntityInput[],
  method: 'jefferson' | 'adams' | 'webster',
  minDivisor: number,
  maxDivisor: number,
  samples = 140
): DivisorCurvePoint[] {
  if (minDivisor <= 0 || maxDivisor <= minDivisor || entities.length === 0) return [];
  const points: DivisorCurvePoint[] = [];
  const step = (maxDivisor - minDivisor) / samples;
  for (let i = 0; i <= samples; i++) {
    const d = minDivisor + i * step;
    const s = evaluateDivisorSeats(entities, d, method).reduce((a, b) => a + b, 0);
    points.push({ divisor: d, totalSeats: s });
  }
  return points;
}

export function formatDivisor(value: number): string {
  if (!Number.isFinite(value)) return '—';
  if (value >= 1000) return value.toLocaleString('en-US', { maximumFractionDigits: 2 });
  if (value >= 10) return value.toLocaleString('en-US', { maximumFractionDigits: 3 });
  return value.toLocaleString('en-US', { maximumFractionDigits: 4 });
}

export function parseCsvEntities(raw: string): EntityInput[] {
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const parsed: EntityInput[] = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    // Support CSV, TSV, or semicolon separated
    const parts = line.split(/[,\t;]+/).map((p) => p.trim().replace(/^"|"$/g, ''));
    if (parts.length < 2) continue;
    const name = parts[0];
    const numStr = parts[1].replace(/[\s_]/g, '');
    const pop = Number(numStr);
    // Skip header row if second column is non-numeric
    if (i === 0 && Number.isNaN(pop)) continue;
    if (!name || Number.isNaN(pop) || pop < 0) continue;
    parsed.push({
      id: `entity-${Date.now()}-${i}`,
      name,
      population: Math.round(pop),
    });
  }
  return parsed;
}

export function buildComparisonCsv(summary: AllMethodsSummary): string {
  const header = [
    'Entity',
    'Population',
    'Population Share (%)',
    'Standard Quota',
    'Lower Quota',
    'Upper Quota',
    'Hamilton Seats',
    'Jefferson Seats',
    'Adams Seats',
    'Webster Seats',
  ].join(',');

  const rows = summary.hamilton.rows.map((hRow, idx) => {
    const jSeats = summary.jefferson.feasible ? summary.jefferson.rows[idx]?.seats ?? '' : 'N/A';
    const aSeats = summary.adams.feasible ? summary.adams.rows[idx]?.seats ?? '' : 'N/A';
    const wSeats = summary.webster.feasible ? summary.webster.rows[idx]?.seats ?? '' : 'N/A';
    return [
      `"${hRow.name.replace(/"/g, '""')}"`,
      hRow.population,
      hRow.populationSharePct.toFixed(2),
      hRow.standardQuota.toFixed(4),
      hRow.lowerQuota,
      hRow.upperQuota,
      hRow.seats,
      jSeats,
      aSeats,
      wSeats,
    ].join(',');
  });

  const footer = [
    'TOTAL',
    summary.totalPopulation,
    '100.00',
    summary.totalSeats.toFixed(4),
    '',
    '',
    summary.hamilton.totalSeatsAllocated,
    summary.jefferson.feasible ? summary.jefferson.totalSeatsAllocated : 'N/A',
    summary.adams.feasible ? summary.adams.totalSeatsAllocated : 'N/A',
    summary.webster.feasible ? summary.webster.totalSeatsAllocated : 'N/A',
  ].join(',');

  return [header, ...rows, footer].join('\n');
}
