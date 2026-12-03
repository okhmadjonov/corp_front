export type DownloadStatus = 'pending' | 'approved' | 'rejected'

export interface DownloadRequest {
  id: number
  status: DownloadStatus
  created_at: string
  decided_at: string | null
  pattern: {
    id: number
    name: string
    slug: string
    preview_thumb: string | null
  }
  /** faqat ruxsat berilganda to'ladi */
  files: { id: number; file_type: 'pdf' | 'image' }[]
}
