export interface ConsultationDraftPayload {
  inquiryRef: string;
  fullName: string;
  organization: string;
  roleTitle: string;
  workEmail: string;
  phone: string;
  serviceSlug: string;
  serviceTitle: string;
  sectorId: string;
  sectorLabel: string;
  timelineWindow: string;
  teamScale: string;
  requireNda: boolean;
  contextSummary: string;
  createdAtIso: string;
  briefText: string;
  mailtoHref: string;
}

export interface SubmissionBoundaryResult {
  dispatchedRemotely: boolean;
  mode: 'demo-static-brief';
  draft: ConsultationDraftPayload;
  statusNote: string;
}

/**
 * Integration boundary untuk pengiriman pengajuan konsultasi B2B ke backend API / CRM.
 * Saat situs dijalankan sebagai aplikasi statis independen tanpa backend API terkonfigurasi,
 * fungsi ini menyusun dokumen pengajuan terstruktur secara lokal dan melabelinya secara jujur.
 */
export async function submitConsultationDraft(
  draft: ConsultationDraftPayload
): Promise<SubmissionBoundaryResult> {
  return {
    dispatchedRemotely: false,
    mode: 'demo-static-brief',
    draft,
    statusNote:
      'Mode Frontend Statis: Ringkasan pengajuan Anda telah divalidasi dan siap disalin atau dikirim melalui email resmi. Belum ada pengiriman server CRM otomatis sebelum endpoint backend API dikonfigurasi.'
  };
}
