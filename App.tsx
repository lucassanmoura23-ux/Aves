import React, { useState, useEffect, useMemo } from 'react';
import { 
  EggRecord, ComputedRecord, FilterState, ViewState, AviaryId 
} from './types';
import { loadRecords, saveRecords, computeRecord, getTodayStr, compareFortnights } from './utils';

import { Layout } from './components/Layout';
import { RecordList } from './components/RecordList';
import { RecordForm } from './components/RecordForm';
import { DashboardGeneral } from './components/DashboardGeneral';
import { DashboardAviary } from './components/DashboardAviary';
import { Reports } from './components/Reports';
import { FilterBar } from './components/FilterBar';
import { ConfirmModal } from './components/ConfirmModal';

const App: React.FC = () => {
  // State
  const [rawRecords, setRawRecords] = useState<EggRecord[]>([]);
  const [currentView, setCurrentView] = useState<ViewState>(ViewState.DASHBOARD_GENERAL);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [isDeletingAll, setIsDeletingAll] = useState<boolean>(false);
  
  const [filter, setFilter] = useState<FilterState>({
    time: '7d',
    aviary: 'all',
  });

  // Load Data on Mount
  useEffect(() => {
    const loaded = loadRecords();
    setRawRecords(loaded);
  }, []);

  // Save Data on Change
  useEffect(() => {
    // Save even if empty to allow clearing data
    saveRecords(rawRecords);
  }, [rawRecords]);

  // Compute Records (add derived fields)
  // This memo recalculates whenever rawRecords changes, updating charts everywhere
  const computedRecords = useMemo(() => {
    return rawRecords.map(computeRecord).sort((a, b) => b.date.localeCompare(a.date));
  }, [rawRecords]);

  // Available Fortnights for Filter
  const availableFortnights = useMemo(() => {
      const fqs = new Set<string>(computedRecords.map(r => r.fortnight));
      return Array.from(fqs).sort((a, b) => compareFortnights(b, a)); // Descending Chronological Sort
  }, [computedRecords]);

  // Available Years
  const availableYears = useMemo(() => {
    const years = new Set<string>(computedRecords.map(r => String(r.year)));
    return Array.from(years).sort((a, b) => b.localeCompare(a));
  }, [computedRecords]);

  // Apply Filters
  const filteredRecords = useMemo(() => {
    let result = computedRecords;

    // Aviary Filter
    if (filter.aviary !== 'all') {
      result = result.filter(r => r.aviary === filter.aviary);
    }

    // Quinzena Filter (Priority 1)
    if (filter.quinzena) {
        return result.filter(r => r.fortnight === filter.quinzena);
    }

    // Year Filter (Priority 2)
    if (filter.year) {
      return result.filter(r => String(r.year) === filter.year);
    }

    // Time Filter (Default)
    const today = new Date();
    today.setHours(0,0,0,0);
    
    if (filter.time === '7d') {
      const cutoff = new Date(today);
      cutoff.setDate(today.getDate() - 7);
      result = result.filter(r => new Date(r.date) >= cutoff);
    } else if (filter.time === '30d') {
      const cutoff = new Date(today);
      cutoff.setDate(today.getDate() - 30);
      result = result.filter(r => new Date(r.date) >= cutoff);
    } else if (filter.time === 'thisMonth') {
      const currentMonth = getTodayStr().substring(0, 7); // YYYY-MM
      result = result.filter(r => r.date.startsWith(currentMonth));
    } else if (filter.time === 'thisYear') {
      const currentYear = getTodayStr().substring(0, 4);
      result = result.filter(r => r.date.startsWith(currentYear));
    }

    return result;
  }, [computedRecords, filter]);

  // Actions
  const handleSaveRecord = (record: EggRecord) => {
    if (editingId) {
      setRawRecords(prev => prev.map(r => r.id === record.id ? record : r));
      setEditingId(null);
    } else {
      setRawRecords(prev => [...prev, record]);
    }
    setCurrentView(ViewState.LIST);
  };

  const handleImportRecords = (newRecords: EggRecord[]) => {
    setRawRecords(prev => {
        // Smart Merge Strategy:
        // Use a composite key of Date + Aviary to avoid duplicates when importing manual CSVs
        // which might not have IDs (or have different IDs if generated during parse).
        
        // 1. Create a map of existing records: Key = "YYYY-MM-DD|AviaryName"
        const recordMap = new Map<string, EggRecord>();
        
        // Populate with existing
        prev.forEach(r => {
            const key = `${r.date}|${r.aviary}`;
            recordMap.set(key, r);
        });

        // 2. Merge imported records
        newRecords.forEach(importedRec => {
            const key = `${importedRec.date}|${importedRec.aviary}`;
            
            if (recordMap.has(key)) {
                // Update existing record, preserving the original ID
                const existing = recordMap.get(key)!;
                recordMap.set(key, { ...importedRec, id: existing.id });
            } else {
                // Add new record
                recordMap.set(key, importedRec);
            }
        });

        // 3. Return as array
        return Array.from(recordMap.values());
    });
  };

  const handleDeleteRequest = (id: string) => {
    setDeleteId(id);
  };

  const confirmDelete = () => {
    if (deleteId) {
      setRawRecords(prev => prev.filter(r => r.id !== deleteId));
      setDeleteId(null);
    }
  };

  const handleDeleteAllRequest = () => {
    if (rawRecords.length === 0) {
      alert("Não há registros para apagar.");
      return;
    }
    setIsDeletingAll(true);
  };

  const confirmDeleteAll = () => {
    setRawRecords([]);
    setIsDeletingAll(false);
  };

  const cancelDelete = () => {
    setDeleteId(null);
  };

  const handleEditRequest = (id: string) => {
    setEditingId(id);
    setCurrentView(ViewState.FORM);
  };

  const handleCancelForm = () => {
    setEditingId(null);
    setCurrentView(ViewState.LIST);
  };

  const recordToEdit = useMemo(() => {
    return editingId ? rawRecords.find(r => r.id === editingId) : null;
  }, [editingId, rawRecords]);

  // Render View Content
  const renderContent = () => {
    const commonFilterBar = (
      <FilterBar 
        filter={filter} 
        setFilter={setFilter} 
        availableFortnights={availableFortnights} 
        availableYears={availableYears}
      />
    );

    switch (currentView) {
      case ViewState.DASHBOARD_GENERAL:
        return (
          <>
            {commonFilterBar}
            <DashboardGeneral records={filteredRecords} filter={filter} />
          </>
        );
      case ViewState.DASHBOARD_AVIARY:
        return (
          <>
            {commonFilterBar}
            <DashboardAviary records={filteredRecords} filter={filter} />
          </>
        );
      case ViewState.LIST:
        return (
          <>
            <div className="mb-4">
              {commonFilterBar}
            </div>
            <RecordList 
              records={filteredRecords} 
              onEdit={handleEditRequest} 
              onDelete={handleDeleteRequest}
              onDeleteAll={handleDeleteAllRequest}
              onImport={handleImportRecords}
              filter={filter}
              setFilter={setFilter}
            />
          </>
        );
      case ViewState.FORM:
        return (
          <RecordForm 
            initialData={recordToEdit} 
            onSave={handleSaveRecord} 
            onCancel={handleCancelForm} 
          />
        );
      case ViewState.REPORTS:
        return (
          <>
             <div className="mb-4">
               {commonFilterBar}
             </div>
             <Reports records={filteredRecords} filter={filter} />
          </>
        );
      default:
        return <div>View not found</div>;
    }
  };

  return (
    <Layout currentView={currentView} setView={(v) => { setCurrentView(v); setEditingId(null); }}>
      {renderContent()}
      
      {/* Modal para excluir único registro */}
      <ConfirmModal 
        isOpen={!!deleteId}
        onConfirm={confirmDelete}
        onCancel={cancelDelete}
        message="Tem certeza que deseja excluir este registro? Esta ação não pode ser desfeita."
      />

      {/* Modal para excluir TUDO */}
      <ConfirmModal 
        isOpen={isDeletingAll}
        onConfirm={confirmDeleteAll}
        onCancel={() => setIsDeletingAll(false)}
        message="ATENÇÃO: Tem certeza que deseja APAGAR TODOS os registros do sistema? Esta ação é irreversível e excluirá todo o histórico de produção."
      />
    </Layout>
  );
};

export default App;