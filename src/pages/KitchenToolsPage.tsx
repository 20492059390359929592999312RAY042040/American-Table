import { useMemo, useState } from 'react';
import {
  celsiusToFahrenheit,
  convertMeasurement,
  fahrenheitToCelsius,
  formatQuantity,
  getGasMarkFromF,
  parseFractionInput,
} from '../lib/units';
import {
  COOKING_TIME_GUIDES,
  INGREDIENT_DENSITIES_G_PER_CUP,
  INGREDIENT_SUBSTITUTIONS,
} from '../data/substitutions';

const VOLUME_UNITS = ['tsp', 'tbsp', 'fl oz', 'cup', 'pt', 'qt', 'gal', 'ml', 'l'];
const WEIGHT_UNITS = ['oz', 'lb', 'g', 'kg'];

export function KitchenToolsPage() {
  const [unitFamily, setUnitFamily] = useState<'volume' | 'weight'>('volume');
  const [measureValue, setMeasureValue] = useState('1');
  const [fromUnit, setFromUnit] = useState('cup');
  const [toUnit, setToUnit] = useState('ml');

  const [baseServings, setBaseServings] = useState(4);
  const [targetServings, setTargetServings] = useState(6);
  const [baseQty, setBaseQty] = useState('1 1/2');
  const [scaleUnit, setScaleUnit] = useState('cups');

  const [densityIndex, setDensityIndex] = useState(0);
  const [densityCups, setDensityCups] = useState('1');

  const [tempF, setTempF] = useState('350');
  const [tempC, setTempC] = useState('177');

  const [subSearch, setSubSearch] = useState('');

  const convertedValue = useMemo(() => {
    const val = parseFractionInput(measureValue);
    if (val === null) return null;
    return convertMeasurement(val, fromUnit, toUnit);
  }, [measureValue, fromUnit, toUnit]);

  const scaledQty = useMemo(() => {
    const val = parseFractionInput(baseQty);
    if (val === null || baseServings <= 0) return null;
    return (val * targetServings) / baseServings;
  }, [baseQty, baseServings, targetServings]);

  const densityGrams = useMemo(() => {
    const val = parseFractionInput(densityCups);
    if (val === null) return null;
    return val * INGREDIENT_DENSITIES_G_PER_CUP[densityIndex].gramsPerCup;
  }, [densityCups, densityIndex]);

  const filteredSubs = useMemo(() => {
    const q = subSearch.trim().toLowerCase();
    if (!q) return INGREDIENT_SUBSTITUTIONS;
    return INGREDIENT_SUBSTITUTIONS.filter(
      (s) =>
        s.ingredient.toLowerCase().includes(q) ||
        s.substitute.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q),
    );
  }, [subSearch]);

  const gasMark = useMemo(() => {
    const f = Number(tempF);
    return Number.isFinite(f) ? getGasMarkFromF(f) : '—';
  }, [tempF]);

  const activeUnits = unitFamily === 'volume' ? VOLUME_UNITS : WEIGHT_UNITS;

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 w-full">
      <div className="pb-8 border-b border-[#DCD3C4]">
        <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#0F4C54] mb-2">
          Reference Desk
        </p>
        <h1 className="font-serif text-4xl text-[#1E1B18]">Kitchen Tools</h1>
        <p className="text-sm text-[#534D45] mt-2">
          Everyday cooking calculators, oven temperature equivalents, internal safe temperatures, and
          pantry substitutions.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
        {/* Measurement Converter */}
        <section className="bg-white border border-[#DCD3C4] p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-serif text-2xl text-[#1E1B18]">Measurement Converter</h2>
            <div className="flex border border-[#DCD3C4] text-xs">
              <button
                type="button"
                onClick={() => {
                  setUnitFamily('volume');
                  setFromUnit('cup');
                  setToUnit('ml');
                }}
                className={`px-3 py-1 ${unitFamily === 'volume' ? 'bg-[#0F4C54] text-white' : 'text-[#534D45]'}`}
              >
                Volume
              </button>
              <button
                type="button"
                onClick={() => {
                  setUnitFamily('weight');
                  setFromUnit('oz');
                  setToUnit('g');
                }}
                className={`px-3 py-1 ${unitFamily === 'weight' ? 'bg-[#0F4C54] text-white' : 'text-[#534D45]'}`}
              >
                Weight
              </button>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <input
              type="text"
              value={measureValue}
              onChange={(e) => setMeasureValue(e.target.value)}
              aria-label="Amount"
              className="px-3 py-2 border border-[#DCD3C4] text-sm tabular-nums"
            />
            <select
              value={fromUnit}
              onChange={(e) => setFromUnit(e.target.value)}
              className="px-3 py-2 border border-[#DCD3C4] text-sm"
            >
              {activeUnits.map((u) => <option key={u} value={u}>{u}</option>)}
            </select>
            <select
              value={toUnit}
              onChange={(e) => setToUnit(e.target.value)}
              className="px-3 py-2 border border-[#DCD3C4] text-sm"
            >
              {activeUnits.map((u) => <option key={u} value={u}>{u}</option>)}
            </select>
          </div>
          <p className="font-mono text-lg text-[#0F4C54] tabular-nums pt-1">
            {convertedValue !== null
              ? `${measureValue} ${fromUnit} = ${convertedValue.toFixed(convertedValue < 10 ? 2 : 1).replace(/\.?0+$/, '')} ${toUnit}`
              : 'Enter a valid number or fraction (e.g. 1 1/2).'}
          </p>
        </section>

        {/* Temperature Converter */}
        <section className="bg-white border border-[#DCD3C4] p-6 space-y-4">
          <h2 className="font-serif text-2xl text-[#1E1B18]">Oven Temperature Converter</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-[#534D45] mb-1">Fahrenheit (°F)</label>
              <input
                type="number"
                value={tempF}
                onChange={(e) => {
                  setTempF(e.target.value);
                  const n = Number(e.target.value);
                  if (Number.isFinite(n)) setTempC(String(Math.round(fahrenheitToCelsius(n))));
                }}
                className="w-full px-3 py-2 border border-[#DCD3C4] text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs text-[#534D45] mb-1">Celsius (°C)</label>
              <input
                type="number"
                value={tempC}
                onChange={(e) => {
                  setTempC(e.target.value);
                  const n = Number(e.target.value);
                  if (Number.isFinite(n)) setTempF(String(Math.round(celsiusToFahrenheit(n))));
                }}
                className="w-full px-3 py-2 border border-[#DCD3C4] text-sm tabular-nums"
              />
            </div>
          </div>
          <p className="text-sm text-[#534D45]">
            Approximate Gas Mark:{' '}
            <span className="font-mono font-medium text-[#0F4C54]">{gasMark}</span>
          </p>
        </section>

        {/* Serving Scaler */}
        <section className="bg-white border border-[#DCD3C4] p-6 space-y-4">
          <h2 className="font-serif text-2xl text-[#1E1B18]">Serving Size Scaler</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <div>
              <label className="block text-[11px] text-[#716A61] mb-1">Original servings</label>
              <input
                type="number"
                min={1}
                value={baseServings}
                onChange={(e) => setBaseServings(Math.max(1, Number(e.target.value)))}
                className="w-full px-3 py-2 border border-[#DCD3C4] text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#716A61] mb-1">New servings</label>
              <input
                type="number"
                min={1}
                value={targetServings}
                onChange={(e) => setTargetServings(Math.max(1, Number(e.target.value)))}
                className="w-full px-3 py-2 border border-[#DCD3C4] text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#716A61] mb-1">Ingredient qty</label>
              <input
                type="text"
                value={baseQty}
                onChange={(e) => setBaseQty(e.target.value)}
                className="w-full px-3 py-2 border border-[#DCD3C4] text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#716A61] mb-1">Unit</label>
              <input
                type="text"
                value={scaleUnit}
                onChange={(e) => setScaleUnit(e.target.value)}
                className="w-full px-3 py-2 border border-[#DCD3C4] text-sm"
              />
            </div>
          </div>
          <p className="font-mono text-lg text-[#0F4C54] tabular-nums">
            {scaledQty !== null ? `Use ${formatQuantity(scaledQty)} ${scaleUnit}` : 'Enter a valid quantity.'}
          </p>
        </section>

        {/* Ingredient Weight Calculator */}
        <section className="bg-white border border-[#DCD3C4] p-6 space-y-4">
          <h2 className="font-serif text-2xl text-[#1E1B18]">Cups-to-Grams Calculator</h2>
          <div className="grid grid-cols-3 gap-2">
            <select
              value={densityIndex}
              onChange={(e) => setDensityIndex(Number(e.target.value))}
              className="col-span-2 px-3 py-2 border border-[#DCD3C4] text-sm"
            >
              {INGREDIENT_DENSITIES_G_PER_CUP.map((d, i) => (
                <option key={d.name} value={i}>{d.name}</option>
              ))}
            </select>
            <input
              type="text"
              value={densityCups}
              onChange={(e) => setDensityCups(e.target.value)}
              placeholder="Cups"
              className="px-3 py-2 border border-[#DCD3C4] text-sm tabular-nums"
            />
          </div>
          <p className="font-mono text-lg text-[#0F4C54] tabular-nums">
            {densityGrams !== null
              ? `${densityCups} cup${densityCups === '1' ? '' : 's'} ≈ ${Math.round(densityGrams)} g`
              : 'Enter a valid cup amount.'}
          </p>
        </section>
      </div>

      {/* Cooking Time Reference */}
      <section className="mt-10 bg-white border border-[#DCD3C4] overflow-hidden">
        <div className="p-6 border-b border-[#DCD3C4]">
          <h2 className="font-serif text-2xl text-[#1E1B18]">Cooking Time & Safe Temperature Guide</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#F4EFE6] text-xs uppercase tracking-[0.08em] text-[#534D45]">
              <tr>
                <th className="px-5 py-3">Item</th>
                <th className="px-5 py-3">Method</th>
                <th className="px-5 py-3">Oven / Heat</th>
                <th className="px-5 py-3">Time</th>
                <th className="px-5 py-3">Target Internal Temp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFEAE0]">
              {COOKING_TIME_GUIDES.map((g) => (
                <tr key={g.item}>
                  <td className="px-5 py-3 font-medium text-[#1E1B18]">{g.item}</td>
                  <td className="px-5 py-3 text-[#534D45]">{g.method}</td>
                  <td className="px-5 py-3 text-[#534D45] tabular-nums">{g.temperature}</td>
                  <td className="px-5 py-3 text-[#534D45] tabular-nums">{g.timeRange}</td>
                  <td className="px-5 py-3 font-mono text-xs text-[#0F4C54] tabular-nums">{g.safeInternalTemp}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Substitution Reference */}
      <section className="mt-10 bg-white border border-[#DCD3C4] overflow-hidden">
        <div className="p-6 border-b border-[#DCD3C4] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h2 className="font-serif text-2xl text-[#1E1B18]">Ingredient Substitutions</h2>
          <input
            type="text"
            value={subSearch}
            onChange={(e) => setSubSearch(e.target.value)}
            placeholder="Filter substitutions..."
            className="w-full sm:w-64 px-3 py-2 border border-[#DCD3C4] text-sm"
          />
        </div>
        <div className="divide-y divide-[#EFEAE0]">
          {filteredSubs.map((s) => (
            <div key={s.ingredient} className="p-5 grid grid-cols-1 md:grid-cols-12 gap-3 text-sm">
              <div className="md:col-span-3">
                <p className="font-medium text-[#1E1B18]">{s.ingredient}</p>
                <p className="text-xs text-[#8E867B]">{s.category}</p>
              </div>
              <div className="md:col-span-4 text-[#0F4C54] font-medium">{s.substitute}</div>
              <div className="md:col-span-2 font-mono text-xs text-[#534D45]">{s.ratio}</div>
              <div className="md:col-span-3 text-xs text-[#534D45] leading-relaxed">{s.notes}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
