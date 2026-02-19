
import { addDays, format, isSaturday, isSunday, startOfMonth, endOfMonth, eachDayOfInterval } from 'date-fns';
import { DutyType, DutyDay, Military, Holiday } from '../types';

/**
 * Lógica do Backend (Emulada em TS para o protótipo funcional)
 * 
 * Regras:
 * 1. Escala Preta (Seg a Sex): Do mais moderno (maior index) para o mais antigo (menor index).
 * 2. Escala Vermelha/Roxa (FDS/Feriado): Do mais antigo (menor index) para o mais moderno (maior index).
 */

export class DutyEngine {
  static defineDutyType(date: Date, holidays: Holiday[]): DutyType {
    const dateStr = format(date, 'yyyy-MM-dd');
    const isHoliday = holidays.find(h => h.date === dateStr);
    
    if (isHoliday) return DutyType.ROXA;
    if (isSaturday(date) || isSunday(date)) return DutyType.VERMELHA;
    return DutyType.PRETA;
  }

  static calculateRoster(
    startDate: Date,
    endDate: Date,
    militaries: Military[],
    holidays: Holiday[],
    initialPointers: { black: number; red: number }
  ): { roster: DutyDay[]; finalPointers: { black: number; red: number } } {
    const days = eachDayOfInterval({ start: startDate, end: endDate });
    const roster: DutyDay[] = [];
    
    // Sorts for the rules
    // Black: Moderno (End of array) to Antigo (Start of array)
    const blackQueue = [...militaries].sort((a, b) => b.seniorityIndex - a.seniorityIndex);
    // Red/Purple: Antigo (Start) to Moderno (End)
    const redQueue = [...militaries].sort((a, b) => a.seniorityIndex - b.seniorityIndex);

    let blackIdx = initialPointers.black % blackQueue.length;
    let redIdx = initialPointers.red % redQueue.length;

    for (const day of days) {
      const type = this.defineDutyType(day, holidays);
      let assignedId = '';

      if (type === DutyType.PRETA) {
        // Find next eligible in Black Queue
        let attempts = 0;
        while (attempts < blackQueue.length) {
          const m = blackQueue[blackIdx];
          if (!m.onVacation && !m.onMedicalLeave) {
            assignedId = m.id;
            blackIdx = (blackIdx + 1) % blackQueue.length;
            break;
          }
          blackIdx = (blackIdx + 1) % blackQueue.length;
          attempts++;
        }
      } else {
        // Find next eligible in Red/Purple Queue
        let attempts = 0;
        while (attempts < redQueue.length) {
          const m = redQueue[redIdx];
          if (!m.onVacation && !m.onMedicalLeave) {
            assignedId = m.id;
            redIdx = (redIdx + 1) % redQueue.length;
            break;
          }
          redIdx = (redIdx + 1) % redQueue.length;
          attempts++;
        }
      }

      roster.push({
        date: format(day, 'yyyy-MM-dd'),
        type,
        assignedMilitaryId: assignedId
      });
    }

    return { roster, finalPointers: { black: blackIdx, red: redIdx } };
  }
}
