import { INITIAL_CAMERAS, INITIAL_ZONES } from '../data/mockData';
import { Camera, MonitoringZone } from '../types';
import { API_CONFIG, apiRequest } from './api';

export interface CameraTestResult {
  success: boolean;
  simulated: boolean;
  latencyMs: number;
  message: string;
}

export const cameraService = {
  async getCameras(): Promise<Camera[]> {
    if (!API_CONFIG.useMockData) {
      return apiRequest<Camera[]>('/cameras');
    }
    return INITIAL_CAMERAS;
  },

  async getZones(): Promise<MonitoringZone[]> {
    if (!API_CONFIG.useMockData) {
      return apiRequest<MonitoringZone[]>('/zones');
    }
    return INITIAL_ZONES;
  },

  async testConnection(camera: Camera): Promise<CameraTestResult> {
    if (!API_CONFIG.useMockData) {
      return apiRequest<CameraTestResult>(`/cameras/${camera.id}/test-connection`, {
        method: 'POST',
      });
    }

    await new Promise((resolve) => setTimeout(resolve, 450));

    if (!camera.enabled) {
      return {
        success: false,
        simulated: true,
        latencyMs: 0,
        message: 'Simulated test: Camera is currently disabled in configuration.',
      };
    }

    if (camera.sourceType === 'RTSP' && !camera.rtspUrl.startsWith('rtsp://')) {
      return {
        success: false,
        simulated: true,
        latencyMs: 0,
        message: 'Simulated test failed: RTSP URL must begin with rtsp://.',
      };
    }

    return {
      success: true,
      simulated: true,
      latencyMs: camera.sourceType === 'Simulation' ? 12 : 38,
      message: `Simulated connection check succeeded (${camera.sourceType} stream metadata valid; live RTSP decoding requires backend OpenCV worker).`,
    };
  },
};
