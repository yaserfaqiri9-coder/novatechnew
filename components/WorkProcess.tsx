import styles from "./WorkProcess.module.css";

/**
 * How a project runs, in the same five steps the accounting page already
 * publishes as its delivery process. Restated here, not invented here.
 */
const steps = [
  {
    title: "تحلیل نیاز و مشاوره",
    text: "مرور فرایند مالی و عملیاتی فعلی و گزارش‌هایی که واقعاً لازم است.",
  },
  {
    title: "طراحی فرم‌ها و ماژول‌ها",
    text: "بخش‌ها و فرم‌هایی که کاربر هر روز با آن‌ها کار می‌کند.",
  },
  {
    title: "طراحی دیتابیس",
    text: "موجودیت‌ها و رابطه‌ها پیش از کدنویسی؛ توسعه بعدی بدون بازنویسی.",
  },
  {
    title: "تست و بهینه‌سازی",
    text: "آزمایش با داده و سناریوی واقعی کاربران، پیش از استقرار.",
  },
  {
    title: "نصب، آموزش و پشتیبانی",
    text: "انتقال اطلاعات از اکسل یا سیستم قدیمی، آموزش کاربران و پشتیبانی طبق توافق.",
  },
];

/** The five delivery steps as an ordered list; the page supplies the heading. */
export default function WorkProcess({ className = "" }: { className?: string }) {
  return (
    <ol className={`${styles.root} ${styles.steps} ${className}`}>
      {steps.map((step) => (
        <li key={step.title} className={styles.step}>
          <h3 className={styles.title}>{step.title}</h3>
          <p className={styles.text}>{step.text}</p>
        </li>
      ))}
    </ol>
  );
}
