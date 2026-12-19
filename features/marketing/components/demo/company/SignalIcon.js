import {
  Building2,
  ClipboardList,
  Cpu,
  FileText,
  GitMerge,
  Leaf,
  Settings,
  TrendingUp,
  UserRound,
  Users,
} from "lucide-react";

import { getSignalCategory } from "../../../utils/companySignals";
import styles from "../../../styles/demo/CompanySignals.module.css";

const ICONS = {
  "technology-digital": Cpu,
  expansion: Building2,
  hiring: Users,
  financial: TrendingUp,
  contracts: FileText,
  corporate: GitMerge,
  management: UserRound,
  operations: Settings,
  sustainability: Leaf,
  procurement: ClipboardList,
};

export default function SignalIcon({ type, large = false }) {
  const Icon = ICONS[getSignalCategory(type)] || FileText;

  return (
    <span className={`${styles.signalIcon} ${large ? styles.signalIconLarge : ""}`} aria-hidden="true">
      <Icon size={large ? 23 : 19} strokeWidth={1.65} />
    </span>
  );
}
