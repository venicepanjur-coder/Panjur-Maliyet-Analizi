import React, { useState } from 'react';
import { INITIAL_DATA } from './constants';
import { QuoteRecord } from './types';
import Calculator from './components/Calculator';
import Dashboard from './components/Dashboard';
import Analyzer from './components/Analyzer';
import { LayoutDashboard, Calculator as CalcIcon, Database, Menu, X } from 'lucide-react';

const App: React.FC = () => {
  const [data, setData] = useState<QuoteRecord[]>(INITIAL_DATA);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'calculator' | 'data'>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleDataAdded = (newRecords: QuoteRecord[]) => {
    setData(prev => [...prev, ...newRecords]);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold text-lg">
                P
              </div>
              <span className="text-xl font-bold text-slate-800 tracking-tight">PanjurMaliyet</span>
            </div>
            
            {/* Desktop Nav */}
            <nav className="hidden md:flex space-x-8 items-center">
              <button 
                onClick={() => setActiveTab('dashboard')}
                className={`flex items-center gap-2 text-sm font-medium transition-colors ${activeTab === 'dashboard' ? 'text-indigo-600' : 'text-slate-500 hover:text-slate-800'}`}
              >
                <LayoutDashboard className="w-4 h-4" />
                Genel Bakış
              </button>
              <button 
                onClick={() => setActiveTab('calculator')}
                className={`flex items-center gap-2 text-sm font-medium transition-colors ${activeTab === 'calculator' ? 'text-indigo-600' : 'text-slate-500 hover:text-slate-800'}`}
              >
                <CalcIcon className="w-4 h-4" />
                Hesaplayıcı
              </button>
              <button 
                onClick={() => setActiveTab('data')}
                className={`flex items-center gap-2 text-sm font-medium transition-colors ${activeTab === 'data' ? 'text-indigo-600' : 'text-slate-500 hover:text-slate-800'}`}
              >
                <Database className="w-4 h-4" />
                Veri Havuzu
              </button>
            </nav>

            {/* Mobile Menu Button */}
            <div className="flex items-center md:hidden">
              <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="text-slate-600">
                {mobileMenuOpen ? <X /> : <Menu />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Nav */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-b border-slate-200 px-4 py-2 space-y-2 shadow-lg">
            <button 
                onClick={() => { setActiveTab('dashboard'); setMobileMenuOpen(false); }}
                className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:bg-slate-50"
            >
                Genel Bakış
            </button>
            <button 
                onClick={() => { setActiveTab('calculator'); setMobileMenuOpen(false); }}
                className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:bg-slate-50"
            >
                Hesaplayıcı
            </button>
            <button 
                onClick={() => { setActiveTab('data'); setMobileMenuOpen(false); }}
                className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:bg-slate-50"
            >
                Veri Havuzu
            </button>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        
        {activeTab === 'dashboard' && (
            <div className="space-y-6">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Maliyet Analizi Paneli</h1>
                    <p className="text-slate-500">Geçmiş tekliflerin ortalamaları ve trendleri.</p>
                </div>
                <Dashboard data={data} />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Analyzer onDataAdded={handleDataAdded} />
                    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                         <h3 className="font-bold text-slate-800 mb-4">Hızlı İpuçları</h3>
                         <ul className="space-y-3 text-sm text-slate-600">
                            <li className="flex items-start gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5 shrink-0"></span>
                                Mosel motorlar genellikle Somfy motorlara göre %20-25 daha ekonomiktir.
                            </li>
                            <li className="flex items-start gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5 shrink-0"></span>
                                77'lik lameller, 55'lik lamellere göre yaklaşık %45-50 fiyat farkı yaratır.
                            </li>
                            <li className="flex items-start gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5 shrink-0"></span>
                                Metraj arttıkça (ör: 20m² üzeri) birim fiyatlarda düşüş gözlemlenmiştir.
                            </li>
                         </ul>
                    </div>
                </div>
            </div>
        )}

        {activeTab === 'calculator' && (
            <div className="max-w-4xl mx-auto">
                <div className="mb-6">
                    <h1 className="text-2xl font-bold text-slate-900">Maliyet Hesaplayıcı</h1>
                    <p className="text-slate-500">Güncel ortalamalara göre tahmini fiyat çıkarın.</p>
                </div>
                <Calculator data={data} />
            </div>
        )}

        {activeTab === 'data' && (
            <div className="space-y-6">
                 <div>
                    <h1 className="text-2xl font-bold text-slate-900">Veri Havuzu</h1>
                    <p className="text-slate-500">Arşivlenen tüm teklif detayları.</p>
                </div>
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-200">
                            <thead className="bg-slate-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Tarih</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Lamel</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Motor</th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">Toplam m²</th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">Toplam (€)</th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">Birim (€/m²)</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-slate-200">
                                {[...data].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map((record) => (
                                    <tr key={record.id} className="hover:bg-slate-50">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">{record.date}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${record.slatType === '77mm' ? 'bg-orange-100 text-orange-800' : 'bg-blue-100 text-blue-800'}`}>
                                                {record.slatType}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">{record.motorBrand}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-slate-900 font-medium">{record.totalM2.toFixed(2)}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-slate-900">{record.totalPriceEuro.toLocaleString('tr-TR', {style:'currency', currency: 'EUR'})}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-indigo-600 font-bold">{record.unitPriceEuro.toFixed(2)} €</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        )}
      </main>
    </div>
  );
};

export default App;