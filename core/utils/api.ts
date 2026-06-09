import axios, { AxiosError, isAxiosError } from 'axios';
import { deleteTokens, getTokens, setTokens } from '../storage/tokensSecureStorage';

type RefreshAccessTokenFn = (refreshToken: string) => Promise<{
  token: string;
  refreshToken: string;
}>;

let refreshAccessTokenFn: RefreshAccessTokenFn;
let refreshAccessTokenPromise: Promise<void> | undefined;

const buildAuthHeader = (token: string) => `Bearer ${token}`;

export const setRefreshAccessTokenFn = (fn: RefreshAccessTokenFn) => {
  refreshAccessTokenFn = fn;
};

export const publicApiInstance = axios.create({
  baseURL: process.env.EXPO_PUBLIC_API_URL,
});

export const apiInstance = axios.create({
  baseURL: process.env.EXPO_PUBLIC_API_URL,
});

publicApiInstance.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    return Promise.reject(error);
  },
);

apiInstance.interceptors.request.use(
  async (config) => {
    if (refreshAccessTokenPromise) {
      await refreshAccessTokenPromise;
    }

    const { accessToken } = getTokens();

    if (accessToken) {
      config.headers.Authorization = buildAuthHeader(accessToken);
    }

    return config;
  },
  (err) => Promise.reject(err),
);

apiInstance.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config;

    if (originalRequest && error.response?.status === 401) {
      await refreshTokens();

      const { accessToken } = getTokens();

      originalRequest.headers.Authorization = accessToken ? buildAuthHeader(accessToken) : '';

      return axios(originalRequest);
    }

    return Promise.reject(error);
  },
);

const refreshTokens = async () => {
  if (!refreshAccessTokenPromise) {
    const { refreshToken } = getTokens();

    if (!refreshToken) {
      throw new Error("Can't refresh access token, refresh token is not set");
    }

    refreshAccessTokenPromise = refreshAccessTokenFn(refreshToken)
      .then(({ token, refreshToken }) => {
        setTokens({ accessToken: token, refreshToken: refreshToken });
      })
      .catch(async (error) => {
        if (isAxiosError(error) && error.response && [400, 401].includes(error.response.status)) {
          await deleteTokens();
        }

        return Promise.reject(error);
      })
      .finally(() => {
        refreshAccessTokenPromise = undefined;
      });
  }

  return refreshAccessTokenPromise;
};
