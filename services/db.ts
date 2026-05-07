import { Military, Holiday, UserCredential, RecessPeriod, RoxaAssignment, NationalHoliday, ServiceExchangeProposal, ServiceExchangeOffer, ServiceExchangeAgreement } from '../types';
import { INITIAL_MILITARIES, INITIAL_HOLIDAYS, DEFAULT_RANKS } from '../constants';

const KEYS = {
  MILITARIES:          'sge_militaries',
  HOLIDAYS:            'sge_holidays',
  CREDENTIALS:         'sge_credentials',
  SESSION:             'sge_session',
  RECESSES:            'sge_recesses',
  ROXA_ASSIGNMENTS:    'sge_roxa_assignments',
  NATIONAL_HOLIDAYS:   'sge_national_holidays',
  POINTERS:            'sge_pointers',
  SETTINGS:            'sge_settings',
  EXCHANGE_PROPOSALS:  'sge_exchange_proposals',
  EXCHANGE_OFFERS:     'sge_exchange_offers',
  EXCHANGE_AGREEMENTS: 'sge_exchange_agreements',
};

export interface AppSettings {
  branch: 'marinha' | 'exercito' | 'aeronautica';
  ranks: { value: string; label: string }[];
}

const DEFAULT_PASSWORD = btoa('sge@2024');

const INITIAL_CREDENTIALS: UserCredential[] = [
  { militaryId: '1', username: 'silva',    passwordHash: DEFAULT_PASSWORD, role: 'admin' },
  { militaryId: '2', username: 'santos',   passwordHash: DEFAULT_PASSWORD, role: 'user' },
  { militaryId: '3', username: 'pereira',  passwordHash: DEFAULT_PASSWORD, role: 'user' },
  { militaryId: '4', username: 'oliveira', passwordHash: DEFAULT_PASSWORD, role: 'user' },
  { militaryId: '5', username: 'costa',    passwordHash: DEFAULT_PASSWORD, role: 'user' },
  { militaryId: '6', username: 'souza',    passwordHash: DEFAULT_PASSWORD, role: 'user' },
  { militaryId: '7', username: 'gomes',    passwordHash: DEFAULT_PASSWORD, role: 'user' },
  { militaryId: '8', username: 'barbosa',  passwordHash: DEFAULT_PASSWORD, role: 'user' },
];

/** Feriados nacionais fixos (MM-DD). Valem para todos os anos automaticamente. */
export const INITIAL_NATIONAL_HOLIDAYS: NationalHoliday[] = [
  { id: 'n01', name: 'Confraternização Universal',   monthDay: '01-01', isNavySpecific: false },
  { id: 'n02', name: 'Tiradentes',                   monthDay: '04-21', isNavySpecific: false },
  { id: 'n03', name: 'Dia do Trabalhador',            monthDay: '05-01', isNavySpecific: false },
  { id: 'n04', name: 'Batalha Naval do Riachuelo',    monthDay: '06-11', isNavySpecific: true  },
  { id: 'n05', name: 'Independência do Brasil',       monthDay: '09-07', isNavySpecific: false },
  { id: 'n06', name: 'Nossa Senhora Aparecida',       monthDay: '10-12', isNavySpecific: false },
  { id: 'n07', name: 'Finados',                       monthDay: '11-02', isNavySpecific: false },
  { id: 'n08', name: 'Proclamação da República',      monthDay: '11-15', isNavySpecific: false },
  { id: 'n09', name: 'Dia do Marinheiro',             monthDay: '12-13', isNavySpecific: true  },
  { id: 'n10', name: 'Natal',                         monthDay: '12-25', isNavySpecific: false },
];

function load<T>(key: string, fallback: T[]): T[] {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T[]) : fallback;
  } catch {
    return fallback;
  }
}

function save<T>(key: string, data: T[]): void {
  localStorage.setItem(key, JSON.stringify(data));
}

export const DB = {
  getMilitaries(): Military[]   { return load(KEYS.MILITARIES, INITIAL_MILITARIES); },
  saveMilitaries(d: Military[]) { save(KEYS.MILITARIES, d); },

  getHolidays(): Holiday[]      { return load(KEYS.HOLIDAYS, INITIAL_HOLIDAYS); },
  saveHolidays(d: Holiday[])    { save(KEYS.HOLIDAYS, d); },

  getRecesses(): RecessPeriod[]      { return load(KEYS.RECESSES, []); },
  saveRecesses(d: RecessPeriod[])    { save(KEYS.RECESSES, d); },

  getRoxaAssignments(): RoxaAssignment[]     { return load(KEYS.ROXA_ASSIGNMENTS, []); },
  saveRoxaAssignments(d: RoxaAssignment[])   { save(KEYS.ROXA_ASSIGNMENTS, d); },

  getNationalHolidays(): NationalHoliday[]   { return load(KEYS.NATIONAL_HOLIDAYS, INITIAL_NATIONAL_HOLIDAYS); },
  saveNationalHolidays(d: NationalHoliday[]) { save(KEYS.NATIONAL_HOLIDAYS, d); },

  getPointers(): { black: number; red: number } {
    try {
      const raw = localStorage.getItem(KEYS.POINTERS);
      return raw ? JSON.parse(raw) : { black: 0, red: 0 };
    } catch { return { black: 0, red: 0 }; }
  },
  savePointers(p: { black: number; red: number }) { localStorage.setItem(KEYS.POINTERS, JSON.stringify(p)); },

  getCredentials(): UserCredential[]  { return load(KEYS.CREDENTIALS, INITIAL_CREDENTIALS); },
  saveCredentials(d: UserCredential[]) { save(KEYS.CREDENTIALS, d); },
  upsertCredential(cred: UserCredential) {
    const all = DB.getCredentials();
    const idx = all.findIndex(c => c.militaryId === cred.militaryId);
    if (idx >= 0) all[idx] = cred; else all.push(cred);
    save(KEYS.CREDENTIALS, all);
  },

  getSession(): string | null         { return localStorage.getItem(KEYS.SESSION); },
  setSession(d: string)               { localStorage.setItem(KEYS.SESSION, d); },
  clearSession()                      { localStorage.removeItem(KEYS.SESSION); },

  getExchangeProposals(): ServiceExchangeProposal[]    { return load(KEYS.EXCHANGE_PROPOSALS,  []); },
  saveExchangeProposals(d: ServiceExchangeProposal[])  { save(KEYS.EXCHANGE_PROPOSALS,  d); },

  getExchangeOffers(): ServiceExchangeOffer[]          { return load(KEYS.EXCHANGE_OFFERS,     []); },
  saveExchangeOffers(d: ServiceExchangeOffer[])        { save(KEYS.EXCHANGE_OFFERS,     d); },

  getExchangeAgreements(): ServiceExchangeAgreement[]  { return load(KEYS.EXCHANGE_AGREEMENTS, []); },
  saveExchangeAgreements(d: ServiceExchangeAgreement[]) { save(KEYS.EXCHANGE_AGREEMENTS, d); },

  getSettings(): AppSettings {
    const data = localStorage.getItem(KEYS.SETTINGS);
    if (data) return JSON.parse(data);

    return {
      branch: 'marinha',
      ranks: DEFAULT_RANKS.marinha
    };
  },
  saveSettings(d: AppSettings) { save(KEYS.SETTINGS, d); },

  init() {
    if (!localStorage.getItem(KEYS.MILITARIES))        save(KEYS.MILITARIES,        INITIAL_MILITARIES);
    if (!localStorage.getItem(KEYS.HOLIDAYS))          save(KEYS.HOLIDAYS,          INITIAL_HOLIDAYS);
    if (!localStorage.getItem(KEYS.CREDENTIALS))       save(KEYS.CREDENTIALS,       INITIAL_CREDENTIALS);
    if (!localStorage.getItem(KEYS.NATIONAL_HOLIDAYS)) save(KEYS.NATIONAL_HOLIDAYS, INITIAL_NATIONAL_HOLIDAYS);
  },
};
