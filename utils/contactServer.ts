import { prisma } from '@/utils/prisma';
import { DEFAULT_CONTACT, type ContactInfoData } from '@/utils/contact';

let loggedFailure = false;

export async function getContactInfo(): Promise<ContactInfoData> {
  try {
    const row = await prisma.contactInfo.findUnique({ where: { id: 1 } });
    if (!row) return DEFAULT_CONTACT;
    return {
      address: row.address,
      phone: row.phone,
      email: row.email,
      socialName: row.socialName,
      socialUrl: row.socialUrl,
    };
  } catch (err) {
    if (!loggedFailure) {
      loggedFailure = true;
      console.error('getContactInfo failed, serving defaults:', err);
    }
    return DEFAULT_CONTACT;
  }
}
