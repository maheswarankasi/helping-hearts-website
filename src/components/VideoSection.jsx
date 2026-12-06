import VideoEmbed from './VideoEmbed';
import ScrollReveal from './animations/ScrollReveal';
import { DEFAULT_HOME, extractYoutubeId } from '@/lib/cmsDefaults';

export default function VideoSection({ data }) {
  const video = { ...DEFAULT_HOME.video, ...(data || {}) };
  const youtubeId = extractYoutubeId(video.youtubeId) || DEFAULT_HOME.video.youtubeId;

  return (
    <section className="py-12 pb-24 bg-brand-cream relative">
      <div className="container mx-auto px-4 max-w-5xl text-center">
        <ScrollReveal variant="fade-up">
          <h2 className="font-heading text-4xl font-black text-gray-900 mb-4">
            {video.title}
          </h2>
          <p className="text-gray-500 mb-10 max-w-2xl mx-auto">
            {video.subtitle}
          </p>

          <div className="relative w-full overflow-hidden rounded-[2.5rem] shadow-2xl border-8 border-white bg-gray-900 aspect-video">
            <VideoEmbed
              youtubeId={youtubeId}
              title={video.title || 'Helping Hearts impact video'}
            />
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
