import type { SVGProps } from "react";
import {
  Building2,
  ChartColumn,
  Check,
  ChevronRight,
  CircleHelp,
  Clock,
  Compass,
  Copy,
  CreditCard,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  Globe,
  Handshake,
  Home,
  Image,
  Info,
  KeyRound,
  LayoutGrid,
  LogIn,
  LogOut,
  Megaphone,
  Menu,
  MessageSquare,
  Monitor,
  Moon,
  Package,
  Pencil,
  Puzzle,
  Radio,
  RefreshCw,
  ScrollText,
  Settings,
  ShoppingBag,
  Store,
  Sun,
  Tag,
  User,
  UserPlus,
  Video,
  Wrench,
  X,
  type LucideIcon,
} from "lucide-react";

// ---- Base Icon contract — single source of truth for defaults ----

interface IconBaseProps extends SVGProps<SVGSVGElement> {
  /** Icon size in px (width & height). @default 18 */
  size?: number;
  /** SVG stroke width. @default 1.75 */
  strokeWidth?: number;
}

/** Props accepted by every exported icon component. */
export type IconProps = Omit<IconBaseProps, "children">;

function renderIcon(
  IconComponent: LucideIcon,
  { size, strokeWidth = 1.75, ...rest }: IconProps,
  defaultSize = 18,
) {
  return <IconComponent size={size ?? defaultSize} strokeWidth={strokeWidth} {...rest} />;
}

// ---- Navigation icons ----

export function ChatIcon(props: IconProps) {
  return renderIcon(MessageSquare, props);
}

export function ProvidersIcon(props: IconProps) {
  return renderIcon(KeyRound, props);
}

export function ChannelsIcon(props: IconProps) {
  return renderIcon(Radio, props);
}

export function ExtrasIcon(props: IconProps) {
  return renderIcon(Puzzle, props);
}

export function UsageIcon(props: IconProps) {
  return renderIcon(ChartColumn, props);
}

export function SkillsIcon(props: IconProps) {
  return renderIcon(Wrench, props);
}

export function SurfacesIcon(props: IconProps) {
  return renderIcon(LayoutGrid, props);
}

export function CronsIcon(props: IconProps) {
  return renderIcon(Clock, props);
}

export function SettingsIcon(props: IconProps) {
  return renderIcon(Settings, props);
}

export function BillingIcon(props: IconProps) {
  return renderIcon(CreditCard, props);
}

export function AccountIcon(props: IconProps) {
  return renderIcon(User, props);
}

export function AuthIcon(props: IconProps) {
  return renderIcon(LogIn, props);
}

// ---- Bottom actions icons ----

/** Theme toggle menu icons use a smaller default size (16px). */
export function MonitorIcon(props: IconProps) {
  return renderIcon(Monitor, props, 16);
}

export function HomeIcon(props: IconProps) {
  return renderIcon(Home, props);
}

/**
 * Office block — the agent office view.
 *
 * A building rather than a screen: MonitorIcon already means "follow the system
 * theme" in the same sidebar, and one glyph carrying two meanings a few pixels
 * apart is worse than drawing a second one.
 */
export function OfficeIcon(props: IconProps) {
  return renderIcon(Building2, props);
}

export function SunIcon(props: IconProps) {
  return renderIcon(Sun, props, 16);
}

export function MoonIcon(props: IconProps) {
  return renderIcon(Moon, props, 16);
}

export function GlobeIcon(props: IconProps) {
  return renderIcon(Globe, props);
}

export function HelpCircleIcon(props: IconProps) {
  return renderIcon(CircleHelp, props);
}

export function ChangelogIcon(props: IconProps) {
  return renderIcon(ScrollText, props);
}

export function UserIcon(props: IconProps) {
  return renderIcon(User, props);
}

export function UserPlusIcon(props: IconProps) {
  return renderIcon(UserPlus, props);
}

/** Invited customers: the agent's own entry in the sidebar. */
export function HandshakeIcon(props: IconProps) {
  return renderIcon(Handshake, props);
}

/** Edit (a small pencil beside a name). */
export function PencilIcon(props: IconProps) {
  return renderIcon(Pencil, props, 14);
}

// ---- Sidebar chrome ----

export function MenuIcon(props: IconProps) {
  return renderIcon(Menu, props, 16);
}

/** Collapsible section chevron — rotates 90° when open. */
export function ChevronRightIcon(props: IconProps) {
  return renderIcon(ChevronRight, props, 12);
}

export function EyeIcon(props: IconProps) {
  return renderIcon(Eye, props, 16);
}

export function EyeOffIcon(props: IconProps) {
  return renderIcon(EyeOff, props, 16);
}

export function ShopIcon(props: IconProps) {
  return renderIcon(Store, props);
}

export function RefreshIcon(props: IconProps) {
  return renderIcon(RefreshCw, props, 14);
}

export function ExternalLinkIcon(props: IconProps) {
  return renderIcon(ExternalLink, props, 14);
}

export function LogOutIcon(props: IconProps) {
  return renderIcon(LogOut, props);
}

/** Global E-commerce icon */
export function EcommerceIcon(props: IconProps) {
  return renderIcon(ShoppingBag, props);
}

export function AdsIcon(props: IconProps) {
  return renderIcon(Megaphone, props);
}

/** X mark for close buttons */
export function CloseIcon(props: IconProps) {
  return renderIcon(X, props);
}

/** Copy icon */
export function CopyIcon(props: IconProps) {
  return renderIcon(Copy, props, 16);
}

/** Check/success icon */
export function CheckIcon(props: IconProps) {
  return renderIcon(Check, props, 16);
}

/** Info circle icon */
export function InfoIcon(props: IconProps) {
  return renderIcon(Info, props, 16);
}

export function DownloadIcon(props: IconProps) {
  return renderIcon(Download, props, 16);
}

/** Package/Module icon */
export function ModuleIcon(props: IconProps) {
  return renderIcon(Package, props);
}

/** Price tag icon */
export function TagIcon(props: IconProps) {
  return renderIcon(Tag, props);
}

/** Picture / photo icon */
export function ImageIcon(props: IconProps) {
  return renderIcon(Image, props, 16);
}

/** Video / film clip icon */
export function VideoIcon(props: IconProps) {
  return renderIcon(Video, props, 16);
}

/** Compass / setup guide icon */
export function GuideIcon(props: IconProps) {
  return renderIcon(Compass, props);
}
