
import { Rank, Military, Holiday } from './types';

export const INITIAL_MILITARIES: Military[] = [
  { id: '1', name: 'Silva',    rank: Rank.CT,      seniorityIndex: 0, onVacation: false, onMedicalLeave: false, avatarUrl: 'https://picsum.photos/seed/m1/100/100', nip: '0000001', email: 'silva@marinha.mb' },
  { id: '2', name: 'Santos',   rank: Rank['1TEN'], seniorityIndex: 1, onVacation: false, onMedicalLeave: false, avatarUrl: 'https://picsum.photos/seed/m2/100/100', nip: '0000002', email: 'santos@marinha.mb' },
  { id: '3', name: 'Pereira',  rank: Rank['2TEN'], seniorityIndex: 2, onVacation: false, onMedicalLeave: false, avatarUrl: 'https://picsum.photos/seed/m3/100/100', nip: '0000003', email: 'pereira@marinha.mb' },
  { id: '4', name: 'Oliveira', rank: Rank.GM,      seniorityIndex: 3, onVacation: true,  onMedicalLeave: false, avatarUrl: 'https://picsum.photos/seed/m4/100/100', nip: '0000004', email: 'oliveira@marinha.mb' },
  { id: '5', name: 'Costa',    rank: Rank.SO,      seniorityIndex: 4, onVacation: false, onMedicalLeave: false, avatarUrl: 'https://picsum.photos/seed/m5/100/100', nip: '0000005', email: 'costa@marinha.mb' },
  { id: '6', name: 'Souza',    rank: Rank['1SG'],  seniorityIndex: 5, onVacation: false, onMedicalLeave: false, avatarUrl: 'https://picsum.photos/seed/m6/100/100', nip: '0000006', email: 'souza@marinha.mb' },
  { id: '7', name: 'Gomes',    rank: Rank['2SG'],  seniorityIndex: 6, onVacation: false, onMedicalLeave: true,  avatarUrl: 'https://picsum.photos/seed/m7/100/100', nip: '0000007', email: 'gomes@marinha.mb' },
  { id: '8', name: 'Barbosa',  rank: Rank.CB,      seniorityIndex: 7, onVacation: false, onMedicalLeave: false, avatarUrl: 'https://picsum.photos/seed/m8/100/100', nip: '0000008', email: 'barbosa@marinha.mb' },
];

export const INITIAL_HOLIDAYS: Holiday[] = [
  { id: 'h1', date: '2024-06-11', name: 'Batalha Naval do Riachuelo', isNavySpecific: true },
  { id: 'h2', date: '2024-12-13', name: 'Dia do Marinheiro', isNavySpecific: true },
  { id: 'h3', date: '2024-01-01', name: 'Confraternização Universal', isNavySpecific: false },
  { id: 'h4', date: '2024-09-07', name: 'Independência do Brasil', isNavySpecific: false },
  { id: 'h5', date: '2024-11-15', name: 'Proclamação da República', isNavySpecific: false },
  { id: 'h6', date: '2024-12-25', name: 'Natal', isNavySpecific: false },
];
