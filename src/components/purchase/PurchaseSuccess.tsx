import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Copy, PartyPopper } from 'lucide-react';
import type { ProductView } from '@/types';
import { formatPrice } from '@/lib/format';
import { Button } from '@/components/ui/Button';
import styles from './PurchaseSuccess.module.css';

interface PurchaseSuccessProps {
  product: ProductView;
  total: number;
  orderNumber: string;
  deliveryCode?: string;
  onClose: () => void;
}

export function PurchaseSuccess({
  product,
  total,
  orderNumber,
  deliveryCode,
  onClose,
}: PurchaseSuccessProps) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    if (!deliveryCode) return;
    try {
      await navigator.clipboard.writeText(deliveryCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Буфер обмена недоступен — код всё равно виден на экране.
    }
  };

  return (
    <div className={styles.success}>
      <span className={styles.icon} aria-hidden>
        <PartyPopper size={26} />
      </span>

      <h2 className={styles.title}>Оплата прошла успешно</h2>
      <p className={styles.subtitle}>
        Заказ <b>{orderNumber}</b> на {formatPrice(total)} записан в личный кабинет.
      </p>

      <div className={styles.product}>
        <img className={styles.cover} src={product.cover} alt="" />
        <div className={styles.productText}>
          <p className={styles.productGame}>{product.game.title}</p>
          <p className={styles.productTitle}>{product.title}</p>
        </div>
      </div>

      {deliveryCode ? (
        <div className={styles.code}>
          <span className={styles.codeLabel}>Код активации</span>
          <div className={styles.codeRow}>
            <code className={styles.codeValue}>{deliveryCode}</code>
            <button type="button" className={styles.copy} onClick={copy} aria-label="Скопировать код">
              {copied ? <Check size={16} aria-hidden /> : <Copy size={16} aria-hidden />}
            </button>
          </div>
        </div>
      ) : (
        <p className={styles.processing}>
          Заказ передан в обработку — выдача займёт {product.deliveryTime.toLowerCase()}. Статус
          виден в кабинете.
        </p>
      )}

      <div className={styles.actions}>
        <Button to="/account/orders" size="lg" block>
          Перейти к заказам
        </Button>
        <Button variant="ghost" block onClick={onClose}>
          Продолжить покупки
        </Button>
      </div>

      <p className={styles.support}>
        Что-то пошло не так? <Link to="/support">Напишите в поддержку</Link>
      </p>
    </div>
  );
}
