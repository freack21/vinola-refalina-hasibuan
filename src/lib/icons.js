import {
  Award, BarChart3, BookOpen, Briefcase, Building2, Calculator, Camera, CheckSquare, ClipboardList, Clock,
  Coins, Database, FileSpreadsheet, FileText, Globe, GraduationCap, Handshake, Heart, Landmark, Languages,
  Laptop, LayoutTemplate, Lightbulb, Megaphone, MessageSquare, Mic, MonitorCheck, PenTool, PieChart,
  Presentation, Receipt, Search, ShieldCheck, Sparkles, Star, Target, TrendingUp, Users, Wallet,
} from 'lucide-react';

// Icons the CMS can assign to experiences and skills. Keys are stored in data.json ("iconName").
export const ICONS = {
  Briefcase, Users, GraduationCap, Award, FileText, FileSpreadsheet, MonitorCheck, Calculator, CheckSquare,
  LayoutTemplate, Clock, Search, Lightbulb, MessageSquare, BarChart3, PieChart, Receipt, Wallet, Landmark,
  Coins, TrendingUp, Database, ClipboardList, BookOpen, Presentation, Handshake, Target, Star, Heart,
  Megaphone, Globe, Languages, Sparkles, ShieldCheck, Building2, Mic, Camera, PenTool, Laptop,
};

export const iconFor = (name, fallback = Sparkles) => ICONS[name] || fallback;
