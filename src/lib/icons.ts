import {
  Coins,
  Crown,
  Gamepad2,
  Gift,
  Globe,
  Monitor,
  Wallet,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import type { IconName } from '@/types';

/** Иконки категорий: данные хранят только имя, компонент резолвится здесь. */
export const categoryIcons: Record<IconName, LucideIcon> = {
  gamepad: Gamepad2,
  wallet: Wallet,
  crown: Crown,
  coins: Coins,
  gift: Gift,
  zap: Zap,
  monitor: Monitor,
  globe: Globe,
};
