export type UserRole = 'mahasiswa' | 'admin' | 'pimpinan';

export type TicketStatus =
  | 'Menunggu Diproses'
  | 'Sedang Diproses'
  | 'Perlu Revisi'
  | 'Menunggu Persetujuan Pimpinan'
  | 'Disetujui'
  | 'Ditolak'
  | 'Selesai'
  | 'Dibatalkan';

export type ServiceGroup =
  | 'Administrasi Kemahasiswaan'
  | 'Riset / KP / Magang'
  | 'Proposal'
  | 'Tugas Akhir / Skripsi';

export type ApplicantCategory =
  | 'Ormawa'
  | 'KSM'
  | 'Mahasiswa / Kegiatan Lainnya';

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  identifier: string; // NIM for mahasiswa, NIP/ID for admin & pimpinan
  prodiOrUnit: string;
  role: UserRole;
  organization?: string;
  isActive: boolean;
  isVerified: boolean;
  verificationCode?: string;
  personaTag?: string;
}

export interface ServiceDynamicField {
  key: string;
  label: string;
  type: 'text' | 'textarea' | 'date';
  placeholder: string;
  required: boolean;
}

export interface ServiceCatalogItem {
  id: string;
  group: ServiceGroup;
  title: string;
  description: string;
  estimateDays: string;
  requirements: string[];
  fields: ServiceDynamicField[];
}

export interface FacilityInventoryItem {
  id: string;
  name: string;
  kind: 'ruangan' | 'peralatan';
  capacityOrStock: number;
  unitLabel: 'orang' | 'unit';
  note: string;
  isActive: boolean;
}

export interface TicketAttachment {
  id: string;
  fileName: string;
  fileSizeMb: number;
  fileType: string;
  uploadedAt: string;
  uploadedBy: string;
  version: number;
  note?: string;
}

export interface TicketHistoryEntry {
  id: string;
  status: TicketStatus;
  actorName: string;
  actorRole: UserRole | 'sistem';
  note: string;
  timestamp: string;
}

export interface TicketChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: UserRole;
  text: string;
  timestamp: string;
}

export interface FacilityBookingRequest {
  facilityId: string;
  facilityName: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  quantityOrParticipants: number;
  unitLabel: 'orang' | 'unit';
  applicantCategory: ApplicantCategory;
  organizationName: string;
  activityName: string;
  equipmentNeeds?: { facilityId: string; name: string; quantity: number }[];
}

export interface SigapTicket {
  id: string;
  kind: 'surat' | 'fasilitas';
  serviceId?: string;
  serviceGroup?: ServiceGroup;
  title: string;
  applicantId: string;
  applicantName: string;
  applicantEmail: string;
  applicantIdentifier: string;
  applicantProdi: string;
  applicantOrganization?: string;
  status: TicketStatus;
  createdAt: string; // ISO string
  updatedAt: string;
  submittedOutsideHours: boolean;
  formValues: Record<string, string>;
  checklistConfirmed: boolean;
  facilityRequest?: FacilityBookingRequest;
  attachments: TicketAttachment[];
  history: TicketHistoryEntry[];
  messages: TicketChatMessage[];
  revisionNote?: string;
  revisionPausedAt?: string;
  revisionWaitMinutes: number;
  rejectionReason?: string;
  finalLetterFile?: {
    fileName: string;
    letterNumber: string;
    publishedAt: string;
    signedBy: string;
  };
}

export interface AppNotification {
  id: string;
  recipientId: string;
  ticketId: string;
  title: string;
  body: string;
  channel: 'dashboard' | 'email';
  createdAt: string;
  isRead: boolean;
}

export interface OperationalSchedule {
  monThuStart: string;
  monThuEnd: string;
  monThuBreakStart: string;
  monThuBreakEnd: string;
  friStart: string;
  friEnd: string;
  friBreakStart: string;
  friBreakEnd: string;
}

export interface HolidayEntry {
  id: string;
  date: string; // YYYY-MM-DD
  name: string;
  category: 'Nasional' | 'Fakultas';
}

export type ActiveTab =
  | 'home'
  | 'services'
  | 'tickets'
  | 'facility'
  | 'notifications'
  | 'settings'
  | 'account';
