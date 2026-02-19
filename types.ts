
export enum Rank {
  ALM = 'Almirante',
  CMG = 'Capitão de Mar e Guerra',
  CF = 'Capitão de Fragata',
  CC = 'Capitão de Corveta',
  CT = 'Capitão-Tenente',
  '1TEN' = 'Primeiro-Tenente',
  '2TEN' = 'Segundo-Tenente',
  GM = 'Guarda-Marinha',
  SO = 'Suboficial',
  '1SG' = 'Primeiro-Sargento',
  '2SG' = 'Segundo-Sargento',
  '3SG' = 'Terceiro-Sargento',
  CB = 'Cabo',
  MN = 'Marinheiro'
}

export enum DutyType {
  PRETA = 'PRETA',
  VERMELHA = 'VERMELHA',
  ROXA = 'ROXA'
}

export interface Military {
  id: string;
  name: string;
  rank: Rank;
  seniorityIndex: number; // 0 is most senior (Antigo)
  onVacation: boolean;
  onMedicalLeave: boolean;
  avatarUrl?: string;
}

export interface Holiday {
  id: string;
  date: string; // ISO format YYYY-MM-DD
  name: string;
  isNavySpecific: boolean;
}

export interface DutyDay {
  date: string;
  type: DutyType;
  assignedMilitaryId: string;
}

export interface ExchangeRequest {
  id: string;
  requesterId: string;
  targetId: string;
  date: string;
  status: 'pending' | 'approved' | 'rejected';
}
