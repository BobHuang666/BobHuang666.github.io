import { ArrowUpRight, Globe2 } from 'lucide-react';
import type { FriendLink } from '@/data/friends';

function CardIllustration({ motif }: Pick<FriendLink, 'motif'>) {
  if (!motif) return null;
  return (
    <svg aria-hidden="true" className="friend-art" viewBox="0 0 168 108" fill="none"
      stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round">
      {motif === 'columns' ? (
        <>
          <circle cx="114" cy="46" r="40" fill="currentColor" fillOpacity=".16" strokeDasharray="1 4" />
          <path d="M14 96h146M23 91h129M33 86h110M38 81h99M33 33l55-23 55 23ZM46 29l42-15 42 15M37 37h102v5H37Z" />
          {[48, 68, 88, 108, 128].map(x => (
            <path key={x} transform={`translate(${x} 42)`} d="M-6 0v4H6V0M-3 4l-1 30h8L3 4M-6 39v-5H6v5M0 8v22" />
          ))}
          <path d="M15 72V56q-11 15 0 15 11 0 0-15M155 75V53q-12 19 0 19 12 0 0-19M20 78h8M148 82h12" />
        </>
      ) : (
        <>
          <path d="M75 12a27 27 0 1 0 34 32A31 31 0 0 1 75 12Z" fill="currentColor" fillOpacity=".21" />
          <path d="M9 87Q46 42 81 68T163 72M23 89Q54 60 83 78T161 84M41 96Q80 87 96 94T161 96M94 75q34-40 68-17M102 80q33-28 60-15" />
          <path d="M130 10q1 11 10 12-9 1-10 12-1-11-10-12 9-1 10-12ZM36 24q1 8 7 9-6 1-7 9-1-8-7-9 6-1 7-9Z" />
          <circle cx="107" cy="21" r="2" /><circle cx="54" cy="13" r="1" /><circle cx="151" cy="41" r="1" />
        </>
      )}
    </svg>
  );
}

export function FriendCard({ friend }: { friend: FriendLink }) {
  return (
    <a href={friend.url} target="_blank" rel="noopener noreferrer" className="friend-card" data-motif={friend.motif}>
      <CardIllustration motif={friend.motif} />
      <span className="friend-name">
        <span className="friend-avatar" aria-hidden="true">
          {friend.avatar ? <img src={friend.avatar} alt="" width={48} height={48} loading="lazy" /> : friend.name.charAt(0)}
        </span>
        {friend.name}
      </span>
      <span className="friend-description">{friend.description}</span>
      <span className="friend-host">
        <Globe2 size={15} aria-hidden="true" />{new URL(friend.url).hostname}
        <ArrowUpRight className="friend-arrow" size={19} aria-hidden="true" />
      </span>
    </a>
  );
}
