import Image from 'next/image';
import { FiArrowUpRight } from 'react-icons/fi';
import SectionHeading from './SectionHeading';

const orgs = [
  {
    href: 'https://emduz.gov.mn/',
    img: '/images/logo_2.png',
    role: 'Удирдах байгууллага',
    name: 'Эрүүл мэндийн даатгалын үндэсний зөвлөл',
    desc: 'Эрүүл мэндийн даатгалын тогтолцоог удирдан зохицуулж, бодлого боловсруулах чиг үүрэг бүхий үндэсний зөвлөл.',
  },
  {
    href: 'https://moh.gov.mn/',
    img: '/images/yam_logo.png',
    role: 'Харьяа яам',
    name: 'Эрүүл мэндийн яам',
    desc: 'Монгол улсын эрүүл мэндийн салбарын бодлого, хяналт, зохицуулалтыг хариуцан ажилладаг төрийн захиргааны байгууллага.',
  },
  {
    href: 'https://emd.gov.mn/',
    img: '/images/002.jpg',
    role: 'Харьяа газар',
    name: 'Эрүүл мэндийн даатгалын ерөнхий газар',
    desc: 'Эрүүл мэндийн даатгалын үйлчилгээг хэрэгжүүлэх, санхүүжүүлэх, хяналт тавих чиг үүрэг бүхий байгууллага.',
  },
];

const OrgStructure = () => (
  <section className="bg-slate-50 py-20 md:py-28">
    <div className="wrap">
      <SectionHeading title="Байгууллагын тогтолцоо" />
      <ul className="mt-8 grid gap-5 md:grid-cols-3">
        {orgs.map((org) => (
          <li key={org.href}>
            <a
              href={org.href}
              target="_blank"
              rel="noopener noreferrer"
              className="card-link group flex h-full flex-col p-6 md:p-8"
            >
              <span className="relative block h-14 w-full">
                <Image src={org.img} alt="" fill sizes="200px" className="object-contain object-left" />
              </span>
              <span className="badge mt-7 self-start bg-tide-100 text-tide-700">{org.role}</span>
              <h3 className="mt-3 text-[19px] font-semibold leading-snug tracking-[-0.01em] text-slate-900">
                {org.name}
              </h3>
              <p className="mt-3 text-[15px] leading-relaxed text-slate-600">{org.desc}</p>
              <span className="link mt-auto pt-6 group-hover:underline group-hover:underline-offset-4">
                {new URL(org.href).host}
                <FiArrowUpRight size={16} aria-hidden="true" />
              </span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  </section>
);

export default OrgStructure;
