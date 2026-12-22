'use client';

import { Fragment } from 'react';
import Link from 'next/link';
import useSWR from 'swr';
import axios from 'axios';
import { FiEdit2, FiExternalLink, FiFileText, FiFolder, FiPlus, FiTrash2 } from 'react-icons/fi';
import AdminPage from '@/components/admin/AdminPage';
import { useNotice } from '@/components/admin/useNotice';
import { useDialog } from '@/components/useDialog';
import withAuth from '@/components/withAuth';
import { apiError } from '@/utils/apiError';
import { buildAdminSections, pageHref, type AdminMenuRow, type AdminNode } from '@/utils/menuPages';
import { jsonFetcher } from '@/utils/swr';

const TsesList = () => {
  const { confirm, alert, dialog } = useDialog();
  const { notice, ok, fail } = useNotice();
  const { data, isLoading, error, mutate } = useSWR<AdminMenuRow[]>('/api/menuPages?all=1', jsonFetcher);
  const rows = Array.isArray(data) ? data : [];
  const sections = buildAdminSections(rows);

  const handleDelete = async (row: AdminNode) => {
    if (row.children.length > 0) {
      await alert(
        `«${row.title}» цэсийн дотор ${row.children.length} дэд цэс байна. Эхлээд тэдгээрийг устгах эсвэл өөр цэс рүү зөөнө үү.`
      );
      return;
    }
    if (!(await confirm(`«${row.title}» цэсийг устгах уу?`))) return;
    try {
      await axios.delete(`/api/menuPages/${row.id}`);
      await mutate();
      ok('Цэс устлаа.');
    } catch (err) {
      fail(apiError(err, 'Цэсийг устгаж чадсангүй.'));
    }
  };

  const renderNode = (node: AdminNode, depth: number): React.ReactNode => {
    const isGroup = node.kind === 'group';
    const Icon = isGroup ? FiFolder : FiFileText;
    return (
      <Fragment key={node.id}>
        <li className="flex items-center gap-3 py-3" style={{ paddingLeft: depth * 28 }}>
          <Icon size={18} aria-hidden="true" className="shrink-0 text-slate-400" />
          <div className="min-w-0 flex-1">
            <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
              <Link
                href={`/duzadmin/tsesNemeh?id=${node.id}`}
                className="text-[16px] font-medium leading-snug text-slate-900 hover:text-brand-700"
              >
                {node.title}
              </Link>
              {!node.published && <span className="badge bg-amber-50 text-amber-800">Ноорог</span>}
            </p>
            <p className="mt-0.5 truncate text-[14px] text-slate-500">
              {isGroup ? `${node.children.length} дэд цэстэй` : node.slug && pageHref(node.slug)}
            </p>
          </div>
          <div className="flex shrink-0">
            {isGroup && (
              <Link
                href={`/duzadmin/tsesNemeh?parentId=${node.id}`}
                aria-label={`Дэд цэс нэмэх: ${node.title}`}
                title="Дэд цэс нэмэх"
                className="btn-icon"
              >
                <FiPlus size={18} />
              </Link>
            )}
            {!isGroup && node.published && node.slug && (
              <a
                href={pageHref(node.slug)}
                target="_blank"
                aria-label={`Сайт дээр нээх: ${node.title}`}
                title="Сайт дээр нээх"
                className="btn-icon max-sm:hidden"
              >
                <FiExternalLink size={16} />
              </a>
            )}
            <Link
              href={`/duzadmin/tsesNemeh?id=${node.id}`}
              aria-label={`Засах: ${node.title}`}
              title="Засах"
              className="btn-icon"
            >
              <FiEdit2 size={16} />
            </Link>
            <button
              type="button"
              onClick={() => handleDelete(node)}
              aria-label={`Устгах: ${node.title}`}
              title="Устгах"
              className="btn-icon hover:bg-rose-50 hover:text-rose-700"
            >
              <FiTrash2 size={16} />
            </button>
          </div>
        </li>
        {node.children.map((child) => renderNode(child, depth + 1))}
      </Fragment>
    );
  };

  return (
    <AdminPage
      title="Цэс удирдлага"
      description="Сайтын цэсэнд нэмсэн хуудас, дэд цэсүүд"
      width="max-w-4xl"
      loading={isLoading}
      notice={notice ?? (error ? { tone: 'error', message: 'Цэсүүдийг татаж чадсангүй.' } : null)}
      actions={
        <Link href="/duzadmin/tsesNemeh" className="btn-primary">
          <FiPlus size={17} aria-hidden="true" />
          Цэс нэмэх
        </Link>
      }
    >
      {dialog}
      {rows.length === 0 && !error ? (
        <div className="max-w-[52ch] py-10">
          <h2 className="text-[20px] font-semibold tracking-[-0.015em] text-slate-900">Нэмсэн цэс хараахан алга</h2>
          <p className="mt-2 text-[16px] leading-relaxed text-slate-600">
            Шинэ цэс үүсгээд дотор нь дэд цэс, хуудас нэмж болно. Агуулгаа бичихэд сайт дээр яг ямар
            харагдахыг хажууд нь шууд харуулна.
          </p>
        </div>
      ) : (
        <div className="space-y-10">
          {sections.map((section) => (
            <section key={section.key || 'top'}>
              <div className="flex items-center justify-between gap-4 pb-2">
                <h2 className="text-[16px] font-semibold text-slate-900">{section.label}</h2>
                <Link
                  href={section.key ? `/duzadmin/tsesNemeh?parent=${section.key}` : '/duzadmin/tsesNemeh'}
                  className="link"
                  aria-label={`Энд нэмэх: ${section.label}`}
                >
                  <FiPlus size={16} aria-hidden="true" />
                  Энд нэмэх
                </Link>
              </div>
              <ul className="divide-y divide-slate-200 border-y border-slate-200">
                {section.nodes.map((node) => renderNode(node, 0))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </AdminPage>
  );
};

export default withAuth(TsesList);
