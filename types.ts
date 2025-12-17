export enum AviaryId {
  A1 = "Aviário 1",
  A2 = "Aviário 2",
  A3 = "Aviário 3",
  A4 = "Aviário 4"
}

export const AviaryDetails = {
  [AviaryId.A1]: "Postura de galinhas vermelhas em gaiolas",
  [AviaryId.A2]: "Postura de galinhas vermelhas livre de gaiolas",
  [AviaryId.A3]: "Postura de galinhas brancas em gaiolas",
  [AviaryId.A4]: "Postura de galinhas vermelhas livre de gaiolas"
};

export interface EggRecord {
  id: string;
  date: string; // YYYY-MM-DD
  aviary: AviaryId;
  clean: number;
  dirty: number;
  cracked: number;
  floorEggs?: number; // Ovos de cama (Apenas para aviários 2 e 4)
  birds: number;
  weight: number | null; // Peso dos Ovos (g)
  birdWeight?: number | null; // Peso das Aves (g ou kg)
  mortality: number; // Default 0
}

export interface ComputedRecord extends EggRecord {
  totalEggs: number;
  percClean: number | null;
  percDirty: number | null;
  percCracked: number | null;
  percFloor?: number | null;
  layingRate: number | null;
  fortnight: string;
  month: string;
  year: number;
}

export type TimeFilter = '7d' | '30d' | 'thisMonth' | 'thisYear' | 'all';

export interface FilterState {
  time: TimeFilter;
  aviary: AviaryId | 'all';
  quinzena?: string; // Optional specific fortnight filter
  year?: string; // Optional specific year filter
}

export enum ViewState {
  DASHBOARD_GENERAL = 'dashboard_general',
  DASHBOARD_AVIARY = 'dashboard_aviary',
  LIST = 'list',
  FORM = 'form',
  REPORTS = 'reports'
}