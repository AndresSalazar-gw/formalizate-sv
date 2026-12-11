import {
  ArrowLeft, ArrowRight, BadgeCheck, BookOpenCheck, Building2, Check, CircleCheckBig, CircleDashed, CircleHelp, ClipboardCheck,
  ExternalLink, FileQuestion, Files, FolderCheck, Folders, Hand, Handshake, Headset, HeartHandshake, House, Landmark, Map, MapPin,
  MapPinned, MessageCircle, NotebookPen, Pause, Phone, Play, ReceiptText, Shapes, ShieldCheck, ShoppingBag, ShoppingBasket,
  ShoppingCart, Signpost, Smartphone, Sprout, Store, Truck, Undo2, UserRound, UserRoundPlus, Users, UsersRound, Utensils, Volume2,
  Wrench, type LucideIcon,
} from "lucide-react";

/** Nombres de íconos de lucide usados en el prototipo (data-lucide="...") → componentes. */
const ICONOS: Record<string, LucideIcon> = {
  "arrow-left": ArrowLeft, "arrow-right": ArrowRight, "badge-check": BadgeCheck, "book-open-check": BookOpenCheck,
  "building-2": Building2, check: Check, "circle-check-big": CircleCheckBig, "circle-dashed": CircleDashed,
  "circle-help": CircleHelp, "clipboard-check": ClipboardCheck, "external-link": ExternalLink, "file-question": FileQuestion,
  files: Files, "folder-check": FolderCheck, folders: Folders, hand: Hand, handshake: Handshake, headset: Headset,
  "heart-handshake": HeartHandshake, house: House, landmark: Landmark, map: Map, "map-pin": MapPin, "map-pinned": MapPinned,
  "message-circle": MessageCircle, "notebook-pen": NotebookPen, pause: Pause, phone: Phone, play: Play,
  "receipt-text": ReceiptText, shapes: Shapes, "shield-check": ShieldCheck, "shopping-bag": ShoppingBag,
  "shopping-basket": ShoppingBasket, "shopping-cart": ShoppingCart, signpost: Signpost, smartphone: Smartphone, sprout: Sprout,
  store: Store, truck: Truck, "undo-2": Undo2, "user-round": UserRound, "user-round-plus": UserRoundPlus, users: Users,
  "users-round": UsersRound, utensils: Utensils, "volume-2": Volume2, wrench: Wrench,
};

export function Icono({ nombre }: { nombre: string }) {
  const C = ICONOS[nombre] ?? CircleHelp;
  // El prototipo llama lucide.createIcons({ attrs: { width: 22, height: 22 } }); el CSS ajusta tamaños.
  return <C width={22} height={22} aria-hidden="true" />;
}
