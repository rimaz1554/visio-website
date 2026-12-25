import { INITIAL_PUBLIC_BRANCHES, INITIAL_TREND_SERIES } from '../data/mockData';
import { Branch, OccupancyTrendPoint } from '../types';
import { API_CONFIG, apiRequest } from './api';

export interface OccupancySocketSubscription {
  disconnect: () => void;
}

export const occupancyService = {
  async getPublicBranches(): Promise<Branch[]> {
    if (!API_CONFIG.useMockData) {
      return apiRequest<Branch[]>('/public/branches');
    }
    return INITIAL_PUBLIC_BRANCHES;
  },

  async getBranchById(branchId: string): Promise<Branch | undefined> {
    if (!API_CONFIG.useMockData) {
      return apiRequest<Branch>(`/public/branches/${branchId}`);
    }
    return INITIAL_PUBLIC_BRANCHES.find((b) => b.id === branchId);
  },

  async getTrendHistory(cameraId: string): Promise<OccupancyTrendPoint[]> {
    if (!API_CONFIG.useMockData) {
      return apiRequest<OccupancyTrendPoint[]>(`/occupancy/trends/${cameraId}`);
    }
    return INITIAL_TREND_SERIES;
  },

  /**
   * Stub for future STOMP/WebSocket subscription to /topic/occupancy/{branchId}.
   */
  subscribeLiveOccupancy(
    _branchId: string,
    _onUpdate: (point: OccupancyTrendPoint) => void
  ): OccupancySocketSubscription {
    return {
      disconnect: () => {
        // Closed when backend WebSocket client unmounts
      },
    };
  },
};
