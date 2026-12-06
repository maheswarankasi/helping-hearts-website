import VideoEmbed from './VideoEmbed';
import ScrollReveal from './animations/ScrollReveal';
import { DEFAULT_HOME, extractYoutubeId } from '@/lib/cmsDefaults';

export default function VideoSection({ data }) {
  const video = { ...DEFAULT_HOME.video, ...(data || {}) };
  const rawYoutube =
    data && 'youtubeId' in data ? data.youtubeId : DEFAULT_HOME.video.youtubeId;
  const youtubeId = extractYoutubeId(rawYoutube);

  // If the admin explicitly cleared the video URL/ID, hide the section cleanly.
  if (!youtubeId) return null;

  return (
    <section className="py-12 pb-24 bg-brand-cream dark:bg-[#081021] relative transition-colors">
      <div className="container mx-auto px-4 max-w-5xl text-center">
        <ScrollReveal variant="fade-up">
          {video.title && (
            <h2 className="font-heading text-4xl font-black text-gray-900 dark:text-white mb-4">
              {video.title}
            </h2>
          )}
          {video.subtitle && (
            <p className="text-gray-500 dark:text-slate-400 mb-10 max-w-2xl mx-auto">
              {video.subtitle}
            </p>
          )}

          <div className="relative w-full overflow-hidden rounded-[2.5rem] shadow-2xl border-8 border-white dark:border-[#1a2b4d] bg-gray-900 aspect-video">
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
