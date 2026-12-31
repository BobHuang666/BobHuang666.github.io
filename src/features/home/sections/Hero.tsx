/** 主城首屏：站主介绍与站内传送图。 */
import { Link } from 'react-router-dom';
import { ArrowRight, Github } from 'lucide-react';
import { uiText } from '@/data/uiText';
import { profile } from '@/data/profile';
import { TransferMap } from '../components/TransferMap';

export const Hero = () => (
  <section className="home-district" aria-labelledby="home-title">
    <div className="site-container home-hero">
      <div className="hero-copy">
        <Link to="/profile" className="hero-presence" aria-label={uiText.nav.profile}>
          <picture>
            <source srcSet="/static/img/avatar.webp" type="image/webp" />
            <img src={profile.avatar} alt="" width={40} height={40} />
          </picture>
          <span>{profile.location}<span className="hero-presence-separator" aria-hidden="true">·</span>{profile.education[0].major}</span>
        </Link>
        <h1 id="home-title" translate="no">
          {profile.name}
          <svg className="hero-signature" aria-hidden="true" viewBox="0 0 240 38" fill="currentColor">
            <path d="M1 31Q60 8 196 15Q79 15 3 35Z" />
            <path d="M206 1Q208 14 220 15Q208 17 206 29Q204 17 192 15Q204 14 206 1Z" />
            <circle cx="228" cy="8" r="2" />
          </svg>
        </h1>
        <p className="hero-intro">
          {uiText.home.intro}<br />{uiText.home.journalIntro}
        </p>
        <div className="hero-actions">
          <Link to="/projects/ink-ruler" className="site-button site-button-primary">{uiText.home.featuredProject} <ArrowRight size={17} /></Link>
          <Link to="/blog" className="site-button hero-secondary">{uiText.home.readBlog}</Link>
          <a className="hero-social" href={profile.github} aria-label="GitHub"><Github size={19} aria-hidden="true" /></a>
        </div>
      </div>
      <TransferMap />
    </div>
  </section>
);
