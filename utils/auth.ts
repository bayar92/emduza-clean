import jwt from 'jsonwebtoken';
import { env } from './env';

export function isTokenValid(token: string) {
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET) as jwt.JwtPayload;
    return decoded.exp ? decoded.exp > Date.now() / 1000 : false;
  } catch {
    return false;
  }
}

export const checkTokenExpiry = () => {
  if (typeof window === 'undefined') return;

  const tokenExpiry = localStorage.getItem('tokenExpiry');
  if (tokenExpiry) {
    const expiryTime = new Date(tokenExpiry).getTime();
    const currentTime = new Date().getTime();
    if (currentTime >= expiryTime) {
      localStorage.clear();
      window.location.href = '/login';
    }
  }
};

export const startExpiryCheck = (): ReturnType<typeof setInterval> => {
  checkTokenExpiry();
  return setInterval(checkTokenExpiry, 60000);
};
