import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  FileWarning,
  Hourglass,
  PauseCircle,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { TicketStatus } from '../../types/sigap';

export const StatusBadge: React.FC<{ status: TicketStatus; compact?: boolean }> = ({
  status,
  compact = false,
}) => {
  const config: Record<
    TicketStatus,
    { bg: string; text: string; border: string; Icon: React.FC<{ className?: string }> }
  > = {
    'Menunggu Diproses': {
      bg: 'bg-orange-50',
      text: 'text-orange-800',
      border: 'border-orange-200',
      Icon: Clock,
    },
    'Sedang Diproses': {
      bg: 'bg-amber-50',
      text: 'text-amber-800',
      border: 'border-amber-200',
      Icon: Hourglass,
    },
    'Perlu Revisi': {
      bg: 'bg-rose-50',
      text: 'text-rose-800',
      border: 'border-rose-200',
      Icon: FileWarning,
    },
    'Menunggu Persetujuan Pimpinan': {
      bg: 'bg-indigo-50',
      text: 'text-indigo-800',
      border: 'border-indigo-200',
      Icon: ShieldCheck,
    },
    Disetujui: {
      bg: 'bg-emerald-50',
      text: 'text-emerald-800',
      border: 'border-emerald-200',
      Icon: CheckCircle2,
    },
    Ditolak: {
      bg: 'bg-red-50',
      text: 'text-red-800',
      border: 'border-red-200',
      Icon: XCircle,
    },
    Selesai: {
      bg: 'bg-emerald-50',
      text: 'text-emerald-800',
      border: 'border-emerald-200',
      Icon: CheckCircle2,
    },
    Dibatalkan: {
      bg: 'bg-slate-100',
      text: 'text-slate-700',
      border: 'border-slate-200',
      Icon: XCircle,
    },
  };

  const { bg, text, border, Icon } = config[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-lg border font-medium whitespace-nowrap shrink-0 ${bg} ${text} ${border} ${
        compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
      }`}
    >
      <Icon className={compact ? 'w-3 h-3 shrink-0' : 'w-3.5 h-3.5 shrink-0'} />
      <span>{status}</span>
    </span>
  );
};

export const SlaInlineNotice: React.FC<{
  slaState: 'normal' | 'approaching' | 'overdue' | 'paused' | 'completed';
  slaLabel: string;
  reminderTag?: 'H+1' | 'H+3' | 'H+7' | null;
  showReminder?: boolean;
}> = ({ slaState, slaLabel, reminderTag, showReminder = false }) => {
  if (slaState === 'completed') return null;

  if (slaState === 'overdue') {
    return (
      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-red-700">
        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
        <span>{slaLabel}</span>
        {showReminder && reminderTag && <span>· Pengingat {reminderTag}</span>}
      </span>
    );
  }

  if (slaState === 'approaching') {
    return (
      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700">
        <Clock className="w-3.5 h-3.5 shrink-0" />
        <span>{slaLabel}</span>
        {showReminder && reminderTag && <span>· Pengingat {reminderTag}</span>}
      </span>
    );
  }

  if (slaState === 'paused') {
    return (
      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-rose-700">
        <PauseCircle className="w-3.5 h-3.5 shrink-0" />
        <span>{slaLabel}</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-600 tabular-nums">
      <Clock className="w-3 h-3 shrink-0 text-slate-400" />
      <span>{slaLabel}</span>
      {showReminder && reminderTag && (
        <span className="text-orange-700 font-semibold">· Pengingat {reminderTag}</span>
      )}
    </span>
  );
};
