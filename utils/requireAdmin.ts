import { cookies } from 'next/headers';
import { isTokenValid } from '@/utils/auth';

export async function isAdminRequest(req: Request): Promise<boolean> {
  const cookieToken = (await cookies()).get('token')?.value;
  const auth = req.headers.get('authorization');
  const bearer = auth?.startsWith('Bearer ') ? auth.slice(7) : undefined;
  const token = cookieToken ?? bearer;
  return !!token && isTokenValid(token);
}
