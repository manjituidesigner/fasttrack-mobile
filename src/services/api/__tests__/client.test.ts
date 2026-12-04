import axios from 'axios';
import { normalizeApiError } from '../errorHandler';
import { tokenStorage } from '../../storage/tokenStorage';

const mockStore = new Map<string, string>();

jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(async (key: string) => mockStore.get(key) ?? null),
  setItemAsync: jest.fn(async (key: string, val: string) => {
    mockStore.set(key, val);
  }),
  deleteItemAsync: jest.fn(async (key: string) => {
    mockStore.delete(key);
  }),
}));

describe('API Error Handler & Token Storage', () => {
  it('normalizes network error when status is 0', () => {
    const fakeErr = {
      isAxiosError: true,
      message: 'Network Error',
      response: undefined,
    };
    jest.spyOn(axios, 'isAxiosError').mockReturnValueOnce(true);

    const parsed = normalizeApiError(fakeErr);
    expect(parsed.status).toBe(0);
    expect(parsed.code).toBe('NETWORK_ERROR');
  });

  it('normalizes structured backend HTTP errors', () => {
    const fakeErr = {
      isAxiosError: true,
      message: 'Request failed',
      response: {
        status: 422,
        data: {
          code: 'VALIDATION_ERROR',
          message: 'Validation failed',
          details: [{ field: 'username', message: 'Required' }],
        },
      },
    };
    jest.spyOn(axios, 'isAxiosError').mockReturnValueOnce(true);

    const parsed = normalizeApiError(fakeErr);
    expect(parsed.status).toBe(422);
    expect(parsed.code).toBe('VALIDATION_ERROR');
    expect(parsed.details).toHaveLength(1);
  });

  it('stores and removes auth tokens cleanly', async () => {
    await tokenStorage.setToken('sample-jwt-token');
    const token = await tokenStorage.getToken();
    expect(token).toBe('sample-jwt-token');

    await tokenStorage.removeToken();
    const afterRemove = await tokenStorage.getToken();
    expect(afterRemove).toBeNull();
  });
});
