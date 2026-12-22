'use client';

import { useState } from 'react';
import { FiPlay } from 'react-icons/fi';
import SectionHeading from './SectionHeading';
import { publicPath } from '@/utils/format';

export type VideoItem = {
  id: number;
  title: string;
  videoPath: string;
};

const VideoNewsClient = ({ videos }: { videos: VideoItem[] }) => {
  const [selected, setSelected] = useState<VideoItem | null>(videos[0] ?? null);

  if (!selected) return null;

  return (
    <section className="bg-brand-900 py-20 text-white md:py-28">
      <div className="wrap">
        <SectionHeading title="Видео" onDark />
        <div className="mt-8 grid gap-x-10 gap-y-8 lg:grid-cols-[1.75fr_1fr]">
          <figure>
            <video
              key={selected.id}
              controls
              preload="metadata"
              playsInline
              className="aspect-video w-full rounded-2xl bg-slate-950"
            >
              {/* The time fragment makes browsers show a first frame instead of black. */}
              <source src={`${publicPath(selected.videoPath)}#t=0.5`} type="video/mp4" />
            </video>
            <figcaption className="mt-5 text-[18px] font-medium leading-snug md:text-[22px]">
              {selected.title}
            </figcaption>
          </figure>

          {videos.length > 1 && (
            <ul className="max-h-[460px] space-y-1 overflow-y-auto lg:self-start">
              {videos.map((video) => {
                const active = selected.id === video.id;
                return (
                  <li key={video.id}>
                    <button
                      type="button"
                      onClick={() => setSelected(video)}
                      aria-pressed={active}
                      className={`flex w-full items-center gap-4 rounded-xl p-3 text-left text-[16px] leading-snug transition-colors ${
                        active ? 'bg-white/12 font-medium text-white' : 'text-white/80 hover:bg-white/8 hover:text-white'
                      }`}
                    >
                      <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                          active ? 'bg-leaf-500 text-brand-900' : 'bg-white/12 text-white'
                        }`}
                      >
                        <FiPlay size={16} aria-hidden="true" className="ml-0.5 fill-current" />
                      </span>
                      <span className="line-clamp-3">{video.title}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
};

export default VideoNewsClient;
