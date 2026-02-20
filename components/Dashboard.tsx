import React, { useMemo, useState } from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from 'recharts';
import { QuoteRecord, MotorBrand, SlatType } from '../types';
import { TrendingUp, FileText, Calendar, Filter } from 'lucide-react';

interface DashboardProps {
  data: QuoteRecord[];
}

const Dashboard: React.FC<DashboardProps> = ({ data }) => {
  const [selectedMotorBrand, setSelectedMotorBrand] = useState<MotorBrand | 'All'>('All');
  const [selectedSlatType, setSelectedSlatType] = useState<SlatType | 'All'>('All');

  const filteredData = useMemo(() => {
    return data.filter(item => {
      const motorMatch = selectedMotorBrand === 'All' || item.motorBrand === selectedMotorBrand;
      const slatMatch = selectedSlatType === 'All' || item.slatType === selectedSlatType;
      return motorMatch && slatMatch;
    });
  }, [data, selectedMotorBrand, selectedSlatType]);
  
  // Aggregate data for charts
  const chartData = useMemo(() => {
    // Sort by date
    const sorted = [...filteredData].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    
    // Group roughly by month/period for readability
    return sorted.map(item => ({
        date: item.date,
        price: Number(item.unitPriceEuro.toFixed(2)),
        m2: item.totalM2,
        brand: item.motorBrand,
        slat: item.slatType
    }));
  }, [filteredData]);

  const stats = useMemo(() => {
      if (filteredData.length === 0) {
          return {
              totalQuotes: 0,
              avgPrice: 0,
              totalArea: 0
          };
      }
      const totalVolume = filteredData.reduce((acc, curr) => acc + curr.totalPriceEuro, 0);
      const totalArea = filteredData.reduce((acc, curr) => acc + curr.totalM2, 0);
      const avgPrice = totalArea > 0 ? totalVolume / totalArea : 0;
      
      return {
          totalQuotes: filteredData.length,
          avgPrice: avgPrice,
          totalArea: totalArea
      };
  }, [filteredData]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* KPI Cards */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
            <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
                <FileText className="w-6 h-6" />
            </div>
            <div>
                <p className="text-sm text-slate-500">İşlenen Teklif</p>
                <p className="text-2xl font-bold text-slate-800">{stats.totalQuotes}</p>
            </div>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
            <div className="p-3 bg-green-50 text-green-600 rounded-lg">
                <TrendingUp className="w-6 h-6" />
            </div>
            <div>
                <p className="text-sm text-slate-500">Ortalama m² Fiyatı</p>
                <p className="text-2xl font-bold text-slate-800">{stats.avgPrice.toFixed(2)} €</p>
            </div>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
            <div className="p-3 bg-purple-50 text-purple-600 rounded-lg">
                <Calendar className="w-6 h-6" />
            </div>
            <div>
                <p className="text-sm text-slate-500">Toplam Hacim</p>
                <p className="text-2xl font-bold text-slate-800">{stats.totalArea.toFixed(0)} m²</p>
            </div>
        </div>

        {/* Chart */}
        <div className="lg:col-span-3 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
                <h3 className="text-lg font-bold text-slate-800">Birim Fiyat Trendi (€/m²)</h3>
                
                {/* Filters */}
                <div className="flex flex-wrap items-center gap-3">
                    <div className="flex items-center gap-2 text-sm text-slate-500">
                        <Filter className="w-4 h-4" />
                        <span>Filtrele:</span>
                    </div>
                    <select 
                        value={selectedMotorBrand}
                        onChange={(e) => setSelectedMotorBrand(e.target.value as MotorBrand | 'All')}
                        className="text-sm border border-slate-300 rounded-lg px-3 py-2 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                        <option value="All">Tüm Motorlar</option>
                        {Object.values(MotorBrand).map(brand => (
                            <option key={brand} value={brand}>{brand}</option>
                        ))}
                    </select>
                    <select 
                        value={selectedSlatType}
                        onChange={(e) => setSelectedSlatType(e.target.value as SlatType | 'All')}
                        className="text-sm border border-slate-300 rounded-lg px-3 py-2 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                        <option value="All">Tüm Lameller</option>
                        {Object.values(SlatType).map(slat => (
                            <option key={slat} value={slat}>{slat}</option>
                        ))}
                    </select>
                </div>
            </div>

            <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                        <XAxis 
                            dataKey="date" 
                            tick={{fontSize: 12, fill: '#64748B'}} 
                            tickFormatter={(val) => new Date(val).toLocaleDateString('tr-TR', {day: '2-digit', month: '2-digit'})} 
                        />
                        <YAxis 
                            tick={{fontSize: 12, fill: '#64748B'}} 
                            unit="€"
                        />
                        <Tooltip 
                            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                            cursor={{fill: '#F1F5F9'}}
                            formatter={(value: number, name: string, props: any) => {
                                return [`${value} €`, `Birim Fiyat (${props.payload.brand}, ${props.payload.slat})`];
                            }}
                        />
                        <Legend />
                        <Bar name="Birim Fiyat" dataKey="price" fill="#6366f1" radius={[4, 4, 0, 0]} barSize={20} />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    </div>
  );
};

export default Dashboard;