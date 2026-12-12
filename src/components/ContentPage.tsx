import { ReactNode } from "react";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import LatticeBackground from "@/components/LatticeBackground";
import { MAIN_CONTENT_ID } from "@/components/SkipLink";

interface ContentPageProps {
  children: ReactNode;
  mainClassName?: string;
  noLatticeBg?: boolean;
}

export default function ContentPage({
  children,
  mainClassName,
  noLatticeBg = false,
}: ContentPageProps) {
  return (
    <>
      {!noLatticeBg && <LatticeBackground />}
      <Navigation />
      <main id={MAIN_CONTENT_ID} className={`page-content${mainClassName ? ` ${mainClassName}` : ""}`}>
        {children}
      </main>
      <Footer />
    </>
  );
}
