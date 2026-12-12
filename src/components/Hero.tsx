import Link from 'next/link';
import HexGridBackground from './HexGridBackground';
import HexGridMobile from './HexGridMobile';
import styles from './Hero.module.css';

export default function Hero() {
  return (
    <div className={styles.heroOuter}>
      <section className={styles.hero}>
        <div className={styles.grid}>
          <div className={styles.copyCol}>
            <h1 className={styles.title}>
              <span className={styles.accent}>Engine</span> for the
              <br />
              agentic economy
            </h1>

            <p className={styles.subtitle}>
              The open network for data and value exchange in an agentic world.
            </p>

            <div className={styles.ctaGroup}>
              <Link href="/developers" className={`${styles.cta} ${styles.ctaPrimary}`}>
                Start building
              </Link>
              <Link href="/sandbox" className={`${styles.cta} ${styles.ctaSandbox}`}>
                Sandbox
              </Link>
              <Link href="/vision" className={`${styles.cta} ${styles.ctaSecondary}`}>
                Vision
              </Link>
            </div>
          </div>

          <div className={styles.latticeStage}>
            <div className={styles.desktopLattice}>
              <HexGridBackground />
            </div>
            <div className={styles.mobileLattice}>
              <HexGridMobile />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
