import { INITIAL_ALERTS, INITIAL_INCIDENTS } from '../data/mockData';
import { AlertItem, Incident } from '../types';
import { API_CONFIG, apiRequest } from './api';

export const incidentService = {
  async getAlerts(): Promise<AlertItem[]> {
    if (!API_CONFIG.useMockData) {
      return apiRequest<AlertItem[]>('/alerts');
    }
    return INITIAL_ALERTS;
  },

  async getIncidents(): Promise<Incident[]> {
    if (!API_CONFIG.useMockData) {
      return apiRequest<Incident[]>('/incidents');
    }
    return INITIAL_INCIDENTS;
  },
};
