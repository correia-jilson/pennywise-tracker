import {
  Briefcase,
  Camera,
  Car,
  Coffee,
  DollarSign,
  Fuel,
  Gamepad2,
  GraduationCap,
  Heart,
  Home,
  Music,
  Receipt,
  Shirt,
  ShoppingBag,
  Utensils,
  type LucideIcon,
} from 'lucide-react'

export const CATEGORY_ICONS: Record<string, LucideIcon> = {
  DollarSign,
  Utensils,
  Car,
  Music,
  ShoppingBag,
  Heart,
  Receipt,
  Home,
  Briefcase,
  GraduationCap,
  Gamepad2,
  Camera,
  Coffee,
  Fuel,
  Shirt,
}

export const ICON_NAMES = Object.keys(CATEGORY_ICONS)

interface CategoryIconProps {
  icon?: string
  color: string
  size?: 'sm' | 'md' | 'lg'
}

const SIZES = {
  sm: { box: 'h-8 w-8 rounded-lg', icon: 'h-4 w-4' },
  md: { box: 'h-10 w-10 rounded-xl', icon: 'h-[18px] w-[18px]' },
  lg: { box: 'h-12 w-12 rounded-xl', icon: 'h-5 w-5' },
}

/** Tinted rounded tile showing a category's icon in its color. */
export default function CategoryIcon({
  icon,
  color,
  size = 'md',
}: CategoryIconProps) {
  const Icon = (icon && CATEGORY_ICONS[icon]) || DollarSign
  const s = SIZES[size]
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center ${s.box}`}
      style={{ backgroundColor: `${color}1a`, color }}
    >
      <Icon className={s.icon} strokeWidth={2.25} />
    </span>
  )
}
