import HomeHero from "@/components/HomeHero";
import HomeServicesScroll from "@/components/HomeServicesScroll";
import MotionShowcase from "@/components/motion-showcase/MotionShowcaseSection";
import HomeAbout from "@/components/HomeAbout";
import HomeTeamScroll from "@/components/HomeTeamScroll";
import HomeExpertise from "@/components/HomeExpertise";
import ClientLogosSlider from "@/components/ClientLogosSlider";
import HomePortfolioShowcase from "@/components/HomePortfolioShowcase";
import HomeLaunches from "@/components/launches/HomeLaunches";
import HomeAppreciations from "@/components/appreciations/HomeAppreciations";
import WebDesignHero from "@/components/web-design/WebDesignHero";
import webDesignStyles from "@/components/web-design/CorporateDesign.module.css";
import { companyInfo } from "@/lib/site-content";

// A server component: the static sections (hero, portfolio, about) render to
// HTML only, and just the interactive ones they contain ship JavaScript.
export default function HomeClient() {
  return (
    <>
      {/* The page's one h1. It is visually hidden on purpose: the hero is a
          full-bleed office photograph with no text, and the owner asked that
          the hero design stay untouched. Before this, the only h1 on the home
          page was produced by the web-design section 8,000px down, at 23px —
          smaller than five section headings above it. This states the page's
          subject first in the document order; every visible section keeps its
          h2 and its exact styling. */}
      <h1 className="sr-only">
        شرکت نرم‌افزاری و تکنالوژی {companyInfo.brandName} در {companyInfo.addressCity} — نرم‌افزار حسابداری، ERP، سیستم مدیریت کسب‌وکار و طراحی سایت برای شرکت‌ها و سازمان‌های افغانستان
      </h1>
      <div className="w-full overflow-x-clip">
      <HomeHero />
      <ClientLogosSlider />
      {/* Who the company is, stated in text on the home page rather than only
          behind the team and about pages: this is the paragraph an answer
          engine can quote when it is asked who Novatech is. */}
      <HomeAbout />
      <MotionShowcase />
      <HomeServicesScroll />
      <HomePortfolioShowcase
        kind="website"
        description="بخشی از وب‌سایت‌هایی که برای کسب‌وکارهای مختلف طراحی و اجرا کرده‌ایم."
      />
      <HomeLaunches />
      <HomeAppreciations />
      <div className={`${webDesignStyles.page} defer-render`}>
        <WebDesignHero homepage />
      </div>
      <HomeTeamScroll />
      <HomeExpertise />
      </div>

    </>
  );
}
