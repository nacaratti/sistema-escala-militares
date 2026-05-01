import { eachDayOfInterval, format, isSaturday, isSunday } from 'date-fns';
import { DutyType, DutyDay, Military, Holiday } from '../types';

/**
 * Regras de escalação:
 *
 * ESCALA PRETA   → dias úteis comuns (Seg–Sex sem feriado especial)
 *                  Ordem: Moderno → Antigo (seniorityIndex desc)
 *
 * ESCALA VERMELHA → finais de semana (Sáb/Dom)
 *                 + feriados/sem-expediente que caem em SEG ou SEX
 *                   (feriados "emendados" com o fim de semana)
 *                  Ordem: Antigo → Moderno (seniorityIndex asc)
 *
 * ESCALA ROXA    → feriados isolados (Ter/Qua/Qui)
 *                + períodos de recesso (independente do dia da semana)
 *                  Atribuição manual tem prioridade; fallback = fila automática (asc)
 */

export class DutyEngine {
  static defineDutyType(date: Date, specialDays: Holiday[]): DutyType {
    const dateStr = format(date, 'yyyy-MM-dd');
    const dayEvents = specialDays.filter(h => h.date === dateStr);

    // 1. Override manual
    if (dayEvents.some(h => h.overrideScale === 'vermelha')) return DutyType.VERMELHA;
    if (dayEvents.some(h => h.overrideScale === 'roxa')) return DutyType.ROXA;

    // 2. Recesso → sempre ROXA (feriado prolongado) - Prevalece sobre fim de semana
    if (dayEvents.some(h => h.type === 'recesso')) return DutyType.ROXA;

    // 3. Feriados e Dias Sem Expediente → VERMELHA
    if (dayEvents.length > 0) return DutyType.VERMELHA;

    // 4. Fim de semana → sempre VERMELHA
    if (isSaturday(date) || isSunday(date)) return DutyType.VERMELHA;

    // 5. Dia normal
    return DutyType.PRETA;
  }

  static calculateRoster(
    startDate: Date,
    endDate: Date,
    militaries: Military[],
    specialDays: Holiday[],
    initialPointers: { black: number; red: number },
    roxaAssignments: Record<string, string> = {}
  ): { roster: DutyDay[]; finalPointers: { black: number; red: number } } {
    const days = eachDayOfInterval({ start: startDate, end: endDate });
    const roster: DutyDay[] = [];

    const blackQueue = [...militaries].sort((a, b) => b.seniorityIndex - a.seniorityIndex);
    const redQueue   = [...militaries].sort((a, b) => a.seniorityIndex - b.seniorityIndex);

    let blackIdx = initialPointers.black % (blackQueue.length || 1);
    let redIdx   = initialPointers.red   % (redQueue.length   || 1);

    const nextEligible = (queue: Military[], idx: number): [string, number] => {
      let attempts = 0;
      while (attempts < queue.length) {
        const m = queue[idx];
        if (!m.onVacation && !m.onMedicalLeave) {
          return [m.id, (idx + 1) % queue.length];
        }
        idx = (idx + 1) % queue.length;
        attempts++;
      }
      return ['', idx];
    };

    for (const day of days) {
      const dateStr = format(day, 'yyyy-MM-dd');
      const type    = this.defineDutyType(day, specialDays);
      let assignedId = '';

      if (type === DutyType.PRETA) {
        [assignedId, blackIdx] = nextEligible(blackQueue, blackIdx);
      } else if (type === DutyType.ROXA) {
        // Atribuição da escala roxa é EXCLUSIVAMENTE manual
        assignedId = roxaAssignments[dateStr] || '';
      } else if (type === DutyType.VERMELHA) {
        // Escala vermelha gira a fila vermelha normalmente
        [assignedId, redIdx] = nextEligible(redQueue, redIdx);
      }

      roster.push({ date: dateStr, type, assignedMilitaryId: assignedId });
    }

    return { roster, finalPointers: { black: blackIdx, red: redIdx } };
  }
}
