import MotionShowcase from "./MotionShowcase";
import { posters } from "./data";
import HeroWave from "../HeroWave";
import styles from "./motion-showcase.module.css";

/**
 * Resolve the launch artwork on the server and pass only the fields needed
 * by the moving cards to the client component.
 */
export default function MotionShowcaseSection() {
  return <MotionShowcase posters={posters}
    waveTop={<HeroWave palette="legacy" className={styles.waveTop} background="#050033" />}
    waveBottom={<HeroWave palette="legacy" className={styles.waveBottom} background="#ffffff" />} />;
}
