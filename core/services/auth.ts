import { publicApiInstance, setRefreshAccessTokenFn } from '../utils/api';

type UserCredentials = {
  email: string;
  password: string;
};

type LoginResponse = {
  message: string;
  success: boolean;
  content: {
    access_token: string;
    refresh_token: string;
  };
};

type RefreshTokenResponse = {
  access: string;
  refresh: string;
};

export const login = async (data: UserCredentials) => {
  const response = await publicApiInstance.post<LoginResponse>('/auth/login/', data);
  return response.data;
};

const refreshAccessToken = async (refreshToken: string) => {
  const response = await publicApiInstance.post<RefreshTokenResponse>('/auth/token/refresh/', {
    refresh: refreshToken,
  });
  return response.data;
};

setRefreshAccessTokenFn(async (refreshToken: string) => {
  const refreshTokenResponse = await refreshAccessToken(refreshToken);

  return {
    token: refreshTokenResponse.access,
    refreshToken: refreshTokenResponse.refresh,
  };
});
