
export enum DutyType {
  PRETA = 'PRETA',
  VERMELHA = 'VERMELHA',
  ROXA = 'ROXA'
}

export interface Military {
  id: string;
  name: string;
  rank: string;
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
  isBranchSpecific: boolean;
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
  isBranchSpecific: boolean;
  overrideScale?: 'vermelha' | 'roxa';
}

export interface DutyDay {
  date: string;
  type: DutyType;
  assignedMilitaryId: string;
}

export interface ServiceExchangeProposal {
  id: string;
  proposerId: string;
  proposerDutyDate: string;       // YYYY-MM-DD
  proposerDutyType: DutyType;
  notes?: string;
  status: 'open' | 'pending_approval' | 'matched' | 'cancelled';
  createdAt: string;
  pendingOfferId?: string;
}

export interface ServiceExchangeOffer {
  id: string;
  proposalId: string;
  offererId: string;
  offererDutyDate: string;        // YYYY-MM-DD
  offererDutyType: DutyType;
  createdAt: string;
  status: 'pending' | 'accepted' | 'rejected';
}

export interface ServiceExchangeAgreement {
  id: string;
  proposalId: string;
  proposerId: string;
  proposerDutyDate: string;
  proposerDutyType: DutyType;
  acceptorId: string;
  acceptorDutyDate: string;
  acceptorDutyType: DutyType;
  agreedAt: string;
  status: 'active' | 'cancelled';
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
