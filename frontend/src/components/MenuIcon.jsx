import {
  LayoutDashboard, ClipboardCheck, FolderKanban, Folder, FileText,
  ListChecks, Play, Users, Settings, Database, Menu, Package,
  Layers, CheckCircle, CheckCircle2, ClipboardList, AlertTriangle,
  ChartBar, BarChart3, Shield, UserCog, BookOpen, ListTodo,
  FileCheck, Activity, Briefcase, UserRound, FolderOpen, Building2,
  CircleDot
} from 'lucide-react';

// Object mapper untuk mempermudah pemanggilan ikon berdasarkan string name
const ICONS = {
  LayoutDashboard, ClipboardCheck, FolderKanban, Folder, FileText,
  ListChecks, Play, Users, Settings, Database, Menu, Package,
  Layers, CheckCircle, CheckCircle2, ClipboardList, AlertTriangle,
  ChartBar, BarChart3, Shield, UserCog, BookOpen, ListTodo,
  FileCheck, Activity, Briefcase, UserRound, FolderOpen, Building2,
};

export default function MenuIcon({ name, size = 18, ...props }) {
  // Gunakan CircleDot sebagai fallback jika nama ikon tidak ditemukan
  const IconComponent = ICONS[name] || CircleDot;

  return (
    <IconComponent 
      size={size} 
      strokeWidth={1.9} 
      {...props} 
    />
  );
}
