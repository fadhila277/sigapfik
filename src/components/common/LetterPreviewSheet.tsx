import React from 'react';
import { Download, FileCheck2, ShieldCheck } from 'lucide-react';
import { SigapTicket } from '../../types/sigap';
import { formatDateTimeId } from '../../utils/dateAndSla';
import { BottomSheet } from './BottomSheet';

interface LetterPreviewSheetProps {
  ticket: SigapTicket | null;
  open: boolean;
  onClose: () => void;
  onDownloaded: () => void;
}

export const LetterPreviewSheet: React.FC<LetterPreviewSheetProps> = ({
  ticket,
  open,
  onClose,
  onDownloaded,
}) => {
  if (!ticket || !ticket.finalLetterFile) return null;

  const handleRealDownload = () => {
    const content = `UNIVERSITAS PEMBANGUNAN NASIONAL "VETERAN" JAKARTA
FAKULTAS ILMU KOMPUTER (FIK)
Jl. RS. Fatmawati, Pondok Labu, Jakarta Selatan 12450
Email: fik@upnvj.ac.id | Telp/WA: +62 851-8455-4123
====================================================================

NOMOR SURAT   : ${ticket.finalLetterFile?.letterNumber}
NOMOR TIKET   : ${ticket.id}
LAYANAN       : ${ticket.title}
TANGGAL TERBIT: ${formatDateTimeId(ticket.finalLetterFile?.publishedAt || ticket.updatedAt)}

Diberikan kepada:
Nama          : ${ticket.applicantName}
NIM           : ${ticket.applicantIdentifier}
Program Studi : ${ticket.applicantProdi}
Organisasi    : ${ticket.applicantOrganization || '-'}

Rincian Pengajuan:
${Object.entries(ticket.formValues)
  .map(([k, v]) => `- ${k}: ${v}`)
  .join('\n')}

Dokumen ini diterbitkan secara resmi melalui sistem SIGAP FIK UPNVJ
dan ditandatangani oleh ${ticket.finalLetterFile?.signedBy}.
`;

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = ticket.finalLetterFile?.fileName.replace(/\.pdf$/i, '.txt') || `${ticket.id}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onDownloaded();
  };

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title="Pratinjau & Unduh Surat Resmi"
      subtitle={`${ticket.finalLetterFile.fileName} · Terproteksi Login`}
    >
      <div className="space-y-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3 text-xs text-slate-700 shadow-xs">
          <div className="border-b border-slate-200 pb-3 text-center space-y-0.5">
            <p className="font-display font-bold text-slate-900 text-xs tracking-wide">
              UPN "VETERAN" JAKARTA · FAKULTAS ILMU KOMPUTER
            </p>
            <p className="text-[11px] text-slate-500">
              Jl. RS. Fatmawati, Pondok Labu, Jakarta Selatan 12450
            </p>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">Nomor Surat</span>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">
                {ticket.finalLetterFile.letterNumber}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">ID Tiket SIGAP</span>
              <span className="font-mono text-slate-900 tabular-nums">{ticket.id}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">Perihal</span>
              <span className="font-semibold text-slate-900 text-right">{ticket.title}</span>
            </div>
          </div>

          <div className="rounded-xl bg-slate-50 p-3 space-y-1.5 border border-slate-100">
            <p className="font-semibold text-slate-900">{ticket.applicantName}</p>
            <p className="text-slate-600 font-mono text-[11px] tabular-nums">
              NIM {ticket.applicantIdentifier} · {ticket.applicantProdi}
            </p>
            {Object.entries(ticket.formValues).map(([k, v]) => (
              <p key={k} className="text-[11px] text-slate-600 leading-relaxed">
                <span className="capitalize font-medium text-slate-800">{k}:</span> {v}
              </p>
            ))}
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[11px]">
            <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
              <ShieldCheck className="w-3.5 h-3.5" />
              Terverifikasi Dekanat FIK
            </span>
            <span className="text-slate-500">{ticket.finalLetterFile.signedBy}</span>
          </div>
        </div>

        <div className="rounded-xl bg-orange-50 border border-orange-200 p-3 flex items-start gap-2.5 text-xs text-orange-900">
          <FileCheck2 className="w-4 h-4 text-orange-600 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            Sesuai kebijakan keamanan SIGAP FIK, dokumen resmi ini hanya dapat diunduh setelah
            login akun pemohon dan tersimpan permanen di riwayat dashboard Anda.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRealDownload}
          className="w-full min-h-[48px] rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-sm active:scale-[0.98] transition"
        >
          <Download className="w-4 h-4" />
          <span>Unduh Dokumen Resmi</span>
        </button>
      </div>
    </BottomSheet>
  );
};
