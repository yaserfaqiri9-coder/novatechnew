"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { TeamMember } from "@/lib/team";
import styles from "./HomeTeamScroll.module.css";

export default function TeamSpecialists({ members }: { members: TeamMember[] }) {
  const track = useRef<HTMLUListElement>(null);
  const [edges, setEdges] = useState({ previous: false, next: true });
  const updateEdges = useCallback(() => {
    const list = track.current;
    if (!list) return;
    const offset = Math.abs(list.scrollLeft);
    const previous = offset > 2;
    const next = offset < list.scrollWidth - list.clientWidth - 2;
    setEdges(current => current.previous === previous && current.next === next ? current : { previous, next });
  }, []);

  useEffect(() => {
    const list = track.current;
    if (!list) return;
    let visible = false;
    const observer = new ResizeObserver(() => { if (visible) updateEdges(); });
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) updateEdges();
    }, { rootMargin: "200px 0px" });
    observer.observe(list);
    visibility.observe(list);
    return () => { visibility.disconnect(); observer.disconnect(); };
  }, [updateEdges]);

  function move(direction: 1 | -1) {
    const list = track.current;
    if (!list) return;
    const gap = parseFloat(getComputedStyle(list).columnGap) || 0;
    const step = (list.firstElementChild?.getBoundingClientRect().width ?? 200) + gap;
    list.scrollBy({ left: -direction * step, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }

  return <section className={styles.specialists} aria-labelledby="home-specialists-title">
    <div className={styles.specialistsHeader}>
      <h3 id="home-specialists-title">تیم تخصصی نواتیک</h3>
      <div className={styles.controls} aria-label="کنترل حرکت اعضای تیم">
        <button type="button" onClick={() => move(-1)} disabled={!edges.previous} aria-label="عضو قبلی" aria-controls="home-specialists-track">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" /></svg>
        </button>
        <button type="button" onClick={() => move(1)} disabled={!edges.next} aria-label="عضو بعدی" aria-controls="home-specialists-track">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5m6-6-6 6 6 6" /></svg>
        </button>
      </div>
    </div>
    <ul ref={track} id="home-specialists-track" className={styles.track} tabIndex={0} aria-label="هفت عضو تیم تخصصی نواتیک؛ برای حرکت از کلیدهای جهت استفاده کنید"
      onScroll={updateEdges} onKeyDown={event => {
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") { event.preventDefault(); move(event.key === "ArrowLeft" ? 1 : -1); }
        else if (event.key === "Home" || event.key === "End") { event.preventDefault(); track.current?.scrollTo({ left: event.key === "Home" ? 0 : -track.current.scrollWidth, behavior: "auto" }); }
      }}>
      {members.map(member => <li key={member.slug} className={styles.member}>
        <Link href={`/about#${member.slug}`} className={styles.memberLink} aria-label={`${member.name}؛ ${member.role}`}>
          <div className={styles.memberPhoto}>
            <Image src={member.image} alt={member.alt} fill sizes="(min-width: 1200px) 221px, (min-width: 900px) 23vw, (min-width: 641px) 30vw, 45vw"
              style={{ objectPosition: member.focus }} loading="lazy" />
          </div>
          <h4 className={styles.memberName}>{member.name}</h4>
          <p className={styles.memberRole}>{member.role}</p>
        </Link>
      </li>)}
    </ul>
  </section>;
}
