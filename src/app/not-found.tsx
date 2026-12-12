import Link from "next/link";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import SmartRedirect from "@/components/SmartRedirect";
import { MAIN_CONTENT_ID } from "@/components/SkipLink";
import styles from "./not-found.module.css";

export default function NotFound() {
  return (
    <>
      <SmartRedirect />
      <Navigation />
      <main id={MAIN_CONTENT_ID} className={styles.main}>
        <section className={styles.content}>
          <span className={styles.code}>404</span>
          <h1 className={styles.title}>Page not found</h1>
          <p className={styles.description}>
            The page you&apos;re looking for doesn&apos;t exist or has moved.
          </p>
          <div className="btn-group">
            <Link href="/" className="btn btn-primary">
              <span>Back to Home</span>
            </Link>
            <Link href="/vision" className="btn btn-secondary">
              <span>Explore Convex</span>
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
