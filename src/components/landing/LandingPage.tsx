"use client";

import { useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { CalendarDays, Compass, MapPin, UsersRound } from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { RouteShader } from "./RouteShader";
import styles from "./landing.module.css";

const ease = [0.22, 1, 0.36, 1] as const;
const steps = [
  { title: "Find your route", text: "See available rides on the map by pickup and destination.", icon: Compass },
  { title: "Reserve a seat", text: "Compare departure times, fares, and available seats.", icon: CalendarDays },
  { title: "Share your ride", text: "Post your route and available seats as a driver.", icon: UsersRound },
];

function waitForWorkspace(navigate: () => void) {
  return new Promise<void>((resolve) => {
    const observer = new MutationObserver(() => {
      if (document.querySelector("[data-trip-workspace]")) finish();
    });
    const timer = window.setTimeout(finish, 1700);
    function finish() {
      observer.disconnect();
      window.clearTimeout(timer);
      resolve();
    }
    observer.observe(document.body, { childList: true, subtree: true });
    navigate();
  });
}

export function LandingPage() {
  const router = useRouter();
  const reducedMotion = useReducedMotion();
  const navigationPending = useRef(false);
  const hero = useRef<HTMLElement>(null);
  const [opening, setOpening] = useState(false);
  const { scrollYProgress } = useScroll({ target: hero, offset: ["start start", "end start"] });
  const photoY = useTransform(scrollYProgress, [0, 1], ["0%", "12%"]);

  function appLink(label: string, className: string) {
    return (
      <Link href="/rides" className={className}
        onNavigate={(event) => {
          if (reducedMotion) return;
          event.preventDefault();
          if (navigationPending.current) return;
          navigationPending.current = true;
          if (!document.startViewTransition) {
            setOpening(true);
            return;
          }
          const root = document.documentElement;
          root.dataset.solrideTransition = "workspace";
          const transition = document.startViewTransition(() => waitForWorkspace(() => router.push("/rides")));
          const cleanup = () => {
            delete root.dataset.solrideTransition;
            navigationPending.current = false;
          };
          void transition.finished.then(cleanup, cleanup);
        }}>
        {label}
      </Link>
    );
  }

  return (
    <div className={styles.page}>
      <a href="#main-content" className={styles.skip}>Skip to content</a>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Link href="/" aria-label="SolRide home" className={styles.brand}><Logo /></Link>
          <nav aria-label="Main navigation" className={styles.desktopLinks}>
            <a href="#how-it-works">How it works</a>
            <a href="#share-a-ride">Share a ride</a>
          </nav>
          {appLink("Open the app", styles.headerAction)}
        </div>
      </header>

      <main id="main-content" tabIndex={-1}>
        <section ref={hero} className={styles.hero} aria-labelledby="hero-title">
          <RouteShader />
          <div className={styles.heroInner}>
            <div className={styles.heroCopy}>
              <h1 id="hero-title">
                <span className={styles.titleLine}><Intro>Same direction.</Intro></span>
                <span className={styles.titleLine}><Intro delay={0.09}><em>Together.</em></Intro></span>
              </h1>
              <Intro delay={0.16} block>
                <p>Find passengers and drivers heading your way. Reserve a seat or share a ride of your own.</p>
                <div className={styles.ctas}>
                  {appLink("Find a ride", styles.primary)}
                  <a className={styles.secondary} href="#how-it-works">How it works</a>
                </div>
              </Intro>
            </div>

            <motion.div className={styles.heroVisual}
              initial={{ clipPath: "inset(8% 7% 8% 0% round 8px)", opacity: 0.75 }}
              animate={{ clipPath: "inset(0% 0% 0% 0% round 8px)", opacity: 1 }}
              transition={{ duration: reducedMotion ? 0 : 1.15, ease }}>
              <div className={styles.heroImage}>
                <motion.div className={styles.photo} style={{ y: photoY }}>
                  <Image src="/images/solride-bosphorus-road.webp"
                    sizes="(max-width: 760px) calc(100vw - 32px), 58vw"
                    alt="A winding road through the forest along the Bosphorus" fill preload />
                </motion.div>
              </div>
            </motion.div>
          </div>
        </section>

        <section id="how-it-works" className={styles.how} aria-labelledby="steps-title">
          <Reveal><h2 id="steps-title">How rides work</h2></Reveal>
          <ol className={styles.steps}>
            {steps.map(({ title, text, icon: Icon }, index) => (
              <li className={styles.step} key={title}>
                <Reveal delay={index * 0.1}>
                  <span className={styles.stepIcon}><Icon size={24} aria-hidden strokeWidth={1.6} /></span>
                  <h3>{title}</h3><p>{text}</p>
                </Reveal>
              </li>
            ))}
          </ol>
        </section>

        <section id="share-a-ride" className={styles.finish} aria-labelledby="finish-title">
          <div className={styles.finishPanel}>
            <Reveal className={styles.finishCopy}>
              <h2 id="finish-title">Where are you headed?</h2>
              <p>Browse rides as a passenger or post your route as a driver.</p>
              {appLink("Open SolRide", styles.primary)}
            </Reveal>
            <Reveal className={styles.example} delay={0.1}>
              <span className={styles.exampleLabel}>Example route</span>
              <ol className={styles.stops}>
                <li><span aria-hidden /><strong>Canakkale Ferry Pier</strong></li>
                <li><span aria-hidden /><strong>Assos Ancient Harbor</strong></li>
              </ol>
              <span className={styles.distance}><MapPin size={17} aria-hidden /> 86 km</span>
            </Reveal>
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <Link href="/" aria-label="SolRide home" className={styles.brand}><Logo /></Link>
        <span>Demo on Solana Devnet</span>
      </footer>

      {opening && (
        <motion.div className={styles.routeTransition} aria-hidden
          initial={{ clipPath: "inset(100% 0% 0% 0%)" }} animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
          transition={{ duration: 0.38, ease }} onAnimationComplete={() => router.push("/rides")}>
          <Logo iconOnly />
        </motion.div>
      )}
    </div>
  );
}

function Intro({ children, delay = 0, block = false }: { children: ReactNode; delay?: number; block?: boolean }) {
  const Element = block ? "div" : "span";
  return <Element className={styles.intro} style={{ animationDelay: delay + "s" }}>{children}</Element>;
}

function Reveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const reducedMotion = useReducedMotion();
  return (
    <motion.div className={className} initial={{ opacity: 0.6, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.22 }}
      transition={{ duration: reducedMotion ? 0 : 0.72, delay: reducedMotion ? 0 : delay, ease }}>
      {children}
    </motion.div>
  );
}
