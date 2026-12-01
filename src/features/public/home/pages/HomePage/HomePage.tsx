import { HomeHero } from '../../components/HomeHero/HomeHero';
import { HomeSteps } from '../../components/HomeSteps/HomeSteps';
import { MostWantedSection } from '../../components/MostWantedSection/MostWantedSection';
import { RecentListingsSection } from '../../components/RecentListingsSection/RecentListingsSection';
import styles from './HomePage.module.css';

export function HomePage() {
  return (
    <div className={styles.page}>
      <HomeHero />
      <HomeSteps />
      <MostWantedSection />
      <RecentListingsSection />
    </div>
  );
}
