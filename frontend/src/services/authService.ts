import { DEMO_STAFF_ACCOUNTS } from '../data/mockData';
import { CustomerAccount, StaffAccount } from '../types';
import { API_CONFIG, apiRequest } from './api';

export interface StaffLoginCredentials {
  identifier: string;
  password: string;
  rememberMe: boolean;
}

export interface CustomerLoginCredentials {
  email: string;
  password: string;
}

export interface CustomerRegisterPayload {
  fullName: string;
  email: string;
  password: string;
}

export const authService = {
  async loginStaff(credentials: StaffLoginCredentials): Promise<StaffAccount> {
    if (!API_CONFIG.useMockData) {
      return apiRequest<StaffAccount>('/auth/staff/login', {
        method: 'POST',
        body: JSON.stringify(credentials),
      });
    }

    await new Promise((resolve) => setTimeout(resolve, 250));
    const normalized = credentials.identifier.trim().toLowerCase();
    const matched = DEMO_STAFF_ACCOUNTS.find(
      (acc) =>
        acc.email.toLowerCase() === normalized ||
        acc.username.toLowerCase() === normalized
    );

    if (!matched || credentials.password !== 'visio2026') {
      throw new Error('Invalid demonstration credentials. Use the sample login shown below.');
    }

    return matched;
  },

  async loginCustomer(credentials: CustomerLoginCredentials): Promise<CustomerAccount> {
    if (!API_CONFIG.useMockData) {
      return apiRequest<CustomerAccount>('/auth/customer/login', {
        method: 'POST',
        body: JSON.stringify(credentials),
      });
    }

    await new Promise((resolve) => setTimeout(resolve, 200));
    if (!credentials.email.includes('@') || credentials.password.length < 6) {
      throw new Error('Please enter a valid email and a password of at least 6 characters.');
    }

    return {
      id: 'cust-demo-01',
      email: credentials.email.trim(),
      fullName: credentials.email.split('@')[0],
    };
  },

  async registerCustomer(payload: CustomerRegisterPayload): Promise<CustomerAccount> {
    if (!API_CONFIG.useMockData) {
      return apiRequest<CustomerAccount>('/auth/customer/register', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    }

    await new Promise((resolve) => setTimeout(resolve, 250));
    return {
      id: `cust-${Date.now()}`,
      email: payload.email.trim(),
      fullName: payload.fullName.trim(),
    };
  },
};
