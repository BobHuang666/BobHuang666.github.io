import { uiText } from '@/data/uiText';
import { idols } from '@/data/fandom';
import { GroupHeading } from '@/shared/components/ui/GroupHeading';
import { SmartImage } from '@/shared/components/ui/SmartImage';

const albums = idols.flatMap(idol => idol.albums.map(album => ({ ...album, artist: idol.name })));
const artwork = (name: string) => `/img/fandom/wall/${name}.webp`;

export const IdolsTab = () => (
  <>
    <div className="idol-list">
      {idols.map(idol => (
        <article key={idol.photo} data-artist={idol.photo}>
          <div className="idol-photo">
            <SmartImage src={artwork(idol.photo)} alt="" fallbackTitle={idol.name} className="idol-image" />
          </div>
          <div className="idol-info">
            <h3>{idol.name}</h3>
            {idol.group && <p>{idol.group}</p>}
            {idol.date && <p>{idol.date}</p>}
            {idol.since && <p className="idol-since">{uiText.fandom.since(idol.since)}</p>}
          </div>
        </article>
      ))}
    </div>
    <section className="album-wall">
      <GroupHeading title="唱片墙" count={albums.length} unit="张" />
      <ul>
        {albums.map(album => (
          <li key={album.cover}>
            <SmartImage
              src={artwork(album.cover)}
              alt=""
              width={400}
              height={400}
              fallbackTitle={album.title}
              className="album-cover"
            />
            <h3>{album.title}</h3>
            <p>{album.artist}</p>
          </li>
        ))}
      </ul>
    </section>
  </>
);
