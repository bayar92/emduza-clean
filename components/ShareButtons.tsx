'use client';

import { FaFacebook } from 'react-icons/fa';
import { FaXTwitter } from 'react-icons/fa6';

interface Props {
  title: string;
}

export default function ShareButtons({ title }: Props) {
  const share = (platform: 'facebook' | 'x') => {
    const url = encodeURIComponent(window.location.href);
    const text = encodeURIComponent(title);

    const links = {
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${url}`,
      x: `https://twitter.com/intent/tweet?url=${url}&text=${text}`,
    };

    window.open(links[platform], '_blank', 'width=600,height=480,noopener,noreferrer');
  };

  return (
    <div className="-mr-2 flex items-center">
      <span className="mr-1 text-[15px] text-slate-500">Хуваалцах</span>
      <button type="button" onClick={() => share('facebook')} aria-label="Facebook-т хуваалцах" className="btn-icon">
        <FaFacebook size={18} />
      </button>
      <button type="button" onClick={() => share('x')} aria-label="X-т хуваалцах" className="btn-icon">
        <FaXTwitter size={17} />
      </button>
    </div>
  );
}
