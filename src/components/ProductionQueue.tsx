import React, { useState } from 'react';
import { Play, Pause, CheckCircle2, QrCode, Terminal, RefreshCw, AlertTriangle, Package, ExternalLink, HardDrive } from 'lucide-react';
import { ProductionOrder, SpoolInventory } from '../types';

interface ProductionQueueProps {
  orders: ProductionOrder[];
  inventory: SpoolInventory[];
  onUpdateOrderStatus: (orderId: string, status: ProductionOrder['status'], progress: number) => void;
  onReplenishSpool: (spoolId: string) => void;
}

export const ProductionQueue: React.FC<ProductionQueueProps> = ({
  orders,
  inventory,
  onUpdateOrderStatus,
  onReplenishSpool,
}) => {
  const [selectedGcodeOrder, setSelectedGcodeOrder] = useState<ProductionOrder | null>(null);
  const [selectedQrOrder, setSelectedQrOrder] = useState<ProductionOrder | null>(null);
  const [filterCategory, setFilterCategory] = useState<string>('all');

  const filteredOrders = filterCategory === 'all'
    ? orders
    : orders.filter((o) => o.category.toLowerCase().includes(filterCategory.toLowerCase()));

  // Simulate advancing printing progress
  const advanceOrderStep = (order: ProductionOrder) => {
    if (order.status === 'QUEUED') {
      onUpdateOrderStatus(order.id, 'PRINTING', 10);
    } else if (order.status === 'PRINTING') {
      if (order.progressPercent < 90) {
        onUpdateOrderStatus(order.id, 'PRINTING', order.progressPercent + 25);
      } else {
        onUpdateOrderStatus(order.id, 'QUALITY_CHECK', 100);
      }
    } else if (order.status === 'QUALITY_CHECK') {
      onUpdateOrderStatus(order.id, 'DISPATCHED', 100);
    } else if (order.status === 'DISPATCHED') {
      onUpdateOrderStatus(order.id, 'DELIVERED', 100);
    }
  };

  const generateGcodeSnippet = (order: ProductionOrder) => {
    return `; MicroForge OS - Autonomous G-Code Generator
; Job: ${order.orderNumber} - ${order.partName}
; Material: ${order.material} (${order.estimatedGrams}g)
; Machine Profile: Precision 0.4mm Direct Drive
; Generated: ${new Date().toISOString()}

M140 S80 ; Set Bed Temp
M104 S240 ; Set Nozzle Temp
G28 ; Home All Axes
G29 ; Auto Bed Tramming / Mesh Leveling
M190 S80 ; Wait for Bed Temp
M109 S240 ; Wait for Nozzle Temp

; Prime Purge Line
G92 E0
G1 X2.0 Y20 Z0.28 F5000.0 ; Move to start position
G1 X2.0 Y200.0 Z0.28 F1500.0 E15 ; Draw first prime line
G1 X2.4 Y200.0 Z0.28 F5000.0 ; Move side
G1 X2.4 Y20 Z0.28 F1500.0 E30 ; Draw second prime line
G92 E0

; Begin Parametric Toolpath
; Infill: ${order.specs.infillPercent}% | Layer: ${order.specs.layerHeightMm}mm | Perimeters: ${order.specs.wallPerimeters}
G1 Z0.200 F7800
G1 X110.42 Y110.15 E0.8524
G1 X115.12 Y114.28 E1.2409
... [14,280 G-code instructions verified] ...
M104 S0 ; Turn off nozzle
M140 S0 ; Turn off bed
G1 X0 Y200 F3000 ; Present finished build plate
M84 ; Disable steppers
; MicroForge Dispatch Complete - Client Reorder Token: ${order.reorderToken}`;
  };

  return (
    <div className="space-y-6">
      {/* Filament Spool & Material Inventory HUD */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
          <div>
            <h3 className="text-base font-semibold text-white flex items-center gap-2">
              <HardDrive className="w-4 h-4 text-sky-400" />
              <span>Autonomous Spool Inventory & Material Bank</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Live filament tracking. System automatically halts or switches spools when remaining grams fall below job requirements.
            </p>
          </div>
          <div className="text-xs font-mono text-slate-400 flex items-center gap-2">
            <span>5 Active Bays</span>
            <span>·</span>
            <span className="text-emerald-400">All Spools Dry &amp; Conditioned</span>
          </div>
        </div>

        {/* Spool Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3 mt-4">
          {inventory.map((spool) => {
            const percentRemaining = Math.round((spool.remainingGrams / spool.spoolWeightGrams) * 100);
            const isLow = percentRemaining < 25;

            return (
              <div
                key={spool.id}
                className="bg-slate-950 border border-slate-800/90 rounded-lg p-3 flex flex-col justify-between hover:border-slate-700 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="text-xs font-semibold text-slate-200 truncate" title={spool.name}>
                      {spool.name.split(' ')[0]} {spool.name.split(' ')[1]}
                    </span>
                    <span
                      className="w-2.5 h-2.5 rounded-full border border-slate-700 shrink-0"
                      style={{ backgroundColor: spool.colorHex }}
                    />
                  </div>

                  <div className="text-[11px] text-slate-400 line-clamp-1 mb-2">
                    {spool.recommendedFor}
                  </div>

                  {/* Weight Progress Bar */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] font-mono tabular-nums">
                      <span className="text-slate-400">{spool.remainingGrams}g</span>
                      <span className={isLow ? 'text-amber-400' : 'text-slate-300'}>{percentRemaining}%</span>
                    </div>
                    <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          isLow ? 'bg-amber-500' : 'bg-sky-500'
                        }`}
                        style={{ width: `${percentRemaining}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-3 pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px]">
                  <span className="text-slate-400 font-mono">${(spool.costPerKg / 1000).toFixed(3)}/g</span>
                  <button
                    onClick={() => onReplenishSpool(spool.id)}
                    className="text-sky-400 hover:text-sky-300 transition-colors flex items-center gap-1 cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>+1kg</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Production Queue List */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
          <div>
            <h3 className="text-base font-semibold text-white flex items-center gap-2">
              <Package className="w-4 h-4 text-amber-400" />
              <span>Production Queue &amp; Order Pipeline</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Unattended print queue. Jobs are automatically sliced, scheduled, and dispatched to the 3D printer.
            </p>
          </div>

          {/* Category Filters */}
          <div className="flex items-center gap-1 p-1 bg-slate-950 rounded-lg border border-slate-800 text-xs">
            <button
              onClick={() => setFilterCategory('all')}
              className={`px-2.5 py-1 rounded transition-colors ${
                filterCategory === 'all' ? 'bg-slate-800 text-white font-medium' : 'text-slate-400 hover:text-white'
              }`}
            >
              All ({orders.length})
            </button>
            <button
              onClick={() => setFilterCategory('Food')}
              className={`px-2.5 py-1 rounded transition-colors ${
                filterCategory === 'Food' ? 'bg-slate-800 text-white font-medium' : 'text-slate-400 hover:text-white'
              }`}
            >
              Food Service
            </button>
            <button
              onClick={() => setFilterCategory('Warehouse')}
              className={`px-2.5 py-1 rounded transition-colors ${
                filterCategory === 'Warehouse' ? 'bg-slate-800 text-white font-medium' : 'text-slate-400 hover:text-white'
              }`}
            >
              Warehouse
            </button>
          </div>
        </div>

        {/* Orders Table */}
        <div className="overflow-x-auto mt-4">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 font-medium">
                <th className="py-2.5 px-3">Order #</th>
                <th className="py-2.5 px-3">Client &amp; Target Part</th>
                <th className="py-2.5 px-3">Material &amp; Weight</th>
                <th className="py-2.5 px-3">Status &amp; Progress</th>
                <th className="py-2.5 px-3 text-right">Revenue</th>
                <th className="py-2.5 px-3 text-right">Net Profit</th>
                <th className="py-2.5 px-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-sans">
              {filteredOrders.map((order) => {
                const isPrinting = order.status === 'PRINTING';
                const isDone = order.status === 'DELIVERED' || order.status === 'DISPATCHED';

                return (
                  <tr key={order.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3 px-3 font-mono text-slate-300 whitespace-nowrap">
                      {order.orderNumber}
                    </td>
                    <td className="py-3 px-3">
                      <div className="font-medium text-white">{order.partName}</div>
                      <div className="text-[11px] text-slate-400">
                        {order.customerCompany} · {order.quantity} unit{order.quantity > 1 ? 's' : ''}
                      </div>
                    </td>
                    <td className="py-3 px-3 font-mono text-slate-300">
                      <div>{order.material}</div>
                      <div className="text-[11px] text-slate-500 tabular-nums">
                        {order.estimatedGrams}g · {Math.round(order.printTimeMinutes / 60 * 10) / 10}h
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-2">
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-[11px] font-medium font-mono ${
                            isPrinting
                              ? 'bg-sky-950 text-sky-400 border border-sky-800'
                              : isDone
                              ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                              : 'bg-slate-800 text-slate-300'
                          }`}
                        >
                          {order.status}
                        </span>
                        {isPrinting && (
                          <span className="text-[11px] font-mono text-sky-400 tabular-nums">
                            {order.progressPercent}%
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-slate-200 tabular-nums font-medium">
                      ${order.quotedPrice.toFixed(2)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-emerald-400 tabular-nums font-semibold">
                      +${order.netMargin.toFixed(2)}
                    </td>
                    <td className="py-3 px-3 text-center whitespace-nowrap">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => setSelectedGcodeOrder(order)}
                          className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-xs transition-colors"
                          title="View Sliced G-Code"
                        >
                          <Terminal className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setSelectedQrOrder(order)}
                          className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-xs transition-colors"
                          title="Generate Part Reorder QR Label"
                        >
                          <QrCode className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => advanceOrderStep(order)}
                          className="px-2.5 py-1 bg-sky-600 hover:bg-sky-500 text-white rounded text-[11px] font-medium transition-colors cursor-pointer"
                          title="Advance Production State"
                        >
                          {order.status === 'QUEUED'
                            ? 'Start Print'
                            : order.status === 'PRINTING'
                            ? 'Step +25%'
                            : order.status === 'QUALITY_CHECK'
                            ? 'Dispatch'
                            : 'Delivered'}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* G-Code Modal */}
      {selectedGcodeOrder && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-xl max-w-2xl w-full p-5 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Terminal className="w-4 h-4 text-sky-400" />
                <h4 className="text-sm font-semibold text-white">
                  Sliced G-Code Payload · {selectedGcodeOrder.orderNumber}
                </h4>
              </div>
              <button
                onClick={() => setSelectedGcodeOrder(null)}
                className="text-slate-400 hover:text-white text-xs px-2 py-1 rounded bg-slate-800"
              >
                Close
              </button>
            </div>
            <pre className="mt-4 p-3 bg-slate-950 border border-slate-800 rounded-lg text-[11px] font-mono text-emerald-400 overflow-y-auto max-h-80 whitespace-pre">
              {generateGcodeSnippet(selectedGcodeOrder)}
            </pre>
            <div className="mt-4 flex items-center justify-between text-xs text-slate-400">
              <span>OctoPrint / Moonraker / Bambu API ready</span>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(generateGcodeSnippet(selectedGcodeOrder));
                  alert('G-Code copied to clipboard for direct 3D printer SD card or OctoPrint upload!');
                }}
                className="px-3 py-1.5 bg-sky-600 hover:bg-sky-500 text-white rounded font-medium transition-colors"
              >
                Copy Raw G-Code
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Printable Reorder QR Label Modal (The Passive Reorder Machine!) */}
      {selectedQrOrder && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-xl max-w-md w-full p-6 shadow-2xl text-center">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h4 className="text-sm font-semibold text-white">Physical Part Reorder Sticker</h4>
              <button
                onClick={() => setSelectedQrOrder(null)}
                className="text-slate-400 hover:text-white text-xs px-2 py-1 rounded bg-slate-800"
              >
                Close
              </button>
            </div>

            {/* Simulated Thermal Adhesive Sticker */}
            <div className="mt-5 p-5 bg-white text-slate-900 rounded-lg border-2 border-slate-300 shadow-md flex flex-col items-center">
              <div className="text-[11px] font-bold tracking-wider text-slate-700 uppercase">
                MicroForge Autonomous Spares
              </div>
              <div className="text-xs font-black text-slate-950 mt-1 max-w-xs">
                {selectedQrOrder.partName}
              </div>
              <div className="text-[10px] text-slate-600 mt-0.5">
                Client: {selectedQrOrder.customerCompany} · {selectedQrOrder.material}
              </div>

              {/* High-Contrast SVG QR code representation */}
              <div className="my-4 p-2 bg-slate-100 rounded border border-slate-300">
                <svg className="w-32 h-32" viewBox="0 0 100 100" fill="none">
                  {/* Outer corner squares */}
                  <rect x="5" y="5" width="28" height="28" stroke="#000" strokeWidth="4" />
                  <rect x="11" y="11" width="16" height="16" fill="#000" />
                  <rect x="67" y="5" width="28" height="28" stroke="#000" strokeWidth="4" />
                  <rect x="73" y="11" width="16" height="16" fill="#000" />
                  <rect x="5" y="67" width="28" height="28" stroke="#000" strokeWidth="4" />
                  <rect x="11" y="73" width="16" height="16" fill="#000" />
                  {/* Procedural Data blocks */}
                  <rect x="42" y="10" width="8" height="8" fill="#000" />
                  <rect x="52" y="18" width="6" height="6" fill="#000" />
                  <rect x="42" y="38" width="16" height="16" fill="#000" />
                  <rect x="68" y="44" width="8" height="8" fill="#000" />
                  <rect x="80" y="56" width="10" height="10" fill="#000" />
                  <rect x="42" y="68" width="12" height="12" fill="#000" />
                  <rect x="60" y="76" width="14" height="14" fill="#000" />
                  <rect x="80" y="80" width="12" height="12" fill="#000" />
                </svg>
              </div>

              <div className="font-mono text-xs font-bold text-slate-900 tracking-wider">
                TOKEN: {selectedQrOrder.reorderToken}
              </div>
              <div className="text-[10px] text-slate-500 mt-1">
                Scan with phone camera for 1-Tap 24hr Replacement Checkout
              </div>
            </div>

            <div className="mt-4 text-xs text-slate-400">
              Affix this sticker to the finished 3D printed part. Whenever warehouse or pantry staff need another batch or replacement, scanning this QR automatically bills them and queues the print!
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
