import React from 'react';
import { Layers, ArrowRight, DollarSign, Clock, ShieldCheck, Check } from 'lucide-react';
import { CatalogItem } from '../types';

interface CommercialCatalogProps {
  onSelectCatalogItem: (item: CatalogItem) => void;
}

export const CommercialCatalog: React.FC<CommercialCatalogProps> = ({ onSelectCatalogItem }) => {
  const catalog: CatalogItem[] = [
    {
      id: 'cat-01',
      title: 'Commercial Syrup & Sauce Pump Anti-Drip Nozzle Lock',
      targetBusiness: 'Pixie’s Pantry, Cafes & Commercial Kitchens',
      problemSolved: 'OEM pump necks crack during washdown. OEMs charge $85+ with a 3-week backorder.',
      oemDelayOrPrice: 'OEM: $85 (3-4 wks wait)',
      microfactoryPrice: 38.0,
      materialCost: 1.15,
      printTimeMinutes: 75,
      polymer: 'FDA-Compliant Food-Safe PETG',
      image: '/src/assets/images/part_food_sanitizer_pump_1793987543994.jpg',
      initialDimensions: {
        length: 56,
        width: 48,
        height: 38,
        wallThickness: 3.2,
        boreDiameter: 24,
      },
      category: 'Food Service & Pantry',
    },
    {
      id: 'cat-02',
      title: 'Zebra TC57 Forklift Roll-Cage Scanner Cradle & Cable Clamp',
      targetBusiness: 'Pixie’s Distribution & Logistics Warehouses',
      problemSolved: 'Forklift operators drop $1,800 barcode scanners. Metal brackets vibrate loose and scratch screens.',
      oemDelayOrPrice: 'OEM: $165 (Discontinued)',
      microfactoryPrice: 75.0,
      materialCost: 3.4,
      printTimeMinutes: 180,
      polymer: 'Carbon-Fiber Reinforced PETG',
      image: '/src/assets/images/part_logistics_scanner_mount_1793987544745.jpg',
      initialDimensions: {
        length: 135,
        width: 82,
        height: 48,
        wallThickness: 4.8,
        boreDiameter: 38,
      },
      category: 'Warehouse & Logistics',
    },
    {
      id: 'cat-03',
      title: '5S Lean Tool Shadow Dock for Digital Calipers & Gauges',
      targetBusiness: 'R3D Consulting Labs, Machine Shops & Quality Desks',
      problemSolved: 'Loose calipers get dropped, losing calibration and failing ISO 9001 audits. Foam trays tear quickly.',
      oemDelayOrPrice: 'Custom foam: $95/tray',
      microfactoryPrice: 46.0,
      materialCost: 2.1,
      printTimeMinutes: 130,
      polymer: 'Engineering PLA-Tough (Safety High-Vis)',
      image: '/src/assets/images/part_5s_workshop_shadow_tray_1793987544607.jpg',
      initialDimensions: {
        length: 210,
        width: 90,
        height: 26,
        wallThickness: 3.0,
        boreDiameter: 0,
      },
      category: 'Industrial & Repair',
    },
    {
      id: 'cat-04',
      title: 'High-Torque Dishwasher & Conveyor Roller Glide Bushing',
      targetBusiness: 'Commercial Laundries, Bakeries & Bottling Plants',
      problemSolved: 'High-temperature wash racks wear out OEM roller bushings every 90 days, causing line shutdowns.',
      oemDelayOrPrice: 'OEM: $45 each (Min order 20)',
      microfactoryPrice: 28.0,
      materialCost: 0.85,
      printTimeMinutes: 45,
      polymer: 'High-Impact Industrial PETG',
      image: '/src/assets/images/microfactory_hero_printer_1793987544170.jpg',
      initialDimensions: {
        length: 42,
        width: 42,
        height: 28,
        wallThickness: 4.0,
        boreDiameter: 16,
      },
      category: 'Automation & Fixtures',
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2">
        <div>
          <h3 className="text-base font-semibold text-white">
            High-Margin Commercial Catalog · Instant Turnkey Revenue
          </h3>
          <p className="text-xs text-slate-400">
            Pre-engineered industrial replacement parts businesses actively pay $28–$75 for. Click any part to inspect in real-time 3D and simulate slicer toolpaths.
          </p>
        </div>
        <div className="text-xs text-slate-400 font-mono">
          Average gross profit margin: <span className="text-emerald-400 font-bold">93.4%</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {catalog.map((item) => {
          const netProfit = item.microfactoryPrice - item.materialCost;
          const margin = Math.round((netProfit / item.microfactoryPrice) * 100);

          return (
            <div
              key={item.id}
              className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden hover:border-slate-700 transition-all flex flex-col justify-between group shadow-lg"
            >
              <div>
                {/* Product Photo */}
                <div className="relative h-44 overflow-hidden bg-slate-950">
                  <img
                    src={item.image}
                    alt={item.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-2 left-2 bg-slate-950/85 backdrop-blur-md px-2 py-0.5 rounded text-[11px] font-mono text-slate-300 border border-slate-800">
                    {item.category}
                  </div>
                  <div className="absolute bottom-2 right-2 bg-emerald-950/90 border border-emerald-700 text-emerald-300 px-2 py-0.5 rounded text-[11px] font-mono font-bold">
                    {margin}% Margin
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-4 space-y-2">
                  <div className="text-[11px] text-amber-400 font-medium">{item.targetBusiness}</div>
                  <h4 className="text-sm font-semibold text-white leading-snug">{item.title}</h4>
                  <p className="text-xs text-slate-400 line-clamp-2">{item.problemSolved}</p>

                  <div className="pt-2 border-t border-slate-800/80 space-y-1 text-xs font-mono">
                    <div className="flex justify-between text-slate-400">
                      <span>OEM / Legacy:</span>
                      <span className="text-slate-500 line-through">{item.oemDelayOrPrice}</span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>Your Filament Cost:</span>
                      <span className="text-slate-300 font-semibold">${item.materialCost.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-slate-200 font-medium">
                      <span>Your Sell Price:</span>
                      <span className="text-white font-bold">${item.microfactoryPrice.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Card CTA */}
              <div className="p-4 pt-0">
                <button
                  onClick={() => onSelectCatalogItem(item)}
                  className="w-full py-2 px-3 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer border border-slate-700 hover:border-slate-600"
                >
                  <Layers className="w-3.5 h-3.5 text-sky-400" />
                  <span>Inspect in 3D &amp; Slicer</span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
