import React, { useState, useEffect, useMemo } from 'react';
import { Calculator as CalcIcon, Euro, Plus, Trash2, RotateCcw, Info, Settings, PackageOpen, Package, Zap, Ruler, Database } from 'lucide-react';
import { CalculationResult, ControlType, MotorBrand, QuoteRecord, SlatType } from '../types';

interface CalculatorProps {
  data: QuoteRecord[];
}

interface CalculationItem {
  id: string;
  width: number;
  height: number;
  quantity: number;
}

// CALIBRATED BASELINE COSTS (Based on Analysis of Onur Karaaslan PDF)
// These serve as a fallback if no historical data is found.
const COMPONENT_COSTS = {
    // 1. Slat & Guide Rails (Per m2)
    // Adjusted: 77mm was too high in previous version relative to total price.
    materialPerM2: {
        [SlatType.Lamel55]: 32.0, 
        [SlatType.Lamel77]: 42.0, // Reduced from 58 based on 1030€ Mosel Quote Analysis
    },
    // 2. Box Cost (Per Linear Meter of Width)
    boxPerMeter: {
        '165': 12.0,
        '205': 16.0, 
        '250': 22.0, 
        '300': 28.0, 
    },
    // 3. Motor Unit Cost (Per Piece - Fixed Cost)
    motorUnit: {
        [MotorBrand.Mosel]: {
            [ControlType.Remote]: 55.0, // Kendinden Alıcılı
            [ControlType.Switch]: 40.0, 
            [ControlType.Unknown]: 50.0,
        },
        [MotorBrand.Somfy]: {
            [ControlType.Remote]: 130.0, // Altus RTS 60 roughly 130€ difference in total bill
            [ControlType.Switch]: 90.0, 
            [ControlType.Unknown]: 110.0,
        },
        [MotorBrand.Manual]: {
            [ControlType.Remote]: 0,
            [ControlType.Switch]: 0,
            [ControlType.Unknown]: 0,
        }
    },
    // 4. Control Cost (Remotes)
    remoteControl: {
        single: 25.0, 
        multi: 45.0,
    }
};

const generateId = () => Math.random().toString(36).substring(2, 9);

const Calculator: React.FC<CalculatorProps> = ({ data }) => {
  // Global Settings
  const [selectedMotor, setSelectedMotor] = useState<MotorBrand>(MotorBrand.Mosel);
  const [selectedSlat, setSelectedSlat] = useState<SlatType>(SlatType.Lamel55);
  const [controlType, setControlType] = useState<ControlType>(ControlType.Remote);
  const [hasBox, setHasBox] = useState<boolean>(true);

  // Line Items
  const [items, setItems] = useState<CalculationItem[]>([
    { id: generateId(), width: 180, height: 220, quantity: 1 }
  ]);

  const [result, setResult] = useState<CalculationResult & { breakdown?: any, insights?: string[], matchCount?: number } | null>(null);

  // Handlers
  const addItem = () => {
    setItems([...items, { id: generateId(), width: 0, height: 0, quantity: 1 }]);
  };

  const removeItem = (id: string) => {
    if (items.length === 1) return; 
    setItems(items.filter(i => i.id !== id));
  };

  const updateItem = (id: string, field: keyof CalculationItem, value: number) => {
    setItems(items.map(item => 
      item.id === id ? { ...item, [field]: value } : item
    ));
  };

  const getPredictedBoxSize = (heightCm: number, slat: SlatType): string => {
      if (!hasBox) return '0';
      if (slat === SlatType.Lamel77) return '300';
      
      // 55mm Slat Winding Heights
      if (heightCm < 160) return '165';
      if (heightCm < 235) return '205'; 
      if (heightCm < 300) return '250'; 
      return '300'; 
  };

  const calculate = () => {
    let totalM2 = 0;
    let totalTheoreticalMaterial = 0;
    let totalTheoreticalBox = 0;
    let totalTheoreticalMotor = 0;
    let totalItemCount = 0;

    // --- STEP 1: Component Based Calculation (Theoretical) ---
    items.forEach(item => {
        if (item.width === 0 || item.height === 0) return;

        const count = item.quantity;
        const area = (item.width * item.height * count) / 10000;
        
        totalM2 += area;
        totalItemCount += count;

        // Material
        totalTheoreticalMaterial += area * COMPONENT_COSTS.materialPerM2[selectedSlat];

        // Box
        if (hasBox) {
            const boxSize = getPredictedBoxSize(item.height, selectedSlat);
            // @ts-ignore
            const boxRate = COMPONENT_COSTS.boxPerMeter[boxSize] || 16.0;
            totalTheoreticalBox += (item.width / 100) * boxRate * count;
        }

        // Motor
        // @ts-ignore
        const motorRate = COMPONENT_COSTS.motorUnit[selectedMotor]?.[controlType] || 0;
        totalTheoreticalMotor += count * motorRate;
    });

    let totalTheoreticalControl = 0;
    if (controlType === ControlType.Remote && selectedMotor !== MotorBrand.Manual) {
        if (totalItemCount === 1) {
            totalTheoreticalControl = COMPONENT_COSTS.remoteControl.single;
        } else if (totalItemCount > 1) {
            const numRemotes = Math.ceil(totalItemCount / 5);
            totalTheoreticalControl = numRemotes * COMPONENT_COSTS.remoteControl.multi;
        }
    }

    const theoreticalTotal = totalTheoreticalMaterial + totalTheoreticalBox + totalTheoreticalMotor + totalTheoreticalControl;

    // --- STEP 2: Historical Data Analysis (Real World Calibration) ---
    // Find records that match the current configuration
    const matchingRecords = data.filter(r => 
        r.slatType === selectedSlat &&
        r.motorBrand === selectedMotor &&
        r.hasBox === hasBox &&
        // If calculating Remote, filter for Remote quotes to be accurate
        (controlType === ControlType.Remote ? r.controlType === ControlType.Remote : true)
    );

    let finalPrice = theoreticalTotal;
    let calculationMethod = "Teorik Formül";
    let matchCount = matchingRecords.length;

    // --- STEP 3: Smart Blending ---
    if (matchingRecords.length > 0) {
        // Calculate average unit price from history (Euro/m2)
        const totalHistoricalPrice = matchingRecords.reduce((sum, r) => sum + r.totalPriceEuro, 0);
        const totalHistoricalArea = matchingRecords.reduce((sum, r) => sum + r.totalM2, 0);
        const avgHistoricalUnitPrice = totalHistoricalPrice / totalHistoricalArea;

        // Apply historical unit price to current M2
        const historicalProjection = avgHistoricalUnitPrice * totalM2;

        // WEIGHTED BLEND: 
        // We trust historical data 70% and formula 30%.
        // This ensures the calculator "learns" from the PDF but keeps some logic structure.
        finalPrice = (historicalProjection * 0.70) + (theoreticalTotal * 0.30);
        calculationMethod = `Hibrit (70% Geçmiş Veri / 30% Formül)`;
    }

    // --- STEP 4: Adjust Breakdown proportionally ---
    // If we changed the total price, we need to adjust the components visually so they match the total.
    const adjustmentFactor = theoreticalTotal > 0 ? finalPrice / theoreticalTotal : 1;
    
    const avgUnitPrice = totalM2 > 0 ? finalPrice / totalM2 : 0;

    // Insights Generation
    const insights: string[] = [];
    if (matchingRecords.length > 0) {
        insights.push(`${matchingRecords.length} adet geçmiş teklif bulundu. Fiyatlama bu tekliflerin ortalamasına yaklaştırıldı.`);
        
        // Check for specific recent data points
        const recentHighCost = matchingRecords.find(r => r.unitPriceEuro > 70);
        if (recentHighCost && selectedMotor === MotorBrand.Somfy) {
             insights.push(`Son eklenen Somfy kayıtları (Örn: ${recentHighCost.unitPriceEuro.toFixed(0)}€/m²) maliyet ortalamasını yükseltiyor.`);
        }
    } else {
        insights.push("Bu konfigürasyon için geçmiş veri bulunamadı. Tamamen piyasa sabitleri (Component-Based) kullanıldı.");
    }

    if (totalItemCount > 0 && totalM2 / totalItemCount < 1.5) {
         insights.push("Ortalama panjur boyutu küçük (< 1.5m²). Bu durum motor maliyetinin m² başına etkisini artırır.");
    }

    setResult({
        totalM2: totalM2,
        estimatedPriceEuro: finalPrice,
        averageUnitPrice: avgUnitPrice,
        sampleSize: matchingRecords.length,
        matchCount: matchingRecords.length,
        breakdown: {
            material: totalTheoreticalMaterial * adjustmentFactor,
            box: totalTheoreticalBox * adjustmentFactor,
            motor: totalTheoreticalMotor * adjustmentFactor,
            control: totalTheoreticalControl * adjustmentFactor
        },
        insights: insights
    });
  };

  useEffect(() => {
    calculate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, selectedMotor, selectedSlat, controlType, hasBox, data]);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 h-full">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
            <CalcIcon className="w-6 h-6 text-indigo-600" />
            <div>
                <h2 className="text-xl font-bold text-slate-800">Akıllı Fiyat Hesaplayıcı</h2>
                <p className="text-xs text-slate-400 font-medium">Veri Havuzu Destekli</p>
            </div>
        </div>
        <button 
            onClick={() => setItems([{ id: generateId(), width: 0, height: 0, quantity: 1 }])}
            className="text-xs text-slate-500 flex items-center gap-1 hover:text-indigo-600"
        >
            <RotateCcw className="w-3 h-3" /> Sıfırla
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Inputs */}
        <div className="lg:col-span-7 space-y-6">
            
            {/* Global Settings */}
            <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
                <div className="flex items-center gap-2 mb-3 text-slate-500 border-b border-slate-200 pb-2">
                    <Settings className="w-4 h-4" />
                    <span className="text-xs font-bold uppercase tracking-wider">Sistem Özellikleri</span>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div>
                        <label className="block text-xs font-medium text-slate-500 mb-1.5">Lamel Tipi</label>
                        <select 
                            value={selectedSlat}
                            onChange={(e) => setSelectedSlat(e.target.value as SlatType)}
                            className="w-full bg-white text-slate-900 text-sm border-slate-300 rounded-md shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                        >
                            {Object.values(SlatType).map(t => <option key={t} value={t}>{t}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-slate-500 mb-1.5">Motor Markası</label>
                        <select 
                            value={selectedMotor}
                            onChange={(e) => setSelectedMotor(e.target.value as MotorBrand)}
                            className="w-full bg-white text-slate-900 text-sm border-slate-300 rounded-md shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                        >
                            {Object.values(MotorBrand).map(t => <option key={t} value={t}>{t}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-slate-500 mb-1.5">Kontrol Tipi</label>
                        <select 
                            value={controlType}
                            onChange={(e) => setControlType(e.target.value as ControlType)}
                            className="w-full bg-white text-slate-900 text-sm border-slate-300 rounded-md shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                        >
                            <option value={ControlType.Remote}>Kumandalı (RTS)</option>
                            <option value={ControlType.Switch}>Butonlu</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-slate-500 mb-1.5">Kutu Durumu</label>
                        <select 
                            value={hasBox ? "yes" : "no"}
                            onChange={(e) => setHasBox(e.target.value === "yes")}
                            className="w-full bg-white text-slate-900 text-sm border-slate-300 rounded-md shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                        >
                            <option value="yes">Kutulu (Dahil)</option>
                            <option value="no">Kutusuz (Hariç)</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Item List */}
            <div>
                <div className="flex items-center justify-between mb-2">
                    <label className="text-sm font-medium text-slate-700">Ölçü Listesi</label>
                </div>
                
                <div className="space-y-3">
                    <div className="grid grid-cols-10 gap-2 text-xs font-medium text-slate-500 px-1">
                        <div className="col-span-3">Genişlik (cm)</div>
                        <div className="col-span-3">Yükseklik (cm)</div>
                        <div className="col-span-2">Adet</div>
                        <div className="col-span-2 text-right">İşlem</div>
                    </div>

                    {items.map((item, index) => (
                        <div key={item.id} className="grid grid-cols-10 gap-2 items-center group">
                            <div className="col-span-3">
                                <input 
                                    type="number" 
                                    min="0"
                                    placeholder="0"
                                    value={item.width || ''} 
                                    onChange={(e) => updateItem(item.id, 'width', parseFloat(e.target.value))}
                                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-slate-900 text-sm"
                                />
                            </div>
                            <div className="col-span-3 relative">
                                <input 
                                    type="number" 
                                    min="0"
                                    placeholder="0"
                                    value={item.height || ''} 
                                    onChange={(e) => updateItem(item.id, 'height', parseFloat(e.target.value))}
                                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-slate-900 text-sm"
                                />
                                {hasBox && item.height > 235 && (
                                    <div className="absolute -top-6 right-0 bg-yellow-100 text-yellow-800 text-[10px] px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap border border-yellow-200 shadow-sm">
                                        ⚠️ Büyük Kutu (300mm)
                                    </div>
                                )}
                            </div>
                            <div className="col-span-2">
                                <input 
                                    type="number" 
                                    min="1"
                                    value={item.quantity} 
                                    onChange={(e) => updateItem(item.id, 'quantity', parseFloat(e.target.value))}
                                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-slate-900 text-sm text-center"
                                />
                            </div>
                            <div className="col-span-2 text-right">
                                <button 
                                    onClick={() => removeItem(item.id)}
                                    disabled={items.length === 1}
                                    className={`p-2 rounded-lg transition-colors ${items.length === 1 ? 'text-slate-300 cursor-not-allowed' : 'text-red-400 hover:text-red-600 hover:bg-red-50'}`}
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    ))}

                    <button 
                        onClick={addItem}
                        className="w-full py-2 border-2 border-dashed border-slate-300 rounded-lg text-slate-500 text-sm font-medium hover:border-indigo-500 hover:text-indigo-600 transition-colors flex items-center justify-center gap-2"
                    >
                        <Plus className="w-4 h-4" /> Satır Ekle
                    </button>
                </div>
            </div>
        </div>

        {/* Right Column: Result */}
        <div className="lg:col-span-5 flex flex-col gap-4">
            <div className="bg-slate-900 text-white rounded-xl p-6 flex flex-col justify-between relative overflow-hidden min-h-[300px] shadow-xl">
                <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-500 opacity-10 rounded-full -mr-16 -mt-16 blur-3xl pointer-events-none"></div>
                
                <div className="relative z-10">
                    <h3 className="text-indigo-400 font-medium text-sm mb-6 uppercase tracking-wider flex items-center gap-2">
                        Hibrit Maliyet
                        <div className="group relative">
                            <Info className="w-4 h-4 text-slate-500 cursor-help" />
                            <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 w-64 p-3 bg-slate-800 text-xs text-slate-300 rounded shadow-lg hidden group-hover:block z-50">
                                Bu hesaplama; Geçmiş Tekliflerin Ortalaması (%70) ve Komponent Bazlı Formülün (%30) ağırlıklı ortalaması ile oluşturulmuştur.
                            </div>
                        </div>
                    </h3>
                    
                    <div className="space-y-4">
                        <div className="flex justify-between items-end border-b border-slate-700 pb-2">
                            <p className="text-slate-400 text-xs">Toplam Metraj</p>
                            <p className="text-xl font-light text-white">
                                {result?.totalM2.toFixed(2)} <span className="text-sm text-slate-500">m²</span>
                            </p>
                        </div>
                        
                        <div className="flex justify-between items-end border-b border-slate-700 pb-2">
                             <p className="text-slate-400 text-xs">Ortalama Birim Fiyat</p>
                             <p className="text-xl font-medium text-slate-200">
                                {result?.averageUnitPrice.toFixed(2)} <span className="text-sm text-slate-500">€/m²</span>
                             </p>
                        </div>

                        {/* Cost Breakdown */}
                        <div className="space-y-2 mt-4">
                            <div className="flex justify-between text-xs">
                                <span className="text-slate-400 flex items-center gap-1.5">
                                    <Ruler className="w-3 h-3 text-blue-400" />
                                    Lamel & Dikme
                                </span>
                                <span className="text-slate-300">{result?.breakdown?.material.toFixed(0)} €</span>
                            </div>
                            <div className="flex justify-between text-xs">
                                <span className="text-slate-400 flex items-center gap-1.5">
                                    {hasBox ? <Package className="w-3 h-3 text-purple-400" /> : <PackageOpen className="w-3 h-3 text-slate-600" />}
                                    Kutu Maliyeti
                                </span>
                                <span className={`text-slate-300 ${!hasBox && 'opacity-50 line-through'}`}>{result?.breakdown?.box.toFixed(0)} €</span>
                            </div>
                            <div className="flex justify-between text-xs">
                                <span className="text-slate-400 flex items-center gap-1.5">
                                    <Zap className="w-3 h-3 text-orange-400" />
                                    Motor & Kumanda
                                </span>
                                <span className="text-orange-300 font-medium">
                                    {(result?.breakdown?.motor + result?.breakdown?.control).toFixed(0)} €
                                </span>
                            </div>
                            <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden flex mt-1">
                                <div style={{width: `${((result?.breakdown?.material || 0) / (result?.estimatedPriceEuro || 1)) * 100}%`}} className="bg-blue-500"></div>
                                <div style={{width: `${((result?.breakdown?.box || 0) / (result?.estimatedPriceEuro || 1)) * 100}%`}} className="bg-purple-500"></div>
                                <div style={{width: `${((result?.breakdown?.motor || 0) / (result?.estimatedPriceEuro || 1)) * 100}%`}} className="bg-orange-500"></div>
                                <div style={{width: `${((result?.breakdown?.control || 0) / (result?.estimatedPriceEuro || 1)) * 100}%`}} className="bg-yellow-500"></div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="relative z-10 mt-6 pt-6 border-t border-slate-800">
                    <p className="text-slate-400 text-sm mb-2">Tahmini Toplam Tutar</p>
                    <div className="flex items-baseline gap-2">
                        <span className="text-5xl font-bold tracking-tight text-white">
                            {result?.estimatedPriceEuro.toLocaleString('tr-TR', { maximumFractionDigits: 0 })}
                        </span>
                        <Euro className="w-8 h-8 text-indigo-400" />
                    </div>
                     <div className="flex justify-between items-center text-xs text-slate-500 mt-4">
                        <span>Veri Kaynağı:</span>
                        <span className={`px-2 py-1 rounded border flex items-center gap-1 ${result?.matchCount ? 'bg-green-900/30 border-green-800 text-green-400' : 'bg-slate-800 border-slate-700'}`}>
                            {result?.matchCount ? (
                                <>
                                    <Database className="w-3 h-3" />
                                    {result.matchCount} Emsal Kayıt Bulundu
                                </>
                            ) : (
                                'Sadece Piyasa Sabitleri'
                            )}
                        </span>
                    </div>
                </div>
            </div>

            {/* Smart Insights Panel */}
            {result?.insights && result.insights.length > 0 && (
                <div className="bg-amber-50 border border-amber-100 rounded-xl p-4">
                    <h4 className="text-sm font-bold text-amber-800 mb-2 flex items-center gap-2">
                        <Info className="w-4 h-4" />
                        Analiz Notları
                    </h4>
                    <ul className="space-y-2">
                        {result.insights.map((insight, idx) => (
                            <li key={idx} className="text-xs text-amber-700 leading-snug flex items-start gap-2">
                                <span className="mt-1 w-1 h-1 rounded-full bg-amber-500 shrink-0"></span>
                                {insight}
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default Calculator;