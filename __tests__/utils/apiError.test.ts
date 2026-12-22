import { describe, expect, it } from 'vitest';
import { AxiosError, type AxiosResponse } from 'axios';
import { apiError, messageFor } from '@/utils/apiError';

const axiosError = (status: number, data: unknown) =>
  new AxiosError('failed', undefined, undefined, undefined, { status, data } as AxiosResponse);

describe('apiError', () => {
  it('shows the server message when it is in Mongolian', () => {
    expect(apiError(axiosError(400, { error: 'Зургийн хэмжээ 10MB-с хэтрэхгүй' }), 'Алдаа')).toBe(
      'Зургийн хэмжээ 10MB-с хэтрэхгүй'
    );
  });

  it('replaces English server messages with the fallback', () => {
    expect(apiError(axiosError(400, { error: 'Missing fields' }), 'Хадгалж чадсангүй')).toBe('Хадгалж чадсангүй');
  });

  it('explains an expired session', () => {
    expect(apiError(axiosError(401, { error: 'Unauthorized' }), 'Алдаа')).toContain('Дахин нэвтэрнэ үү');
  });

  it('uses the fallback for network errors, other errors and odd bodies', () => {
    expect(apiError(new Error('boom'), 'Алдаа')).toBe('Алдаа');
    expect(apiError(new AxiosError('Network Error'), 'Алдаа')).toBe('Алдаа');
    expect(messageFor(500, { nested: true }, 'Алдаа')).toBe('Алдаа');
    expect(messageFor(500, undefined, 'Алдаа')).toBe('Алдаа');
  });
});
