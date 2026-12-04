import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Minus,
  Plus,
} from 'lucide-react';
import {
  EntityInput,
  MethodId,
  calculateHamilton,
  roundQuotaValue,
} from './utils/apportionment';

const DEFAULT_PROVINCES: EntityInput[] = [
  { id: 'p-1', name: 'A', population: 251 },
  { id: 'p-2', name: 'B', population: 379 },
  { id: 'p-3', name: 'C', population: 154 },
  { id: 'p-4', name: 'D', population: 228 },
  { id: 'p-5', name: 'E', population: 195 },
  { id: 'p-6', name: 'F', population: 217 },
];
const DEFAULT_SEATS = 100;

const ISLANDS_PROVINCES: EntityInput[] = [
  { id: 'i-1', name: 'Oahu', population: 953207 },
  { id: 'i-2', name: 'Hawaii', population: 185079 },
  { id: 'i-3', name: 'Maui', population: 154834 },
  { id: 'i-4', name: 'Kauai', population: 67091 },
  { id: 'i-5', name: 'Molokai', population: 7345 },
  { id: 'i-6', name: 'Lanai', population: 3135 },
];
const ISLANDS_SEATS = 100;

interface MethodTheme {
  id: MethodId;
  tabLabel: string;
  title: string;
  helper: string;
  quotaRowLabel: string;
  // Accessible high-contrast palette tokens (all tested for >= 10:1 text contrast with #0F172A)
  pageBg: string;
  surfaceBg: string;
  headerBg: string;
  controlBg: string;
  activeTabBg: string;
  borderColor: string;
}

const METHOD_TABS: MethodTheme[] = [
  {
    id: 'hamilton',
    tabLabel: 'Hamilton',
    title: "Hamilton's Method",
    helper:
      'Find each standard quota, take the lower quota, and award remaining seats to the largest decimal remainders.',
    quotaRowLabel: 'Lower quota',
    pageBg: '#FEFCE8', // soft warm ivory-yellow canvas
    surfaceBg: '#FEF9C3', // light yellow calculator surface
    headerBg: '#FEF08A', // slightly deeper light yellow header/label cells
    controlBg: '#FEF3C7',
    activeTabBg: '#FEF08A',
    borderColor: '#A16207',
  },
  {
    id: 'jefferson',
    tabLabel: 'Jefferson',
    title: "Jefferson's Method",
    helper:
      'Find a modified divisor and round every modified quota down (lower quota) until the total equals the number of seats.',
    quotaRowLabel: 'Modified Lower quota',
    pageBg: '#F4F7E2', // gentle lime-olive canvas
    surfaceBg: '#DCE896', // accessible lime olive calculator surface
    headerBg: '#CBD975', // richer lime olive header/label cells
    controlBg: '#D4E285',
    activeTabBg: '#CBD975',
    borderColor: '#4D5E18',
  },
  {
    id: 'adams',
    tabLabel: 'Adams',
    title: "Adams's Method",
    helper:
      'Find a modified divisor and round every modified quota up (upper quota) until the total equals the number of seats.',
    quotaRowLabel: 'Modified Upper quota',
    pageBg: '#F0FDF4', // soft mint-green canvas
    surfaceBg: '#DCFCE7', // light green calculator surface
    headerBg: '#BBF7D0', // slightly deeper light green header/label cells
    controlBg: '#D1FAE5',
    activeTabBg: '#BBF7D0',
    borderColor: '#15803D',
  },
  {
    id: 'webster',
    tabLabel: 'Webster',
    title: "Webster's Method",
    helper:
      'Find a modified divisor and round each modified quota to the nearest whole number until the total equals the number of seats.',
    quotaRowLabel: 'Modified Rounded quota',
    pageBg: '#F0FDFA', // soft aqua canvas
    surfaceBg: '#CCFBF1', // light turquoise calculator surface
    headerBg: '#99F6E4', // slightly deeper light turquoise header/label cells
    controlBg: '#B2F5EA',
    activeTabBg: '#99F6E4',
    borderColor: '#0F766E',
  },
];

function formatFive(n: number): string {
  if (!Number.isFinite(n)) return '';
  return n.toFixed(5);
}

export default function App() {
  const [activeMethod, setActiveMethod] = useState<MethodId>('hamilton');
  const [provinces, setProvinces] = useState<EntityInput[]>(() =>
    DEFAULT_PROVINCES.map((p) => ({ ...p }))
  );
  const [seatsInput, setSeatsInput] = useState<string>(String(DEFAULT_SEATS));

  // Per-divisor-method string inputs so students can experiment freely; null syncs to Standard Divisor
  const [modifiedDivisorInputs, setModifiedDivisorInputs] = useState<
    Record<'jefferson' | 'adams' | 'webster', string | null>
  >({
    jefferson: null,
    adams: null,
    webster: null,
  });

  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const totalPopulation = useMemo(
    () => provinces.reduce((sum, p) => sum + Math.max(0, p.population), 0),
    [provinces]
  );

  const totalSeats = useMemo(() => {
    const parsed = parseInt(seatsInput, 10);
    return Number.isNaN(parsed) || parsed < 1 ? 1 : Math.min(100000, parsed);
  }, [seatsInput]);

  const standardDivisor = useMemo(
    () => (totalSeats > 0 && totalPopulation > 0 ? totalPopulation / totalSeats : 0),
    [totalPopulation, totalSeats]
  );

  const activeTabMeta = METHOD_TABS.find((t) => t.id === activeMethod)!;

  const hamiltonResult = useMemo(
    () => calculateHamilton(provinces, totalSeats),
    [provinces, totalSeats]
  );

  const activeDivisorMethod =
    activeMethod === 'hamilton' ? null : (activeMethod as 'jefferson' | 'adams' | 'webster');

  const activeDivisorText = useMemo(() => {
    if (!activeDivisorMethod) return '';
    const custom = modifiedDivisorInputs[activeDivisorMethod];
    if (custom !== null) return custom;
    return standardDivisor > 0 ? formatFive(standardDivisor) : '';
  }, [activeDivisorMethod, modifiedDivisorInputs, standardDivisor]);

  const activeDivisorValue = useMemo(() => {
    const parsed = parseFloat(activeDivisorText);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  }, [activeDivisorText]);

  const divisorEval = useMemo(() => {
    if (!activeDivisorMethod) return null;
    if (activeDivisorValue <= 0 || provinces.length === 0 || totalPopulation <= 0) {
      return {
        exactQuotas: provinces.map(() => 0),
        roundedQuotas: provinces.map(() => 0),
        totalAllocated: 0,
        status: 'invalid' as const,
      };
    }

    const exactQuotas = provinces.map((p) => Math.max(0, p.population) / activeDivisorValue);
    const roundedQuotas = exactQuotas.map((q) => roundQuotaValue(q, activeDivisorMethod));
    const totalAllocated = roundedQuotas.reduce((s, v) => s + v, 0);

    const positiveCount = provinces.filter((p) => p.population > 0).length;
    if (activeDivisorMethod === 'adams' && totalSeats < positiveCount) {
      return {
        exactQuotas,
        roundedQuotas,
        totalAllocated,
        status: 'impossible' as const,
      };
    }

    const status =
      totalAllocated === totalSeats
        ? ('exact' as const)
        : totalAllocated < totalSeats
          ? ('too_low' as const)
          : ('too_high' as const);

    return {
      exactQuotas,
      roundedQuotas,
      totalAllocated,
      status,
    };
  }, [activeDivisorMethod, activeDivisorValue, provinces, totalPopulation, totalSeats]);

  const handleProvinceNameChange = (id: string, name: string) => {
    setProvinces((prev) => prev.map((p) => (p.id === id ? { ...p, name } : p)));
  };

  const handleProvincePopChange = (id: string, raw: string) => {
    const cleaned = raw.replace(/[^0-9]/g, '');
    const pop = cleaned === '' ? 0 : Number(cleaned);
    setProvinces((prev) => prev.map((p) => (p.id === id ? { ...p, population: pop } : p)));
  };

  const handleAddProvince = () => {
    if (provinces.length >= 12) return;
    const nextLetter = String.fromCharCode(65 + provinces.length);
    setProvinces((prev) => [
      ...prev,
      { id: `p-${Date.now()}`, name: nextLetter, population: 150 },
    ]);
  };

  const handleRemoveProvince = (id: string) => {
    if (provinces.length <= 2) return;
    setProvinces((prev) => prev.filter((p) => p.id !== id));
  };

  const handleReset = () => {
    setProvinces(DEFAULT_PROVINCES.map((p) => ({ ...p })));
    setSeatsInput(String(DEFAULT_SEATS));
    setModifiedDivisorInputs({ jefferson: null, adams: null, webster: null });
  };

  const handleLoadIslands = () => {
    setProvinces(ISLANDS_PROVINCES.map((p) => ({ ...p })));
    setSeatsInput(String(ISLANDS_SEATS));
    setModifiedDivisorInputs({ jefferson: null, adams: null, webster: null });
  };

  const handleModifiedDivisorChange = (val: string) => {
    if (!activeDivisorMethod) return;
    setModifiedDivisorInputs((prev) => ({ ...prev, [activeDivisorMethod]: val }));
  };

  const handleTabKeyDown = (e: React.KeyboardEvent, idx: number) => {
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % METHOD_TABS.length;
    else if (e.key === 'ArrowLeft')
      nextIdx = (idx - 1 + METHOD_TABS.length) % METHOD_TABS.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = METHOD_TABS.length - 1;

    if (nextIdx !== null) {
      e.preventDefault();
      setActiveMethod(METHOD_TABS[nextIdx].id);
      tabRefs.current[nextIdx]?.focus();
    }
  };

  const colCount = provinces.length + 2;

  return (
    <div
      className="min-h-screen text-slate-950 flex flex-col items-center justify-start py-10 px-4 sm:px-6 transition-colors duration-200"
      style={{ backgroundColor: activeTabMeta.pageBg }}
    >
      <main className="w-full max-w-[1220px] space-y-6">
        {/* Strictly 4 Method Tabs — No Other Menu */}
        <div className="flex justify-center">
          <div
            role="tablist"
            aria-label="Apportionment Methods"
            className="inline-flex flex-wrap items-center justify-center gap-2 p-1.5 bg-white border border-slate-400 rounded-xl shadow-xs"
          >
            {METHOD_TABS.map((tab, idx) => {
              const isSelected = activeMethod === tab.id;
              return (
                <button
                  key={tab.id}
                  ref={(el) => {
                    tabRefs.current[idx] = el;
                  }}
                  id={`tab-${tab.id}`}
                  role="tab"
                  type="button"
                  aria-selected={isSelected}
                  aria-controls="calculator-panel"
                  tabIndex={isSelected ? 0 : -1}
                  onClick={() => setActiveMethod(tab.id)}
                  onKeyDown={(e) => handleTabKeyDown(e, idx)}
                  style={{
                    backgroundColor: isSelected ? tab.activeTabBg : 'transparent',
                    borderColor: isSelected ? tab.borderColor : 'transparent',
                  }}
                  className={`min-h-[42px] px-5 py-2 text-sm font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-950 ${
                    isSelected
                      ? 'text-slate-950'
                      : 'text-slate-800 hover:bg-slate-100 hover:text-slate-950'
                  }`}
                >
                  {tab.tabLabel}
                </button>
              );
            })}
          </div>
        </div>

        {/* Method Title & Student Helper */}
        <div
          id="calculator-panel"
          role="tabpanel"
          aria-labelledby={`tab-${activeMethod}`}
          className="space-y-5"
        >
          <div className="text-center space-y-1.5">
            <h1
              className="text-3xl font-semibold tracking-tight text-slate-950"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {activeTabMeta.title}
            </h1>
            <p className="text-sm font-medium text-slate-800 max-w-2xl mx-auto">
              {activeTabMeta.helper}
            </p>
          </div>

          {/* Colored Accessible Calculator Table */}
          <div
            className="rounded-xl border-2 shadow-sm overflow-hidden transition-colors duration-200"
            style={{
              backgroundColor: activeTabMeta.surfaceBg,
              borderColor: activeTabMeta.borderColor,
            }}
          >
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-sm text-slate-950">
                <caption className="sr-only">
                  {activeTabMeta.title} interactive apportionment calculator
                </caption>

                {/* Row 1: Province Headers */}
                <thead>
                  <tr
                    style={{
                      backgroundColor: activeTabMeta.headerBg,
                      borderBottom: `1.5px solid ${activeTabMeta.borderColor}`,
                    }}
                  >
                    <th
                      scope="col"
                      className="py-3 px-4 text-left font-bold text-slate-950 whitespace-nowrap w-52"
                      style={{ borderRight: `1px solid ${activeTabMeta.borderColor}` }}
                    >
                      Province
                    </th>
                    {provinces.map((prov) => (
                      <th
                        key={prov.id}
                        scope="col"
                        className="py-2 px-2 text-center font-bold text-slate-950 min-w-[104px]"
                        style={{ borderRight: `1px solid ${activeTabMeta.borderColor}` }}
                      >
                        <div className="flex items-center justify-center gap-1">
                          <input
                            type="text"
                            value={prov.name}
                            aria-label={`Province ${prov.name} name`}
                            onChange={(e) => handleProvinceNameChange(prov.id, e.target.value)}
                            className="w-full min-h-[36px] text-center font-bold text-slate-950 bg-white/60 hover:bg-white focus:bg-white border border-slate-500/50 focus:border-slate-950 rounded px-1.5 py-1 focus:outline-2 focus:outline-slate-950"
                          />
                          {provinces.length > 2 && (
                            <button
                              type="button"
                              onClick={() => handleRemoveProvince(prov.id)}
                              title={`Remove ${prov.name}`}
                              aria-label={`Remove ${prov.name}`}
                              className="min-w-[28px] min-h-[28px] flex items-center justify-center text-slate-800 hover:bg-white hover:text-red-800 rounded transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-slate-950"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </th>
                    ))}
                    <th
                      scope="col"
                      className="py-2.5 px-3 text-center font-bold text-slate-950 min-w-[230px]"
                    >
                      <div className="flex items-center justify-center gap-2">
                        <span>Total</span>
                        {provinces.length < 12 && (
                          <button
                            type="button"
                            onClick={handleAddProvince}
                            title="Add province column"
                            aria-label="Add province column"
                            className="inline-flex items-center justify-center w-7 h-7 bg-white/80 text-slate-950 border border-slate-600 hover:bg-white rounded transition-colors focus-visible:outline-2 focus-visible:outline-slate-950"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {/* Row 2: Population Inputs */}
                  <tr style={{ borderBottom: `1px solid ${activeTabMeta.borderColor}` }}>
                    <th
                      scope="row"
                      className="py-2.5 px-4 text-left font-bold text-slate-950 whitespace-nowrap"
                      style={{
                        backgroundColor: activeTabMeta.headerBg,
                        borderRight: `1px solid ${activeTabMeta.borderColor}`,
                      }}
                    >
                      Population
                    </th>
                    {provinces.map((prov) => (
                      <td
                        key={prov.id}
                        className="p-2"
                        style={{ borderRight: `1px solid ${activeTabMeta.borderColor}` }}
                      >
                        <input
                          type="text"
                          inputMode="numeric"
                          aria-label={`${prov.name} population`}
                          value={prov.population}
                          onChange={(e) => handleProvincePopChange(prov.id, e.target.value)}
                          className="w-full min-h-[40px] px-2.5 py-1.5 font-mono tabular-nums text-sm font-medium text-slate-950 bg-white border border-slate-600 rounded-md focus:outline-2 focus:outline-slate-950"
                        />
                      </td>
                    ))}
                    <td className="p-2">
                      <input
                        type="text"
                        readOnly
                        aria-label="Total population"
                        value={totalPopulation}
                        className="w-full min-h-[40px] px-2.5 py-1.5 font-mono tabular-nums text-sm font-bold text-slate-950 bg-white/85 border border-slate-600 rounded-md focus:outline-2 focus:outline-slate-950"
                      />
                    </td>
                  </tr>

                  {/* Row 3: Seats, Standard Divisor, Modified Divisor, Reset, Islands */}
                  <tr
                    style={{
                      backgroundColor: activeTabMeta.controlBg,
                      borderBottom: `1px solid ${activeTabMeta.borderColor}`,
                    }}
                  >
                    <td colSpan={colCount} className="p-3">
                      <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="flex flex-wrap items-center gap-5">
                          {/* Number of seats */}
                          <label className="inline-flex items-center gap-2 text-sm font-bold text-slate-950 whitespace-nowrap">
                            <span>Number of seats:</span>
                            <input
                              type="text"
                              inputMode="numeric"
                              value={seatsInput}
                              onChange={(e) => {
                                const cleaned = e.target.value.replace(/[^0-9]/g, '');
                                setSeatsInput(cleaned);
                              }}
                              onBlur={() => {
                                if (!seatsInput || parseInt(seatsInput, 10) < 1) {
                                  setSeatsInput('1');
                                }
                              }}
                              className="w-24 min-h-[40px] px-2.5 py-1.5 font-mono tabular-nums text-sm font-semibold text-slate-950 bg-white border border-slate-600 rounded-md focus:outline-2 focus:outline-slate-950"
                            />
                          </label>

                          {/* Standard divisor */}
                          <label className="inline-flex items-center gap-2 text-sm font-bold text-slate-950 whitespace-nowrap">
                            <span>Standard divisor:</span>
                            <input
                              type="text"
                              readOnly
                              value={standardDivisor > 0 ? formatFive(standardDivisor) : '—'}
                              className="w-28 min-h-[40px] px-2.5 py-1.5 font-mono tabular-nums text-sm font-semibold text-slate-950 bg-white/85 border border-slate-600 rounded-md focus:outline-2 focus:outline-slate-950"
                            />
                          </label>

                          {/* Modified divisor (for Jefferson, Adams, Webster — student enters manually) */}
                          {activeDivisorMethod && (
                            <label
                              htmlFor="modified-divisor-input"
                              className="inline-flex items-center gap-2 text-sm font-bold text-slate-950 whitespace-nowrap"
                            >
                              <span>Modified divisor:</span>
                              <input
                                id="modified-divisor-input"
                                type="text"
                                inputMode="decimal"
                                value={activeDivisorText}
                                onChange={(e) => handleModifiedDivisorChange(e.target.value)}
                                className="w-32 min-h-[40px] px-2.5 py-1.5 font-mono tabular-nums text-sm font-semibold text-slate-950 bg-white border border-slate-700 rounded-md focus:outline-2 focus:outline-slate-950"
                              />
                            </label>
                          )}
                        </div>

                        {/* Reset & Islands buttons */}
                        <div className="flex items-center gap-2 ml-auto">
                          <button
                            type="button"
                            onClick={handleReset}
                            className="min-h-[40px] px-4 py-2 text-xs font-bold text-slate-950 bg-white border border-slate-700 rounded-md hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-slate-950"
                          >
                            Reset
                          </button>
                          <button
                            type="button"
                            onClick={handleLoadIslands}
                            className="min-h-[40px] px-4 py-2 text-xs font-bold text-slate-950 bg-white border border-slate-700 rounded-md hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-slate-950"
                          >
                            Islands
                          </button>
                        </div>
                      </div>
                    </td>
                  </tr>

                  {/* Method-Specific Calculation Rows */}
                  {activeMethod === 'hamilton' ? (
                    <HamiltonRows
                      result={hamiltonResult}
                      provincesCount={provinces.length}
                      totalSeats={totalSeats}
                      headerBg={activeTabMeta.headerBg}
                      borderColor={activeTabMeta.borderColor}
                    />
                  ) : (
                    <DivisorRows
                      quotaRowLabel={activeTabMeta.quotaRowLabel}
                      provinces={provinces}
                      totalSeats={totalSeats}
                      divisorEval={divisorEval!}
                      headerBg={activeTabMeta.headerBg}
                      borderColor={activeTabMeta.borderColor}
                    />
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

const HamiltonRows: React.FC<{
  result: ReturnType<typeof calculateHamilton>;
  provincesCount: number;
  totalSeats: number;
  headerBg: string;
  borderColor: string;
}> = ({ result, provincesCount, totalSeats, headerBg, borderColor }) => {
  const lowerSum = result.rows.reduce((s, r) => s + r.lowerQuota, 0);
  const extraCount = result.rows.filter((r) => r.extraSeatFromRemainder).length;
  const quotaSum = result.rows.reduce((s, r) => s + r.standardQuota, 0);
  const winners = result.rows
    .filter((r) => r.extraSeatFromRemainder)
    .map((r) => r.name)
    .join(', ');

  return (
    <>
      {/* Standard Exact Quota */}
      <tr style={{ borderBottom: `1px solid ${borderColor}` }}>
        <th
          scope="row"
          className="py-2.5 px-4 text-left font-bold text-slate-950 whitespace-nowrap"
          style={{ backgroundColor: headerBg, borderRight: `1px solid ${borderColor}` }}
        >
          Standard Exact quota
        </th>
        {result.rows.map((row) => (
          <td key={row.id} className="p-2" style={{ borderRight: `1px solid ${borderColor}` }}>
            <div className="min-h-[38px] px-2.5 py-1.5 font-mono tabular-nums text-sm text-slate-950 bg-white border border-slate-500 rounded-md flex items-center">
              {formatFive(row.standardQuota)}
            </div>
          </td>
        ))}
        <td className="p-2">
          <div className="min-h-[38px] px-2.5 py-1.5 font-mono tabular-nums text-sm font-semibold text-slate-950 bg-white/85 border border-slate-500 rounded-md flex items-center">
            {result.feasible ? formatFive(quotaSum) : '—'}
          </div>
        </td>
      </tr>

      {/* Lower Quota */}
      <tr style={{ borderBottom: `1px solid ${borderColor}` }}>
        <th
          scope="row"
          className="py-2.5 px-4 text-left font-bold text-slate-950 whitespace-nowrap"
          style={{ backgroundColor: headerBg, borderRight: `1px solid ${borderColor}` }}
        >
          Lower quota
        </th>
        {result.rows.map((row) => (
          <td key={row.id} className="p-2" style={{ borderRight: `1px solid ${borderColor}` }}>
            <div className="min-h-[38px] px-2.5 py-1.5 font-mono tabular-nums text-sm text-slate-950 bg-white border border-slate-500 rounded-md flex items-center">
              {row.lowerQuota}
            </div>
          </td>
        ))}
        <td className="p-2">
          <div className="min-h-[38px] px-2.5 py-1.5 font-mono tabular-nums text-sm font-bold text-slate-950 bg-white/85 border border-slate-500 rounded-md flex items-center">
            {lowerSum}
          </div>
        </td>
      </tr>

      {/* Decimal Remainder */}
      <tr style={{ borderBottom: `1px solid ${borderColor}` }}>
        <th
          scope="row"
          className="py-2.5 px-4 text-left font-bold text-slate-950 whitespace-nowrap"
          style={{ backgroundColor: headerBg, borderRight: `1px solid ${borderColor}` }}
        >
          Decimal remainder
        </th>
        {result.rows.map((row) => (
          <td key={row.id} className="p-2" style={{ borderRight: `1px solid ${borderColor}` }}>
            <div
              className={`min-h-[38px] px-2.5 py-1.5 font-mono tabular-nums text-sm border rounded-md flex items-center justify-between gap-1 ${
                row.extraSeatFromRemainder
                  ? 'bg-white border-slate-900 text-slate-950 font-bold ring-1 ring-slate-900'
                  : 'bg-white border-slate-500 text-slate-900'
              }`}
            >
              <span>{formatFive(row.remainder)}</span>
            </div>
          </td>
        ))}
        <td className="p-2">
          <div className="min-h-[38px] px-2.5 py-1.5 font-mono tabular-nums text-sm font-semibold text-slate-950 bg-white/85 border border-slate-500 rounded-md flex items-center">
            {extraCount} extra {extraCount === 1 ? 'seat' : 'seats'}
          </div>
        </td>
      </tr>

      {/* Final Apportionment */}
      <tr style={{ borderBottom: `1px solid ${borderColor}` }}>
        <th
          scope="row"
          className="py-2.5 px-4 text-left font-bold text-slate-950 whitespace-nowrap"
          style={{ backgroundColor: headerBg, borderRight: `1px solid ${borderColor}` }}
        >
          Final seats
        </th>
        {result.rows.map((row) => (
          <td key={row.id} className="p-2" style={{ borderRight: `1px solid ${borderColor}` }}>
            <div
              className={`min-h-[38px] px-2.5 py-1.5 font-mono tabular-nums text-sm font-bold border rounded-md flex items-center justify-between ${
                row.extraSeatFromRemainder
                  ? 'bg-white border-slate-900 text-slate-950 ring-1 ring-slate-900'
                  : 'bg-white border-slate-500 text-slate-950'
              }`}
            >
              <span>{row.seats}</span>
              {row.extraSeatFromRemainder && (
                <span className="text-xs font-mono text-slate-900">+1</span>
              )}
            </div>
          </td>
        ))}
        <td className="p-2">
          <div className="min-h-[38px] px-2.5 py-1.5 font-mono tabular-nums text-sm font-bold text-slate-950 bg-white border border-slate-700 rounded-md flex items-center">
            {result.totalSeatsAllocated}
          </div>
        </td>
      </tr>

      {/* Bottom Status Row */}
      <tr style={{ backgroundColor: headerBg }}>
        <td
          colSpan={provincesCount + 1}
          className="py-2.5 px-4 text-xs font-semibold text-slate-950"
          style={{ borderRight: `1px solid ${borderColor}` }}
        >
          {result.feasible ? (
            extraCount > 0 ? (
              <span>
                {extraCount} remaining {extraCount === 1 ? 'seat' : 'seats'} awarded to the largest remainders ({winners}).
              </span>
            ) : (
              <span>Lower quotas already sum to all {totalSeats} seats.</span>
            )
          ) : (
            <span>Enter positive populations and at least 1 seat.</span>
          )}
        </td>
        <td className="p-2">
          <div
            role="status"
            aria-live="polite"
            className="min-h-[38px] px-3 py-1.5 text-xs font-bold rounded-md border border-slate-800 bg-white text-slate-950 flex items-center gap-1.5"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-800" />
            <span>{result.feasible ? 'Exact match' : 'Check inputs'}</span>
          </div>
        </td>
      </tr>
    </>
  );
};

const DivisorRows: React.FC<{
  quotaRowLabel: string;
  provinces: EntityInput[];
  totalSeats: number;
  divisorEval: {
    exactQuotas: number[];
    roundedQuotas: number[];
    totalAllocated: number;
    status: 'exact' | 'too_low' | 'too_high' | 'impossible' | 'invalid';
  };
  headerBg: string;
  borderColor: string;
}> = ({ quotaRowLabel, provinces, totalSeats, divisorEval, headerBg, borderColor }) => {
  const { exactQuotas, roundedQuotas, totalAllocated, status } = divisorEval;

  let statusText = 'Exact match';
  let statusIcon = <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-800" />;
  let statusBoxClass = 'bg-white border-emerald-800 text-slate-950';

  if (status === 'too_low') {
    statusText = 'Too low — decrease the divisor';
    statusIcon = <ArrowDown className="w-4 h-4 shrink-0 text-slate-950" />;
    statusBoxClass = 'bg-white border-slate-800 text-slate-950';
  } else if (status === 'too_high') {
    statusText = 'Too high — increase the divisor';
    statusIcon = <ArrowUp className="w-4 h-4 shrink-0 text-slate-950" />;
    statusBoxClass = 'bg-white border-slate-800 text-slate-950';
  } else if (status === 'impossible') {
    statusText = `Needs ${provinces.filter((p) => p.population > 0).length}+ seats`;
    statusIcon = <AlertTriangle className="w-4 h-4 shrink-0 text-amber-800" />;
    statusBoxClass = 'bg-white border-amber-800 text-slate-950';
  } else if (status === 'invalid') {
    statusText = 'Enter divisor > 0';
    statusIcon = <AlertTriangle className="w-4 h-4 shrink-0 text-amber-800" />;
    statusBoxClass = 'bg-white border-amber-800 text-slate-950';
  }

  return (
    <>
      {/* Modified Exact Quota */}
      <tr style={{ borderBottom: `1px solid ${borderColor}` }}>
        <th
          scope="row"
          className="py-2.5 px-4 text-left font-bold text-slate-950 whitespace-nowrap"
          style={{ backgroundColor: headerBg, borderRight: `1px solid ${borderColor}` }}
        >
          Modified Exact quota
        </th>
        {provinces.map((prov, idx) => (
          <td key={prov.id} className="p-2" style={{ borderRight: `1px solid ${borderColor}` }}>
            <div className="min-h-[38px] px-2.5 py-1.5 font-mono tabular-nums text-sm text-slate-950 bg-white border border-slate-500 rounded-md flex items-center">
              {status === 'invalid' ? '—' : formatFive(exactQuotas[idx])}
            </div>
          </td>
        ))}
        <td className="p-2">
          <div className="min-h-[38px] px-2.5 py-1.5 font-mono tabular-nums text-sm text-slate-950 bg-white/85 border border-slate-500 rounded-md flex items-center">
            &nbsp;
          </div>
        </td>
      </tr>

      {/* Modified Lower / Upper / Rounded Quota */}
      <tr style={{ borderBottom: `1px solid ${borderColor}` }}>
        <th
          scope="row"
          className="py-2.5 px-4 text-left font-bold text-slate-950 whitespace-nowrap"
          style={{ backgroundColor: headerBg, borderRight: `1px solid ${borderColor}` }}
        >
          {quotaRowLabel}
        </th>
        {provinces.map((prov, idx) => (
          <td key={prov.id} className="p-2" style={{ borderRight: `1px solid ${borderColor}` }}>
            <div className="min-h-[38px] px-2.5 py-1.5 font-mono tabular-nums text-sm font-bold text-slate-950 bg-white border border-slate-600 rounded-md flex items-center">
              {status === 'invalid' ? '—' : roundedQuotas[idx]}
            </div>
          </td>
        ))}
        <td className="p-2">
          <div className="min-h-[38px] px-2.5 py-1.5 font-mono tabular-nums text-sm font-bold text-slate-950 bg-white border border-slate-700 rounded-md flex items-center">
            {status === 'invalid' ? '—' : totalAllocated}
          </div>
        </td>
      </tr>

      {/* Bottom Status Row: Bottom-Right Box Shows Clear Actionable Guidance */}
      <tr style={{ backgroundColor: headerBg }}>
        <td
          colSpan={provinces.length + 1}
          className="py-2.5 px-4 text-xs font-semibold text-slate-950"
          style={{ borderRight: `1px solid ${borderColor}` }}
        >
          {status === 'exact'
            ? `All ${totalSeats} seats apportioned cleanly.`
            : status === 'too_low'
              ? `Current total (${totalAllocated}) is below ${totalSeats}.`
              : status === 'too_high'
                ? `Current total (${totalAllocated}) is above ${totalSeats}.`
                : status === 'impossible'
                  ? `Adams's method gives every positive province at least 1 seat.`
                  : 'Enter a positive number for the modified divisor.'}
        </td>
        <td className="p-2">
          <div
            role="status"
            aria-live="polite"
            className={`min-h-[38px] px-3 py-1.5 text-xs font-bold rounded-md border flex items-center gap-1.5 ${statusBoxClass}`}
          >
            {statusIcon}
            <span>{statusText}</span>
          </div>
        </td>
      </tr>
    </>
  );
};
