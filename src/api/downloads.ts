import { api } from './client'
import type { DownloadRequest } from '@/types/downloads'

export const downloadsApi = {
  /** mening so'rovlarim (har pattern uchun bittadan) */
  mine: () => api.get<DownloadRequest[]>('/download-requests').then((r) => r.data),
  /** so'rov yuborish; rad etilgan bo'lsa qayta "kutilmoqda" bo'ladi */
  request: (patternId: number) =>
    api.post<DownloadRequest>('/download-requests', { pattern_id: patternId }).then((r) => r.data),
  /** fayl (faqat ruxsat berilgan bo'lsa). Token sarlavhada ketadi, shu sabab blob qilib olinadi */
  file: (requestId: number, fileId: number) =>
    api
      .get<Blob>(`/download-requests/${requestId}/files/${fileId}`, { responseType: 'blob' })
      .then((r) => r.data),
}
