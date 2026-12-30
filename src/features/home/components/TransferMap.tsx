import { Link } from 'react-router-dom';
import { ArrowUpRight, Orbit } from 'lucide-react';
import { SecretBeacon } from './SecretBeacon';

export function TransferMap() {
  return <div className="transfer-map">
    <Link to="/travel?trip=trip-nanjing-2026" className="portal-link">
      <img src="/static/img/transfer-station.webp" width={960} height={640} fetchPriority="high" alt="" />
      <span className="portal-label"><Orbit size={16} /> 主城传送门</span>
      <span className="portal-ticket"><strong>南京</strong>ICPC 参赛路线 <ArrowUpRight size={17} /></span>
    </Link>
    <SecretBeacon />
  </div>;
}
