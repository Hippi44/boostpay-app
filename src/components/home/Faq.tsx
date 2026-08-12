import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { FaqItem } from '@/types';
import { cn } from '@/lib/cn';
import styles from './Faq.module.css';

interface FaqProps {
  items: FaqItem[];
}

export function Faq({ items }: FaqProps) {
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <section className={styles.panel}>
      <h2 className={styles.heading}>Часто задаваемые вопросы</h2>

      <ul className={styles.list}>
        {items.map((item) => {
          const open = item.id === openId;
          return (
            <li key={item.id} className={cn(styles.item, open && styles.itemOpen)}>
              <button
                type="button"
                className={styles.question}
                aria-expanded={open}
                aria-controls={`faq-${item.id}`}
                onClick={() => setOpenId(open ? null : item.id)}
              >
                {item.question}
                <ChevronDown size={18} className={styles.chevron} aria-hidden />
              </button>

              <div id={`faq-${item.id}`} className={styles.answerWrap} hidden={!open}>
                <p className={styles.answer}>{item.answer}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
