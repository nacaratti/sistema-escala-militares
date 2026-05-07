import { Military, Holiday } from './types';

export const DEFAULT_RANKS = {
  marinha: [
    { value: 'ALM', label: 'Almirante' },
    { value: 'CMG', label: 'Capitão de Mar e Guerra' },
    { value: 'CF', label: 'Capitão de Fragata' },
    { value: 'CC', label: 'Capitão de Corveta' },
    { value: 'CT', label: 'Capitão-Tenente' },
    { value: '1TEN', label: 'Primeiro-Tenente' },
    { value: '2TEN', label: 'Segundo-Tenente' },
    { value: 'GM', label: 'Guarda-Marinha' },
    { value: 'SO', label: 'Suboficial' },
    { value: '1SG', label: 'Primeiro-Sargento' },
    { value: '2SG', label: 'Segundo-Sargento' },
    { value: '3SG', label: 'Terceiro-Sargento' },
    { value: 'CB', label: 'Cabo' },
    { value: 'MN', label: 'Marinheiro' }
  ],
  exercito: [
    { value: 'GEN', label: 'General' },
    { value: 'CEL', label: 'Coronel' },
    { value: 'TCEL', label: 'Tenente-Coronel' },
    { value: 'MAJ', label: 'Major' },
    { value: 'CAP', label: 'Capitão' },
    { value: '1TEN', label: 'Primeiro-Tenente' },
    { value: '2TEN', label: 'Segundo-Tenente' },
    { value: 'ASP', label: 'Aspirante a Oficial' },
    { value: 'ST', label: 'Subtenente' },
    { value: '1SG', label: 'Primeiro-Sargento' },
    { value: '2SG', label: 'Segundo-Sargento' },
    { value: '3SG', label: 'Terceiro-Sargento' },
    { value: 'CB', label: 'Cabo' },
    { value: 'SD', label: 'Soldado' }
  ],
  aeronautica: [
    { value: 'TB', label: 'Tenente-Brigadeiro' },
    { value: 'MB', label: 'Major-Brigadeiro' },
    { value: 'BR', label: 'Brigadeiro' },
    { value: 'CEL', label: 'Coronel' },
    { value: 'TCEL', label: 'Tenente-Coronel' },
    { value: 'MAJ', label: 'Major' },
    { value: 'CAP', label: 'Capitão' },
    { value: '1TEN', label: 'Primeiro-Tenente' },
    { value: '2TEN', label: 'Segundo-Tenente' },
    { value: 'ASP', label: 'Aspirante a Oficial' },
    { value: 'SO', label: 'Suboficial' },
    { value: '1SG', label: 'Primeiro-Sargento' },
    { value: '2SG', label: 'Segundo-Sargento' },
    { value: '3SG', label: 'Terceiro-Sargento' },
    { value: 'CB', label: 'Cabo' },
    { value: 'SD', label: 'Soldado' }
  ]
};

export const INITIAL_MILITARIES: Military[] = [
  { id: '1', name: 'Silva',    rank: 'CT',   seniorityIndex: 0, onVacation: false, onMedicalLeave: false, avatarUrl: 'https://picsum.photos/seed/m1/100/100', nip: '0000001', email: 'silva@sge.mil.br' },
  { id: '2', name: 'Santos',   rank: '1TEN', seniorityIndex: 1, onVacation: false, onMedicalLeave: false, avatarUrl: 'https://picsum.photos/seed/m2/100/100', nip: '0000002', email: 'santos@sge.mil.br' },
  { id: '3', name: 'Pereira',  rank: '2TEN', seniorityIndex: 2, onVacation: false, onMedicalLeave: false, avatarUrl: 'https://picsum.photos/seed/m3/100/100', nip: '0000003', email: 'pereira@sge.mil.br' },
  { id: '4', name: 'Oliveira', rank: 'GM',   seniorityIndex: 3, onVacation: true,  onMedicalLeave: false, avatarUrl: 'https://picsum.photos/seed/m4/100/100', nip: '0000004', email: 'oliveira@sge.mil.br' },
  { id: '5', name: 'Costa',    rank: 'SO',   seniorityIndex: 4, onVacation: false, onMedicalLeave: false, avatarUrl: 'https://picsum.photos/seed/m5/100/100', nip: '0000005', email: 'costa@sge.mil.br' },
  { id: '6', name: 'Souza',    rank: '1SG',  seniorityIndex: 5, onVacation: false, onMedicalLeave: false, avatarUrl: 'https://picsum.photos/seed/m6/100/100', nip: '0000006', email: 'souza@sge.mil.br' },
  { id: '7', name: 'Gomes',    rank: '2SG',  seniorityIndex: 6, onVacation: false, onMedicalLeave: true,  avatarUrl: 'https://picsum.photos/seed/m7/100/100', nip: '0000007', email: 'gomes@sge.mil.br' },
  { id: '8', name: 'Barbosa',  rank: 'CB',   seniorityIndex: 7, onVacation: false, onMedicalLeave: false, avatarUrl: 'https://picsum.photos/seed/m8/100/100', nip: '0000008', email: 'barbosa@sge.mil.br' },
];

export const INITIAL_HOLIDAYS: Holiday[] = [
  { id: 'h1', date: '2024-06-11', name: 'Data Institucional', isBranchSpecific: true },
  { id: 'h2', date: '2024-12-13', name: 'Data Comemorativa', isBranchSpecific: true },
  { id: 'h3', date: '2024-01-01', name: 'Confraternização Universal', isBranchSpecific: false },
  { id: 'h4', date: '2024-09-07', name: 'Independência do Brasil', isBranchSpecific: false },
  { id: 'h5', date: '2024-11-15', name: 'Proclamação da República', isBranchSpecific: false },
  { id: 'h6', date: '2024-12-25', name: 'Natal', isBranchSpecific: false },
];
