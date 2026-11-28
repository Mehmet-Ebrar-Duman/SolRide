"use client";

import { useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MotionConfig, motion, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowRight, ArrowUpRight, CarFront, Compass, MapPin, Route, UsersRound } from "lucide-react";
import { RouteLight } from "@/components/map/RouteLight";
import { Logo } from "@/components/ui/logo";
import styles from "./landing.module.css";

const ease = [0.22, 1, 0.36, 1] as const;
const steps = [
  { title: "Rotanı bul", text: "Nereden nereye gideceğini ara. Aynı yöne giden sürücüleri ve yolcuları haritada gör.", icon: Compass },
  { title: "Yerini ayır", text: "Saati ve ücreti incele, uygun yolculuğu seç ve koltuk ayır.", icon: MapPin },
  { title: "Yolunu paylaş", text: "Sürücü olarak rotanı ve müsait koltuklarını yayınla. Aynı yöne giden yolcular sana katılsın.", icon: UsersRound },
];

export function LandingPage() {
  const router = useRouter();
  const reducedMotion = useReducedMotion();
  const [opening, setOpening] = useState(false);

  function appLink(label: string, className: string) {
    return (
      <Link href="/yolculuk" className={className}
        onNavigate={(event) => {
          if (reducedMotion) return;
          event.preventDefault();
          setOpening(true);
        }}>
        {label} <ArrowUpRight size={18} aria-hidden />
      </Link>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className={styles.page}>
        <a href="#ana-icerik" className={styles.skip}>İçeriğe geç</a>
        <header className={styles.header}>
          <div className={styles.headerInner}>
            <Link href="/" aria-label="SolRide ana sayfa" className={styles.brand}>
              <Logo />
            </Link>
            <nav aria-label="Ana sayfa menüsü" className={styles.desktopLinks}>
              <a href="#nasil-calisir">Nasıl çalışır?</a>
              <a href="#birlikte">Yolculuk paylaş</a>
            </nav>
            {appLink("Uygulamayı aç", styles.headerAction)}
          </div>
        </header>

        <main id="ana-icerik" tabIndex={-1}>
          <section className={styles.hero} aria-labelledby="hero-title">
            <RouteLight className={styles.heroLight} />
            <div className={styles.heroInner}>
              <motion.div className={styles.heroCopy}
                initial={{ opacity: 0.82, y: 16 }} animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.78, ease }}>
                <h1 id="hero-title">Aynı yöne,<br /><em>birlikte.</em></h1>
                <p>Yolun aynıysa, yolculuğun da ortak olsun. Rotanı bul, yerini ayır veya kendi yolculuğunu paylaş.</p>
                <div className={styles.ctas}>
                  {appLink("Yolculuğa başla", styles.primary)}
                  <a className={styles.secondary} href="#nasil-calisir"><ArrowDown size={16} aria-hidden /> Nasıl çalışır?</a>
                </div>
              </motion.div>

              <motion.div className={styles.heroVisual}
                initial={{ opacity: 0.84, scale: 0.96, rotate: -2 }} animate={{ opacity: 1, scale: 1, rotate: 0 }}
                transition={{ duration: 1.05, delay: 0.03, ease }}>
                <div className={styles.orbit} aria-hidden />
                <div className={styles.heroImage}>
                  <Image src="/images/solride-bosphorus-road.webp" sizes="(max-width: 760px) 100vw, 60vw"
                    alt="Boğaz kıyısında ormanın içinden kıvrılan yol" fill preload />
                </div>
                <div className={styles.routeBadge}>
                  <span className={styles.routeIcon}><Route size={19} aria-hidden /></span>
                  <div><span>Örnek rota</span><strong>Kadıköy <ArrowRight size={13} aria-hidden /> Beşiktaş</strong></div>
                </div>
              </motion.div>
            </div>
          </section>

          <section id="nasil-calisir" className={styles.how} aria-labelledby="steps-title">
            <Reveal className={styles.sectionHead}>
              <h2 id="steps-title">Yolculuk nasıl çalışır?</h2>
            </Reveal>
            <div className={styles.steps}>
              {steps.map(({ title, text, icon: Icon }, index) => (
                <Reveal className={styles.step} key={title} delay={index * 0.075}>
                  <span className={styles.stepIcon}><Icon size={25} aria-hidden strokeWidth={1.6} /></span>
                  <div><h3>{title}</h3><p>{text}</p></div>
                </Reveal>
              ))}
            </div>
          </section>

          <section id="birlikte" className={styles.finish} aria-labelledby="finish-title">
            <Reveal className={styles.finishPanel}>
              <div className={styles.finishMark} aria-hidden><CarFront size={47} strokeWidth={1.4} /></div>
              <div className={styles.finishCopy}>
                <h2 id="finish-title">Nereye gidiyorsun?</h2>
                <p>Yolcu olarak rotaları keşfet veya sürücü olarak bir yolculuk oluştur.</p>
              </div>
              {appLink("SolRide’ı aç", styles.primary)}
            </Reveal>
          </section>
        </main>

        <footer className={styles.footer}>
          <Link href="/" aria-label="SolRide ana sayfa" className={styles.brand}><Logo /></Link>
          <span>Solana Devnet üzerinde demo</span>
        </footer>
        {opening && (
          <motion.div className={styles.routeTransition} aria-hidden
            initial={{ clipPath: "circle(0% at 77% 48%)" }} animate={{ clipPath: "circle(150% at 77% 48%)" }}
            transition={{ duration: 0.5, ease }} onAnimationComplete={() => router.push("/yolculuk")}>
            <Logo iconOnly />
          </motion.div>
        )}
      </div>
    </MotionConfig>
  );
}

function Reveal({ children, className, delay = 0 }: { children: ReactNode; className: string; delay?: number }) {
  return (
    <motion.div className={className} initial={{ opacity: 0.65, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.18 }}
      transition={{ duration: 0.58, delay, ease }}>
      {children}
    </motion.div>
  );
}
