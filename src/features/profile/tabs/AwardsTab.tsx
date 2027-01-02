import { useEffect, useRef, useState } from 'react';
import { GroupHeading } from '@/shared/components/ui/GroupHeading';
import { Award as AwardMedal, Code2, GraduationCap, Trophy, Star } from 'lucide-react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { awards } from '@/data/awards';
import { compareAwardDateDesc, formatAwardDate } from '@/utils/awardDate';
import { AWARD_LEVELS, type Award } from '@/types';
import { useTargetFocus } from '@/hooks/useTargetFocus';
import { Chip } from '@/shared/components/ui/Chip';

const views = [
  ['timeline', '按时间'],
  ['card', '按级别'],
  ['category', '按类别'],
] as const;
const sorted = [...awards].sort(compareAwardDateDesc);

function AwardRow({ item, focused }: { item: Award; focused: boolean }) {
  const Icon =
    { 程序设计: Code2, 学科竞赛: Trophy, 奖学金: GraduationCap, 荣誉称号: Star, 其他: AwardMedal }[
      item.category
    ] ?? AwardMedal;
  const { state } = useLocation();
  const date = formatAwardDate(item.year, item.month, item.day);
  const previous = new URLSearchParams(state?.travelSearch);
  const tripSearch = previous.get('trip') === item.tripId ? previous.toString() : 'trip=' + item.tripId;
  return (
    <article id={'award-' + item.id} tabIndex={-1} data-highlight={focused} data-kind={item.category} className="award-line">
      <div className="award-kind">
        <Icon aria-hidden="true" size={18} />
        <span>{item.category}</span>
      </div>
      <div className="award-copy">
        <h3>{item.title}</h3>
        <p className="award-meta">
          <time dateTime={date.replaceAll('.', '-')}>{date}</time>
          <span>{item.organization}{item.rank && ' · ' + item.rank}</span>
        </p>
        {item.description && <p className="award-description">{item.description}</p>}
        {item.experienceId && (
          <Link className="site-text-link" to={'/profile?tab=experience&role=' + item.experienceId}>
            程序设计竞赛社社长经历 →
          </Link>
        )}
        {item.projectId && (
          <Link className="site-text-link" to={'/projects/' + item.projectId}>
            iGEM Wiki 项目复盘 →
          </Link>
        )}
        {item.tripId && (
          <Link className="site-text-link" to={'/travel?' + tripSearch}>
            南京站参赛路线 →
          </Link>
        )}
        {item.link && (
          <a className="site-text-link" href={item.link} target="_blank" rel="noopener noreferrer">
            查看公众号推文 →
          </a>
        )}
      </div>
      <span className="tag-chip" data-level={item.level}>
        {item.level}
      </span>
    </article>
  );
}

export function AwardsTab() {
  const [params, setParams] = useSearchParams();
  const view = views.find(([key]) => key === params.get('view'))?.[0] ?? 'timeline';
  const target = awards.find((item) => item.id === params.get('award'));
  const query = params.get('q') ?? '';
  const [draft, setDraft] = useState(query);
  const composing = useRef(false);
  useEffect(() => {
    if (!composing.current) setDraft(query);
  }, [query]);
  const needle = query.trim().toLowerCase();
  const matches = sorted.filter((item) =>
    [item.title, item.organization, item.level, item.category, item.year, item.description].some((value) =>
      value?.toLowerCase().includes(needle),
    ),
  );
  const focused = target && matches.includes(target) ? target : null;
  useTargetFocus(focused ? 'award-' + focused.id : null);

  function update(key: string, value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    next.delete('award');
    setParams(next, { replace: true });
  }

  const groups = new Map<string, Award[]>();
  if (view === 'card') for (const level of AWARD_LEVELS) groups.set(level, []);
  for (const item of matches) {
    const group = view === 'category' ? item.category : view === 'card' ? item.level : item.year;
    if (!groups.has(group)) groups.set(group, []);
    groups.get(group)?.push(item);
  }

  return (
    <section>
      <h2 className="sr-only">获奖记录</h2>
      <div className="awards-tools">
        <input
          type="search"
          name="q"
          autoComplete="off"
          aria-label="搜索获奖记录"
          placeholder="名称、主办方或年份"
          value={draft}
          onChange={(e) => {
            setDraft(e.target.value);
            if (!composing.current) update('q', e.target.value);
          }}
          onCompositionStart={() => {
            composing.current = true;
          }}
          onCompositionEnd={(e) => {
            composing.current = false;
            update('q', e.currentTarget.value);
          }}
        />
        <span role="status">{matches.length} 项荣誉</span>
        <div className="flex gap-1 flex-wrap">
          {views.map(([key, title]) => (
            <Chip key={key} active={view === key} onClick={() => update('view', key)}>
              {title}
            </Chip>
          ))}
        </div>
      </div>
      {(query || target) && (
        <button
          className="site-text-link min-h-11"
          onClick={() => {
            setDraft('');
            update('q', '');
          }}
        >
          {query ? '清除搜索' : '取消高亮'}
        </button>
      )}
      {!matches.length && <p>没找到获奖记录。试试搜「ICPC」或「南京」。</p>}
      {[...groups].map(
        ([name, list]) =>
          list.length > 0 && (
            <section key={name} className="award-group">
              <GroupHeading title={name} count={list.length} unit="项" />
              <div className="award-list">
                {list.map((item) => (
                  <AwardRow key={item.id} item={item} focused={item === focused} />
                ))}
              </div>
            </section>
          ),
      )}
    </section>
  );
}
