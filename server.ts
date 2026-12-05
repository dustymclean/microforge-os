import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
const Type = { OBJECT:'object', ARRAY:'array', STRING:'string', NUMBER:'number' };
async function localAI(prompt: string, system: string, format?: any, image?: string) {
  const model = (image ? process.env.OLLAMA_VISION_MODEL : process.env.OLLAMA_MODEL) || (image ? '' : 'qwen2.5:3b');
  if (!model || /cloud/i.test(model)) throw new Error('Configure a downloaded local Ollama model; image input requires OLLAMA_VISION_MODEL.');
  const url='http://127.0.0.1:11434';
  const tags=await fetch(url+'/api/tags',{signal:AbortSignal.timeout(5000)});
  if(!tags.ok) throw new Error('Local Ollama unavailable.');
  const {models}=await tags.json() as any;
  if(!models?.some((m:any)=>(m.name===model||m.name===model+':latest')&&m.size>0&&!m.remote_host)) throw new Error('Download the configured local model with ollama pull '+model);
  const response=await fetch(url+'/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},signal:AbortSignal.timeout(120000),body:JSON.stringify({model,stream:false,format,options:{temperature:0,num_predict:format?1800:600},messages:[{role:'system',content:system},{role:'user',content:prompt,...(image?{images:[image]}:{})}]})});
  if(!response.ok) throw new Error('Local Ollama returned '+response.status);
  const data=await response.json() as any;
  if(typeof data.message?.content!=='string') throw new Error('Invalid Ollama response');
  return data.message.content;
}
function requireAll(schema:any):any {
 if(schema.type==='object'){schema.required=Object.keys(schema.properties);Object.values(schema.properties).forEach(requireAll);}
 if(schema.type==='array')requireAll(schema.items);
 return schema;
}
function valid(schema:any,value:any):boolean {
 if(schema.type==='object')return value!==null&&typeof value==='object'&&schema.required.every((k:string)=>valid(schema.properties[k],value[k]));
 if(schema.type==='array')return Array.isArray(value)&&value.every(v=>valid(schema.items,v));
 if(schema.type==='number')return typeof value==='number'&&Number.isFinite(value);
 return typeof value===schema.type;
}

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT || 3000);

app.use(express.json({ limit: '30mb' }));


// In-memory data store for live sessions (with rich seeded production orders & inventory)
interface SpoolInventory {
  id: string;
  name: string;
  material: 'PETG' | 'PLA_TOUGH' | 'TPU_FLEX' | 'CF_PETG' | 'FOOD_PETG';
  color: string;
  colorHex: string;
  spoolWeightGrams: number;
  remainingGrams: number;
  costPerKg: number;
  temperatureNozzle: number;
  temperatureBed: number;
  recommendedFor: string;
}

let inventory: SpoolInventory[] = [
  {
    id: 'spool-01',
    name: 'Industrial PETG Black (High-Impact)',
    material: 'PETG',
    color: 'Matte Industrial Black',
    colorHex: '#1e293b',
    spoolWeightGrams: 1000,
    remainingGrams: 785,
    costPerKg: 24.00,
    temperatureNozzle: 240,
    temperatureBed: 80,
    recommendedFor: 'Warehouse fixtures, brackets, outdoor mounts, mechanical gears',
  },
  {
    id: 'spool-02',
    name: 'Example PETG (verify food-contact suitability) (Clear/Natural)',
    material: 'FOOD_PETG',
    color: 'Natural Translucent',
    colorHex: '#e2e8f0',
    spoolWeightGrams: 1000,
    remainingGrams: 890,
    costPerKg: 38.00,
    temperatureNozzle: 235,
    temperatureBed: 75,
    recommendedFor: 'Pixie’s Pantry dispensers, syrup pumps, food-contact funnels, bakery clips',
  },
  {
    id: 'spool-03',
    name: 'Engineering PLA-Tough (Safety High-Vis Orange)',
    material: 'PLA_TOUGH',
    color: 'Safety Warning Orange',
    colorHex: '#f97316',
    spoolWeightGrams: 1000,
    remainingGrams: 640,
    costPerKg: 26.50,
    temperatureNozzle: 215,
    temperatureBed: 60,
    recommendedFor: '5S Tool shadow trays, workshop organizers, alignment jigs, dial knobs',
  },
  {
    id: 'spool-04',
    name: 'Vibration-Damping TPU 95A (Heavy-Duty Blue)',
    material: 'TPU_FLEX',
    color: 'Cobalt Flexible Blue',
    colorHex: '#2563eb',
    spoolWeightGrams: 1000,
    remainingGrams: 920,
    costPerKg: 42.00,
    temperatureNozzle: 228,
    temperatureBed: 50,
    recommendedFor: 'Gaskets, scanner shock-boots, conveyor bump stops, snap grommets',
  },
  {
    id: 'spool-05',
    name: 'Carbon-Fiber Reinforced PETG (Rigid Stealth)',
    material: 'CF_PETG',
    color: 'Carbon Charcoal',
    colorHex: '#0f172a',
    spoolWeightGrams: 1000,
    remainingGrams: 510,
    costPerKg: 54.00,
    temperatureNozzle: 250,
    temperatureBed: 85,
    recommendedFor: 'Forklift scanner holsters, drone brackets, drone clamps, motor mounts',
  },
];

interface ProductionOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  customerCompany: string;
  partName: string;
  category: 'Food Service & Pantry' | 'Warehouse & Logistics' | 'Industrial & Repair' | 'Custom Commercial';
  material: string;
  quantity: number;
  estimatedGrams: number;
  printTimeMinutes: number;
  quotedPrice: number;
  materialCost: number;
  netMargin: number;
  status: 'QUEUED' | 'PRINTING' | 'COOLING' | 'QUALITY_CHECK' | 'DISPATCHED' | 'DELIVERED';
  progressPercent: number;
  reorderToken: string;
  createdAt: string;
  specs: {
    dimensions: string;
    infillPercent: number;
    wallPerimeters: number;
    layerHeightMm: number;
  };
}

let productionOrders: ProductionOrder[] = [
  {
    id: 'ord-101',
    orderNumber: 'MF-2026-089',
    customerName: 'Marcus Vance',
    customerCompany: 'Sample Distribution Hub',
    partName: 'Zebra TC57 Forklift Cradle Mount & Cable Clamp',
    category: 'Warehouse & Logistics',
    material: 'Carbon-Fiber Reinforced PETG',
    quantity: 6,
    estimatedGrams: 180,
    printTimeMinutes: 195,
    quotedPrice: 195.00,
    materialCost: 9.72,
    netMargin: 185.28,
    status: 'PRINTING',
    progressPercent: 68,
    reorderToken: 'PX-DIST-ZBR-441',
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    specs: {
      dimensions: '142mm × 85mm × 44mm',
      infillPercent: 35,
      wallPerimeters: 4,
      layerHeightMm: 0.20,
    },
  },
  {
    id: 'ord-102',
    orderNumber: 'MF-2026-088',
    customerName: 'Elena Rostova',
    customerCompany: 'Sample Artisan Kitchen',
    partName: 'Food-Safe Heavy-Syrup Pump Anti-Drip Nozzle Lock',
    category: 'Food Service & Pantry',
    material: 'Example PETG (verify food-contact suitability)',
    quantity: 4,
    estimatedGrams: 92,
    printTimeMinutes: 110,
    quotedPrice: 120.00,
    materialCost: 3.50,
    netMargin: 116.50,
    status: 'QUEUED',
    progressPercent: 0,
    reorderToken: 'PX-PAN-NOZ-992',
    createdAt: new Date(Date.now() - 3600000 * 5).toISOString(),
    specs: {
      dimensions: '58mm × 42mm × 32mm',
      infillPercent: 100,
      wallPerimeters: 5,
      layerHeightMm: 0.16,
    },
  },
  {
    id: 'ord-103',
    orderNumber: 'MF-2026-087',
    customerName: 'Ray Delgado',
    customerCompany: 'Sample Field Lab',
    partName: '5S Rapid Caliper & Dial Indicator Shadow Dock',
    category: 'Industrial & Repair',
    material: 'Engineering PLA-Tough (Safety High-Vis)',
    quantity: 2,
    estimatedGrams: 145,
    printTimeMinutes: 140,
    quotedPrice: 78.00,
    materialCost: 3.84,
    netMargin: 74.16,
    status: 'QUALITY_CHECK',
    progressPercent: 100,
    reorderToken: 'R3D-5S-DOCK-12',
    createdAt: new Date(Date.now() - 3600000 * 12).toISOString(),
    specs: {
      dimensions: '220mm × 95mm × 28mm',
      infillPercent: 20,
      wallPerimeters: 3,
      layerHeightMm: 0.24,
    },
  },
  {
    id: 'ord-104',
    orderNumber: 'MF-2026-086',
    customerName: 'Sarah Jenkins',
    customerCompany: 'Metro Roasters Supply',
    partName: 'Bespoke Gravity Bean Hopper Gate Slide Restrictor',
    category: 'Food Service & Pantry',
    material: 'Example PETG (verify food-contact suitability)',
    quantity: 8,
    estimatedGrams: 240,
    printTimeMinutes: 260,
    quotedPrice: 240.00,
    materialCost: 9.12,
    netMargin: 230.88,
    status: 'DELIVERED',
    progressPercent: 100,
    reorderToken: 'MRS-HOP-SLD-08',
    createdAt: new Date(Date.now() - 3600000 * 36).toISOString(),
    specs: {
      dimensions: '110mm × 75mm × 14mm',
      infillPercent: 40,
      wallPerimeters: 4,
      layerHeightMm: 0.20,
    },
  },
];

// 1. API: AI Part Spec & Autonomous Quoting Engine
app.post('/api/analyze-part', async (req, res) => {
  try {
    const { prompt, imageBase64, category, requiredQuantity = 1, urgency = 'standard' } = req.body;

    const systemPrompt = `You are the core CAD & manufacturing estimation intelligence inside MicroForge OS, an autonomous commercial 3D printing micro-factory.
Your objective is to turn customer requirements, photos of broken parts, or commercial fixture requests into a ready-to-manufacture parametric CAD specification, slicer recommendation, and autonomous profit-maximizing pricing quote.

The user is running an unattended 3D printing micro-factory (e.g. Ender 3 S1 / Bambu / Prusa setup) specializing in high-margin replacement parts for businesses (warehouses, packaging pantries, mechanics, labs).
Raw filament costs: $24-$42 per 1000g.
Standard machine operation target: $15-$30/hr billing rate.
Minimum part price: $25.00 (ensuring massive margin over material).

Respond strictly with valid JSON conforming to this schema. Include exact realistic dimensions (in mm), volume estimation, wall thickness, infill percentage, polymer choice, print time, material cost, and the automated customer quote price.`;

    const userPromptText = `Request Details:
Category: ${category || 'Industrial Replacement'}
Description/Specification: ${prompt || 'Custom replacement bracket or fixture'}
Quantity: ${requiredQuantity}
Turnaround: ${urgency}

Analyze this request and generate the complete parametric engineering spec, slicer configuration, and automated invoice pricing quote.`;

    const cleanImage = typeof imageBase64==='string' && imageBase64 ? imageBase64.replace(/^data:image\/[a-zA-Z+]+;base64,/, '') : undefined;
    const schema = requireAll({
          type: Type.OBJECT,
          properties: {
            partName: { type: Type.STRING, description: 'Engineering title of the manufactured part' },
            partSummary: { type: Type.STRING, description: 'Brief functional diagnosis and mechanical design strategy' },
            category: { type: Type.STRING, description: 'Industrial category (e.g., Food Service & Pantry, Warehouse & Logistics, Repair & Workshop)' },
            recommendedMaterial: {
              type: Type.STRING,
              description: 'Recommended polymer (e.g., PETG, Food-Grade PETG, TPU 95A, Carbon-Fiber PETG, PLA Tough)'
            },
            materialRationale: { type: Type.STRING, description: 'Why this material resists mechanical shear, temperature, or chemical exposure' },
            dimensionsMm: {
              type: Type.OBJECT,
              properties: {
                length: { type: Type.NUMBER, description: 'X dimension in mm' },
                width: { type: Type.NUMBER, description: 'Y dimension in mm' },
                height: { type: Type.NUMBER, description: 'Z dimension in mm' },
                wallThickness: { type: Type.NUMBER, description: 'Recommended wall thickness in mm' },
                boreDiameter: { type: Type.NUMBER, description: 'Mounting hole or inner bore diameter in mm (0 if none)' },
                toleranceMm: { type: Type.NUMBER, description: 'Snap-fit tolerance in mm (e.g., 0.25mm)' }
              },
              required: ['length', 'width', 'height', 'wallThickness'],
            },
            slicerConfig: {
              type: Type.OBJECT,
              properties: {
                infillPercent: { type: Type.NUMBER, description: 'Recommended infill (e.g. 30-100%)' },
                infillPattern: { type: Type.STRING, description: 'Gyroid, Grid, or Honeycomb' },
                perimeters: { type: Type.NUMBER, description: 'Number of solid wall perimeters (3-6)' },
                layerHeightMm: { type: Type.NUMBER, description: 'Layer height (0.16, 0.20, or 0.28)' },
                estimatedGrams: { type: Type.NUMBER, description: 'Total filament weight per unit in grams' },
                printTimeMinutes: { type: Type.NUMBER, description: 'Unattended print duration in minutes' }
              },
              required: ['infillPercent', 'estimatedGrams', 'printTimeMinutes']
            },
            pricingEconomics: {
              type: Type.OBJECT,
              properties: {
                unitMaterialCost: { type: Type.NUMBER, description: 'Raw polymer cost in USD' },
                unitElectricityCost: { type: Type.NUMBER, description: 'Power cost (0.12/kWh) in USD' },
                suggestedUnitPrice: { type: Type.NUMBER, description: 'Optimized selling price to customer in USD' },
                totalQuotePrice: { type: Type.NUMBER, description: 'Total order price in USD' },
                estimatedNetProfit: { type: Type.NUMBER, description: 'Net profit pocketed by printer owner in USD' },
                profitMarginPercent: { type: Type.NUMBER, description: 'Gross profit margin % (typically 80-92%)' },
                oemReplacementCost: { type: Type.NUMBER, description: 'What customer would pay OEM or for equipment replacement ($70-$300)' }
              },
              required: ['unitMaterialCost', 'suggestedUnitPrice', 'totalQuotePrice', 'estimatedNetProfit', 'profitMarginPercent']
            },
            qualityNotes: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: '3 bullet points of critical printing or post-processing tips'
            }
          },
          required: ['partName', 'partSummary', 'recommendedMaterial', 'dimensionsMm', 'slicerConfig', 'pricingEconomics'],
        });
    const raw = await localAI(userPromptText, systemPrompt + ' All dimensions, costs and manufacturing parameters are unverified estimates. Do not infer actual dimensions from an unscaled image. Never claim food-contact, load-bearing or regulatory suitability.', schema, cleanImage);
    const parsed = JSON.parse(raw);
    if (!valid(schema, parsed)) throw new Error('Local model produced an invalid specification. Retry with more detailed input.');
    if (!Number.isInteger(Number(requiredQuantity)) || Number(requiredQuantity)<1 || Number(requiredQuantity)>10000) throw new Error('Quantity must be 1–10000.');
    const grams=parsed.slicerConfig.estimatedGrams;
    const minutes=parsed.slicerConfig.printTimeMinutes;
    if(grams<=0 || minutes<=0 || ['length','width','height','wallThickness'].some(k=>parsed.dimensionsMm[k]<=0)) throw new Error('Model returned invalid dimensions, weight or duration.');
    const round=(x:number)=>Math.round(x*100)/100;
    const materialCost=round(grams*0.032);
    const electricity=round(minutes/60*0.024);
    const price=round(Math.max(25, materialCost+electricity+minutes/60*20));
    const total=round(price*Number(requiredQuantity));
    const profit=round((price-materialCost-electricity)*Number(requiredQuantity));
    Object.assign(parsed.pricingEconomics,{unitMaterialCost:materialCost,unitElectricityCost:electricity,suggestedUnitPrice:price,totalQuotePrice:total,estimatedNetProfit:profit,profitMarginPercent:round(profit/total*100)});
    parsed.qualityNotes.unshift('Illustrative pricing: assumes $32/kg filament, $0.024/hour electricity and $20/hour machine rate; excludes labor, overhead and failures.');
    parsed.qualityNotes.unshift('AI draft only: verify measurements, tolerances, material, costs and slicer settings before manufacturing.');
    return res.json({ success: true, data: parsed });
  } catch (error: any) {
    console.error('Error analyzing part with local Ollama:', error);
    // Provide an intelligent fallback if local inference error occurs
    return res.status(500).json({
      success: false,
      error: error.message || 'Failed to analyze part specification',
    });
  }
});

// 2. API: deterministic, bounded parametric OpenSCAD export
app.post('/api/generate-cad-script', (req, res) => {
  const d=req.body?.dimensions;
  const values=[d?.length,d?.width,d?.height,d?.boreDiameter??0];
  if(values.some(v=>typeof v!=='number'||!Number.isFinite(v)||v<0||v>1000)||values.slice(0,3).some(v=>v<=0)||values[3]>=Math.min(values[0],values[1])) {
    return res.status(400).json({success:false,error:'Provide positive dimensions in mm (max 1000) and optional centered bore smaller than width and length.'});
  }
  const [l,w,h,b]=values;
  const features=String(req.body?.features||'').trim().toLowerCase();
  if(features && !['solid cube','solid cube only; use a cube() call','solid block','centered bore','mounting hole'].includes(features)) {
    return res.status(422).json({success:false,error:'This deterministic exporter supports solid rectangular blocks and centered circular bores only. Other features require manual CAD design.'});
  }
  const code='// MicroForge OS: dimensioned template, review before fabrication.\n$fn = 64;\nlength = '+l+';\nwidth = '+w+';\nheight = '+h+';\nbore = '+b+';\n'+(b>0?'difference() {\n  cube([length,width,height]);\n  translate([length/2,width/2,-0.1]) cylinder(h=height+0.2,d=bore);\n}\n':'cube([length,width,height]);\n');
  return res.json({success:true,code,mode:'deterministic-template'});
});

// 3. API: Get Orders & Queue
app.get('/api/orders', (req, res) => {
  return res.json({ success: true, orders: productionOrders });
});

// 4. API: Create New Production Order
app.post('/api/orders', (req, res) => {
  const { customerName, customerCompany, partName, category, material, quantity, estimatedGrams, printTimeMinutes, quotedPrice, materialCost, specs } = req.body;

  const orderNum = `MF-2026-${String(productionOrders.length + 90).padStart(3, '0')}`;
  const reorderToken = `${(customerCompany || 'CUST').replace(/[^a-zA-Z]/g, '').slice(0, 4).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;

  const newOrder: ProductionOrder = {
    id: `ord-${Date.now()}`,
    orderNumber: orderNum,
    customerName: customerName || 'Direct Customer',
    customerCompany: customerCompany || 'Commercial Client',
    partName: partName || 'Custom Parametric Fixture',
    category: category || 'Industrial & Repair',
    material: material || 'Industrial PETG Black',
    quantity: quantity || 1,
    estimatedGrams: (estimatedGrams || 50) * (quantity || 1),
    printTimeMinutes: (printTimeMinutes || 60) * (quantity || 1),
    quotedPrice: Number(quotedPrice || 45.00),
    materialCost: Number(materialCost || 2.50),
    netMargin: Number((quotedPrice || 45.00) - (materialCost || 2.50)),
    status: 'QUEUED',
    progressPercent: 0,
    reorderToken,
    createdAt: new Date().toISOString(),
    specs: specs || {
      dimensions: '80mm × 50mm × 25mm',
      infillPercent: 30,
      wallPerimeters: 4,
      layerHeightMm: 0.20,
    },
  };

  productionOrders.unshift(newOrder);

  // Automatically deduct spool inventory
  const matchingSpool = inventory.find(s => s.name.toLowerCase().includes(material?.toLowerCase() || '') || s.material === 'PETG');
  if (matchingSpool) {
    matchingSpool.remainingGrams = Math.max(0, matchingSpool.remainingGrams - newOrder.estimatedGrams);
  }

  return res.json({ success: true, order: newOrder, message: 'Job successfully dispatched to Autonomous Print Queue' });
});

// 5. API: Update Order Status
app.post('/api/orders/update-status', (req, res) => {
  const { orderId, status, progressPercent } = req.body;
  const target = productionOrders.find(o => o.id === orderId);
  if (!target) {
    return res.status(404).json({ success: false, error: 'Order not found' });
  }

  if (status) target.status = status;
  if (progressPercent !== undefined) target.progressPercent = progressPercent;

  return res.json({ success: true, order: target });
});

// 6. API: Inventory
app.get('/api/inventory', (req, res) => {
  return res.json({ success: true, inventory });
});

app.post('/api/inventory/replenish', (req, res) => {
  const { spoolId, addGrams = 1000 } = req.body;
  const spool = inventory.find(s => s.id === spoolId);
  if (spool) {
    spool.remainingGrams = Math.min(spool.spoolWeightGrams * 2, spool.remainingGrams + addGrams);
  }
  return res.json({ success: true, inventory });
});

// 7. API: Revenue & Passive Income Analytics
app.get('/api/analytics', (req, res) => {
  const totalRevenue = productionOrders.reduce((sum, o) => sum + o.quotedPrice, 0);
  const totalMaterialCost = productionOrders.reduce((sum, o) => sum + o.materialCost, 0);
  const netProfit = totalRevenue - totalMaterialCost;
  const totalHours = Math.round(productionOrders.reduce((sum, o) => sum + o.printTimeMinutes, 0) / 60 * 10) / 10;
  const averageHourlyRate = totalHours > 0 ? Math.round((netProfit / totalHours) * 100) / 100 : 0;

  return res.json({
    success: true,
    metrics: {
      totalRevenue,
      totalMaterialCost,
      netProfit,
      marginPercent: totalRevenue > 0 ? Math.round((netProfit / totalRevenue) * 100) : 0,
      totalHoursPrinted: totalHours,
      averageHourlyRate,
      activeJobs: productionOrders.filter(o => o.status === 'PRINTING' || o.status === 'QUEUED').length,
      completedJobs: productionOrders.filter(o => o.status === 'DELIVERED' || o.status === 'DISPATCHED' || o.status === 'QUALITY_CHECK').length,
    },
  });
});

// Vite middleware in dev or static files in production
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, "127.0.0.1", () => {
    console.log(`MicroForge OS server running on http://localhost:${PORT}`);
  });
}

startServer();
