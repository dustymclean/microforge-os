import React, { useState } from 'react';
import { DollarSign, TrendingUp, Zap, Clock, ShieldCheck, Users, ChevronRight } from 'lucide-react';
import { ProductionOrder } from '../types';

interface ProfitDashboardProps {
  orders: ProductionOrder[];
}

export const ProfitDashboard: React.FC<ProfitDashboardProps> = ({ orders }) => {
  // Interactive Simulation Sliders
  const [dailyPrintHours, setDailyPrintHours] = useState(7);
  const [averagePartPrice, setAveragePartPrice] = useState(48);
  const [activeRetainerClients, setActiveRetainerClients] = useState(5);

  // Financial Calculations
  const calculatedPartsPerMonth = Math.round((dailyPrintHours * 30) / 2.2); // avg 2.2 hrs per part
  const estimatedMaterialCostPerMonth = calculatedPartsPerMonth * 2.1; // avg $2.10 filament per part
  const estimatedElectricityPerMonth = dailyPrintHours * 30 * 0.15 * 0.12; // 150W avg power draw @ $0.12/kWh = ~$11.66
  const partsGrossRevenue = calculatedPartsPerMonth * averagePartPrice;
  const retainerMonthlyRevenue = activeRetainerClients * 129.0; // $129/mo B2B retainer
  const totalMonthlyGross = partsGrossRevenue + retainerMonthlyRevenue;
  const totalMonthlyNetProfit = totalMonthlyGross - (estimatedMaterialCostPerMonth + estimatedElectricityPerMonth);

  // Actual Historical Orders Metrics
  const actualRevenue = orders.reduce((sum, o) => sum + o.quotedPrice, 0);
  const actualCost = orders.reduce((sum, o) => sum + o.materialCost, 0);
  const actualNet = actualRevenue - actualCost;

  // B2B Retainers Seed Data
  const [retainers, setRetainers] = useState([
    {
      company: 'Pixie’s Distribution Logistics',
      plan: 'Fleet Tier ($149/mo)',
      sla: '24-Hour Scanner Holsters & Conveyor Guide Clamps',
      activeSince: 'Oct 2026',
      status: 'Active',
    },
    {
      company: 'Pixie’s Pantry Artisan Kitchen',
      plan: 'Sanitary Tier ($129/mo)',
      sla: 'FDA-Compliant Syrup Locks, Funnels & Bulk Clips',
      activeSince: 'Nov 2026',
      status: 'Active',
    },
    {
      company: 'R3D Consulting Calibration Lab',
      plan: 'Workshop 5S ($99/mo)',
      sla: 'Dial Indicator Docks, Caliper Cases & Fixture Jigs',
      activeSince: 'Nov 2026',
      status: 'Active',
    },
    {
      company: 'High-Altitude Coffee Roastery',
      plan: 'Equipment Tier ($129/mo)',
      sla: 'Hopper Slide Restrictors & Bag Sealer Cams',
      activeSince: 'Nov 2026',
      status: 'Active',
    },
  ]);

  return (
    <div className="space-y-6">
      {/* Top Level Metric Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-md">
          <div className="text-xs text-slate-400">Total Billed Revenue</div>
          <div className="text-2xl font-bold font-mono text-white tabular-nums mt-1">
            ${actualRevenue.toFixed(2)}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">Across active client orders</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-md">
          <div className="text-xs text-slate-400">Raw Filament Spent</div>
          <div className="text-2xl font-bold font-mono text-slate-300 tabular-nums mt-1">
            ${actualCost.toFixed(2)}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">Negligible material overhead</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-md">
          <div className="text-xs text-emerald-400">Net Profit Pocketed</div>
          <div className="text-2xl font-bold font-mono text-emerald-400 tabular-nums mt-1">
            +${actualNet.toFixed(2)}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            {actualRevenue > 0 ? `${Math.round((actualNet / actualRevenue) * 100)}% Gross Margin` : '92% Margin'}
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-md">
          <div className="text-xs text-sky-400">Active B2B Retainer MRR</div>
          <div className="text-2xl font-bold font-mono text-sky-400 tabular-nums mt-1">
            ${(retainers.length * 129).toFixed(2)}/mo
          </div>
          <div className="text-[11px] text-slate-400 mt-1">{retainers.length} contracted local businesses</div>
        </div>
      </div>

      {/* The Passive Monetization Blueprint: Why this makes real money */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-slate-950 border border-slate-800 rounded-xl p-5 shadow-lg">
        <h3 className="text-base font-semibold text-white mb-2">
          The Autonomous 3D Micro-Factory Revenue Mechanics
        </h3>
        <p className="text-xs text-slate-300 max-w-4xl leading-relaxed">
          Traditional 3D printing side hustles fail because they sell $5 trinkets on crowded consumer marketplaces with razor-thin margins. 
          <strong className="text-white"> MicroForge OS shifts the paradigm to high-value B2B operational continuity:</strong>
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
          <div className="bg-slate-950/80 border border-slate-800/90 rounded-lg p-3.5 space-y-1.5">
            <div className="text-xs font-semibold text-amber-400">1. Instant Part Value vs OEM Delay</div>
            <p className="text-[11px] text-slate-400 leading-normal">
              When a sanitizer nozzle or scanner clamp snaps, the warehouse or pantry cannot wait 4 weeks for a backordered $120 OEM part. A $45 same-day replacement from your printer solves an immediate crisis.
            </p>
          </div>

          <div className="bg-slate-950/80 border border-slate-800/90 rounded-lg p-3.5 space-y-1.5">
            <div className="text-xs font-semibold text-sky-400">2. 92%+ Profit Margin Math</div>
            <p className="text-[11px] text-slate-400 leading-normal">
              A 1kg spool of industrial PETG costs $24.00. A heavy-duty bracket uses 65g ($1.56 in plastic) + $0.20 in electricity. Billed at $45.00, your unattended profit is $43.24 per part.
            </p>
          </div>

          <div className="bg-slate-950/80 border border-slate-800/90 rounded-lg p-3.5 space-y-1.5">
            <div className="text-xs font-semibold text-emerald-400">3. Recurring Retainers &amp; QR Reorders</div>
            <p className="text-[11px] text-slate-400 leading-normal">
              Local warehouses and pantries pay $79–$149/mo retainers for guaranteed print priority. Each printed part carries a QR sticker: scanning it automatically places paid replacement reorders.
            </p>
          </div>
        </div>
      </div>

      {/* Interactive Monthly Revenue & Profit Projection Simulator */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-800">
          <div>
            <h4 className="text-base font-semibold text-white">
              Passive Income &amp; Machine Hours Simulator
            </h4>
            <p className="text-xs text-slate-400">
              Calculate projected monthly cash flow based on unattended printing schedule and B2B subscriptions.
            </p>
          </div>
          <span className="text-xs font-mono text-emerald-400 bg-emerald-950/60 px-2.5 py-1 rounded border border-emerald-800">
            Automated Cash Machine
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-4">
          {/* Sliders on Left */}
          <div className="lg:col-span-7 space-y-5">
            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-slate-300 font-medium">Unattended Machine Runtime Per Day</span>
                <span className="font-mono text-amber-400 tabular-nums font-semibold">{dailyPrintHours} hours/day</span>
              </div>
              <input
                type="range"
                min="2"
                max="20"
                value={dailyPrintHours}
                onChange={(e) => setDailyPrintHours(Number(e.target.value))}
                className="w-full accent-amber-400 cursor-pointer h-2 bg-slate-950 rounded-lg"
              />
              <div className="flex justify-between text-[10px] text-slate-500 font-mono mt-1">
                <span>2 hrs (casual)</span>
                <span>8 hrs (overnight)</span>
                <span>20 hrs (continuous micro-factory)</span>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-slate-300 font-medium">Average Billed Selling Price Per Custom Part</span>
                <span className="font-mono text-sky-400 tabular-nums font-semibold">${averagePartPrice} / part</span>
              </div>
              <input
                type="range"
                min="25"
                max="120"
                value={averagePartPrice}
                onChange={(e) => setAveragePartPrice(Number(e.target.value))}
                className="w-full accent-sky-400 cursor-pointer h-2 bg-slate-950 rounded-lg"
              />
              <div className="flex justify-between text-[10px] text-slate-500 font-mono mt-1">
                <span>$25 (simple clips)</span>
                <span>$48 (fixtures &amp; brackets)</span>
                <span>$120 (complex multi-part assemblies)</span>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-slate-300 font-medium">Subscribed B2B Retainer Clients ($129/mo)</span>
                <span className="font-mono text-purple-400 tabular-nums font-semibold">{activeRetainerClients} businesses</span>
              </div>
              <input
                type="range"
                min="0"
                max="15"
                value={activeRetainerClients}
                onChange={(e) => setActiveRetainerClients(Number(e.target.value))}
                className="w-full accent-purple-400 cursor-pointer h-2 bg-slate-950 rounded-lg"
              />
              <div className="flex justify-between text-[10px] text-slate-500 font-mono mt-1">
                <span>0 clients</span>
                <span>5 clients ($645 MRR)</span>
                <span>15 clients ($1,935 MRR)</span>
              </div>
            </div>
          </div>

          {/* Monthly Computed Pro-Forma on Right */}
          <div className="lg:col-span-5 bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
            <div>
              <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
                Monthly Pro-Forma Projection
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex justify-between text-slate-400">
                  <span>Parts Produced &amp; Shipped</span>
                  <span className="font-mono text-slate-200 tabular-nums font-medium">
                    {calculatedPartsPerMonth} units/mo
                  </span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>On-Demand Parts Revenue</span>
                  <span className="font-mono text-slate-200 tabular-nums font-medium">
                    ${partsGrossRevenue.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>B2B Recurring Retainers</span>
                  <span className="font-mono text-slate-200 tabular-nums font-medium">
                    +${retainerMonthlyRevenue.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between text-slate-500 pt-1 border-t border-slate-800/80">
                  <span>Raw Polymer &amp; Electricity Overhead</span>
                  <span className="font-mono text-rose-400 tabular-nums">
                    -${(estimatedMaterialCostPerMonth + estimatedElectricityPerMonth).toFixed(0)}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-800">
              <div className="flex justify-between items-baseline">
                <span className="text-xs text-slate-400">Net Monthly Passive Profit</span>
                <span className="text-2xl font-bold font-mono text-emerald-400 tabular-nums">
                  ${Math.round(totalMonthlyNetProfit).toLocaleString()}
                </span>
              </div>
              <div className="text-[11px] text-slate-500 text-right mt-0.5">
                Approx. ${Math.round(totalMonthlyNetProfit * 12).toLocaleString()}/year net profit from 1 printer setup!
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Contracted B2B Retainers List */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div>
            <h4 className="text-sm font-semibold text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-purple-400" />
              <span>Contracted B2B Replacement Retainers (Pixie’s Pantry &amp; Distribution)</span>
            </h4>
            <p className="text-xs text-slate-400 mt-0.5">
              Guaranteed 24-hr turnaround SLA for local businesses. Unlocks predictable recurring monthly cash flow.
            </p>
          </div>
          <button
            onClick={() => {
              const clientName = prompt('Enter new client business name (e.g. Local Machine Works):');
              if (clientName) {
                setRetainers([
                  ...retainers,
                  {
                    company: clientName,
                    plan: 'Custom Commercial ($129/mo)',
                    sla: '24-Hour Custom Replacement Priority',
                    activeSince: 'Just now',
                    status: 'Active',
                  },
                ]);
              }
            }}
            className="px-3 py-1.5 bg-purple-600 hover:bg-purple-500 text-white rounded text-xs font-medium transition-colors cursor-pointer"
          >
            + Add Retainer Client
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4">
          {retainers.map((r, i) => (
            <div
              key={i}
              className="bg-slate-950 border border-slate-800/90 rounded-lg p-3.5 flex items-center justify-between hover:border-slate-700 transition-colors"
            >
              <div>
                <div className="text-xs font-semibold text-white">{r.company}</div>
                <div className="text-[11px] text-purple-400 font-mono mt-0.5">{r.plan}</div>
                <div className="text-[11px] text-slate-400 mt-1">{r.sla}</div>
              </div>
              <div className="text-right">
                <span className="inline-block px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-950 border border-emerald-800 text-emerald-400">
                  {r.status}
                </span>
                <div className="text-[10px] text-slate-500 mt-1">Since {r.activeSince}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
