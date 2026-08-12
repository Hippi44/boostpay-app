import { CreditCard, Landmark, Smartphone, Wallet } from 'lucide-react';
import type { PaymentMethodId } from '@/types';
import { paymentMethods } from '@/data/payments';
import { cn } from '@/lib/cn';
import styles from './PaymentMethodPicker.module.css';

const icons: Record<PaymentMethodId, typeof CreditCard> = {
  sbp: Smartphone,
  card: CreditCard,
  yoomoney: Wallet,
  crypto: Landmark,
};

interface PaymentMethodPickerProps {
  value: PaymentMethodId;
  onChange: (value: PaymentMethodId) => void;
}

export function PaymentMethodPicker({ value, onChange }: PaymentMethodPickerProps) {
  return (
    <div className={styles.list} role="radiogroup" aria-label="Способ оплаты">
      {paymentMethods.map((method) => {
        const Icon = icons[method.id];
        const active = method.id === value;
        return (
          <button
            key={method.id}
            type="button"
            role="radio"
            aria-checked={active}
            className={cn(styles.item, active && styles.active)}
            onClick={() => onChange(method.id)}
          >
            <span className={styles.icon} aria-hidden>
              <Icon size={18} />
            </span>

            <span className={styles.text}>
              <span className={styles.title}>
                {method.title}
                {method.recommended && <span className={styles.tag}>Выгодно</span>}
              </span>
              <span className={styles.description}>{method.description}</span>
            </span>

            <span className={styles.fee}>{method.fee ? `+${method.fee}%` : 'без комиссии'}</span>
          </button>
        );
      })}
    </div>
  );
}
