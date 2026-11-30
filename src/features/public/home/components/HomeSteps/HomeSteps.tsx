import { homeLabels } from '../../home.labels';
import styles from './HomeSteps.module.css';

export function HomeSteps() {
  return (
    <ol className={styles.steps} aria-label="Como comprar">
      {homeLabels.steps.map((step, index) => (
        <li key={step.title} className={styles.step}>
          <span className={styles.number}>{index + 1}</span>
          <h2 className={styles.title}>{step.title}</h2>
          <p className={styles.text}>{step.text}</p>
        </li>
      ))}
    </ol>
  );
}
