// Presentational only (no 'use client', no data fetching) so it can be rendered
// by a Server Component (FooterNavBar) and a client one (FooterNavBarClient).
import React from 'react';
import Link from 'next/link';
import { FiArrowUpRight } from 'react-icons/fi';
import LogoLight from './LogoLight';
import {
  mailtoHref,
  safeHttpUrl,
  telHref,
  type ContactInfoData,
} from '@/utils/contact';

const SITE_LINKS = [
  { name: 'Бидний тухай', href: '/taniltsuulga' },
  { name: 'Зөвлөлийн гишүүд', href: '/gishuud' },
  { name: 'Мэдээ мэдээлэл', href: '/medee' },
  { name: 'Эрх зүй', href: '/erkhzui' },
  { name: 'Санал хүсэлт', href: '/sanal-khuselt' },
];

const ACCOUNT_LINKS = [
  { name: 'ЭМД-ын сан', href: 'https://shilendans.gov.mn/organization/58317' },
  { name: 'ЭМД-ын ерөнхий газар', href: 'https://shilendans.gov.mn/organization/25022' },
  { name: 'ЭМД-ын үндэсний зөвлөл', href: 'https://shilendans.gov.mn/organization/4984' },
];

const linkCls = 'hover:text-white hover:underline underline-offset-4';

const Maybe = ({ href, external, children }: { href: string | null; external?: boolean; children: React.ReactNode }) =>
  href ? (
    <a href={href} className={linkCls} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
      {children}
    </a>
  ) : (
    <>{children}</>
  );

const FooterView = ({ contact }: { contact: ContactInfoData }) => (
  <footer className="bg-brand-900 text-white/80">
    <div className="wrap grid gap-x-10 gap-y-12 py-14 md:grid-cols-2 md:py-20 lg:grid-cols-[1.7fr_1fr_1fr]">
      <div className="md:col-span-2 lg:col-span-1">
        <LogoLight full />
        <address className="mt-8 not-italic">
          <p className="text-[22px] font-medium leading-snug tracking-[-0.01em] text-white md:text-[26px]">
            <Maybe href={telHref(contact.phone)}>{contact.phone}</Maybe>
            <br />
            <Maybe href={mailtoHref(contact.email)}>{contact.email}</Maybe>
          </p>
          <p className="mt-5 max-w-[44ch] text-[15px] leading-relaxed">{contact.address}</p>
          <p className="mt-2 text-[15px] leading-relaxed">Даваа–Баасан, 09:00–18:00</p>
          {contact.socialName && (
            <p className="mt-2 text-[15px] leading-relaxed">
              Facebook:{' '}
              <Maybe href={safeHttpUrl(contact.socialUrl)} external>
                {contact.socialName}
              </Maybe>
            </p>
          )}
        </address>
      </div>

      <FooterColumn title="Цэс">
        {SITE_LINKS.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className={linkCls}>
              {l.name}
            </Link>
          </li>
        ))}
      </FooterColumn>

      <FooterColumn title="Шилэн данс">
        {ACCOUNT_LINKS.map((l) => (
          <li key={l.href}>
            <a href={l.href} target="_blank" rel="noopener noreferrer" className={linkCls}>
              {l.name}
              <FiArrowUpRight size={15} aria-hidden="true" className="ml-1 inline text-white/50" />
            </a>
          </li>
        ))}
      </FooterColumn>
    </div>

    <div className="wrap">
      <p className="border-t border-white/15 py-6 text-[14px] text-white/70">
        © 2026 Эрүүл мэндийн даатгалын үндэсний зөвлөл
      </p>
    </div>
  </footer>
);

const FooterColumn = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div>
    <h2 className="text-[15px] font-semibold text-white">{title}</h2>
    <ul className="mt-4 space-y-3 text-[15px]">{children}</ul>
  </div>
);

export default FooterView;
