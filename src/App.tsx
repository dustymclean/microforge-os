import React, { useState, useEffect } from 'react';
import { TopBar } from './components/TopBar';
import { ThreeViewport } from './components/ThreeViewport';
import { ControlDock } from './components/ControlDock';
import { PartCustomizer } from './components/PartCustomizer';
import { ProductionQueue } from './components/ProductionQueue';
import { CommercialCatalog } from './components/CommercialCatalog';
import { ProfitDashboard } from './components/ProfitDashboard';
import { DimensionsMm, PartSpec, ProductionOrder, SpoolInventory, CatalogItem } from './types';
import { Sparkles, Layers, Box, Check, ArrowRight, HardDrive, DollarSign, ExternalLink } from 'lucide-react';

export default function App() {
  const [currentView, setCurrentView] = useState<'viewport' | 'quoter' | 'production' | 'catalog' | 'economics'>('viewport');

  // Parametric Dimensions for the 3D Engine
  const [dimensions, setDimensions] = useState<DimensionsMm>({
    length: 125,
    width: 78,
    height: 44,
    wallThickness: 3.6,
    boreDiameter: 28,
    toleranceMm: 0.25,
  });

  const [materialType, setMaterialType] = useState<string>('CF_PETG');
  const [materialColor, setMaterialColor] = useState<string>('#18181b');
  const [wireframeMode, setWireframeMode] = useState<boolean>(false);
  const [slicerMode, setSlicerMode] = useState<boolean>(true);
  const [sliceHeightPercent, setSliceHeightPercent] = useState<number>(65);
  const [stressHeatmap, setStressHeatmap] = useState<boolean>(false);
  const [showPrintHead, setShowPrintHead] = useState<boolean>(true);

  // Active Part Title
  const [activePartTitle, setActivePartTitle] = useState<string>('Forklift Scanner Roll-Cage Holster & Clamp');
  const [activeCategory, setActiveCategory] = useState<string>('Warehouse & Logistics');

  // Production Orders & Spool Inventory
  const [orders, setOrders] = useState<ProductionOrder[]>([]);
  const [inventory, setInventory] = useState<SpoolInventory[]>([]);

  // Initial Fetch from Express backend
  useEffect(() => {
    fetch('/api/orders')
      .then((r) => r.json())
      .then((data) => {
        if (data.orders) setOrders(data.orders);
      })
      .catch((e) => console.warn('Could not fetch orders', e));

    fetch('/api/inventory')
      .then((r) => r.json())
      .then((data) => {
        if (data.inventory) setInventory(data.inventory);
      })
      .catch((e) => console.warn('Could not fetch inventory', e));
  }, []);

  const handleApplySpec = (spec: PartSpec) => {
    setDimensions(spec.dimensionsMm);
    setActivePartTitle(spec.partName);
    setActiveCategory(spec.category);

    // Map recommended material to spool type
    const matStr = spec.recommendedMaterial.toLowerCase();
    if (matStr.includes('food')) {
      setMaterialType('FOOD_PETG');
      setMaterialColor('#f8fafc');
    } else if (matStr.includes('carbon') || matStr.includes('cf')) {
      setMaterialType('CF_PETG');
      setMaterialColor('#18181b');
    } else if (matStr.includes('tpu') || matStr.includes('flex')) {
      setMaterialType('TPU_FLEX');
      setMaterialColor('#2563eb');
    } else if (matStr.includes('tough') || matStr.includes('orange')) {
      setMaterialType('PLA_TOUGH');
      setMaterialColor('#f97316');
    } else {
      setMaterialType('CF_PETG');
      setMaterialColor('#18181b');
    }

    setCurrentView('viewport');
  };

  const handleDispatchOrder = async (orderData: Partial<ProductionOrder>) => {
    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData),
      });
      const data = await response.json();
      if (data.order) {
        setOrders([data.order, ...orders]);
      }
    } catch {
      // Fallback local update
      const newOrder: ProductionOrder = {
        id: `ord-${Date.now()}`,
        orderNumber: `MF-2026-${String(orders.length + 90).padStart(3, '0')}`,
        customerName: orderData.customerName || 'Commercial Client',
        customerCompany: orderData.customerCompany || 'Commercial Partner',
        partName: orderData.partName || activePartTitle,
        category: orderData.category || activeCategory,
        material: orderData.material || materialType,
        quantity: orderData.quantity || 1,
        estimatedGrams: orderData.estimatedGrams || 65,
        printTimeMinutes: orderData.printTimeMinutes || 90,
        quotedPrice: orderData.quotedPrice || 48.0,
        materialCost: orderData.materialCost || 2.4,
        netMargin: orderData.netMargin || 45.6,
        status: 'QUEUED',
        progressPercent: 0,
        reorderToken: `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
        createdAt: new Date().toISOString(),
        specs: {
          dimensions: `${dimensions.length}×${dimensions.width}×${dimensions.height}mm`,
          infillPercent: 35,
          wallPerimeters: 4,
          layerHeightMm: 0.2,
        },
      };
      setOrders([newOrder, ...orders]);
    }
  };

  const handleSelectCatalogItem = (item: CatalogItem) => {
    setDimensions(item.initialDimensions);
    setActivePartTitle(item.title);
    setActiveCategory(item.category);

    if (item.polymer.includes('Food')) {
      setMaterialType('FOOD_PETG');
      setMaterialColor('#f8fafc');
    } else if (item.polymer.includes('Carbon')) {
      setMaterialType('CF_PETG');
      setMaterialColor('#18181b');
    } else if (item.polymer.includes('PLA') || item.polymer.includes('Tough')) {
      setMaterialType('PLA_TOUGH');
      setMaterialColor('#f97316');
    } else {
      setMaterialType('CF_PETG');
      setMaterialColor('#18181b');
    }

    setCurrentView('viewport');
  };

  const handleUpdateOrderStatus = async (
    orderId: string,
    status: ProductionOrder['status'],
    progress: number
  ) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status, progressPercent: progress } : o))
    );

    fetch('/api/orders/update-status', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderId, status, progressPercent: progress }),
    }).catch(() => {});
  };

  const handleReplenishSpool = (spoolId: string) => {
    setInventory((prev) =>
      prev.map((s) => (s.id === spoolId ? { ...s, remainingGrams: s.remainingGrams + 1000 } : s))
    );
    fetch('/api/inventory/replenish', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ spoolId, addGrams: 1000 }),
    }).catch(() => {});
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* Universal Top Navigation conforming to Top Bar Contract */}
      <TopBar
        currentView={currentView}
        onSelectView={setCurrentView}
        onNewPartQuote={() => setCurrentView('quoter')}
      />

      {/* Main Viewport Container */}
      <main className="flex-1 flex flex-col relative">
        {/* VIEW 1: Interactive 3D Parametric CAD Viewport & Live Slicer */}
        {currentView === 'viewport' && (
          <div className="relative flex-1 w-full h-[calc(100vh-61px)] min-h-[550px] overflow-hidden flex flex-col">
            {/* Top Minimal Info Banner */}
            <div className="absolute top-3 left-1/2 -translate-x-1/2 z-20 pointer-events-auto bg-slate-900/90 border border-slate-800 rounded-full px-4 py-1.5 backdrop-blur-md shadow-lg flex items-center gap-3 text-xs">
              <span className="font-semibold text-white">{activePartTitle}</span>
              <span className="text-slate-500">·</span>
              <span className="text-amber-400 font-mono">{activeCategory}</span>
              <span className="text-slate-500">·</span>
              <button
                onClick={() => setCurrentView('quoter')}
                className="text-sky-400 hover:text-sky-300 font-medium transition-colors cursor-pointer"
              >
                Auto-Quote This Part &rarr;
              </button>
            </div>

            {/* Central 3D Canvas (100% Unobstructed Center View) */}
            <div className="flex-1 w-full h-full">
              <ThreeViewport
                dimensions={dimensions}
                materialColor={materialColor}
                materialType={materialType}
                wireframeMode={wireframeMode}
                slicerMode={slicerMode}
                sliceHeightPercent={sliceHeightPercent}
                stressHeatmap={stressHeatmap}
                showPrintHead={showPrintHead}
                partCategory={activeCategory}
              />
            </div>

            {/* Collapsible Bottom Control Dock (Consolidated HUD) */}
            <ControlDock
              dimensions={dimensions}
              onDimensionsChange={setDimensions}
              materialType={materialType}
              onMaterialChange={(mat, color) => {
                setMaterialType(mat);
                setMaterialColor(color);
              }}
              wireframeMode={wireframeMode}
              onToggleWireframe={() => setWireframeMode(!wireframeMode)}
              slicerMode={slicerMode}
              onToggleSlicer={() => setSlicerMode(!slicerMode)}
              sliceHeightPercent={sliceHeightPercent}
              onSliceHeightChange={setSliceHeightPercent}
              stressHeatmap={stressHeatmap}
              onToggleStress={() => setStressHeatmap(!stressHeatmap)}
              showPrintHead={showPrintHead}
              onTogglePrintHead={() => setShowPrintHead(!showPrintHead)}
            />
          </div>
        )}

        {/* VIEW 2: Autonomous AI Part Reverse-Engineer & Quoter */}
        {currentView === 'quoter' && (
          <div className="max-w-6xl w-full mx-auto p-4 sm:p-6 space-y-6">
            <PartCustomizer
              onApplySpec={handleApplySpec}
              onDispatchOrder={handleDispatchOrder}
              currentDimensions={dimensions}
              currentMaterial={materialType}
            />
          </div>
        )}

        {/* VIEW 3: Production Queue, Spool Bank & QR Reorders */}
        {currentView === 'production' && (
          <div className="max-w-6xl w-full mx-auto p-4 sm:p-6 space-y-6">
            <ProductionQueue
              orders={orders}
              inventory={inventory}
              onUpdateOrderStatus={handleUpdateOrderStatus}
              onReplenishSpool={handleReplenishSpool}
            />
          </div>
        )}

        {/* VIEW 4: Commercial Replacement Parts Catalog */}
        {currentView === 'catalog' && (
          <div className="max-w-6xl w-full mx-auto p-4 sm:p-6 space-y-6">
            <CommercialCatalog onSelectCatalogItem={handleSelectCatalogItem} />
          </div>
        )}

        {/* VIEW 5: Passive Cashflow & Machine Simulator */}
        {currentView === 'economics' && (
          <div className="max-w-6xl w-full mx-auto p-4 sm:p-6 space-y-6">
            <ProfitDashboard orders={orders} />
          </div>
        )}
      </main>
    </div>
  );
}
