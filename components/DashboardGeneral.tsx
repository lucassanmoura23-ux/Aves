import React, { useMemo } from 'react';
import { ComputedRecord, AviaryId, FilterState } from '../types';
import { Egg, TrendingUp, Bird, AlertTriangle, Scale, Weight, Download } from 'lucide-react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, 
  PieChart, Pie, Cell 
} from 'recharts';
import { formatDateBr, exportToPDF, formatMonthBr } from '../utils';

interface DashboardProps {
  records: ComputedRecord[];
  filter: FilterState;
}

const StatCard = ({ label, value, icon: Icon, colorClass, subtext }: any) => (
  <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-start space-x-4">
    <div className={`p-3 rounded-lg ${colorClass} bg-opacity-10 text-opacity-100`}>
      <Icon className={colorClass.replace('bg-', 'text-')} size={28} />
    </div>
    <div>
      <p className="text-gray-500 text-sm font-medium">{label}</p>
      <h3 className="text-2xl font-bold text-gray-800 mt-1">{value}</h3>
      {subtext && <p className="text-xs text-gray-400 mt-1">{subtext}</p>}
    </div>
  </div>
);

const QualityCard = ({ label, value, percentage, colorClass }: any) => (
  <div className={`p-4 rounded-xl border ${colorClass.border} bg-white shadow-sm flex flex-col items-center justify-center`}>
    <span className={`text-sm font-medium ${colorClass.textLabel}`}>{label}</span>
    <span className={`text-2xl font-bold ${colorClass.textValue}`}>{value.toLocaleString()}</span>
    <span className={`text-sm font-semibold ${colorClass.textPerc}`}>{percentage}%</span>
  </div>
);

export const DashboardGeneral: React.FC<DashboardProps> = ({ records, filter }) => {
  
  const stats = useMemo(() => {
    if (records.length === 0) return null;

    // 1. Total Eggs
    const totalEggs = records.reduce((acc, r) => acc + r.totalEggs, 0);

    // 2. Average Laying Rate
    const rateSum = records.reduce((acc, r) => acc + (r.layingRate || 0), 0);
    const validRateCount = records.filter(r => r.layingRate !== null).length;
    const avgRate = validRateCount > 0 ? rateSum / validRateCount : 0;

    // 3. Live Birds (Approximation for period based on latest records per aviary)
    const latestByAviary = new Map<string, {date: string, birds: number}>();
    records.forEach(r => {
      const existing = latestByAviary.get(r.aviary);
      if (!existing || r.date >= existing.date) {
        latestByAviary.set(r.aviary, { date: r.date, birds: r.birds });
      }
    });
    let totalBirds = 0;
    latestByAviary.forEach(val => totalBirds += val.birds);

    // 4. Total Mortality & Rate Calculation (Adjusted per user request)
    const totalMortality = records.reduce((acc, r) => acc + r.mortality, 0);
    
    // Formula: Mortality / (Live + Mortality)
    // We use 'totalBirds' (which is the current live count based on latest records) + totalMortality
    const initialPopulationRef = totalBirds + totalMortality;
    const mortalityRate = initialPopulationRef > 0 ? (totalMortality / initialPopulationRef) * 100 : 0;

    // 5. Weights
    // Egg Weight
    const validEggWeights = records.filter(r => r.weight !== null && r.weight !== undefined);
    const avgEggWeight = validEggWeights.length 
      ? validEggWeights.reduce((s, r) => s + (r.weight || 0), 0) / validEggWeights.length 
      : 0;

    // Bird Weight
    const validBirdWeights = records.filter(r => r.birdWeight !== null && r.birdWeight !== undefined);
    const avgBirdWeight = validBirdWeights.length 
      ? validBirdWeights.reduce((s, r) => s + (r.birdWeight || 0), 0) / validBirdWeights.length 
      : 0;

    // 6. Quality Data
    const totalClean = records.reduce((acc, r) => acc + r.clean, 0);
    const totalDirty = records.reduce((acc, r) => acc + r.dirty, 0);
    const totalCracked = records.reduce((acc, r) => acc + r.cracked, 0);
    const totalAll = totalClean + totalDirty + totalCracked;

    const percClean = totalAll > 0 ? (totalClean / totalAll) * 100 : 0;
    const percDirty = totalAll > 0 ? (totalDirty / totalAll) * 100 : 0;
    const percCracked = totalAll > 0 ? (totalCracked / totalAll) * 100 : 0;

    // 7. Production Line Data (GROUPED BY MONTH)
    const groupedByMonth = new Map<string, { key: string, total: number, rateSum: number, count: number }>();
    records.forEach(r => {
      // Key: YYYY-MM
      const key = r.date.substring(0, 7);
      const curr = groupedByMonth.get(key) || { key, total: 0, rateSum: 0, count: 0 };
      
      curr.total += r.totalEggs;
      if (r.layingRate !== null) {
        curr.rateSum += r.layingRate;
        curr.count += 1;
      }
      groupedByMonth.set(key, curr);
    });
    
    const chartData = Array.from(groupedByMonth.values())
      .sort((a, b) => a.key.localeCompare(b.key))
      .map(d => ({
        date: formatMonthBr(d.key), // Jan/24
        key: d.key,
        Produção: d.total,
        Taxa: d.count > 0 ? (d.rateSum / d.count) * 100 : 0
      }));

    return {
      totalEggs,
      avgRate,
      totalBirds,
      totalMortality,
      mortalityRate,
      avgEggWeight,
      avgBirdWeight,
      qualityStats: {
        clean: { value: totalClean, perc: percClean.toFixed(1) },
        dirty: { value: totalDirty, perc: percDirty.toFixed(1) },
        cracked: { value: totalCracked, perc: percCracked.toFixed(1) }
      },
      qualityData: [
        { name: 'Limpos', value: totalClean, color: '#10b981' },
        { name: 'Sujos', value: totalDirty, color: '#f59e0b' },
        { name: 'Trincados', value: totalCracked, color: '#ef4444' },
      ],
      chartData
    };
  }, [records]);

  if (!stats) {
    return <div className="p-8 text-center text-gray-500">Sem dados para os filtros selecionados.</div>;
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500 relative">
      <div className="flex justify-end mb-2">
        <button 
          onClick={() => exportToPDF(records, filter)}
          className="flex items-center gap-2 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg shadow-sm transition-colors text-sm font-medium"
        >
          <Download size={18} />
          Exportar PDF
        </button>
      </div>
      
      {/* Cards Row 1 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          label="Total Ovos" 
          value={stats.totalEggs.toLocaleString()} 
          icon={Egg} 
          colorClass="bg-blue-600" 
          subtext="(filtro atual)"
        />
        <StatCard 
          label="Taxa Média Postura" 
          value={(stats.avgRate * 100).toFixed(1) + '%'} 
          icon={TrendingUp} 
          colorClass="bg-green-600" 
        />
        <StatCard 
          label="Aves Vivas" 
          value={stats.totalBirds.toLocaleString()} 
          icon={Bird} 
          colorClass="bg-purple-600" 
          subtext="(atual)"
        />
        <StatCard 
          label="Mortalidade" 
          value={`${stats.totalMortality} (${stats.mortalityRate.toFixed(2)}%)`} 
          icon={AlertTriangle} 
          colorClass="bg-red-600" 
          subtext="Total (Taxa no Período)"
        />
      </div>

      {/* Cards Row 2 - Weights */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <StatCard 
            label="Peso Médio Ovos (g)" 
            value={stats.avgEggWeight > 0 ? stats.avgEggWeight.toFixed(1) + ' g' : '-'} 
            icon={Scale} 
            colorClass="bg-teal-600" 
        />
        <StatCard 
            label="Peso Médio Aves (g)" 
            value={stats.avgBirdWeight > 0 ? stats.avgBirdWeight.toFixed(1) + ' g' : '-'} 
            icon={Weight} 
            colorClass="bg-indigo-600" 
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Production Line Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Produção (Mensal)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={stats.chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip 
                   formatter={(value: number) => value.toLocaleString()}
                   labelFormatter={(label) => `Período: ${label}`}
                />
                <Legend />
                <Line type="monotone" dataKey="Produção" stroke="#2563eb" strokeWidth={3} dot={{r: 4}} activeDot={{r: 6}} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Quality Section */}
        <div className="bg-white p-6 rounded-xl shadow-sm flex flex-col">
          <h3 className="text-lg font-bold text-gray-800 mb-2">Qualidade dos Ovos</h3>
          
          {/* Summary Cards for Quality */}
          <div className="grid grid-cols-3 gap-2 mb-4">
             <QualityCard 
                label="Limpos" 
                value={stats.qualityStats.clean.value} 
                percentage={stats.qualityStats.clean.perc} 
                colorClass={{border: 'border-green-100', textLabel: 'text-green-600', textValue: 'text-green-900', textPerc: 'text-green-700'}}
             />
             <QualityCard 
                label="Sujos" 
                value={stats.qualityStats.dirty.value} 
                percentage={stats.qualityStats.dirty.perc} 
                colorClass={{border: 'border-yellow-100', textLabel: 'text-yellow-600', textValue: 'text-yellow-900', textPerc: 'text-yellow-700'}}
             />
             <QualityCard 
                label="Trinc." 
                value={stats.qualityStats.cracked.value} 
                percentage={stats.qualityStats.cracked.perc} 
                colorClass={{border: 'border-red-100', textLabel: 'text-red-600', textValue: 'text-red-900', textPerc: 'text-red-700'}}
             />
          </div>

          <div className="flex-1 min-h-[160px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats.qualityData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={70}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {stats.qualityData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(val: number) => val.toLocaleString()} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Rate Chart */}
      <div className="bg-white p-6 rounded-xl shadow-sm">
        <h3 className="text-lg font-bold text-gray-800 mb-4">Evolução da Taxa de Postura (%) (Média Mensal)</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={stats.chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="date" />
              <YAxis domain={[0, 100]} />
              <Tooltip formatter={(val: number) => val.toFixed(1) + '%'} />
              <Line type="monotone" dataKey="Taxa" stroke="#10b981" strokeWidth={3} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

    </div>
  );
};