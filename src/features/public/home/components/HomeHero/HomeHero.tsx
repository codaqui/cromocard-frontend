import { ButtonLink } from '@/components/ButtonLink/ButtonLink';
import { paths } from '@/routes/paths';

import { homeLabels } from '../../home.labels';
import styles from './HomeHero.module.css';

const { hero } = homeLabels;

export function HomeHero() {
  return (
    <section className={styles.hero} aria-labelledby="home-hero-title">
      <p className={styles.eyebrow}>{hero.eyebrow}</p>
      <h1 id="home-hero-title" className={styles.title}>
        {hero.title}
      </h1>
      <p className={styles.description}>{hero.description}</p>
      <div className={styles.actions}>
        <ButtonLink to={paths.register}>{hero.register}</ButtonLink>
        <ButtonLink to={paths.marketplace} variant="secondary">
          {hero.explore}
        </ButtonLink>
      </div>
    </section>
  );
}
