import { prisma } from '@/utils/prisma';
import type { CustomMenuPage, MenuKind } from '@/utils/menuPages';

let loggedFailure = false;

export async function getMenuPages(): Promise<CustomMenuPage[]> {
  try {
    const rows = await prisma.menuPage.findMany({
      where: { published: true },
      orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
      select: {
        id: true,
        title: true,
        kind: true,
        slug: true,
        parent: true,
        parentId: true,
        sortOrder: true,
      },
    });
    return rows.map((r) => ({ ...r, kind: r.kind as MenuKind }));
  } catch (err) {
    
    if (!loggedFailure) {
      loggedFailure = true;
      console.error('getMenuPages failed, nav shows built-in items only:', err);
    }
    return [];
  }
}

export async function getPublishedPage(slug: string) {
  const page = await prisma.menuPage.findUnique({ where: { slug } });
  return page && page.kind === 'page' && page.published ? page : null;
}
