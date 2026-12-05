import React, { useState } from 'react';
import { Eye, Layers, Flame, Compass, ChevronDown, ChevronUp, Play, Pause, Sparkles } from 'lucide-react';
import { DimensionsMm } from '../types';

interface ControlDockProps {
  dimensions: DimensionsMm;
  onDimensionsChange: (dims: DimensionsMm) => void;
  materialType: string;
  onMaterialChange: (mat: string, colorHex: string) => void;
  wireframeMode: boolean;
  onToggleWireframe: () => void;
  slicerMode: boolean;
  onToggleSlicer: () => void;
  sliceHeightPercent: number;
  onSliceHeightChange: (val: number) => void;
  stressHeatmap: boolean;
  onToggleStress: () => void;
  showPrintHead: boolean;
  onTogglePrintHead: () => void;
  onResetCamera?: () => void;
}

export const ControlDock: React.FC<ControlDockProps> = ({
  dimensions,
  onDimensionsChange,
  materialType,
  onMaterialChange,
  wireframeMode,
  onToggleWireframe,
  slicerMode,
  onToggleSlicer,
  sliceHeightPercent,
  onSliceHeightChange,
  stressHeatmap,
  onToggleStress,
  showPrintHead,
  onTogglePrintHead,
}) => {
  const [collapsed, setCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState<'cad' | 'slicer' | 'materials' | 'stress'>('slicer');
  const [isSimulatingPrint, setIsSimulatingPrint] = useState(false);

  // Auto-step print simulation
  React.useEffect(() => {
    let interval: any;
    if (isSimulatingPrint && slicerMode) {
      interval = setInterval(() => {
        onSliceHeightChange(sliceHeightPercent >= 100 ? 5 : Math.min(100, sliceHeightPercent + 2));
      }, 100);
    }
    return () => clearInterval(interval);
  }, [isSimulatingPrint, slicerMode, sliceHeightPercent, onSliceHeightChange]);

  const materials = [
    { id: 'CF_PETG', label: 'Carbon PETG', color: '#18181b', name: 'Matte Carbon' },
    { id: 'FOOD_PETG', label: 'Food-Safe PETG', color: '#f8fafc', name: 'Natural Clear' },
    { id: 'PLA_TOUGH', label: 'Tough PLA', color: '#f97316', name: 'Safety Orange' },
    { id: 'TPU_FLEX', label: 'TPU 95A', color: '#2563eb', name: 'Cobalt Flex' },
  ];

  return (
    <div
      className={`fixed z-30 transition-transform duration-300 ease-out left-1/2 -translate-x-1/2 bottom-5 w-[94vw] max-w-4xl ${
        collapsed ? 'translate-y-[calc(100%-36px)]' : 'translate-y-0'
      }`}
    >
      {/* Collapse/Expand Handle Bar */}
      <div className="flex justify-center -mb-px">
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="flex items-center gap-1.5 px-4 py-1.5 bg-slate-900 border border-slate-700 text-xs font-medium text-slate-300 hover:text-white rounded-t-lg shadow-lg hover:bg-slate-800 transition-colors"
          title={collapsed ? 'Show 3D Viewport Controls' : 'Hide Controls for Full 3D View'}
        >
          {collapsed ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          <span>{collapsed ? 'Expand 3D Controls' : 'Collapse Viewport HUD'}</span>
        </button>
      </div>

      {/* Main Glassmorphic Control Surface */}
      <div className="bg-slate-900/95 border border-slate-800 rounded-b-xl rounded-t-lg p-3.5 shadow-2xl backdrop-blur-md">
        {/* Top Control Tabs */}
        <div className="flex items-center justify-between border-b border-slate-800/80 pb-2.5 mb-3 gap-2">
          <div className="flex items-center gap-1">
            <button
              onClick={() => setActiveTab('slicer')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                activeTab === 'slicer' ? 'bg-sky-500/15 text-sky-400 border border-sky-500/30' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Slicer Layer Engine</span>
            </button>
            <button
              onClick={() => setActiveTab('cad')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                activeTab === 'cad' ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              <span>Parametric Geometry</span>
            </button>
            <button
              onClick={() => setActiveTab('materials')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                activeTab === 'materials' ? 'bg-purple-500/15 text-purple-400 border border-purple-500/30' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Polymer & Finish</span>
            </button>
            <button
              onClick={() => setActiveTab('stress')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                activeTab === 'stress' ? 'bg-rose-500/15 text-rose-400 border border-rose-500/30' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Flame className="w-3.5 h-3.5" />
              <span>Stress FEA</span>
            </button>
          </div>

          {/* Quick Global Toggles */}
          <div className="flex items-center gap-2">
            <button
              onClick={onToggleWireframe}
              className={`flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded border transition-colors ${
                wireframeMode ? 'bg-slate-700 text-sky-300 border-sky-500/50' : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-slate-200'
              }`}
            >
              <Eye className="w-3 h-3" />
              <span>Wireframe</span>
            </button>
          </div>
        </div>

        {/* Tab 1: Slicer Simulation Mode */}
        {activeTab === 'slicer' && (
          <div className="flex flex-col md:flex-row items-center gap-4">
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={onToggleSlicer}
                className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors ${
                  slicerMode ? 'bg-sky-600 text-white border-sky-500' : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                }`}
              >
                {slicerMode ? 'Slicer Mode Active' : 'Enable Slicer View'}
              </button>

              {slicerMode && (
                <button
                  onClick={() => setIsSimulatingPrint(!isSimulatingPrint)}
                  className={`flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-md border transition-colors ${
                    isSimulatingPrint
                      ? 'bg-amber-600 text-white border-amber-500'
                      : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                  }`}
                >
                  {isSimulatingPrint ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                  <span>{isSimulatingPrint ? 'Pause Print' : 'Run Slicer Demo'}</span>
                </button>
              )}
            </div>

            {slicerMode ? (
              <div className="flex-1 w-full flex items-center gap-3">
                <span className="text-xs text-slate-400 shrink-0 font-mono">Layer Progress</span>
                <input
                  type="range"
                  min="5"
                  max="100"
                  value={sliceHeightPercent}
                  onChange={(e) => onSliceHeightChange(Number(e.target.value))}
                  className="w-full accent-sky-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
                />
                <span className="text-xs text-sky-400 font-mono tabular-nums shrink-0 w-12 text-right">
                  {sliceHeightPercent}%
                </span>

                <label className="flex items-center gap-1.5 text-xs text-slate-300 shrink-0 cursor-pointer pl-2">
                  <input
                    type="checkbox"
                    checked={showPrintHead}
                    onChange={onTogglePrintHead}
                    className="accent-sky-500 rounded"
                  />
                  <span>Nozzle Head</span>
                </label>
              </div>
            ) : (
              <div className="text-xs text-slate-400">
                Click &quot;Enable Slicer View&quot; to inspect layer-by-layer G-code toolpaths, infill density, and nozzle deposition.
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Parametric Geometry Editor */}
        {activeTab === 'cad' && (
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Length (X mm)</label>
              <input
                type="number"
                min="20"
                max="220"
                value={dimensions.length}
                onChange={(e) => onDimensionsChange({ ...dimensions, length: Number(e.target.value) })}
                className="w-full bg-slate-800 border border-slate-700 rounded px-2.5 py-1 text-xs text-slate-100 font-mono tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Width (Y mm)</label>
              <input
                type="number"
                min="20"
                max="220"
                value={dimensions.width}
                onChange={(e) => onDimensionsChange({ ...dimensions, width: Number(e.target.value) })}
                className="w-full bg-slate-800 border border-slate-700 rounded px-2.5 py-1 text-xs text-slate-100 font-mono tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Height (Z mm)</label>
              <input
                type="number"
                min="10"
                max="220"
                value={dimensions.height}
                onChange={(e) => onDimensionsChange({ ...dimensions, height: Number(e.target.value) })}
                className="w-full bg-slate-800 border border-slate-700 rounded px-2.5 py-1 text-xs text-slate-100 font-mono tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Wall Thickness (mm)</label>
              <input
                type="number"
                min="1.2"
                max="12"
                step="0.4"
                value={dimensions.wallThickness}
                onChange={(e) => onDimensionsChange({ ...dimensions, wallThickness: Number(e.target.value) })}
                className="w-full bg-slate-800 border border-slate-700 rounded px-2.5 py-1 text-xs text-slate-100 font-mono tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Bore ⌀ (mm)</label>
              <input
                type="number"
                min="0"
                max="80"
                value={dimensions.boreDiameter}
                onChange={(e) => onDimensionsChange({ ...dimensions, boreDiameter: Number(e.target.value) })}
                className="w-full bg-slate-800 border border-slate-700 rounded px-2.5 py-1 text-xs text-slate-100 font-mono tabular-nums"
              />
            </div>
          </div>
        )}

        {/* Tab 3: Polymer & Finish */}
        {activeTab === 'materials' && (
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs text-slate-400">Engineering Spool:</span>
            {materials.map((mat) => (
              <button
                key={mat.id}
                onClick={() => onMaterialChange(mat.id, mat.color)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium border transition-all ${
                  materialType === mat.id
                    ? 'border-purple-500 bg-purple-500/20 text-purple-200'
                    : 'border-slate-700 bg-slate-800/80 text-slate-300 hover:border-slate-600'
                }`}
              >
                <span className="w-3 h-3 rounded-full border border-slate-600" style={{ backgroundColor: mat.color }} />
                <span>{mat.label}</span>
                <span className="text-[10px] text-slate-400">({mat.name})</span>
              </button>
            ))}
          </div>
        )}

        {/* Tab 4: Stress FEA Heatmap */}
        {activeTab === 'stress' && (
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                onClick={onToggleStress}
                className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors ${
                  stressHeatmap ? 'bg-rose-600 text-white border-rose-500' : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                }`}
              >
                {stressHeatmap ? 'FEA Heatmap Active' : 'Simulate Mechanical Load'}
              </button>
              <div className="text-xs text-slate-300">
                {stressHeatmap
                  ? 'Red indicates high stress concentration on corner fillets & bolt lugs. Perimeters set to 4+.'
                  : 'Displays mechanical stress gradient based on wall thickness and mounting hole shear.'}
              </div>
            </div>
            {stressHeatmap && (
              <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
                <span className="w-3 h-3 rounded-full bg-blue-500" /> 0 MPa
                <span className="w-8 h-1.5 bg-gradient-to-r from-blue-500 via-amber-500 to-red-500 rounded" />
                <span className="w-3 h-3 rounded-full bg-red-500" /> 48 MPa
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
