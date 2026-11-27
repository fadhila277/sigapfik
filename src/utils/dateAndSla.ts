import { HolidayEntry, OperationalSchedule, SigapTicket } from '../types/sigap';

export function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysIso(daysOffset: number, hours = 9, minutes = 0): string {
  const dt = new Date();
  dt.setDate(dt.getDate() + daysOffset);
  dt.setHours(hours, minutes, 0, 0);
  return dt.toISOString();
}

export function addWorkingDaysBackIso(workingDaysBack: number, hours = 10): string {
  const dt = new Date();
  let remaining = workingDaysBack;
  while (remaining > 0) {
    dt.setDate(dt.getDate() - 1);
    const day = dt.getDay();
    if (day !== 0 && day !== 6) {
      remaining -= 1;
    }
  }
  dt.setHours(hours, 15, 0, 0);
  return dt.toISOString();
}

export function formatDateTimeId(isoString: string): string {
  const dt = new Date(isoString);
  return dt.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }) + ' · ' + dt.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  }) + ' WIB';
}

export function formatShortDate(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  return dt.toLocaleDateString('id-ID', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function checkOperationalStatus(
  now: Date,
  schedule: OperationalSchedule,
  holidays: HolidayEntry[]
): {
  isOpen: boolean;
  label: string;
  detail: string;
} {
  const todayKey = toDateKey(now);
  const holiday = holidays.find((h) => h.date === todayKey);
  if (holiday) {
    return {
      isOpen: false,
      label: 'Tutup (Hari Libur)',
      detail: `${holiday.name} · Pengajuan tetap masuk antrean`,
    };
  }

  const day = now.getDay(); // 0 = Sun, 6 = Sat
  if (day === 0 || day === 6) {
    return {
      isOpen: false,
      label: 'Di Luar Hari Kerja',
      detail: 'Layanan TU Senin–Jumat · Pengajuan masuk antrean berikutnya',
    };
  }

  const mins = now.getHours() * 60 + now.getMinutes();
  const toMins = (hhmm: string) => {
    const [h, m] = hhmm.split(':').map(Number);
    return (h || 0) * 60 + (m || 0);
  };

  const isFri = day === 5;
  const start = toMins(isFri ? schedule.friStart : schedule.monThuStart);
  const end = toMins(isFri ? schedule.friEnd : schedule.monThuEnd);
  const breakStart = toMins(isFri ? schedule.friBreakStart : schedule.monThuBreakStart);
  const breakEnd = toMins(isFri ? schedule.friBreakEnd : schedule.monThuBreakEnd);

  if (mins >= breakStart && mins < breakEnd) {
    return {
      isOpen: false,
      label: 'Jam Istirahat TU',
      detail: `Istirahat ${isFri ? schedule.friBreakStart : schedule.monThuBreakStart}–${isFri ? schedule.friBreakEnd : schedule.monThuBreakEnd} WIB · Antrean tetap tercatat`,
    };
  }

  if (mins < start || mins >= end) {
    return {
      isOpen: false,
      label: 'Di Luar Jam Operasional',
      detail: `Operasional ${isFri ? `${schedule.friStart}–${schedule.friEnd}` : `${schedule.monThuStart}–${schedule.monThuEnd}`} WIB · Antrean tetap tercatat`,
    };
  }

  return {
    isOpen: true,
    label: 'Layanan TU Aktif',
    detail: `Hari ini ${isFri ? `${schedule.friStart}–${schedule.friEnd}` : `${schedule.monThuStart}–${schedule.monThuEnd}`} WIB`,
  };
}

/**
 * Counts working days (Mon–Fri excluding configured holidays) between createdAt and now,
 * subtracting any time spent waiting for student revision (F05 & F09).
 */
export function countWorkingDaysElapsed(
  createdAtIso: string,
  holidays: HolidayEntry[],
  revisionWaitMinutes: number,
  revisionPausedAtIso?: string
): number {
  const start = new Date(createdAtIso);
  const end = revisionPausedAtIso ? new Date(revisionPausedAtIso) : new Date();
  if (end <= start) return 1;

  const holidaySet = new Set(holidays.map((h) => h.date));
  let workingDays = 0;

  const cursor = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  const endDate = new Date(end.getFullYear(), end.getMonth(), end.getDate());

  while (cursor <= endDate) {
    const day = cursor.getDay();
    const key = toDateKey(cursor);
    if (day !== 0 && day !== 6 && !holidaySet.has(key)) {
      workingDays += 1;
    }
    cursor.setDate(cursor.getDate() + 1);
  }

  const revisionDays = Math.floor(revisionWaitMinutes / (60 * 24));
  return Math.max(1, workingDays - revisionDays);
}

export function getSlaBadgeInfo(
  ticket: SigapTicket,
  holidays: HolidayEntry[]
): {
  workingDays: number;
  calendarDaysWaiting: number;
  reminderTag: 'H+1' | 'H+3' | 'H+7' | null;
  slaState: 'normal' | 'approaching' | 'overdue' | 'paused' | 'completed';
  slaLabel: string;
} {
  const created = new Date(ticket.createdAt);
  const now = new Date();
  const calendarDaysWaiting = Math.max(
    0,
    Math.floor((now.getTime() - created.getTime()) / (1000 * 60 * 60 * 24))
  );

  let reminderTag: 'H+1' | 'H+3' | 'H+7' | null = null;
  if (ticket.status === 'Menunggu Diproses') {
    if (calendarDaysWaiting >= 7) reminderTag = 'H+7';
    else if (calendarDaysWaiting >= 3) reminderTag = 'H+3';
    else if (calendarDaysWaiting >= 1) reminderTag = 'H+1';
  }

  if (
    ticket.status === 'Selesai' ||
    ticket.status === 'Disetujui' ||
    ticket.status === 'Ditolak' ||
    ticket.status === 'Dibatalkan'
  ) {
    return {
      workingDays: countWorkingDaysElapsed(
        ticket.createdAt,
        holidays,
        ticket.revisionWaitMinutes
      ),
      calendarDaysWaiting,
      reminderTag: null,
      slaState: 'completed',
      slaLabel: ticket.status,
    };
  }

  if (ticket.status === 'Perlu Revisi') {
    const workingDays = countWorkingDaysElapsed(
      ticket.createdAt,
      holidays,
      ticket.revisionWaitMinutes,
      ticket.revisionPausedAt
    );
    return {
      workingDays,
      calendarDaysWaiting,
      reminderTag: null,
      slaState: 'paused',
      slaLabel: 'Waktu TU Dijeda (Menunggu Revisi)',
    };
  }

  const workingDays = countWorkingDaysElapsed(
    ticket.createdAt,
    holidays,
    ticket.revisionWaitMinutes
  );

  if (ticket.kind === 'fasilitas') {
    return {
      workingDays,
      calendarDaysWaiting,
      reminderTag,
      slaState: 'normal',
      slaLabel: `Hari kerja ke-${workingDays}`,
    };
  }

  if (workingDays > 4) {
    return {
      workingDays,
      calendarDaysWaiting,
      reminderTag,
      slaState: 'overdue',
      slaLabel: 'Terlambat dari Estimasi',
    };
  }

  if (workingDays === 3 || workingDays === 4) {
    return {
      workingDays,
      calendarDaysWaiting,
      reminderTag,
      slaState: 'approaching',
      slaLabel: 'Mendekati Estimasi',
    };
  }

  return {
    workingDays,
    calendarDaysWaiting,
    reminderTag,
    slaState: 'normal',
    slaLabel: `Hari kerja ke-${workingDays} dari 3–4`,
  };
}
