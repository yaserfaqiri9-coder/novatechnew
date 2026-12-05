import Image from "next/image";
import Link from "next/link";
import { teamMembers } from "@/lib/team";
import TeamSpecialists from "./TeamSpecialists";
import styles from "./HomeTeamScroll.module.css";

/** Both curves stay inside this section and cannot paint over its neighbours. */
function TeamBoundary({ bottom = false }: { bottom?: boolean }) {
  return <svg className={`${styles.wave} ${bottom ? styles.waveBottom : ""}`} viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true" focusable="false">
    <path fill="currentColor" d="M0 54C170 124 330 24 520 52C710 80 810 110 1000 70C1180 32 1300 56 1440 8V120H0Z" />
  </svg>;
}

export default function HomeTeamScroll() {
  const leaders = teamMembers.slice(0, 2);
  const specialists = teamMembers.slice(2);
  return <section className={`${styles.section} defer-render`} aria-labelledby="home-team-title" dir="rtl">
    <TeamBoundary />
    <div className={styles.band}>
      <div className={styles.container}>
        <header className={styles.header}>
          <div>
            <p className={styles.eyebrow}>افراد پشت نواتیک</p>
            <h2 id="home-team-title" className={styles.title}>رهبری نواتیک</h2>
            <p className={styles.intro}>هم‌بنیان‌گذاران و تیم تخصصی نواتیک</p>
          </div>
          <Link className={styles.teamLink} href="/about#about-team-title">آشنایی با تمام اعضای تیم <span aria-hidden="true">←</span></Link>
        </header>
        <div className={styles.leaders}>
          {leaders.map(member => <article key={member.slug} className={styles.leader}>
            <Link href={`/about#${member.slug}`} className={styles.leaderLink} aria-label={`${member.name}؛ ${member.role}`}>
              <div className={styles.leaderPhoto}>
                <Image src={member.image} alt={member.alt} fill sizes="(min-width: 1040px) 450px, (min-width: 641px) 44vw, 92vw"
                  style={{ objectPosition: member.focus }} loading="lazy" />
              </div>
              <h3 className={styles.leaderName}>{member.name}</h3>
              <p className={styles.leaderRole}>{member.role}</p>
            </Link>
          </article>)}
        </div>
        <TeamSpecialists members={specialists} />
      </div>
    </div>
    <TeamBoundary bottom />
  </section>;
}
