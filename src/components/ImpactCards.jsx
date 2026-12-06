import { DEFAULT_HOME } from '@/lib/cmsDefaults';
import { getAdaptiveCardGridClass } from '@/lib/layoutUtils';
import { ScrollStagger, ScrollStaggerItem } from './animations/ScrollStagger';

const toneStyles = {
  blue: 'bg-brand-softblue text-brand-blue group-hover:bg-brand-blue group-hover:text-white dark:bg-blue-500/15 dark:text-blue-300 dark:group-hover:bg-blue-600 dark:group-hover:text-white',
  red: 'bg-red-50 text-brand-red group-hover:bg-brand-red group-hover:text-white dark:bg-red-500/15 dark:text-rose-400 dark:group-hover:bg-brand-red dark:group-hover:text-white',
};

export default function ImpactCards({ cards }) {
  const raw = Array.isArray(cards) ? cards : DEFAULT_HOME.impactCards;
  const list = raw.filter(
    (card) => card && (card.title?.trim() || card.description?.trim())
  );
  if (list.length === 0) return null;

  const gridClass = getAdaptiveCardGridClass(list.length, { maxCols: 4 });

  return (
    <section className="pb-20 relative z-20">
      <div className="container mx-auto px-4 max-w-7xl">
        <ScrollStagger
          className={`${gridClass} gap-8 relative -mt-10 lg:-mt-20`}
        >
          {list.map((card, idx) => (
            <ScrollStaggerItem
              key={card.id || card.title || idx}
              className="bg-white dark:bg-[#0f1c36] p-8 rounded-[2rem] shadow-xl shadow-gray-200/50 dark:shadow-black/40 hover:-translate-y-3 transition-all duration-300 border border-gray-100 dark:border-slate-800 group"
            >
              <div
                className={`w-16 h-16 rounded-2xl flex items-center justify-center text-3xl mb-6 group-hover:scale-110 transition-all duration-300 ${
                  toneStyles[card.tone] || toneStyles.blue
                }`}
              >
                <i className={card.icon || 'fa-solid fa-heart'}></i>
              </div>
              {card.title && (
                <h3 className="font-heading text-2xl font-bold text-gray-900 dark:text-white mb-3">
                  {card.title}
                </h3>
              )}
              {card.description && (
                <p className="text-gray-600 dark:text-slate-300 mb-4">
                  {card.description}
                </p>
              )}
            </ScrollStaggerItem>
          ))}
        </ScrollStagger>
      </div>
    </section>
  );
}
