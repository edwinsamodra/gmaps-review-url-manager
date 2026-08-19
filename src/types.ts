export type URLStatus = 'linked' | 'unlinked' | 'disabled';

export interface ShortURL {
  id: string;
  shortCode: string;
  title: string;
  destinationUrl: string;
  placeId: string;
  status: URLStatus;
  batchName: string;
  clicks: number;
  createdAt: string;
  updatedAt: string;
}

export interface KPIStats {
  totalShortUrls: number;
  linkedUrls: number;
  unlinkedStock: number;
  totalClicks: number;
}

export interface LinkRequest {
  id: string;
  title?: string;
  placeId?: string;
  destinationUrl?: string;
}

export interface AddRequest {
  shortCode: string;
  title: string;
  batchName?: string;
  placeId?: string;
}
