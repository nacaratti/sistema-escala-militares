import React, { useState, useMemo } from 'react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import {
  RefreshCw, Plus, X, ArrowLeftRight, Clock,
  CheckCircle, XCircle, FileText, ChevronRight,
  Printer, AlertCircle,
} from 'lucide-react';
import {
  Military, DutyDay, DutyType,
  ServiceExchangeProposal, ServiceExchangeOffer, ServiceExchangeAgreement,
} from '../types';

interface Props {
  militaries: Military[];
  roster: DutyDay[];
  currentUserId: string;
  proposals: ServiceExchangeProposal[];
  offers: ServiceExchangeOffer[];
  agreements: ServiceExchangeAgreement[];
  onSaveProposals: (p: ServiceExchangeProposal[]) => void;
  onSaveOffers: (o: ServiceExchangeOffer[]) => void;
  onSaveAgreements: (a: ServiceExchangeAgreement[]) => void;
}

const fmtDate = (d: string) => {
  const [y, m, day] = d.split('-').map(Number);
  return format(new Date(y, m - 1, day), 'dd/MM/yyyy');
};

const fmtDateLong = (d: string) => {
  const [y, m, day] = d.split('-').map(Number);
  return format(new Date(y, m - 1, day), "dd 'de' MMMM 'de' yyyy", { locale: ptBR });
};

const DUTY_LABEL: Record<DutyType, string> = {
  [DutyType.PRETA]:    'Escala Preta',
  [DutyType.VERMELHA]: 'Escala Vermelha',
  [DutyType.ROXA]:     'Escala Roxa',
};

const DUTY_COLOR: Record<DutyType, string> = {
  [DutyType.PRETA]:    'bg-slate-800 text-white',
  [DutyType.VERMELHA]: 'bg-red-600 text-white',
  [DutyType.ROXA]:     'bg-purple-700 text-white',
};

const todayStr = () => format(new Date(), 'yyyy-MM-dd');

// ─── Sub-modal: Nova Proposta ────────────────────────────────────────────────

interface NewProposalModalProps {
  myDuties: DutyDay[];
  onConfirm: (date: string, type: DutyType, notes: string) => void;
  onClose: () => void;
}

const NewProposalModal: React.FC<NewProposalModalProps> = ({ myDuties, onConfirm, onClose }) => {
  const [selected, setSelected] = useState<DutyDay | null>(null);
  const [notes, setNotes] = useState('');

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold text-slate-800">Nova Proposta de Troca</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
            <X size={20} />
          </button>
        </div>

        {myDuties.length === 0 ? (
          <div className="text-center py-10">
            <AlertCircle size={32} className="text-slate-300 mx-auto mb-3" />
            <p className="text-slate-500 text-sm font-medium">Sem serviços futuros disponíveis para propor troca.</p>
            <p className="text-xs text-slate-400 mt-1">Serviços já propostos ou em acordo não estão disponíveis.</p>
          </div>
        ) : (
          <>
            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-2">
                  Selecione o serviço que deseja trocar
                </label>
                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  {myDuties.map(duty => (
                    <button
                      key={duty.date}
                      onClick={() => setSelected(duty)}
                      className={`w-full flex items-center justify-between p-3 rounded-xl border-2 transition-all text-left ${
                        selected?.date === duty.date
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <span className="text-sm font-bold text-slate-800">{fmtDate(duty.date)}</span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${DUTY_COLOR[duty.type]}`}>
                        {DUTY_LABEL[duty.type]}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-2">
                  Justificativa (opcional)
                </label>
                <textarea
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  placeholder="Ex: Compromisso pessoal inadiável..."
                  rows={3}
                  className="w-full border border-slate-200 rounded-xl p-3 text-sm text-slate-700 outline-none focus:border-blue-500 resize-none transition-colors"
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={onClose}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-sm font-bold hover:bg-slate-50 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={() => selected && onConfirm(selected.date, selected.type, notes)}
                disabled={!selected}
                className="flex-1 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                Publicar Proposta
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

// ─── Sub-modal: Fazer Oferta ─────────────────────────────────────────────────

interface MakeOfferModalProps {
  proposal: ServiceExchangeProposal;
  proposer: Military;
  myDuties: DutyDay[];
  onConfirm: (date: string, type: DutyType) => void;
  onClose: () => void;
}

const MakeOfferModal: React.FC<MakeOfferModalProps> = ({ proposal, proposer, myDuties, onConfirm, onClose }) => {
  const [selected, setSelected] = useState<DutyDay | null>(null);

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold text-slate-800">Propor Troca</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="bg-slate-50 rounded-xl p-4 mb-5 border border-slate-200">
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">
            Serviço de {proposer.rank} {proposer.name}
          </p>
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-slate-800">{fmtDate(proposal.proposerDutyDate)}</span>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${DUTY_COLOR[proposal.proposerDutyType]}`}>
              {DUTY_LABEL[proposal.proposerDutyType]}
            </span>
          </div>
          {proposal.notes && (
            <p className="text-xs text-slate-500 mt-1.5 italic">"{proposal.notes}"</p>
          )}
        </div>

        <div>
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-2">
            Seu serviço para oferecer em troca
          </label>
          {myDuties.length === 0 ? (
            <div className="text-center py-8 border border-dashed border-slate-300 rounded-xl">
              <p className="text-slate-400 text-sm">Sem serviços futuros disponíveis.</p>
            </div>
          ) : (
            <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
              {myDuties.map(duty => (
                <button
                  key={duty.date}
                  onClick={() => setSelected(duty)}
                  className={`w-full flex items-center justify-between p-3 rounded-xl border-2 transition-all text-left ${
                    selected?.date === duty.date
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <span className="text-sm font-bold text-slate-800">{fmtDate(duty.date)}</span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${DUTY_COLOR[duty.type]}`}>
                    {DUTY_LABEL[duty.type]}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex gap-3 mt-6">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-sm font-bold hover:bg-slate-50 transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={() => selected && onConfirm(selected.date, selected.type)}
            disabled={!selected || myDuties.length === 0}
            className="flex-1 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            Enviar Proposta
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── Sub-modal: Visualizar Documento ────────────────────────────────────────

interface AgreementDocumentModalProps {
  agreement: ServiceExchangeAgreement;
  getMilitary: (id: string) => Military | undefined;
  onClose: () => void;
}

const AgreementDocumentModal: React.FC<AgreementDocumentModalProps> = ({ agreement, getMilitary, onClose }) => {
  const proposer = getMilitary(agreement.proposerId);
  const acceptor  = getMilitary(agreement.acceptorId);
  const docNumber = agreement.id.slice(-6).toUpperCase();
  const agreedDateLong = fmtDateLong(agreement.agreedAt.split('T')[0]);

  const handlePrint = () => {
    const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<title>Termo de Troca Nº ${docNumber}</title>
<style>
  *{margin:0;padding:0;box-sizing:border-box}
  body{font-family:'Times New Roman',serif;font-size:12pt;color:#000;background:#fff;padding:2cm}
  .hdr{text-align:center;border-bottom:2px solid #000;padding-bottom:1cm;margin-bottom:1cm}
  .hdr h2{font-size:11pt;text-transform:uppercase;letter-spacing:2px;color:#555}
  .hdr h1{font-size:14pt;font-weight:bold;text-transform:uppercase;letter-spacing:3px;margin:.3cm 0}
  .hdr p{font-size:10pt;color:#555}
  h3{font-size:11pt;text-transform:uppercase;font-weight:bold;text-decoration:underline;margin-bottom:.3cm}
  .blk{margin:.5cm 0;padding:.4cm;border:1px solid #ccc}
  .blk p{margin:.15cm 0}
  p.just{text-align:justify;line-height:1.8;margin:.4cm 0}
  ol{padding-left:1.5cm}
  ol li{margin:.3cm 0;line-height:1.8;text-align:justify}
  .sigs{margin-top:2cm}
  .sig-grid{display:grid;grid-template-columns:1fr 1fr;gap:2cm;margin-top:1.5cm}
  .sig-box{text-align:center}
  .sig-line{border-bottom:1px solid #000;height:1.5cm;margin-bottom:.25cm}
  .sig-name{font-weight:bold;font-size:10pt}
  .sig-sub{font-size:9pt;color:#555}
  .cmd-sig{margin-top:2.5cm;text-align:center;max-width:280px;margin-left:auto;margin-right:auto}
  @media print{body{padding:1.5cm}@page{margin:1.5cm}}
</style>
</head>
<body>
<div class="hdr">
  <h2>Organização Militar</h2>
  <h1>Termo de Troca de Serviço</h1>
  <p>Nº ${docNumber} &nbsp;·&nbsp; ${agreedDateLong}</p>
</div>

<p class="just">Os militares abaixo qualificados, na forma do regulamento interno, firmam o presente <strong>Termo de Troca de Serviço</strong>, comprometendo-se a cumprir as obrigações aqui estabelecidas, nos termos da legislação militar em vigor:</p>

<h3 style="margin-top:.8cm">I — Militar Solicitante</h3>
<div class="blk">
  <p><strong>Nome:</strong> ${proposer?.rank} ${proposer?.name}</p>
  <p><strong>NIP:</strong> ${proposer?.nip || 'Não informado'}</p>
  <p><strong>Serviço cedido:</strong> ${fmtDateLong(agreement.proposerDutyDate)} — ${DUTY_LABEL[agreement.proposerDutyType]}</p>
</div>

<h3 style="margin-top:.6cm">II — Militar Permutante</h3>
<div class="blk">
  <p><strong>Nome:</strong> ${acceptor?.rank} ${acceptor?.name}</p>
  <p><strong>NIP:</strong> ${acceptor?.nip || 'Não informado'}</p>
  <p><strong>Serviço cedido:</strong> ${fmtDateLong(agreement.acceptorDutyDate)} — ${DUTY_LABEL[agreement.acceptorDutyType]}</p>
</div>

<h3 style="margin-top:.8cm">III — Cláusulas</h3>
<ol>
  <li>O <strong>${proposer?.rank} ${proposer?.name}</strong> cederá ao <strong>${acceptor?.rank} ${acceptor?.name}</strong> o serviço do dia <strong>${fmtDateLong(agreement.proposerDutyDate)}</strong> (${DUTY_LABEL[agreement.proposerDutyType]}).</li>
  <li>O <strong>${acceptor?.rank} ${acceptor?.name}</strong> cederá ao <strong>${proposer?.rank} ${proposer?.name}</strong> o serviço do dia <strong>${fmtDateLong(agreement.acceptorDutyDate)}</strong> (${DUTY_LABEL[agreement.acceptorDutyType]}).</li>
  <li>Ambos os militares declaram estar cientes de suas responsabilidades e comprometem-se a cumprir integralmente os serviços ora permutados, respondendo individualmente por eventuais descumprimentos perante a autoridade competente.</li>
  <li>A presente troca somente produzirá efeitos após a homologação pela autoridade competente, conforme assinatura abaixo.</li>
</ol>

<div class="sigs">
  <div class="sig-grid">
    <div class="sig-box">
      <div class="sig-line"></div>
      <p class="sig-name">${proposer?.rank} ${proposer?.name}</p>
      <p class="sig-sub">Militar Solicitante · NIP: ${proposer?.nip || '—'}</p>
    </div>
    <div class="sig-box">
      <div class="sig-line"></div>
      <p class="sig-name">${acceptor?.rank} ${acceptor?.name}</p>
      <p class="sig-sub">Militar Permutante · NIP: ${acceptor?.nip || '—'}</p>
    </div>
  </div>
  <div class="cmd-sig">
    <div class="sig-line"></div>
    <p class="sig-name">Comandante / Encarregado</p>
    <p class="sig-sub">Homologação — ${agreedDateLong}</p>
  </div>
</div>
</body></html>`;

    const w = window.open('', '_blank', 'width=820,height=950');
    if (w) { w.document.write(html); w.document.close(); setTimeout(() => w.print(), 350); }
  };

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div className="flex items-center gap-3">
            <FileText size={20} className="text-blue-600" />
            <h3 className="text-base font-bold text-slate-800">Termo de Troca de Serviço</h3>
            <span className="text-xs bg-slate-100 text-slate-500 px-2 py-0.5 rounded font-mono font-bold">
              Nº {docNumber}
            </span>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Document preview */}
        <div className="flex-1 overflow-y-auto p-8 bg-slate-50">
          <div className="max-w-xl mx-auto bg-white rounded-xl shadow-sm border border-slate-200 p-8 space-y-6 font-serif text-slate-800">
            {/* Doc header */}
            <div className="text-center pb-5 border-b-2 border-slate-800">
              <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500 font-sans">
                Organização Militar
              </p>
              <h1 className="text-base font-bold uppercase tracking-wide mt-1">
                Termo de Troca de Serviço
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                Nº {docNumber} · {agreedDateLong}
              </p>
            </div>

            <p className="text-sm leading-relaxed text-justify">
              Os militares abaixo qualificados firmam o presente{' '}
              <strong>Termo de Troca de Serviço</strong>, comprometendo-se a cumprir as
              obrigações aqui estabelecidas, nos termos da legislação militar em vigor:
            </p>

            {/* Parties */}
            <div className="space-y-3">
              <div className="border border-slate-200 rounded-lg p-4">
                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-2 font-sans">
                  I — Militar Solicitante
                </p>
                <p className="text-sm"><strong>Nome:</strong> {proposer?.rank} {proposer?.name}</p>
                <p className="text-sm"><strong>NIP:</strong> {proposer?.nip || 'Não informado'}</p>
                <p className="text-sm">
                  <strong>Serviço cedido:</strong>{' '}
                  {fmtDateLong(agreement.proposerDutyDate)} — {DUTY_LABEL[agreement.proposerDutyType]}
                </p>
              </div>
              <div className="border border-slate-200 rounded-lg p-4">
                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-2 font-sans">
                  II — Militar Permutante
                </p>
                <p className="text-sm"><strong>Nome:</strong> {acceptor?.rank} {acceptor?.name}</p>
                <p className="text-sm"><strong>NIP:</strong> {acceptor?.nip || 'Não informado'}</p>
                <p className="text-sm">
                  <strong>Serviço cedido:</strong>{' '}
                  {fmtDateLong(agreement.acceptorDutyDate)} — {DUTY_LABEL[agreement.acceptorDutyType]}
                </p>
              </div>
            </div>

            {/* Clauses */}
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-3 font-sans">
                III — Cláusulas
              </p>
              <ol className="list-decimal list-inside space-y-3 text-sm leading-relaxed">
                <li className="text-justify">
                  O <strong>{proposer?.rank} {proposer?.name}</strong> cederá ao{' '}
                  <strong>{acceptor?.rank} {acceptor?.name}</strong> o serviço do dia{' '}
                  <strong>{fmtDateLong(agreement.proposerDutyDate)}</strong>{' '}
                  ({DUTY_LABEL[agreement.proposerDutyType]}).
                </li>
                <li className="text-justify">
                  O <strong>{acceptor?.rank} {acceptor?.name}</strong> cederá ao{' '}
                  <strong>{proposer?.rank} {proposer?.name}</strong> o serviço do dia{' '}
                  <strong>{fmtDateLong(agreement.acceptorDutyDate)}</strong>{' '}
                  ({DUTY_LABEL[agreement.acceptorDutyType]}).
                </li>
                <li className="text-justify">
                  Ambos os militares declaram estar cientes de suas responsabilidades e
                  comprometem-se a cumprir integralmente os serviços ora permutados, respondendo
                  individualmente por eventuais descumprimentos perante a autoridade competente.
                </li>
                <li className="text-justify">
                  A presente troca somente produzirá efeitos após a homologação pela autoridade
                  competente, conforme assinatura abaixo.
                </li>
              </ol>
            </div>

            {/* Signatures */}
            <div className="pt-4">
              <div className="grid grid-cols-2 gap-8 mt-6">
                <div className="text-center">
                  <div className="h-10 border-b border-slate-400 mb-2" />
                  <p className="text-xs font-bold">{proposer?.rank} {proposer?.name}</p>
                  <p className="text-[10px] text-slate-500">Militar Solicitante</p>
                  <p className="text-[10px] text-slate-400">NIP: {proposer?.nip || '—'}</p>
                </div>
                <div className="text-center">
                  <div className="h-10 border-b border-slate-400 mb-2" />
                  <p className="text-xs font-bold">{acceptor?.rank} {acceptor?.name}</p>
                  <p className="text-[10px] text-slate-500">Militar Permutante</p>
                  <p className="text-[10px] text-slate-400">NIP: {acceptor?.nip || '—'}</p>
                </div>
              </div>
              <div className="text-center mt-8 max-w-[220px] mx-auto">
                <div className="h-10 border-b border-slate-400 mb-2" />
                <p className="text-xs font-bold">Comandante / Encarregado</p>
                <p className="text-[10px] text-slate-500">Homologação</p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-slate-200">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-sm font-bold hover:bg-slate-50 transition-colors"
          >
            Fechar
          </button>
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 transition-colors"
          >
            <Printer size={16} /> Imprimir / Salvar PDF
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── Main Component ──────────────────────────────────────────────────────────

export const ExchangeBoard: React.FC<Props> = ({
  militaries, roster, currentUserId,
  proposals, offers, agreements,
  onSaveProposals, onSaveOffers, onSaveAgreements,
}) => {
  const [showNewProposal, setShowNewProposal]     = useState(false);
  const [showMakeOffer, setShowMakeOffer]         = useState<ServiceExchangeProposal | null>(null);
  const [viewingAgreement, setViewingAgreement]   = useState<ServiceExchangeAgreement | null>(null);

  const getMilitary = (id: string) => militaries.find(m => m.id === id);

  const myFutureDuties = useMemo(() =>
    roster.filter(d => d.assignedMilitaryId === currentUserId && d.date >= todayStr()),
    [roster, currentUserId]
  );

  // Dates locked in active proposals or agreements
  const lockedDates = useMemo(() => {
    const s = new Set<string>();
    proposals
      .filter(p => p.status !== 'cancelled' && p.proposerId === currentUserId)
      .forEach(p => s.add(p.proposerDutyDate));
    agreements.filter(a => a.status === 'active').forEach(a => {
      if (a.proposerId === currentUserId) s.add(a.proposerDutyDate);
      if (a.acceptorId === currentUserId) s.add(a.acceptorDutyDate);
    });
    return s;
  }, [proposals, agreements, currentUserId]);

  const availableDuties = useMemo(
    () => myFutureDuties.filter(d => !lockedDates.has(d.date)),
    [myFutureDuties, lockedDates]
  );

  // Proposals pending MY approval (I'm proposer, someone offered)
  const pendingMyApproval = useMemo(() =>
    proposals.filter(p =>
      p.proposerId === currentUserId &&
      p.status === 'pending_approval' &&
      !!p.pendingOfferId
    ),
    [proposals, currentUserId]
  );

  // My open/pending proposals (for status display)
  const myActiveProposals = useMemo(() =>
    proposals.filter(p => p.proposerId === currentUserId && p.status !== 'cancelled' && p.status !== 'matched'),
    [proposals, currentUserId]
  );

  // Open proposals from others
  const openProposals = useMemo(() =>
    proposals.filter(p => p.status === 'open' && p.proposerId !== currentUserId),
    [proposals, currentUserId]
  );

  // Finalized agreements
  const activeAgreements = useMemo(() =>
    agreements.filter(a => a.status === 'active'),
    [agreements]
  );

  // ── Actions ──

  const createProposal = (date: string, type: DutyType, notes: string) => {
    const p: ServiceExchangeProposal = {
      id: String(Date.now()),
      proposerId: currentUserId,
      proposerDutyDate: date,
      proposerDutyType: type,
      notes: notes || undefined,
      status: 'open',
      createdAt: new Date().toISOString(),
    };
    onSaveProposals([...proposals, p]);
    setShowNewProposal(false);
  };

  const makeOffer = (proposal: ServiceExchangeProposal, offererDate: string, offererType: DutyType) => {
    const offer: ServiceExchangeOffer = {
      id: String(Date.now()),
      proposalId: proposal.id,
      offererId: currentUserId,
      offererDutyDate: offererDate,
      offererDutyType: offererType,
      createdAt: new Date().toISOString(),
      status: 'pending',
    };
    onSaveOffers([...offers, offer]);
    onSaveProposals(proposals.map(p =>
      p.id === proposal.id
        ? { ...p, status: 'pending_approval' as const, pendingOfferId: offer.id }
        : p
    ));
    setShowMakeOffer(null);
  };

  const acceptOffer = (proposal: ServiceExchangeProposal) => {
    const offer = offers.find(o => o.id === proposal.pendingOfferId);
    if (!offer) return;
    const agreement: ServiceExchangeAgreement = {
      id: String(Date.now()),
      proposalId: proposal.id,
      proposerId: proposal.proposerId,
      proposerDutyDate: proposal.proposerDutyDate,
      proposerDutyType: proposal.proposerDutyType,
      acceptorId: offer.offererId,
      acceptorDutyDate: offer.offererDutyDate,
      acceptorDutyType: offer.offererDutyType,
      agreedAt: new Date().toISOString(),
      status: 'active',
    };
    onSaveAgreements([...agreements, agreement]);
    onSaveProposals(proposals.map(p =>
      p.id === proposal.id ? { ...p, status: 'matched' as const } : p
    ));
    onSaveOffers(offers.map(o =>
      o.id === offer.id ? { ...o, status: 'accepted' as const } : o
    ));
  };

  const rejectOffer = (proposal: ServiceExchangeProposal) => {
    const offer = offers.find(o => o.id === proposal.pendingOfferId);
    onSaveProposals(proposals.map(p =>
      p.id === proposal.id
        ? { ...p, status: 'open' as const, pendingOfferId: undefined }
        : p
    ));
    if (offer) {
      onSaveOffers(offers.map(o =>
        o.id === offer.id ? { ...o, status: 'rejected' as const } : o
      ));
    }
  };

  const cancelProposal = (proposal: ServiceExchangeProposal) => {
    onSaveProposals(proposals.map(p =>
      p.id === proposal.id ? { ...p, status: 'cancelled' as const } : p
    ));
  };

  // ── Render ──

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">

      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xl font-extrabold text-slate-800">Quadro de Trocas de Serviço</h3>
          <p className="text-sm text-slate-500 mt-0.5">Proponha, negocie e formalize trocas de serviço</p>
        </div>
        <button
          onClick={() => setShowNewProposal(true)}
          className="bg-blue-600 text-white px-5 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-blue-700 transition-colors shadow-sm"
        >
          <Plus size={18} /> Nova Proposta
        </button>
      </div>

      {/* ── Seção 1: Aguardando minha aprovação ── */}
      {pendingMyApproval.length > 0 && (
        <div className="space-y-3">
          <h4 className="text-xs font-bold text-slate-600 uppercase tracking-widest flex items-center gap-2">
            <Clock size={14} className="text-yellow-500" />
            Aguardando Sua Aprovação ({pendingMyApproval.length})
          </h4>
          {pendingMyApproval.map(proposal => {
            const offer    = offers.find(o => o.id === proposal.pendingOfferId);
            const offerer  = offer ? getMilitary(offer.offererId) : undefined;
            if (!offer || !offerer) return null;
            return (
              <div key={proposal.id} className="bg-yellow-50 border border-yellow-200 rounded-xl p-5">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-start gap-4">
                    {offerer.avatarUrl
                      ? <img src={offerer.avatarUrl} className="w-10 h-10 rounded-full object-cover border-2 border-yellow-300 flex-shrink-0" alt="" />
                      : <div className="w-10 h-10 rounded-full bg-yellow-200 flex items-center justify-center font-bold text-yellow-700 text-sm flex-shrink-0">{offerer.name[0]}</div>
                    }
                    <div className="space-y-1">
                      <p className="text-sm font-bold text-slate-800">
                        {offerer.rank} {offerer.name} quer trocar com você
                      </p>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                        <span>Seu serviço: <strong>{fmtDate(proposal.proposerDutyDate)}</strong></span>
                        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${DUTY_COLOR[proposal.proposerDutyType]}`}>
                          {DUTY_LABEL[proposal.proposerDutyType]}
                        </span>
                        <ArrowLeftRight size={13} className="text-slate-400" />
                        <span>Serviço dele/dela: <strong>{fmtDate(offer.offererDutyDate)}</strong></span>
                        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${DUTY_COLOR[offer.offererDutyType]}`}>
                          {DUTY_LABEL[offer.offererDutyType]}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2 flex-shrink-0">
                    <button
                      onClick={() => rejectOffer(proposal)}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-lg border border-red-300 text-red-600 text-xs font-bold hover:bg-red-50 transition-colors"
                    >
                      <XCircle size={14} /> Recusar
                    </button>
                    <button
                      onClick={() => acceptOffer(proposal)}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-green-600 text-white text-xs font-bold hover:bg-green-700 transition-colors"
                    >
                      <CheckCircle size={14} /> Aceitar
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── Seção 2: Minhas propostas ativas ── */}
      {myActiveProposals.length > 0 && (
        <div className="space-y-3">
          <h4 className="text-xs font-bold text-slate-600 uppercase tracking-widest">
            Minhas Propostas
          </h4>
          {myActiveProposals.map(proposal => (
            <div key={proposal.id} className="bg-white border border-slate-200 rounded-xl p-4 flex items-center justify-between shadow-sm">
              <div className="flex items-center gap-3 flex-wrap">
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${DUTY_COLOR[proposal.proposerDutyType]}`}>
                  {DUTY_LABEL[proposal.proposerDutyType]}
                </span>
                <span className="text-sm font-bold text-slate-800">{fmtDate(proposal.proposerDutyDate)}</span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                  proposal.status === 'open'
                    ? 'bg-green-100 text-green-700'
                    : 'bg-yellow-100 text-yellow-700'
                }`}>
                  {proposal.status === 'open' ? 'Aberta' : 'Com proposta recebida'}
                </span>
                {proposal.notes && (
                  <span className="text-xs text-slate-400 italic">"{proposal.notes}"</span>
                )}
              </div>
              {proposal.status === 'open' && (
                <button
                  onClick={() => cancelProposal(proposal)}
                  className="ml-3 flex items-center gap-1 text-xs text-red-400 hover:text-red-600 font-bold transition-colors flex-shrink-0"
                >
                  <X size={13} /> Cancelar
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* ── Seção 3: Propostas abertas (mural) ── */}
      <div className="space-y-3">
        <h4 className="text-xs font-bold text-slate-600 uppercase tracking-widest flex items-center gap-2">
          <RefreshCw size={14} className="text-blue-500" />
          Propostas Abertas
        </h4>
        {openProposals.length === 0 ? (
          <div className="bg-white border border-dashed border-slate-300 rounded-xl p-8 text-center">
            <RefreshCw size={28} className="text-slate-300 mx-auto mb-3" />
            <p className="text-slate-500 text-sm font-medium">Nenhuma proposta aberta no momento</p>
          </div>
        ) : (
          openProposals.map(proposal => {
            const proposer = getMilitary(proposal.proposerId);
            const hasNoDuties = availableDuties.length === 0;
            return (
              <div key={proposal.id} className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    {proposer?.avatarUrl
                      ? <img src={proposer.avatarUrl} className="w-10 h-10 rounded-full object-cover border-2 border-slate-200 flex-shrink-0" alt="" />
                      : <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center font-bold text-slate-400 text-sm flex-shrink-0">{proposer?.name[0]}</div>
                    }
                    <div className="space-y-1">
                      <p className="text-sm font-bold text-slate-800">{proposer?.rank} {proposer?.name}</p>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${DUTY_COLOR[proposal.proposerDutyType]}`}>
                          {DUTY_LABEL[proposal.proposerDutyType]}
                        </span>
                        <span className="text-xs text-slate-600">{fmtDate(proposal.proposerDutyDate)}</span>
                      </div>
                      {proposal.notes && (
                        <p className="text-xs text-slate-400 italic">"{proposal.notes}"</p>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => setShowMakeOffer(proposal)}
                    disabled={hasNoDuties}
                    title={hasNoDuties ? 'Você não possui serviços futuros disponíveis' : ''}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-xs font-bold hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
                  >
                    <ArrowLeftRight size={14} /> Propor Troca
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* ── Seção 4: Acordos firmados ── */}
      <div className="space-y-3">
        <h4 className="text-xs font-bold text-slate-600 uppercase tracking-widest flex items-center gap-2">
          <FileText size={14} className="text-green-600" />
          Acordos Firmados
        </h4>
        {activeAgreements.length === 0 ? (
          <div className="bg-white border border-dashed border-slate-300 rounded-xl p-10 text-center">
            <FileText size={32} className="text-slate-300 mx-auto mb-3" />
            <p className="text-slate-500 text-sm font-bold">Sem trocas</p>
            <p className="text-slate-400 text-xs mt-1">
              Os acordos firmados entre militares aparecerão aqui como cards clicáveis
            </p>
          </div>
        ) : (
          activeAgreements.map(agreement => {
            const proposer = getMilitary(agreement.proposerId);
            const acceptor  = getMilitary(agreement.acceptorId);
            return (
              <button
                key={agreement.id}
                onClick={() => setViewingAgreement(agreement)}
                className="w-full bg-white border border-slate-200 rounded-xl p-5 shadow-sm hover:shadow-md hover:border-blue-300 transition-all text-left group"
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    {/* Avatars sobrepostos */}
                    <div className="flex -space-x-2">
                      {proposer?.avatarUrl
                        ? <img src={proposer.avatarUrl} className="w-10 h-10 rounded-full object-cover border-2 border-white" alt="" />
                        : <div className="w-10 h-10 rounded-full bg-slate-300 flex items-center justify-center font-bold text-slate-500 text-sm border-2 border-white">{proposer?.name[0]}</div>
                      }
                      {acceptor?.avatarUrl
                        ? <img src={acceptor.avatarUrl} className="w-10 h-10 rounded-full object-cover border-2 border-white" alt="" />
                        : <div className="w-10 h-10 rounded-full bg-slate-300 flex items-center justify-center font-bold text-slate-500 text-sm border-2 border-white">{acceptor?.name[0]}</div>
                      }
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-800">
                        {proposer?.rank} {proposer?.name}{' '}
                        <ArrowLeftRight size={13} className="inline mx-1 text-slate-400" />{' '}
                        {acceptor?.rank} {acceptor?.name}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 mt-1">
                        <span className="text-xs text-slate-500">{fmtDate(agreement.proposerDutyDate)}</span>
                        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${DUTY_COLOR[agreement.proposerDutyType]}`}>
                          {DUTY_LABEL[agreement.proposerDutyType]}
                        </span>
                        <ArrowLeftRight size={11} className="text-slate-300" />
                        <span className="text-xs text-slate-500">{fmtDate(agreement.acceptorDutyDate)}</span>
                        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${DUTY_COLOR[agreement.acceptorDutyType]}`}>
                          {DUTY_LABEL[agreement.acceptorDutyType]}
                        </span>
                        <span className="text-slate-300 text-xs">·</span>
                        <span className="text-xs text-slate-400">
                          Firmado em {fmtDate(agreement.agreedAt.split('T')[0])}
                        </span>
                      </div>
                    </div>
                  </div>
                  <ChevronRight
                    size={18}
                    className="text-slate-400 group-hover:text-blue-500 transition-colors flex-shrink-0"
                  />
                </div>
              </button>
            );
          })
        )}
      </div>

      {/* ── Modals ── */}
      {showNewProposal && (
        <NewProposalModal
          myDuties={availableDuties}
          onConfirm={createProposal}
          onClose={() => setShowNewProposal(false)}
        />
      )}

      {showMakeOffer && (
        <MakeOfferModal
          proposal={showMakeOffer}
          proposer={getMilitary(showMakeOffer.proposerId)!}
          myDuties={availableDuties}
          onConfirm={(date, type) => makeOffer(showMakeOffer, date, type)}
          onClose={() => setShowMakeOffer(null)}
        />
      )}

      {viewingAgreement && (
        <AgreementDocumentModal
          agreement={viewingAgreement}
          getMilitary={getMilitary}
          onClose={() => setViewingAgreement(null)}
        />
      )}
    </div>
  );
};
