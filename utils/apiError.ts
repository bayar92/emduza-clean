import axios from 'axios';

const SESSION_EXPIRED = 'Нэвтрэх хугацаа дууссан байна. Дахин нэвтэрнэ үү.';

export function messageFor(status: number | undefined, serverText: unknown, fallback: string): string {
  if (status === 401) return SESSION_EXPIRED;
  return typeof serverText === 'string' && /[а-яөүё]/i.test(serverText) ? serverText : fallback;
}

export function apiError(err: unknown, fallback: string): string {
  if (!axios.isAxiosError(err)) return fallback;
  return messageFor(err.response?.status, err.response?.data?.error, fallback);
}
