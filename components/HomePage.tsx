import Link from 'next/link';

import FeaturedNews from './FeaturedNews';
import FeedbackBanner from './FeedbackBanner';
import HomeDirectory from './HomeDirectory';
import KnotMark from './KnotMark';
import MembersSection from './MembersSection';
import OrgStructure from './OrgStructure';
import RecentDocuments from './RecentDocuments';
import VideoNews from './VideoNews';

// Every section brings its own background and vertical padding, so one that
// has nothing to show (and renders null) leaves no empty band behind.
const HomePage = () => (
  <div className="overflow-x-clip">
    <section className="surface-deep surface-bright relative overflow-hidden">
      <KnotMark
        draw
        tone="current"
        className="pointer-events-none absolute -right-24 -top-36 w-[330px] opacity-10 sm:-right-52 sm:-top-10 sm:w-[480px] sm:opacity-90 md:-right-44 lg:-right-10 lg:w-[540px] xl:right-[max(0px,calc(50%-660px))] xl:w-[600px]"
      />
      <div className="wrap relative">
        <div className="pb-32 pt-24 sm:max-w-[430px] sm:pt-20 md:max-w-[500px] md:pb-40 md:pt-24 lg:max-w-[600px] xl:max-w-[680px] xl:pb-44">
          <h1 className="text-[40px] font-semibold leading-[1.06] tracking-[-0.025em] md:text-[52px] xl:text-[68px]">
            Эрүүл мэндийн даатгалын үндэсний зөвлөл
          </h1>
          <p className="mt-6 max-w-[42ch] text-[17px] leading-relaxed text-white/90 sm:max-w-[320px] md:max-w-[380px] xl:max-w-[42ch] xl:text-[20px]">
            Монгол улсын иргэн бүрийн эрүүл мэндийн төлөөх чанартай, хүртээмжтэй
            тогтолцоо.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link href="/erkhzui" className="btn-light">
              Тогтоол, шийдвэр үзэх
            </Link>
            <Link href="/sanal-khuselt" className="btn-clear">
              Санал хүсэлт илгээх
            </Link>
          </div>
        </div>
      </div>
    </section>

    <HomeDirectory />
    <FeaturedNews />
    <RecentDocuments />
    <VideoNews />
    <MembersSection />
    <OrgStructure />
    <FeedbackBanner />
  </div>
);

export default HomePage;
