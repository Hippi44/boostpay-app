import { BadgeCheck, Headphones, ShieldCheck, Zap, type LucideIcon } from 'lucide-react';
import styles from './Features.module.css';

const features: Array<{ icon: LucideIcon; title: string; text: string }> = [
  {
    icon: Zap,
    title: 'Мгновенная выдача',
    text: 'Товары доставляются моментально после оплаты',
  },
  {
    icon: ShieldCheck,
    title: 'Безопасная оплата',
    text: 'Используем защищённые методы оплаты',
  },
  {
    icon: Headphones,
    title: 'Поддержка 24/7',
    text: 'Наша команда всегда на связи и готова помочь',
  },
  {
    icon: BadgeCheck,
    title: 'Гарантия на покупки',
    text: 'Возврат средств или замена в случае проблем',
  },
];

export function Features() {
  return (
    <section className={styles.panel}>
      <h2 className={styles.heading}>Почему выбирают нас</h2>

      <ul className={styles.list}>
        {features.map(({ icon: Icon, title, text }) => (
          <li key={title} className={styles.item}>
            <span className={styles.icon} aria-hidden>
              <Icon size={22} />
            </span>
            <p className={styles.title}>{title}</p>
            <p className={styles.text}>{text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
