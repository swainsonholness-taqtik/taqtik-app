import { DefaultBodyType, http, HttpResponse, StrictRequest } from 'msw';
import { setupServer } from 'msw/node';
import pDefer, { DeferredPromise } from 'p-defer';
import { isAxiosError } from 'axios';
import { getItem, setItem } from 'expo-secure-store';

import { MOCK_API_URL } from './test.config';
import { apiInstance, publicApiInstance, setRefreshAccessTokenFn } from '~/core/utils/api';
import { deleteSecureItemAsync } from '~/core/storage/secureStorage';
import { ACCESS_TOKEN_KEY, REFRESH_TOKEN_KEY } from '~/core/utils/constants';

const VALID_ACCESS_TOKEN = 'VALID_ACCESS_TOKEN';
const EXPIRED_ACCESS_TOKEN = 'EXPIRED_ACCESS_TOKEN';

const VALID_REFRESH_TOKEN = 'VALID_REFRESH_TOKEN';
const EXPIRED_REFRESH_TOKEN = 'EXPIRED_REFRESH_TOKEN';

const SERVER_ERROR = 'SERVER_ERROR';

const fakeUrlCalls: StrictRequest<DefaultBodyType>[] = [];
const fakeUrl2Calls: StrictRequest<DefaultBodyType>[] = [];
const refreshTokenCalls: StrictRequest<DefaultBodyType>[] = [];

let refreshTokenEndpointResponseDeferred: DeferredPromise<void> | undefined;
let refreshTokenEndpointTriggerDeferred: DeferredPromise<void> | undefined;

type RefreshTokenResponse = {
  access: string;
  refresh: string;
};

const refreshTokenUrl = '/users/token/refresh/';

const refreshAccessToken = async (refreshToken: string) => {
  const response = await publicApiInstance.post<RefreshTokenResponse>(refreshTokenUrl, {
    refresh: refreshToken,
  });
  return response.data;
};

const server = setupServer(
  http.get(`${MOCK_API_URL}/fake-url`, ({ request }) => {
    fakeUrlCalls.push(request);
    if (!request.headers.get('Authorization')) {
      return HttpResponse.json({ message: 'Missing access token' }, { status: 401 });
    }

    if (request.headers.get('Authorization') === `Bearer ${EXPIRED_ACCESS_TOKEN}`) {
      return HttpResponse.json({ message: 'Access token expired' }, { status: 401 });
    }

    return HttpResponse.json('Success', { status: 200 });
  }),

  http.get(`${MOCK_API_URL}/fake-url-2`, ({ request }) => {
    fakeUrl2Calls.push(request);

    if (!request.headers.get('Authorization')) {
      return HttpResponse.json({ message: 'Missing access token' }, { status: 401 });
    }

    if (request.headers.get('Authorization') === `Bearer ${EXPIRED_ACCESS_TOKEN}`) {
      return HttpResponse.json({ message: 'Access token expired' }, { status: 401 });
    }

    return HttpResponse.json('Success', { status: 200 });
  }),

  http.post<{ access: string; refresh: string }, { refresh: string }>(
    `${MOCK_API_URL}${refreshTokenUrl}`,
    async ({ request }) => {
      refreshTokenCalls.push(request);

      const reqBody = await request.json();

      refreshTokenEndpointResponseDeferred = pDefer();
      refreshTokenEndpointTriggerDeferred?.resolve();

      await refreshTokenEndpointResponseDeferred.promise;

      if (reqBody.refresh === SERVER_ERROR) {
        return HttpResponse.json({ message: 'Internal server error' }, { status: 500 });
      }

      if (reqBody.refresh === EXPIRED_REFRESH_TOKEN) {
        return HttpResponse.json({ message: 'Refresh token expired' }, { status: 401 });
      }

      return HttpResponse.json({ access: VALID_ACCESS_TOKEN }, { status: 200 });
    },
  ),
);

beforeAll(() => {
  server.listen();
  setRefreshAccessTokenFn(async (refreshToken: string) => {
    const refreshTokenResponse = await refreshAccessToken(refreshToken);

    return {
      token: refreshTokenResponse.access,
      refreshToken: refreshTokenResponse.refresh,
    };
  });
});

beforeEach(() => {
  fakeUrlCalls.length = 0;
  fakeUrl2Calls.length = 0;
  refreshTokenCalls.length = 0;
  refreshTokenEndpointResponseDeferred = undefined;
  refreshTokenEndpointTriggerDeferred = undefined;
});

afterEach(async () => {
  server.resetHandlers();
  await Promise.all([deleteSecureItemAsync(ACCESS_TOKEN_KEY), deleteSecureItemAsync(REFRESH_TOKEN_KEY)]);
});

afterAll(() => server.close());

it('should not call refresh token if access token is valid', async () => {
  setItem(ACCESS_TOKEN_KEY, VALID_ACCESS_TOKEN);
  const results = await apiInstance.get('/fake-url');
  expect(results.status).toBe(200);
  expect(results.data).toBe('Success');
  expect(fakeUrlCalls).toHaveLength(1);
  expect(refreshTokenCalls).toHaveLength(0);
});

describe('access token was rejected after request', () => {
  it('should call refresh token endpoint when access token expired', async () => {
    setItem(ACCESS_TOKEN_KEY, EXPIRED_ACCESS_TOKEN);
    setItem(REFRESH_TOKEN_KEY, VALID_REFRESH_TOKEN);

    refreshTokenEndpointTriggerDeferred = pDefer();

    const promise = apiInstance.get('/fake-url');

    await refreshTokenEndpointTriggerDeferred.promise;
    refreshTokenEndpointResponseDeferred?.resolve();

    const results = await promise;

    expect(results.status).toBe(200);
    expect(results.data).toBe('Success');
    expect(getItem(ACCESS_TOKEN_KEY)).toBe(VALID_ACCESS_TOKEN);
    expect(fakeUrlCalls).toHaveLength(2);
    expect(refreshTokenCalls).toHaveLength(1);
  });

  it('should fail token refresh if refresh token is expired', async () => {
    setItem(ACCESS_TOKEN_KEY, EXPIRED_ACCESS_TOKEN);
    setItem(REFRESH_TOKEN_KEY, EXPIRED_REFRESH_TOKEN);

    try {
      refreshTokenEndpointTriggerDeferred = pDefer();

      const promise = apiInstance.get('/fake-url');

      await refreshTokenEndpointTriggerDeferred.promise;
      refreshTokenEndpointResponseDeferred?.resolve();

      await promise;
      throw new Error('Should not reach this');
    } catch (e) {
      if (!isAxiosError(e)) {
        throw e;
      }

      expect(e.response?.status).toBe(401);
      expect(getItem(ACCESS_TOKEN_KEY)).toBeUndefined();
      expect(getItem(REFRESH_TOKEN_KEY)).toBeUndefined();
      expect(fakeUrlCalls).toHaveLength(1);
      expect(refreshTokenCalls).toHaveLength(1);
    }
  });

  it('should not remove refresh if not expected status code was received', async () => {
    setItem(ACCESS_TOKEN_KEY, EXPIRED_ACCESS_TOKEN);
    setItem(REFRESH_TOKEN_KEY, SERVER_ERROR);

    refreshTokenEndpointTriggerDeferred = pDefer();

    const promise = apiInstance.get('/fake-url');

    await refreshTokenEndpointTriggerDeferred.promise;
    refreshTokenEndpointResponseDeferred?.resolve();

    try {
      await promise;
      throw new Error('Should not reach this');
    } catch (e) {
      if (!isAxiosError(e)) {
        throw e;
      }

      expect(e.response?.status).toBe(500);
      expect(getItem(ACCESS_TOKEN_KEY)).toBe(EXPIRED_ACCESS_TOKEN);
      expect(getItem(REFRESH_TOKEN_KEY)).toBe(SERVER_ERROR);
      expect(fakeUrlCalls).toHaveLength(1);
      expect(refreshTokenCalls).toHaveLength(1);
    }
  });

  it('should call refresh token endpoint only single time when parallel requests', async () => {
    setItem(ACCESS_TOKEN_KEY, EXPIRED_ACCESS_TOKEN);
    setItem(REFRESH_TOKEN_KEY, VALID_REFRESH_TOKEN);

    refreshTokenEndpointTriggerDeferred = pDefer();

    const promise1 = apiInstance.get('/fake-url');
    const promise2 = apiInstance.get('/fake-url-2');

    await refreshTokenEndpointTriggerDeferred.promise;
    refreshTokenEndpointResponseDeferred?.resolve();

    const [results, results2] = await Promise.all([promise1, promise2]);
    expect(results.status).toBe(200);
    expect(results.data).toBe('Success');
    expect(results2.status).toBe(200);
    expect(results2.data).toBe('Success');
    expect(getItem(ACCESS_TOKEN_KEY)).toBe(VALID_ACCESS_TOKEN);
    expect(fakeUrlCalls).toHaveLength(2);
    expect(fakeUrl2Calls).toHaveLength(2);
    expect(refreshTokenCalls).toHaveLength(1);
  });

  it('should not call refresh token endpoint when refresh call is in progress', async () => {
    setItem(ACCESS_TOKEN_KEY, EXPIRED_ACCESS_TOKEN);
    setItem(REFRESH_TOKEN_KEY, VALID_REFRESH_TOKEN);

    refreshTokenEndpointTriggerDeferred = pDefer();

    // Start request 1
    const promise1 = apiInstance.get('/fake-url');

    // Wait until refresh token endpoint is triggered
    await refreshTokenEndpointTriggerDeferred.promise;

    expect(refreshTokenCalls).toHaveLength(1);
    expect(getItem(ACCESS_TOKEN_KEY)).toBeDefined();

    // Start request 2
    const promise2 = apiInstance.get('/fake-url-2');

    // Return refresh token endpoint response
    refreshTokenEndpointResponseDeferred?.resolve();

    const [results, results2] = await Promise.all([promise1, promise2]);

    expect(results.status).toBe(200);
    expect(results.data).toBe('Success');
    expect(results2.status).toBe(200);
    expect(results2.data).toBe('Success');
    expect(getItem(ACCESS_TOKEN_KEY)).toBe(VALID_ACCESS_TOKEN);
    expect(fakeUrlCalls).toHaveLength(2);
    expect(fakeUrl2Calls).toHaveLength(1);
    expect(refreshTokenCalls).toHaveLength(1);
  });
});
