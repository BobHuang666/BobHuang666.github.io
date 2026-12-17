/** 首页传送图：可预览并直接打开四个站内区域。 */
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Fingerprint, Layers3, MapPin, Radar } from 'lucide-react';
import { uiText } from '@/data/uiText';
import { SecretBeacon } from './SecretBeacon';

const destinations = [
  { id: 'journal', path: '/blog', icon: BookOpen, title: uiText.nav.blog, description: uiText.home.destinations.journal },
  { id: 'projects', path: '/?section=projects', icon: Layers3, title: uiText.nav.projects, description: uiText.home.destinations.projects },
  { id: 'profile', path: '/profile', icon: Fingerprint, title: uiText.nav.profile, description: uiText.home.destinations.profile },
  { id: 'travel', path: '/travel', icon: MapPin, title: uiText.nav.travel, description: uiText.home.destinations.travel },
] as const;

export function TransferMap() {
  const [index, setIndex] = useState(0);
  const [hasPreview, setHasPreview] = useState(false);
  const destination = destinations[index];
  function preview(nextIndex: number) {
    setHasPreview(true);
    setIndex(nextIndex);
  }

  return (
    <nav className="transfer-map" aria-label={uiText.home.mapTitle}>
      <div className="map-stage" data-destination={destination.id}>
        <img className="map-art" src="/static/img/transfer-station.webp" width={960} height={640} fetchPriority="high" alt="" />
        <p className="map-title"><Radar size={16} aria-hidden="true" />{uiText.home.mapTitle}</p>
        <div className="map-reticle" aria-hidden="true" />
        {hasPreview && <span key={destination.id} className="map-signal" aria-hidden="true" />}
        <SecretBeacon />
        <div className="map-destinations">
          {destinations.map(({ id, path, icon: Icon, title }, i) => (
            <Link
              to={path}
              className="map-destination"
              data-station={id}
              data-highlight={index === i}
              key={id}
              onFocus={() => preview(i)}
              onPointerEnter={() => preview(i)}
            >
              <Icon size={17} aria-hidden="true" />
              <span>{title}</span>
            </Link>
          ))}
        </div>
      </div>
      <div className="map-legend">
        <span className="map-indicator" aria-hidden="true" />
        <span className="map-selected" key={destination.id}>{destination.title}</span>
        <span className="map-description">{destination.description}</span>
      </div>
    </nav>
  );
}
