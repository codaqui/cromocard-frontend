import { Link } from 'react-router';

import { footerLinks } from '../siteMenu';
import styles from './SiteFooter.module.css';

export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <p className={styles.copyright}>© 2026 CromoCard</p>
      <nav className={styles.links} aria-label="Rodapé">
        {footerLinks.map((link) => (
          <Link key={link.to} to={link.to} className={styles.link}>
            {link.label}
          </Link>
        ))}
      </nav>
    </footer>
  );
}
