import { uiText } from '@/data/uiText';
import { idols } from '@/data/fandom';
import Avatar from '@/shared/components/ui/Avatar';

export const IdolsTab = () => (
  <div className="idol-list">
    {idols.map(idol => <article key={idol.name}>
      <Avatar size="sm" src={idol.avatar || ''} name={idol.name} />
      <div><h3>{idol.name}</h3>
        {idol.group && <p>{idol.group}</p>}
        {idol.date && <p>{idol.date}</p>}
        {idol.since && <p>{uiText.fandom.since(idol.since)}</p>}
      </div>
    </article>)}
  </div>
);
