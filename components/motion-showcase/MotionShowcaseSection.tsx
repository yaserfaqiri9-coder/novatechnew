import MotionShowcase from "./MotionShowcase";
import { posters } from "./data";
import HeroWave from "../HeroWave";
import styles from "./motion-showcase.module.css";

/**
 * Server wrapper: resolves the poster list (drawn from lib/case-studies.ts) on
 * the server and hands the client component only the eight posters it shows,
 * instead of shipping the whole case-study catalogue to the browser.
 */
export default function MotionShowcaseSection() {
  return <MotionShowcase posters={posters}
    waveTop={<HeroWave palette="legacy" className={styles.waveTop} background="#050033" />}
    waveBottom={<HeroWave palette="legacy" className={styles.waveBottom} background="#ffffff" />} />;
}
