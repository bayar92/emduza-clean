import Link from 'next/link';
import { FiArrowRight } from 'react-icons/fi';
import KnotMark from './KnotMark';

/** Closing invitation of the home page. */
export default function FeedbackBanner() {
  return (
    <section className="wrap py-16 md:py-24">
      <div className="surface-deep surface-bright relative overflow-hidden rounded-[28px] px-6 py-12 md:px-14 md:py-16">
        <KnotMark
          tone="current"
          className="pointer-events-none absolute -bottom-40 -right-24 w-[380px] opacity-15 md:-right-10 md:w-[460px]"
        />
        <div className="relative max-w-[560px]">
          <h2 className="text-[28px] font-semibold leading-[1.14] tracking-[-0.02em] md:text-[40px]">
            Санал хүсэлтээ бидэнд илгээгээрэй
          </h2>
          <p className="mt-4 text-[17px] leading-relaxed text-white/90">
            Таны санал тусламж, үйлчилгээг сайжруулахад тусална.
          </p>
          <Link href="/sanal-khuselt" className="btn-light mt-8">
            Санал илгээх <FiArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
