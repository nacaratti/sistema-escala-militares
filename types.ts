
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
  nip?: string;
  email?: string;
}

export type SpecialDayType = 'feriado' | 'recesso' | 'sem_expediente';

export interface Holiday {
  id: string;
  date: string; // ISO format YYYY-MM-DD
  name: string;
  isNavySpecific: boolean;
  type?: SpecialDayType; // defaults to 'feriado'
  overrideScale?: 'vermelha' | 'roxa';
}

export interface RecessPeriod {
  id: string;
  name: string;
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
}

export interface RoxaAssignment {
  date: string; // YYYY-MM-DD
  militaryId: string;
}

/** Feriado recorrente — armazenado como MM-DD, vale para todos os anos */
export interface NationalHoliday {
  id: string;
  name: string;
  monthDay: string;       // "MM-DD"
  isNavySpecific: boolean;
  overrideScale?: 'vermelha' | 'roxa';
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

export interface UserCredential {
  militaryId: string;
  username: string;
  passwordHash: string; // btoa encoded
  role: 'admin' | 'user';
}

export interface AuthSession {
  militaryId: string;
  username: string;
  role: 'admin' | 'user';
  loginAt: string;
}
