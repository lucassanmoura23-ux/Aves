import React, { useState } from 'react';
import { ViewState } from '../types';
import { LayoutDashboard, List, FileText, PlusCircle, LineChart } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  currentView: ViewState;
  setView: (v: ViewState) => void;
}

const NavItem = ({ 
  view, 
  current, 
  label, 
  icon: Icon, 
  onClick 
}: { 
  view: ViewState; 
  current: ViewState; 
  label: string; 
  icon: any; 
  onClick: () => void 
}) => {
  const isActive = view === current;
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors mb-1 ${
        isActive 
          ? 'bg-blue-600 text-white shadow-md' 
          : 'text-gray-600 hover:bg-blue-50 hover:text-blue-600'
      }`}
    >
      <Icon size={20} />
      <span className="font-medium">{label}</span>
    </button>
  );
};

export const Layout: React.FC<LayoutProps> = ({ children, currentView, setView }) => {
  // URL fornecida pelo usuário
  const logoPrimary = "https://scontent.fcgb1-1.fna.fbcdn.net/v/t39.30808-6/464571501_1012873634199630_7883046885185362179_n.jpg?_nc_cat=101&ccb=1-7&_nc_sid=6ee11a&_nc_ohc=9ePRTEMKc1QQ7kNvwEsmcS7&_nc_oc=AdlTwctKgZXUOOlfPX6XHQziS2879anhHRKeNNSioarOymW8LrrpZiEB0qitWdqHAGG-K8_C_7KHV0uohnVFG4lr&_nc_zt=23&_nc_ht=scontent.fcgb1-1.fna&_nc_gid=o6Tq9TTmRQ-sKiutdShYHA&oh=00_Afm9E08lRhPpcN9pOpOPEHGj5kzbeLSq3RgGGk-3FFnjhA&oe=6935B232";
  
  // Backup oficial (caso o link do FB expire)
  const logoBackup = "https://upload.wikimedia.org/wikipedia/commons/2/23/Instituto_Federal_de_Mato_Grosso_-_Marca_Vertical_2015.svg";
  
  const [logoSrc, setLogoSrc] = useState(logoPrimary);

  const handleLogoError = () => {
    if (logoSrc === logoPrimary) {
      setLogoSrc(logoBackup);
    } else {
      setLogoSrc("https://via.placeholder.com/150?text=IFMT"); 
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex flex-col w-72 bg-white border-r border-gray-200 fixed h-full z-10 shadow-lg">
        <div className="p-6 border-b border-gray-100 flex flex-col items-center text-center">
          <img 
            src={logoSrc} 
            alt="IFMT Logo" 
            className="w-[120px] h-[120px] mb-4 object-contain rounded-full border-2 border-gray-100 p-1 bg-white"
            onError={handleLogoError}
          />
          <h1 className="text-xl font-bold text-blue-800">
            Gestão Aviário
          </h1>
          <p className="text-xs text-gray-500 font-medium">Sistema de Controle de Produção</p>
        </div>
        
        <nav className="flex-1 p-4 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-200">
          <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 mt-2">Geral</div>
          <NavItem 
            view={ViewState.DASHBOARD_GENERAL} 
            current={currentView} 
            label="Dashboard Geral" 
            icon={LayoutDashboard} 
            onClick={() => setView(ViewState.DASHBOARD_GENERAL)} 
          />
          <NavItem 
            view={ViewState.DASHBOARD_AVIARY} 
            current={currentView} 
            label="Por Aviário" 
            icon={LineChart} 
            onClick={() => setView(ViewState.DASHBOARD_AVIARY)} 
          />

          <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 mt-6">Dados</div>
          <NavItem 
            view={ViewState.LIST} 
            current={currentView} 
            label="Registros" 
            icon={List} 
            onClick={() => setView(ViewState.LIST)} 
          />
          <NavItem 
            view={ViewState.FORM} 
            current={currentView} 
            label="Novo Registro" 
            icon={PlusCircle} 
            onClick={() => setView(ViewState.FORM)} 
          />
          <NavItem 
            view={ViewState.REPORTS} 
            current={currentView} 
            label="Relatórios" 
            icon={FileText} 
            onClick={() => setView(ViewState.REPORTS)} 
          />
        </nav>
        
        {/* Credits / Footer */}
        <div className="p-4 bg-gray-50 border-t border-gray-200 text-xs text-center space-y-1">
          <div className="mb-2 pb-2 border-b border-gray-200">
            <p className="font-bold text-gray-800 text-sm">Lucas Santana de Moura</p>
            <p className="text-gray-600 font-medium">Administrador</p>
            <p className="text-gray-600">CRA-MT: 20-09385</p>
          </div>
          <div>
             <p className="font-bold text-green-700">IFMT - Campus São Vicente</p>
             <p className="text-gray-400 mt-1 text-[10px]">v1.0.0 • Gestão Aviário</p>
          </div>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 left-0 right-0 bg-white border-b border-gray-200 z-20 px-4 py-2 flex justify-between items-center shadow-sm h-16">
        <div className="flex items-center gap-3">
            <img 
                src={logoSrc} 
                alt="IFMT" 
                className="h-12 w-12 object-contain rounded-full"
                onError={handleLogoError}
            />
            <div className="leading-tight">
                <h1 className="text-base font-bold text-blue-800">Gestão Aviário</h1>
                <p className="text-[10px] text-gray-500">IFMT - São Vicente</p>
            </div>
        </div>
        
        <button className="text-gray-600 p-1 border rounded hover:bg-gray-100" onClick={() => {
            alert(`Desenvolvido por:\nLucas Santana de Moura\nAdministrador - CRA-MT: 20-09385\nIFMT - Campus São Vicente`);
        }}>
          <List size={24} />
        </button>
      </div>

      {/* Main Content */}
      <main className="flex-1 md:ml-72 p-4 md:p-8 pt-20 md:pt-8 overflow-x-hidden">
        {children}
      </main>

      {/* Mobile Bottom Nav */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 flex justify-around p-2 z-20 shadow-[0_-1px_3px_rgba(0,0,0,0.1)]">
         <button onClick={() => setView(ViewState.DASHBOARD_GENERAL)} className={`p-2 rounded flex flex-col items-center ${currentView === ViewState.DASHBOARD_GENERAL ? 'text-blue-600' : 'text-gray-400'}`}>
            <LayoutDashboard size={20}/>
            <span className="text-[10px] mt-0.5">Geral</span>
         </button>
         <button onClick={() => setView(ViewState.DASHBOARD_AVIARY)} className={`p-2 rounded flex flex-col items-center ${currentView === ViewState.DASHBOARD_AVIARY ? 'text-blue-600' : 'text-gray-400'}`}>
            <LineChart size={20}/>
            <span className="text-[10px] mt-0.5">Aviários</span>
         </button>
         <button onClick={() => setView(ViewState.FORM)} className={`p-2 rounded flex flex-col items-center ${currentView === ViewState.FORM ? 'text-blue-600' : 'text-gray-400'}`}>
            <PlusCircle size={20}/>
            <span className="text-[10px] mt-0.5">Novo</span>
         </button>
         <button onClick={() => setView(ViewState.LIST)} className={`p-2 rounded flex flex-col items-center ${currentView === ViewState.LIST ? 'text-blue-600' : 'text-gray-400'}`}>
            <List size={20}/>
            <span className="text-[10px] mt-0.5">Dados</span>
         </button>
      </div>
    </div>
  );
};