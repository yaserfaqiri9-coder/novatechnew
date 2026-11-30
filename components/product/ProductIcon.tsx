import { ArrowLeftRight, Banknote, BarChart3, BellRing, Boxes, CalendarClock, ChefHat, Check, ClipboardList, Clock, Coins, FileText, Link2, Plane, Route, Ruler, ScanBarcode, Scissors, ShieldCheck, Truck, Users, Wallet, Warehouse } from "lucide-react";
import type { ProductIcon as IconName } from "@/lib/software-products";

const icons = { order: ClipboardList, kitchen: ChefHat, stock: Boxes, report: BarChart3, barcode: ScanBarcode, calendar: CalendarClock, money: Coins, users: Users, truck: Truck, route: Route, file: FileText, warehouse: Warehouse, transfer: ArrowLeftRight, alert: BellRing, plane: Plane, clock: Clock, scissors: Scissors, ruler: Ruler, wallet: Wallet, currency: Banknote, link: Link2, shield: ShieldCheck };

export default function ProductIcon({ name, size = 24 }: { name: IconName; size?: number }) {
  const Icon = icons[name] ?? Check;
  return <Icon size={size} strokeWidth={1.6} aria-hidden="true" />;
}
