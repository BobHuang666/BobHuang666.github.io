/** 「周边收藏」Tab */
import { uiText } from '@/data/uiText';
import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Crown, Gift } from 'lucide-react';
import { SmartImage } from '@/shared/components/ui/SmartImage';
import { collections, type CollectionCategory } from '@/data/fandom';
import { useSearchParams } from 'react-router-dom';
import { categoryIcons, collectionCategoryMeta, rarityMeta } from '@/features/fandom/meta';
import { FilterChip, FandomEmptyState } from '@/features/fandom/components/primitives';

/** 周边收藏：按类别筛选 + 珍藏度光效 */
export const CollectionTab = () => {
  const [params, setParams] = useSearchParams();
  function setFilter(value: CollectionCategory | 'all') {
    const next = new URLSearchParams(params);
    if (value === 'all') next.delete('category');
    else next.set('category', value);
    setParams(next, { replace: true });
  }
  const categories = useMemo(
    () => Array.from(new Set(collections.map((c) => c.category))),
    [],
  );
  const filter = categories.find(category => category === params.get('category')) ?? 'all';
  const list = filter === 'all' ? collections : collections.filter((c) => c.category === filter);

  if (collections.length === 0) {
    return <FandomEmptyState icon={Gift} text={uiText.fandom.emptyCollections} />;
  }

  return (
    <div>
      {/* 类别筛选 */}
      <div className="flex flex-wrap gap-2 mb-6">
        <FilterChip active={filter === 'all'} onClick={() => setFilter('all')}>
          {uiText.common.all} <span className="font-semibold">{collections.length}</span>
        </FilterChip>
        {categories.map((cat) => (
          <FilterChip key={cat} active={filter === cat} onClick={() => setFilter(cat)}>
            {collectionCategoryMeta[cat]}{' '}
            <span className="font-semibold">{collections.filter((c) => c.category === cat).length}</span>
          </FilterChip>
        ))}
      </div>

      <div className="collectibles">
        {list.map((c, idx) => {
          const rarity = rarityMeta[c.rarity];
          const Icon = categoryIcons[c.category];
          return (
            <motion.div
              key={c.id}
              layout
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, delay: idx * 0.04 }}
              className="collection-piece"
            >
              <div className="collection-art">
                {c.productImage ? (
                  <SmartImage src={c.productImage} alt={c.name + '产品示意图'} autoModernFormats={false}
                    width={640} height={640} className="collection-photo" />
                ) : <Icon size={36} aria-hidden="true" />}
              </div>
              <div className="collection-label">
                <span className="collection-stamp">
                  {c.rarity === 'legend' && <Crown size={15} aria-hidden="true" />}
                  {rarity.label}
                </span>
                <h3 className="font-semibold">{c.name}</h3>
                <div className="flex flex-wrap items-center justify-between gap-1 mt-1">
                  <span className="text-sm text-[var(--topic-detail)] truncate">{c.idol}</span>
                  {c.date && <span className="text-sm text-slate-400 dark:text-slate-500">{c.date}</span>}
                </div>
                {c.note && (
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5 leading-snug">{c.note}</p>
                )}
                {c.productImage && <small>产品示意图</small>}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
