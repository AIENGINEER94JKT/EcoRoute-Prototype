import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  Trash2, Navigation, AlertTriangle, Truck as TruckIcon, Wrench, ShieldAlert, 
  Bell, Clock, Search, Send, X, Shield, Activity, Fuel, 
  CheckCircle, ChevronRight, Play, Compass, Filter, Sparkles, SendHorizontal
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend as RechartsLegend,
  LineChart,
  Line,
  BarChart,
  Bar,
  ReferenceLine
} from 'recharts';
import type { Truck, Facility, TruckStatus, ChatMessage, ToastAlert } from './data.ts';
import { JAKARTA_CENTER, FACILITIES, buildWaypoints, getInitialTrucks, getJakartaRealRoute, getJakartaPreciseRoute } from './data.ts';

const getSystemPromptText = () => {
  return `# SYSTEM SPECIFICATION & WORKSPACE PROMPT: ECOROUTE DLH JAKARTA

## SECTION 1: VISION & PLATFORM STATEMENT
EcoRoute DLH Jakarta is an enterprise-class municipal logistics cockpit and predictive routing suite developed for the Jakarta Environmental Agency (Dinas Lingkungan Hidup Provinsi DKI Jakarta).

The system consolidates real-time waste fleet geofencing, predictive landfill bottleneck calculations (TPA Bantargebang load simulations), specialized large-item municipal claims coordination (DKI Bulky Waste dispatch), and high-compliance AI auditing into a unified Dark Space-Cyberpunk command center.

---

## SECTION 2: SYSTEM ARCHITECTURE & DATA SCHEMAS

### 2.1 Fleet Tracking & Logistics Map Engine
- **Base Center**: Jakarta administrative centroid [-6.1754, 106.8272].
- **Map Renderer**: Leaflet container using high-contrast dark style tiles.
- **Pathing Service**: OSRM API syncing path coordinates dynamically with actual streets. No simulated pathways.
- **Truck State Machine**:
  - \`active\`: Fully operational, routing towards disposal clusters (styled in Bright Emerald Glow).
  - \`idle\`: Parked at transfer stations or waiting instructions (styled in Muted Charcoal).
  - \`warning\`: Overload telemetry, oil pressure warning, or hazardous speed violations (glowing Amber).
  - \`emergency\`: Severe engine hazard, mechanical malfunction, or driver distress (Bright Pulsing Red).

### 2.2 TPA Bantargebang Live Capacity & Forecast Model
- **Core Parameters**: Operational inflow rate (Tons/Day), weather triggers (Rain multiplies queue times), current saturation percentages, remaining safe-fill countdowns.
- **Disaster Simulators**: Capable of provoking artificial high-volume events (e.g. major holiday floods).
- **Emergency Commands**: Rerouting permissions allowing dispatchers to instantly redirect queue traffic to secondary stations (such as Sunter TPST or Marunda Station).

### 2.3 DKI Bulky Waste Booking System
- **Intake Pipeline**: Captures resident requests to collect outsized items (broken tree branches, springbeds, heavy wardrobes).
- **Control Interface**: Allows desk operators to schedule pickups, dispatch proximity trucks, and update state transitions with live geocoding coordinates.

### 2.4 Gemini AI Compliance Advisor & Citizen CS Desk
- **Compliance Terminal**: Conversational AI assistant analyzing driver shifts, leachate sealing checks, resting times, and speed compliance.
- **Kanal Aduan (CS Channel)**: High-priority community feedback module that converts citizen complaints into geo-referenced dispatch tasks.

---

## SECTION 3: DESIGN SPECIFICATIONS & THEMATIC COHESION
- **Aesthetic**: Modern Dark Swiss-tech hybrid representing an operational control deck. Generous spatial gaps, clear negative margins, and rounded container cards.
- **Color Palettes**: Base dark charcoal backdrop [#06080d], border glass details [border-white/10], and vibrant, single-themed glow systems (Emerald = Normal, Amber = Caution, Scarlet = Danger, Cyber-purple = AI/Citizen).
- **Typography Pairing**:
  - Headings / Controls: **Inter (sans-serif)** for absolute legibility.
  - Telemetry Numbers / Logs: **JetBrains Mono** to reinforce the precise scientific vibe.`;
};

export default function App() {
  // Core state definitions
  const [language, setLanguage] = useState<'id' | 'en'>('id');
  const t = (idText: string, enText: string) => language === 'id' ? idText : enText;

  const translateText = (text: string) => {
    if (language === 'id') return text;
    let translated = text;
    // Replace common dynamic/simulated patterns
    translated = translated.replace('Kecelakaan terdeteksi:', 'Accident detected:');
    translated = translated.replace('bertabrakan ringan di', 'minor collision on');
    translated = translated.replace('Malfungsi Hidrolik:', 'Hydraulic Malfunction:');
    translated = translated.replace('mogok di kawasan', 'broken down in');
    translated = translated.replace('menghalangi lajur kiri busway', 'blocking the left busway lane');
    translated = translated.replace('Kelebihan Mengemudi:', 'Continuous Driving Limit Exceeded:');
    translated = translated.replace('telah berkendara', 'has driven for');
    translated = translated.replace('jam tanpa henti', 'hours continuously');
    translated = translated.replace('Risiko fatigue emosional. Segera pilih "Saran Istirahat"!', 'Fatigue risk. Select "Suggest Rest" immediately!');
    translated = translated.replace('Beri rujukan beristirahat!', 'Provide rest instructions!');
    translated = translated.replace('Aduan CS', 'CS Complaint');
    translated = translated.replace('Truk Bau Lini', 'Leachate Odor');
    translated = translated.replace('meneteskan air lindi di gang pemukiman warga, menimbulkan bau busuk menyengat sepanjang jalan.', 'is leaking leachate in residential alleys, causing a strong foul odor along the road.');
    translated = translated.replace('Laporan CS', 'CS Report');
    translated = translated.replace('Truk pengangkutan sampah di TPS Gading Raya beroperasi di jam berangkat kantor, memicu kemacetan parah di perempatan.', 'Waste collection truck at Gading Raya TPS is operating during morning rush hour, causing severe traffic jams at the intersection.');
    translated = translated.replace(' parkir serong menghalangi pintu darurat Puskesmas saat mengangkut kontainer sampah.', ' is parked awkwardly, obstructing the community clinic emergency exit during waste loading.');
    translated = translated.replace('Apresiasi Warga', 'Citizen Appreciation');
    translated = translated.replace('Terima kasih kepuasan tinggi warga RW 02 Gambir atas kesigapan kru armada menyapu bersih ceceran sampah organik.', 'High satisfaction from RW 02 Gambir residents for the promptness of the fleet crew in clearing organic waste.');
    translated = translated.replace('Saran Warga', 'Citizen Suggestion');
    translated = translated.replace('Alokasi Bak Sampah', 'Waste Bin Allocation');
    translated = translated.replace('Mohon ditambah penempatan tong sampah terpilah di koridor kuliner malam Duren Sawit agar mempercepat loading truk.', 'Please allocate more sorted waste bins at the Duren Sawit night culinary corridor to speed up truck loading.');
    translated = translated.replace('Laporan dari', 'Report from');
    translated = translated.replace('Menmenyebut armada', 'Regarding fleet');
    translated = translated.replace('Laporan/Aduan Baru', 'New Report/Complaint');
    translated = translated.replace('Ditemukan genangan air lindi sisa pengangkutan mengeluarkan bau busuk menyengat dan membahayakan pengendara motor.', 'Puddle of leachate found on road, emitting a foul odor and endangering motorcyclists.');
    translated = translated.replace('Tumpukan sampah basah di TPS lingkungan meluap ke gerbang komplek, butuh segera armada dumper pendorong.', 'Overblown wet waste piles at local TPS are spilling into residential gates, needs dumper assistance.');
    translated = translated.replace('Unit dump truck parkir memakan setengah jalur pertigaan padat pemukiman harian, memicu antrean kendaraan.', 'Dump truck parked awkwardly occupying half of a busy three-way junction, causing congestion.');
    translated = translated.replace('Sangat puas dengan tim dumper orange yang membersihkan sisa ceceran pasir & bau lindi dengan disinfektan wangi harian.', 'Extremely satisfied with orange dumper team for cleaning up sand residues & leachate odor with fragrant disinfectant.');
    translated = translated.replace('Saran agar dipasang bak penampung sampah pecahan kaca terpisah di dekat pos ronda pelayanan terintegrasi warga.', 'Suggestion to place separate glass waste bins near integrated neighbourhood post.');
    translated = translated.replace('Terima kasih laporan penumpukan sampah liar di trotoar diselesaikan kurang dari 2 jam harian oleh kru Sektor.', 'Thanks, the sidewalk illegal waste accumulation report was resolved in under 2 hours by the Sector crew.');
    translated = translated.replace('Kelebihan Mengemudi > 4 Jam', 'Continuous Driving Exceeded (> 4 Hours)');
    translated = translated.replace('Batasan Shift Terlewati > 8 Jam', 'Daily Shift Limit Exceeded (> 8 Hours)');
    translated = translated.replace('Rute Penyimpangan / Mengemudi Anomali', 'Reckless Driving / Route Deviation');
    translated = translated.replace('Kecelakaan Lalu Lintas', 'Traffic Accident');
    translated = translated.replace('Kerusakan Truk (Mogok)', 'Truck Breakdown');
    translated = translated.replace('Mengemudi Anomali', 'Route Deviation');
    translated = translated.replace('Tindakan Korektif Mandatori', 'Mandatory Corrective Action');
    return translated;
  };

  const [trucks, setTrucks] = useState<Truck[]>([]);
  const [selectedTruckId, setSelectedTruckId] = useState<string | null>(null);
  const [rightPanelOpen, setRightPanelOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'detail' | 'ai' | 'riwayat' | 'aksi'>('detail');
  
  // Sidebar search & filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('Semua');

  // New multi-tab left sidebar states
  const [activeSidebarTab, setActiveSidebarTab] = useState<'trucks' | 'tpa' | 'ai-chat' | 'bulky'>('trucks');

  // Separated feedback/CS form state modal
  const [isFeedbackFormOpen, setIsFeedbackFormOpen] = useState(false);
  const [isGuidelineOpen, setIsGuidelineOpen] = useState(false);
  const [guidelineSubTab, setGuidelineSubTab] = useState<'sop' | 'prompt'>('sop');

  // Bulky Waste DKI Jakarta states
  const [bulkyRequests, setBulkyRequests] = useState<any[]>([
    { id: 'BLK-201', name: 'Pak Anton', phone: '0812-9988-1122', item: 'Kasur Springbed Bekas', area: 'Kebayoran Baru', coords: [-6.2484, 106.7925] as [number, number], status: 'pending', date: '30 Mei 2026', size: 'Besar (±45kg)', icon: '🛏️' },
    { id: 'BLK-202', name: 'Ibu Shinta', phone: '0813-1122-3344', item: 'Lemari Baju Jati Rusak', area: 'Kelapa Gading', coords: [-6.1512, 106.9118] as [number, number], status: 'scheduled', date: '30 Mei 2026', size: 'Sangat Besar (±80kg)', icon: '🚪' },
    { id: 'BLK-203', name: 'Pak Heru', phone: '0811-4455-6677', item: 'Sofa Kulit 3 Dudukan', area: 'Gambir', coords: [-6.1794, 106.8202] as [number, number], status: 'pending', date: '31 Mei 2026', size: 'Besar (±55kg)', icon: '🛋️' },
    { id: 'BLK-204', name: 'Ibu Ratna', phone: '0857-7722-1100', item: 'Dahan Kayu & Penebangan', area: 'Duren Sawit', coords: [-6.2214, 106.9115] as [number, number], status: 'picked_up', date: '29 Mei 2026', size: 'Sedang (±30kg)', icon: '🪵' },
    { id: 'BLK-205', name: 'Pak Ridwan', phone: '0818-8899-7755', item: 'Mesin Cuci & Kulkas Mati', area: 'Senen', coords: [-6.1862, 106.8491] as [number, number], status: 'pending', date: '31 Mei 2026', size: 'Besar (±40kg)', icon: '🔌' },
  ]);

  // General fleet monitoring chatbot states
  const [generalChatInput, setGeneralChatInput] = useState('');
  const [generalChatMessages, setGeneralChatMessages] = useState<ChatMessage[]>([]);

  useEffect(() => {
    setGeneralChatMessages([
      {
        role: 'ai',
        text: language === 'id'
          ? 'Halo! Saya **EcoRoute AI Assistant**, asisten kepatuhan dan logistik armada Dinas Lingkungan Hidup (DLH) DKI Jakarta harian Anda. Ada yang bisa saya bantu untuk memantau armada sampah atau menganalisis sisa waktu operasional TPA hari ini?'
          : 'Hello! I am **EcoRoute AI Assistant**, your daily DKI Jakarta Environmental Agency (DLH) fleet logistics and compliance companion. How can I help you monitor the waste fleet or analyze landfill operational storage remaining today?',
        timestamp: new Date().toLocaleTimeString(language === 'id' ? 'id-ID' : 'en-US', { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  }, [language]);

  const [generalChatLoading, setGeneralChatLoading] = useState(false);

  // States for unified notifications, complaints, and CS feedbacks
  const [isNotificationModalOpen, setIsNotificationModalOpen] = useState(false);
  const [isMonitoringDashboardOpen, setIsMonitoringDashboardOpen] = useState(false);
  const [activeDashboardTab, setActiveDashboardTab] = useState<'tps' | 'supir'>('tps');
  const [selectedDriverForViolationDetail, setSelectedDriverForViolationDetail] = useState<string | null>(null);

  // CS Form state for reporting public feedback
  const [csFormSender, setCsFormSender] = useState('');
  const [csFormArea, setCsFormArea] = useState('Gambir');
  const [csFormTruckId, setCsFormTruckId] = useState('');
  const [csFormType, setCsFormType] = useState<'complaint' | 'feedback'>('complaint');
  const [csFormText, setCsFormText] = useState('');

  // Unified notifications list
  const [notifications, setNotifications] = useState([
    { id: '1', type: 'danger', icon: '🚨', title: 'Kecelakaan Lalu Lintas', message: 'Kecelakaan terdeteksi: TRK-018 bertabrakan ringan di Jl. Perintis Kemerdekaan.', timestamp: '10:52:15', resolved: false, category: 'Armada', truckId: 'TRK-018' },
    { id: '2', type: 'danger', icon: '🛠️', title: 'Kerusakan Truk (Mogok)', message: 'Malfungsi Hidrolik: Unit TRK-016 mogok di kawasan Sudirman, menghalangi lajur kiri busway.', timestamp: '10:48:10', resolved: false, category: 'Armada', truckId: 'TRK-016' },
    { id: '3', type: 'warning', icon: '⚠️', title: 'Standar Berkendara Terlampaui', message: 'Kelebihan Mengemudi: Driver TRK-007 (Joni Iskandar) telah berkendara 4.4 jam tanpa henti. Risiko fatigue emosional. Segera pilih "Saran Istirahat"!', timestamp: '10:43:08', resolved: false, category: 'Kepatuhan', truckId: 'TRK-007' },
    { id: '4', type: 'warning', icon: '⚠️', title: 'Standar Berkendara Terlampaui', message: 'Kelebihan Mengemudi: Driver TRK-011 (Dedi Setiadi) telah berkendara 4.2 jam tanpa henti. Beri rujukan beristirahat!', timestamp: '10:35:12', resolved: false, category: 'Kepatuhan', truckId: 'TRK-011' },
    { id: '5', type: 'complaint', icon: '💬', title: 'Aduan CS #3842 (Truk Bau Lini)', message: 'Aduan CS #3842 (Penjaringan): Truk sampah TRK-001 meneteskan air lindi di gang pemukiman warga, menimbulkan bau busuk menyengat sepanjang jalan.', timestamp: '10:15:22', resolved: false, category: 'Masyarakat', truckId: 'TRK-001' },
    { id: '6', type: 'complaint', icon: '💬', title: 'Aduan CS: Kemacetan Jam Sibuk', message: 'Laporan CS #3845 (Kelapa Gading): Truk pengangkutan sampah di TPS Gading Raya beroperasi di jam berangkat kantor, memicu kemacetan parah di perempatan.', timestamp: '09:45:00', resolved: false, category: 'Masyarakat', truckId: 'TRK-008' },
    { id: '7', type: 'complaint', icon: '💬', title: 'Aduan CS: Hambatan Puskesmas', message: 'Laporan CS #3849 (Kemayoran): Truk TRK-005 parkir serong menghalangi pintu darurat Puskesmas saat mengangkut kontainer sampah.', timestamp: '09:12:10', resolved: true, category: 'Masyarakat', truckId: 'TRK-005' },
    { id: '8', type: 'feedback', icon: '👍', title: 'Saran & Apresiasi Warga', message: 'Apresiasi Warga (Gambir): Terima kasih kepuasan tinggi warga RW 02 Gambir atas kesigapan kru armada menyapu bersih ceceran sampah organik.', timestamp: '08:50:00', resolved: true, category: 'Masyarakat', truckId: 'TRK-003' },
    { id: '9', type: 'feedback', icon: '💡', title: 'Saran Warga: Alokasi Bak Sampah', message: 'Saran Warga (Duren Sawit): Mohon ditambah penempatan tong sampah terpilah di koridor kuliner malam Duren Sawit agar mempercepat loading truk.', timestamp: '08:24:12', resolved: false, category: 'Masyarakat' }
  ]);

  // Dynamic TPA capacity simulator state
  const [facilitiesList, setFacilitiesList] = useState<Facility[]>(FACILITIES);

  // Selected TPA for detailed capacity and forecasting graph dashboard modal
  const [selectedTpaForDashboard, setSelectedTpaForDashboard] = useState<Facility | null>(null);

  // Stats / sliders configuration for TPA Modal Forecast Simulation
  const [inflowModifier, setInflowModifier] = useState<number>(100); 
  const [recyclingRate, setRecyclingRate] = useState<number>(15); 
  const [compressRatio, setCompressRatio] = useState<number>(1.2); 
  const [activeChartTab, setActiveChartTab] = useState<'saturation' | 'volumes' | 'waiting'>('saturation');

  // AI time-to-saturation prediction logic based on remaining space and net rate
  const getTPAPrediction = (tpaName: string, capacity: number): { text: string; hoursLeft: number; alert: 'red' | 'yellow' | 'green' } => {
    const remaining = 100 - capacity;
    if (remaining <= 0) {
      return { 
        text: t("🚨 KRITIS! SUDAH PENUH TOTAL (Segera alihkan rute semua armada!)", "🚨 CRITICAL! COMPLETELY FULL (Reroute all fleets immediately!)"), 
        hoursLeft: 0, 
        alert: 'red' 
      };
    }
    
    // Configured Net % increase per hour for simulation
    let netRate = 0.5; // defaults
    if (tpaName === 'Bantargebang') netRate = 0.65;
    else if (tpaName === 'Sunter TPST') netRate = 0.45;
    else if (tpaName === 'Kedoya') netRate = 0.25;
    else if (tpaName === 'Duri Kosambi') netRate = 0.15;
    else if (tpaName === 'Rawa Bunga') netRate = 0.20;
    
    const hoursLeft = remaining / netRate;
    
    if (hoursLeft < 12) {
      const hoursInt = Math.floor(hoursLeft);
      const minsInt = Math.round((hoursLeft - hoursInt) * 60);
      const targetDate = new Date(Date.now() + hoursLeft * 3600 * 1000);
      const isEnglish = language === 'en';
      const timeStr = isEnglish
        ? targetDate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
        : `${String(targetDate.getHours()).padStart(2, '0')}:${String(targetDate.getMinutes()).padStart(2, '0')} WIB`;
      return {
        text: t(
          `🚨 KRITIS! Terisi penuh dalam ${hoursInt}j ${minsInt}m (estimasi pukul ${timeStr} hari ini)`,
          `🚨 CRITICAL! Fully saturated in ${hoursInt}h ${minsInt}m (estimated at ${timeStr} today)`
        ),
        hoursLeft,
        alert: 'red'
      };
    } else if (hoursLeft < 48) {
      const hoursInt = Math.round(hoursLeft);
      return {
        text: t(
          `⚠️ AWAS! Diprediksi penuh dalam ${hoursInt} jam lagi (kurang dari 2 hari)`,
          `⚠️ WARNING! Predicted full in ${hoursInt} hours (less than 2 days)`
        ),
        hoursLeft,
        alert: 'yellow'
      };
    } else {
      const daysLeft = Math.round(hoursLeft / 24);
      return {
        text: t(
          `🟢 AMAN. Kapasitas mencukupi, diprediksi penuh dalam ${daysLeft} hari ke depan`,
          `🟢 SAFE. Sufficient capacity, predicted full in ${daysLeft} days from now`
        ),
        hoursLeft,
        alert: 'green'
      };
    }
  };

  // Compute selected TPA forecast details dynamically outside of JSX render blocks to avoid compiler generic parsing bugs
  const tpaForecastData = useMemo(() => {
    if (!selectedTpaForDashboard) return null;
    const tpa = selectedTpaForDashboard;
    const cap = tpa.capacity || 0;
    
    let baseInflow = 650;
    let maxCapTons = 8000;
    if (tpa.name === 'Bantargebang') {
      baseInflow = 7800;
      maxCapTons = 85000;
    } else if (tpa.name === 'Sunter TPST') {
      baseInflow = 1500;
      maxCapTons = 16000;
    } else if (tpa.name === 'Kedoya') {
      baseInflow = 550;
      maxCapTons = 6000;
    } else if (tpa.name === 'Duri Kosambi') {
      baseInflow = 650;
      maxCapTons = 7500;
    } else if (tpa.name === 'Rawa Bunga') {
      baseInflow = 800;
      maxCapTons = 8500;
    }

    const liveInflow = Math.round(baseInflow * (inflowModifier / 100));
    const liveRecycled = Math.round(liveInflow * (recyclingRate / 100) * (compressRatio / 1.2));
    const liveProcessed = Math.round(liveInflow * 0.12 * compressRatio);
    const netDailyAddedTons = Math.max(15, liveInflow - liveRecycled - liveProcessed);

    const dailyPercentGrowthBase = tpa.name === 'Bantargebang' ? 6 : tpa.name === 'Sunter TPST' ? 12 : 18;
    const inflowMultiplier = inflowModifier / 100;
    const mitigationFactor = Math.max(0.04, 1 - (recyclingRate / 100) * (compressRatio / 1.1));
    const dailyPercentGrowth = dailyPercentGrowthBase * inflowMultiplier * mitigationFactor;

    const d0 = cap;
    const d1 = Math.min(100, Math.round(cap + dailyPercentGrowth * 1));
    const d2 = Math.min(100, Math.round(cap + dailyPercentGrowth * 2));
    const d3 = Math.min(100, Math.round(cap + dailyPercentGrowth * 3));
    const d4 = Math.min(100, Math.round(cap + dailyPercentGrowth * 4));
    const d5 = Math.min(100, Math.round(cap + dailyPercentGrowth * 5));

    const chartData = [
      {
        day: t('Hari 0 (Kini)', 'Day 0 (Now)'),
        'Tingkat Saturation (%)': d0,
        'Inflow Gross (Ton/hari)': liveInflow,
        'Terolah & Terpilah (Ton)': liveRecycled + liveProcessed,
        'Netto Masuk TPA (Ton)': netDailyAddedTons,
        'Saturasi': d0,
        'Inflow': liveInflow,
        'Outflow': liveRecycled + liveProcessed,
        'Net': netDailyAddedTons,
        'Estimasi Tunggu (Menit)': Math.round(tpa.queue ? tpa.queue * 1.5 : 20)
      },
      {
        day: t('Hari 1', 'Day 1'),
        'Tingkat Saturation (%)': d1,
        'Inflow Gross (Ton/hari)': liveInflow,
        'Terolah & Terpilah (Ton)': liveRecycled + liveProcessed,
        'Netto Masuk TPA (Ton)': netDailyAddedTons,
        'Saturasi': d1,
        'Inflow': liveInflow,
        'Outflow': liveRecycled + liveProcessed,
        'Net': netDailyAddedTons,
        'Estimasi Tunggu (Menit)': Math.round((tpa.queue ? tpa.queue * 1.5 : 20) * (1 + (d1 - d0) / 100))
      },
      {
        day: t('Hari 2', 'Day 2'),
        'Tingkat Saturation (%)': d2,
        'Inflow Gross (Ton/hari)': liveInflow,
        'Terolah & Terpilah (Ton)': liveRecycled + liveProcessed,
        'Netto Masuk TPA (Ton)': netDailyAddedTons,
        'Saturasi': d2,
        'Inflow': liveInflow,
        'Outflow': liveRecycled + liveProcessed,
        'Net': netDailyAddedTons,
        'Estimasi Tunggu (Menit)': Math.round((tpa.queue ? tpa.queue * 1.5 : 20) * (1 + (d2 - d0) / 100))
      },
      {
        day: t('Hari 3', 'Day 3'),
        'Tingkat Saturation (%)': d3,
        'Inflow Gross (Ton/hari)': liveInflow,
        'Terolah & Terpilah (Ton)': liveRecycled + liveProcessed,
        'Netto Masuk TPA (Ton)': netDailyAddedTons,
        'Saturasi': d3,
        'Inflow': liveInflow,
        'Outflow': liveRecycled + liveProcessed,
        'Net': netDailyAddedTons,
        'Estimasi Tunggu (Menit)': Math.round((tpa.queue ? tpa.queue * 1.5 : 20) * (1 + (d3 - d0) / 100))
      },
      {
        day: t('Hari 4', 'Day 4'),
        'Tingkat Saturation (%)': d4,
        'Inflow Gross (Ton/hari)': liveInflow,
        'Terolah & Terpilah (Ton)': liveRecycled + liveProcessed,
        'Netto Masuk TPA (Ton)': netDailyAddedTons,
        'Saturasi': d4,
        'Inflow': liveInflow,
        'Outflow': liveRecycled + liveProcessed,
        'Net': netDailyAddedTons,
        'Estimasi Tunggu (Menit)': Math.round((tpa.queue ? tpa.queue * 1.5 : 20) * (1 + (d4 - d0) / 100))
      },
      {
        day: t('Hari 5', 'Day 5'),
        'Tingkat Saturation (%)': d5,
        'Inflow Gross (Ton/hari)': liveInflow,
        'Terolah & Terpilah (Ton)': liveRecycled + liveProcessed,
        'Netto Masuk TPA (Ton)': netDailyAddedTons,
        'Saturasi': d5,
        'Inflow': liveInflow,
        'Outflow': liveRecycled + liveProcessed,
        'Net': netDailyAddedTons,
        'Estimasi Tunggu (Menit)': Math.round((tpa.queue ? tpa.queue * 1.5 : 20) * (1 + (d5 - d0) / 100))
      }
    ];

    const predictionInfo = getTPAPrediction(tpa.name, cap);
    const detourAlternative = facilitiesList
      .filter(f => f.type === 'tpa' && f.name !== tpa.name && !f.locked)
      .sort((a, b) => (a.capacity || 0) - (b.capacity || 0))[0] || facilitiesList.find(f => f.type === 'tpa' && f.name !== tpa.name);

    return {
      tpa,
      cap,
      maxCapTons,
      liveInflow,
      liveRecycled,
      liveProcessed,
      netDailyAddedTons,
      dailyPercentGrowth,
      d5,
      chartData,
      predictionInfo,
      detourAlternative
    };
  }, [selectedTpaForDashboard, inflowModifier, recyclingRate, compressRatio, facilitiesList]);

  // Speed and location-based dynamic ETA calculation
  const calculateETA = (truck: Truck): string => {
    if (truck.status === 'idle' || !truck.isMoving || truck.speed <= 0) {
      return 'N/A';
    }
    
    const index = truck.currentWaypointIndex || 0;
    const list = truck.waypoints || [];
    if (list.length === 0) return 'N/A';
    
    let totalDeg = 0;
    // Current coordinates to next waypoint
    if (index < list.length) {
      const nextPt = list[index];
      totalDeg += Math.sqrt((truck.coords[0] - nextPt[0])**2 + (truck.coords[1] - nextPt[1])**2);
    }
    // Subsequent waypoints
    for (let i = index; i < list.length - 1; i++) {
      const pt1 = list[i];
      const pt2 = list[i+1];
      totalDeg += Math.sqrt((pt1[0] - pt2[0])**2 + (pt1[1] - pt2[1])**2);
    }
    
    const distanceKm = Number((totalDeg * 111).toFixed(1)); // Approx 111 km per degree lat
    const speed = truck.speed > 5 ? truck.speed : 30; // Safety clamp
    const hours = distanceKm / speed;
    const totalMins = Math.round(hours * 60);
    
    if (totalMins <= 1) {
      return 'Segera Tiba';
    }
    
    const arrival = new Date(Date.now() + totalMins * 60 * 1000);
    const wibHrs = String(arrival.getHours()).padStart(2, '0');
    const wibMins = String(arrival.getMinutes()).padStart(2, '0');
    
    return `${totalMins} mnt (${distanceKm} km · ${wibHrs}:${wibMins} WIB)`;
  };

  // AI chat states
  const [chatInputs, setChatInputs] = useState<{ [truckId: string]: string }>({});
  const [truckChats, setTruckChats] = useState<{ [truckId: string]: ChatMessage[] }>({});
  const [aiLoading, setAiLoading] = useState(false);

  // Manual operators notes state
  const [truckNotes, setTruckNotes] = useState<{ [truckId: string]: string }>({});

  // Fleet wide dynamic stats (animated)
  const [liveStats, setLiveStats] = useState({
    sampahHari: 141.2,
    kmTempuh: 3840,
    tripSelesai: 67,
    pelanggaran: 2,
    darurat: 3
  });

  // Hot alerts / notifications
  const [toasts, setToasts] = useState<ToastAlert[]>([
    { id: '1', type: 'red', icon: '🚨', message: 'Kecelakaan terdeteksi: TRK-018 di Jl. Perintis Kemerdekaan.', timestamp: '10:52:15' },
    { id: '2', type: 'purple', icon: '🛠️', message: 'Malfungsi Hidrolik: TRK-016 mogok di Sudirman.', timestamp: '10:48:10' },
    { id: '3', type: 'amber', icon: '⛽', message: 'BBM Kritis (<20%): TRK-004 membutuhkan suplai solar di Senen.', timestamp: '10:43:08' }
  ]);
  const [currentToastIdx, setCurrentToastIdx] = useState(0);

  // Map references
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const tileLayerRef = useRef<any>(null);
  const markersRef = useRef<{ [truckId: string]: any }>({});
  const routeLinesRef = useRef<{ [truckId: string]: any }>({});
  const facilityMarkersRef = useRef<any[]>([]);
  const bulkyMarkersRef = useRef<{ [id: string]: any }>({});

  // OpenStreetMap and dynamic views setup state
  const [mapInstance, setMapInstance] = useState<any>(null);
  const [mapStyle, setMapStyle] = useState<'osm-satellite' | 'osm-street' | 'osm-humanitarian' | 'dark-mode'>('dark-mode');
  const [syncView, setSyncView] = useState<boolean>(true);
  const [directionsStatus, setDirectionsStatus] = useState<{ active: boolean }>({ active: false });

  // Selected truck getter helper
  const selectedTruck = useMemo(() => {
    return trucks.find(t => t.id === selectedTruckId) || null;
  }, [trucks, selectedTruckId]);

  // Calculate stats summary across currently loaded trucks
  const statsSummary = useMemo(() => {
    const total = trucks.length;
    const onRoute = trucks.filter(t => t.status === 'active').length;
    const warning = trucks.filter(t => t.status === 'warning').length;
    const violation = trucks.filter(t => t.status === 'violation').length;
    const breakdown = trucks.filter(t => t.status === 'breakdown').length;
    const accident = trucks.filter(t => t.status === 'accident').length;
    const idle = trucks.filter(t => t.status === 'idle').length;
    const darurat = breakdown + accident;

    return { total, onRoute, warning, violation, darurat, idle };
  }, [trucks]);

  // Automatically pan the map to keep the tracked truck centered when Sync View is active
  useEffect(() => {
    if (syncView && selectedTruck && mapInstance) {
      mapInstance.setView(selectedTruck.coords, mapInstance.getZoom());
    }
  }, [selectedTruck?.coords?.[0], selectedTruck?.coords?.[1], syncView, mapInstance]);

  // Fetch status of Google Maps Directions API key
  useEffect(() => {
    fetch('/api/directions/status')
      .then(res => res.json())
      .then(data => setDirectionsStatus(data))
      .catch(() => {});
  }, []);

  // Sync selected truck path with GMaps Directions API if active
  useEffect(() => {
    if (!selectedTruckId || !selectedTruck || !directionsStatus.active) return;
    if ((selectedTruck as any).isGmapsSynced) return;

    const syncRoute = async () => {
      try {
        const res = await fetch('/api/directions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            origin: selectedTruck.startCoords,
            destination: selectedTruck.endCoords
          })
        });
        if (res.ok) {
          const data = await res.json();
          if (data.waypoints && data.waypoints.length > 0) {
            setTrucks(prev => prev.map(t => {
              if (t.id === selectedTruckId) {
                return {
                  ...t,
                  waypoints: data.waypoints,
                  isGmapsSynced: true
                };
              }
              return t;
            }));
          }
        }
      } catch (err) {
        console.error("Failed to query dynamic Google routes:", err);
      }
    };

    syncRoute();
  }, [selectedTruckId, directionsStatus.active, selectedTruck?.startCoords?.[0], selectedTruck?.endCoords?.[0], selectedTruck]);

  // Master telemetry ticks: update trucks coordinates smoothly
  useEffect(() => {
    const initial = getInitialTrucks();
    setTrucks(initial);

    // Dynamic stats slow count-up accumulator
    const statsTimer = setInterval(() => {
      setLiveStats(prev => ({
        sampahHari: +(prev.sampahHari + 0.1).toFixed(1),
        kmTempuh: prev.kmTempuh + Math.floor(Math.random() * 2) + 1,
        tripSelesai: prev.tripSelesai + (Math.random() > 0.85 ? 1 : 0),
        pelanggaran: prev.pelanggaran,
        darurat: prev.darurat
      }));

      // Dynamically simulate time passing for active operators & drivers!
      setTrucks(prevTrucks => {
        return prevTrucks.map(tr => {
          if (!tr.isMoving) {
            return tr;
          }
          // Increment driving and work hours slightly as they drive
          const deltaHours = 0.1; // 6 minutes simulated
          const nextDriveHours = Number((tr.driveHours + deltaHours).toFixed(1));
          const nextWorkHours = Number((tr.workHours + deltaHours).toFixed(1));
          
          let nextStatus = tr.status;
          let updatedViolations = [...(tr.violations || [])];
          
          if (nextDriveHours >= 4.0 && !tr.violations.some(v => v.includes("Kelebihan Mengemudi"))) {
            nextStatus = 'warning';
            updatedViolations = ["Kelebihan Mengemudi > 4 Jam", ...updatedViolations];
            
            // Push active warning into notifications
            const newId = 'AUTO-' + Math.floor(Math.random() * 10000);
            const timestampStr = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
            const alertMsg = `Kelebihan Mengemudi: Driver ${tr.id} (${tr.driver}) telah menyetir ${nextDriveHours} jam tanpa istirahat. Harap arahkan istirahat segera!`;
            
            setNotifications(prev => [
              {
                id: newId,
                type: 'warning',
                icon: '⚠️',
                title: 'Standar Berkendara Terlampaui',
                message: alertMsg,
                timestamp: timestampStr,
                resolved: false,
                category: 'Kepatuhan',
                truckId: tr.id
              },
              ...prev
            ]);
          }

          // Rule implementation: Driver > 8 hours automatic notification & "Violation" status/indicator
          let finalWorkHours = nextWorkHours;
          let finalDriveHours = nextDriveHours;
          let finalBreakHours = tr.breakHours;
          let finalDriver = tr.driver;
          let ratingVal = tr.rating;

          if (nextWorkHours > 8.0 && !tr.violations.some(v => v.includes("Shift Kerja > 8 Jam"))) {
            // Roll a dice! Only a 10% (0.10) chance of failing to change shift and triggering violation.
            // 90% chance they automatically perform shift change successfully.
            const willAutoSwap = Math.random() < 0.90;
            const timestampStr = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

            if (willAutoSwap) {
              const standbyPool = ["Joni Hendrata", "Suparman Sukro", "Gatot Subroto", "Rully Cahyadi", "Syarif Hidayatollah", "Wahyu Nugroho", "Asep Sunandar", "Agung Laksono", "Hadi Sunyoto", "Darmawan"];
              const activeDrivers = prevTrucks.map(t => t.driver);
              const available = standbyPool.filter(d => !activeDrivers.includes(d));
              const newDriver = available[Math.floor(Math.random() * available.length)] || standbyPool[0];

              finalDriver = newDriver;
              finalWorkHours = 0.0;
              finalDriveHours = 0.0;
              finalBreakHours = 0.0;
              ratingVal = Number((4.1 + Math.random() * 0.8).toFixed(1));

              // Return to active / clean state
              nextStatus = 'active';

              // Push success notifications
              const swapId = 'AUTO-SWAP-' + Math.floor(Math.random() * 10000);
              setNotifications(prev => [
                {
                  id: swapId,
                  type: 'feedback',
                  icon: '🔄',
                  title: `Rotasi Shift Terjadwal: ${tr.id}`,
                  message: `Kepatuhan Driver: Driver Utama ${tr.driver} digantikan aman oleh driver standby ${newDriver} sebelum lewat jam kerja malam di posko harian. Jam kerja direset ke 0.0 Jam.`,
                  timestamp: timestampStr + " WIB",
                  resolved: true,
                  category: 'Kepatuhan',
                  truckId: tr.id
                },
                ...prev
              ]);

              setToasts(prev => [
                {
                  id: 'TOAST-' + swapId,
                  type: 'purple',
                  icon: '🔄',
                  message: `[Kepatuhan Sistem] Rotasi otomatis berhasil di ${tr.id} demi cegah overshift.`,
                  timestamp: timestampStr
                },
                ...prev
              ]);
            } else {
              // Trigger violation (10% probability)
              nextStatus = 'violation';
              updatedViolations = ["Shift Kerja > 8 Jam (Tanpa Ganti Shift)", ...updatedViolations];
              
              const newId = 'AUTO-SHIFT-' + Math.floor(Math.random() * 10000);
              const alertMsg = `PELANGGARAN SHIFT (AI): Driver ${tr.id} (${tr.driver}) terus bertugas melampaui batas 8 jam kerja (Total: ${nextWorkHours} jam) tanpa diganti! Segera ketuk "Ganti Shift" di Detail/Dashboard.`;
              
              setNotifications(prev => [
                {
                  id: newId,
                  type: 'danger',
                  icon: '🚨',
                  title: 'Pelanggaran Batas Jam Shift Kerja',
                  message: alertMsg,
                  timestamp: timestampStr + " WIB",
                  resolved: false,
                  category: 'Kepatuhan',
                  truckId: tr.id
                },
                ...prev
              ]);

              // Add toast
              setToasts(prev => [
                {
                  id: 'TOAST-' + newId,
                  type: 'red',
                  icon: '🚨',
                  message: `[LIMIT SHIFT] ${tr.id} (${tr.driver}) melanggar batas 8 jam!`,
                  timestamp: timestampStr
                },
                ...prev
              ]);
            }
          }

          return {
            ...tr,
            driver: finalDriver,
            driveHours: finalDriveHours,
            workHours: finalWorkHours,
            breakHours: finalBreakHours,
            rating: ratingVal,
            status: nextStatus,
            violations: updatedViolations
          };
        });
      });
    }, 4000);

    // Dynamic TPA capacities slow accumulator
    const facilitiesTimer = setInterval(() => {
      setFacilitiesList(prev => {
        return prev.map(f => {
          if (f.type === 'tpa') {
            const increment = f.name === 'Bantargebang' ? 0.015 : 0.025;
            const newCap = f.capacity ? Math.min(100, f.capacity + increment) : 0;
            // Realistically update queue too
            const direction = Math.random() > 0.6 ? 1 : Math.random() > 0.6 ? -1 : 0;
            const newQueue = f.queue ? Math.max(10, f.queue + direction * Math.floor(Math.random() * 2)) : f.queue;
            return {
              ...f,
              capacity: Number(newCap.toFixed(2)),
              queue: newQueue
            };
          }
          return f;
        });
      });
    }, 4500);

    // Auto toast rotater every 14 seconds
    const toastTimer = setInterval(() => {
      setCurrentToastIdx(prev => (prev + 1) % toasts.length);
    }, 14000);

    return () => {
      clearInterval(statsTimer);
      clearInterval(facilitiesTimer);
      clearInterval(toastTimer);
    };
  }, []);

  // Fleet smooth locator animator: moves truck positions along route lines
  useEffect(() => {
    if (trucks.length === 0) return;

    const tickInterval = setInterval(() => {
      setTrucks(prevTrucks => {
        return prevTrucks.map(truck => {
          if (!truck.isMoving) return truck;

          const route = truck.waypoints;
          if (route.length === 0) return truck;

          // Increment navigation trajectory progress according to its speed with dynamic fluctuation
          let nextSpeed = truck.speed;
          if (truck.isMoving && truck.status !== 'idle') {
            const speedChange = (Math.random() - 0.5) * 5; // Fluctuate up/down slightly
            nextSpeed = Math.round(Math.max(20, Math.min(85, truck.speed + speedChange)));
          }

          const speedFactor = nextSpeed * 0.000185; 
          let nextProgress = truck.routeProgress + speedFactor;
          let nextWpIdx = truck.currentWaypointIndex;

          if (nextProgress >= 1.0) {
            nextProgress = 0.0;
            nextWpIdx = (nextWpIdx + 1) % (route.length - 1);
          }

          const p1 = route[nextWpIdx];
          const p2 = route[nextWpIdx + 1] || p1;

          // Calculate interpolated lat/lng points
          const currentLat = p1[0] + (p2[0] - p1[0]) * nextProgress;
          const currentLng = p1[1] + (p2[1] - p1[1]) * nextProgress;

          // Update Leaflet marker directly without triggering general React re-renders! (Super efficient!)
          const leafMarker = markersRef.current[truck.id];
          if (leafMarker) {
            leafMarker.setLatLng([currentLat, currentLng]);
          }

          // Update Leaflet route line representation (Selected vs Normal vs Faulty)
          const leafPolyline = routeLinesRef.current[truck.id];
          if (leafPolyline && mapInstanceRef.current) {
            // Re-render lines elegantly
            const isSelected = selectedTruckId === truck.id;
            const routeColor = truck.isEWaste
              ? '#00f5ff'
              : truck.status === 'violation' 
                ? '#ff5252' 
                : isSelected 
                  ? '#00e676' 
                  : '#00e676';
            const weight = isSelected ? 4 : 2.5;
            const opacity = isSelected ? 0.95 : 0.22;

            leafPolyline.setStyle({
              color: routeColor,
              weight: weight,
              opacity: opacity
            });
          }

          return {
            ...truck,
            speed: nextSpeed,
            coords: [currentLat, currentLng],
            routeProgress: nextProgress,
            currentWaypointIndex: nextWpIdx
          };
        });
      });
    }, 200);

    return () => clearInterval(tickInterval);
  }, [trucks.length, selectedTruckId]);

  // Leaflet.js constructor lifecycle integration
  useEffect(() => {
    if (!mapContainerRef.current) return;
    const L = (window as any).L;
    if (!L) {
      console.warn("Leaflet holds undefined globally at initial load. Postponing map render.");
      return;
    }

    const map = L.map('map-canvas', {
      zoomControl: false,
      attributionControl: false,
      fadeAnimation: true,
      zoomAnimation: true
    }).setView([-6.2088, 106.8456], 11.5);

    mapInstanceRef.current = map;
    setMapInstance(map);

    // Draw static landfills, workshops, depots on mount
    FACILITIES.forEach(facility => {
      let iconHtml = '';
      let colorClass = '#448aff';

      if (facility.type === 'tpa') {
        const cap = facility.capacity || 0;
        colorClass = cap > 80 ? '#ff5252' : cap > 50 ? '#ffab40' : '#00e676';
        iconHtml = `
          <div class="relative flex flex-col items-center select-none">
            <div class="w-9 h-9 flex items-center justify-center rounded-xl bg-dark-950 border-2 font-disp font-semibold text-xs text-white" 
                 style="border-color: ${colorClass}; filter: drop-shadow(0 0 6px ${colorClass}aa);">
              ⬡
            </div>
            <div class="mt-1 px-1.5 py-0.5 rounded bg-dark-900 border border-white/5 font-sans font-medium text-[9px] text-[#efefef] whitespace-nowrap shadow-md">
              ${facility.name} (${facility.queue} Q)
            </div>
          </div>
        `;
      } else if (facility.type === 'ewaste') {
        colorClass = '#00f5ff';
        const cap = facility.capacity || 0;
        iconHtml = `
          <div class="relative flex flex-col items-center select-none">
            <div class="w-9 h-9 flex items-center justify-center rounded-xl bg-dark-950 border-2 font-disp font-bold text-xs" 
                 style="border-color: ${colorClass}; color: ${colorClass}; background: #00f5ff10; filter: drop-shadow(0 0 8px #00f5ffcc);">
              ⚡
            </div>
            <div class="mt-1 px-1.5 py-0.5 rounded bg-dark-900 border border-[#00f5ff]/20 font-sans font-medium text-[9px] text-[#00f5ff] whitespace-nowrap shadow-md">
              📟 ${facility.name} (${facility.queue} Q)
            </div>
          </div>
        `;
      } else if (facility.type === 'depot') {
        colorClass = '#448aff';
        iconHtml = `
          <div class="relative flex flex-col items-center">
            <div class="w-8 h-8 flex items-center justify-center rounded-full bg-dark-950 border-2 text-white" 
                 style="border-color: ${colorClass}; shadow: 0 0 4px ${colorClass};">
              ◈
            </div>
            <div class="mt-0.5 font-bold text-[8px] tracking-wide text-blue-300 uppercase whitespace-nowrap">${facility.name}</div>
          </div>
        `;
      } else if (facility.type === 'workshop') {
        colorClass = '#ce93d8';
        iconHtml = `
          <div class="relative flex flex-col items-center">
            <div class="w-8 h-8 flex items-center justify-center rounded-full bg-dark-950 border-2 text-white" 
                 style="border-color: ${colorClass}; font-size:11px;">
              ⚙
            </div>
            <div class="mt-0.5 font-bold text-[8px] tracking-wide text-purple-300 uppercase whitespace-nowrap">${facility.name}</div>
          </div>
        `;
      } else if (facility.type === 'spbu') {
        colorClass = '#00e5ff';
        iconHtml = `
          <div class="relative flex flex-col items-center">
            <div class="w-8 h-8 flex items-center justify-center rounded-full bg-dark-950 border-2 text-white" 
                 style="border-color: ${colorClass}; font-size:11px;">
              ⛽
            </div>
            <div class="mt-0.5 font-bold text-[8px] tracking-wide text-teal-300 uppercase whitespace-nowrap">${facility.name}</div>
          </div>
        `;
      }

      const facMarkerIcon = L.divIcon({
        html: iconHtml,
        className: 'facility-marker-div',
        iconSize: [60, 60],
        iconAnchor: [30, 30]
      });

      const leafFacMarker = L.marker(facility.coords, { icon: facMarkerIcon }).addTo(map);
      
      // Bind interactive click listener for TPAs to show detailed forecast graph dashboard modal
      if (facility.type === 'tpa') {
        leafFacMarker.on('click', () => {
          if ((window as any).showTpaDashboard) {
            (window as any).showTpaDashboard(facility.name);
          }
        });
      }

      facilityMarkersRef.current.push(leafFacMarker);
    });

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Dynamic sync of map layers using OpenStreetMap & Free Geospatial Providers
  useEffect(() => {
    if (!mapInstance) return;
    const L = (window as any).L;
    if (!L) return;

    if (tileLayerRef.current) {
      mapInstance.removeLayer(tileLayerRef.current);
    }

    let url = '';
    let maxZoom = 19;
    let attributionStr = '';

    switch (mapStyle) {
      case 'osm-satellite':
        // High-resolution satellite tiles from Esri World Imagery
        url = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
        attributionStr = 'Tiles © Esri — Source: Esri & GIS Community';
        maxZoom = 19;
        break;
      case 'osm-street':
        // Standard OpenStreetMap Mapnik
        url = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
        attributionStr = '© OpenStreetMap contributors';
        maxZoom = 19;
        break;
      case 'osm-humanitarian':
        // OSM Humanitarian style focused on logistics/roads
        url = 'https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png';
        attributionStr = '© OpenStreetMap contributors, HOT';
        maxZoom = 19;
        break;
      case 'dark-mode':
        // Beautiful dark carbon basemap from CartoDB
        url = 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png';
        attributionStr = '© OpenStreetMap contributors, © CartoDB';
        maxZoom = 19;
        break;
    }

    tileLayerRef.current = L.tileLayer(url, {
      maxZoom: maxZoom,
      attribution: attributionStr
    }).addTo(mapInstance);
  }, [mapStyle, mapInstance]);

  // Update dynamic truck pins and paths on maps upon changes
  useEffect(() => {
    const L = (window as any).L;
    const map = mapInstanceRef.current;
    if (!L || !map || trucks.length === 0) return;

    // Repopulate map layers
    trucks.forEach(truck => {
      const color = truck.isEWaste
        ? '#00f5ff' // Special glowing cyan for B3 E-waste
        : truck.status === 'active' 
          ? '#00e676' 
          : truck.status === 'warning' 
            ? '#ffab40' 
            : truck.status === 'violation' 
              ? '#ff5252' 
              : truck.status === 'idle' 
                ? '#888888' 
                : '#ce93d8'; // breakdown / accident

      // 1. Setup / update polylines
      if (!routeLinesRef.current[truck.id]) {
        const polylineOptions = {
          color: color,
          weight: selectedTruckId === truck.id ? 4 : 2.5,
          opacity: selectedTruckId === truck.id ? 0.95 : 0.22,
          className: selectedTruckId === truck.id 
            ? 'glowing-route-line font-bold' 
            : truck.isEWaste
              ? 'animate-flow-dash font-semibold'
              : truck.status === 'active' 
                ? 'animate-flow-dash' 
                : 'dashed-route-line'
        };

        const leafLine = L.polyline(truck.waypoints, polylineOptions).addTo(map);
        routeLinesRef.current[truck.id] = leafLine;
      } else {
        // Redraw route dynamically if changed in state
        const leafLine = routeLinesRef.current[truck.id];
        leafLine.setLatLngs(truck.waypoints);
        
        const isSelected = selectedTruckId === truck.id;
        const routeColor = truck.isEWaste
          ? '#00f5ff'
          : truck.status === 'violation' 
            ? '#ff5252' 
            : isSelected 
              ? '#00e676' 
              : '#00e676';
        const weight = isSelected ? 4 : 2.5;
        const opacity = isSelected ? 0.95 : 0.22;

        leafLine.setStyle({
          color: routeColor,
          weight: weight,
          opacity: opacity
        });
      }

      // 2. Setup / update markers
      const isSelected = selectedTruckId === truck.id;
      
      let pulseGlow = '';
      if (truck.isEWaste) {
        pulseGlow = 'animate-pulse-ring';
      } else if (truck.status === 'violation' || truck.status === 'accident') {
        pulseGlow = 'animate-pulse-ring-fast';
      } else if (truck.status === 'active' || truck.status === 'warning') {
        pulseGlow = 'animate-pulse-ring';
      }

      const labelAbove = truck.isEWaste
        ? `<div class="absolute -top-6 left-1/2 -translate-x-1/2 px-1 pb-0.5 pt-0.5 rounded bg-cyan-500/90 text-black text-[7px] font-mono font-bold leading-none border border-white/20 animate-pulse">E-WASTE</div>`
        : truck.status === 'breakdown' || truck.status === 'accident'
          ? `<div class="absolute -top-6 left-1/2 -translate-x-1/2 px-1 py-0.5 rounded bg-purple-500/90 text-black text-[7px] font-mono whitespace-nowrap uppercase tracking-widest leading-none border border-white/20 animate-pulse">${truck.status}</div>`
          : '';

      const divHtml = `
        <div class="relative flex flex-col items-center">
          <!-- Pulsating Signal Ring -->
          ${pulseGlow ? `<div class="absolute w-12 h-12 rounded-full -top-1 bg-black/10 border-2" style="border-color:${color}; animation: pulse-ring 2.0s infinite ease-out;"></div>` : ''}
          
          <!-- Standard Rounded Node Card -->
          <div id="marker-${truck.id}" class="w-10 h-10 rounded-full border-2 bg-dark-900 flex items-center justify-center shadow-2xl transition-all duration-300"
               style="border-color: ${color}; box-shadow: 0 0 12px ${color}aa;">
            <span class="text-sm scale-110 select-none">${truck.isEWaste ? '⚡' : truck.status === 'breakdown' || truck.status === 'accident' ? '⚠️' : '🚛'}</span>
          </div>
          
          ${labelAbove}

          <!-- Rectangular Status Badge -->
          <div class="mt-1 px-1.5 py-0.5 rounded bg-dark-950/95 border border-white/10 text-[8px] font-mono leading-none tracking-tight shadow-md"
               style="color: ${color};">
            ${truck.load}%
          </div>
        </div>
      `;

      const pinIcon = L.divIcon({
        html: divHtml,
        className: `truck-icon-node-${truck.id}`,
        iconSize: [44, 60],
        iconAnchor: [22, 20]
      });

      const getPopupElement = () => {
        const cardHtml = document.createElement('div');
        cardHtml.className = 'w-[280px] bg-dark-900/95 text-white border border-white/10 p-5 rounded-2xl shadow-2xl select-none backdrop-blur-md';
        
        const etaText = calculateETA(truck);
        const areaDesc = truck.status === 'idle' ? 'Gudang Kebersihan' : `${truck.area} → ${truck.targetTpa}`;
        const bbmColor = truck.bbm > 50 ? 'bg-emerald-500' : truck.bbm > 25 ? 'bg-amber-500' : 'bg-red-500';

        cardHtml.innerHTML = `
          <div class="flex items-center gap-3 pb-3 border-b border-white/10">
            <div class="w-9 h-9 rounded-full border-2 flex items-center justify-center font-bold" 
                 style="border-color:${color}; background: ${color}15;">
                <span class="text-base">${truck.isEWaste ? '⚡' : '🚛'}</span>
            </div>
            <div>
              <div class="flex items-center gap-1.5">
                <h4 class="font-disp font-bold text-sm tracking-tight">${truck.id}</h4>
                ${truck.isEWaste ? `<span class="bg-cyan-950 text-cyan-400 border border-cyan-500/30 text-[8px] px-1 rounded font-mono font-bold uppercase tracking-wider animate-pulse">E-Waste B3</span>` : ''}
              </div>
              <p class="text-[10px] text-gray-400 font-sans tracking-wide leading-none">${truck.area} · ${truck.status.toUpperCase()}</p>
              <p class="text-[10px] style="color: ${color};" class="font-semibold mt-1">● ${truck.isEWaste ? 'Operasional B3 Khusus' : 'Beroperasi'} · ${etaText}</p>
            </div>
          </div>

          <!-- Stats grid chips -->
          <div class="flex justify-between gap-1.5 py-3 border-b border-white/10">
            <div class="flex-1 bg-white/[0.04] border border-white/5 p-1.5 rounded-lg text-center">
              <span class="block text-[8px] text-gray-400 font-mono">SPEED</span>
              <span class="font-mono text-[10px] font-medium text-white">${truck.speed} km/h</span>
            </div>
            <div class="flex-1 bg-white/[0.04] border border-white/5 p-1.5 rounded-lg text-center">
              <span class="block text-[8px] text-gray-400 font-mono">EST. ETA</span>
              <span class="font-mono text-[9px] font-medium text-[#00e676]">${etaText.split('(')[0]}</span>
            </div>
            <div class="flex-1 bg-white/[0.04] border border-white/5 p-1.5 rounded-lg text-center">
              <span class="block text-[8px] text-gray-400 font-mono">MUATAN</span>
              <span class="font-mono text-[10px] font-medium text-rose-300">${truck.load}%</span>
            </div>
          </div>

          <!-- Description -->
          <div class="py-3 text-[11px] space-y-1.5 text-gray-300">
            <p><strong class="text-gray-400">Driver:</strong> ${truck.driver} · <span class="bg-emerald-950 border border-emerald-500/30 text-[#00e676] px-1 py-0.2 rounded text-[9px] font-mono font-bold">${truck.plateNo}</span></p>
            <p><strong class="text-gray-400">Armada:</strong> ${truck.truckType} (${truck.capacityTons} Ton)</p>
            <p><strong class="text-gray-400">Rute:</strong> ${areaDesc}</p>
            
            <div class="mt-2 pt-1.5 border-t border-white/5 space-y-1">
              <div class="flex justify-between text-[10px] text-gray-400">
                <span>⏱️ Durasi Mengemudi:</span>
                <span class="${truck.driveHours >= 4.0 ? 'text-red-400 font-extrabold animate-pulse' : 'text-emerald-400 font-bold'}">${truck.driveHours} Jam</span>
              </div>
              <div class="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
                <div class="${truck.driveHours >= 4.0 ? 'bg-red-500 animate-pulse' : 'bg-[#00e676]'} h-full" style="width: ${Math.min(100, (truck.driveHours / 4) * 100)}%"></div>
              </div>
              ${truck.driveHours >= 4.0 ? `
                <div class="p-1 px-1.5 mt-1 bg-red-950/50 border border-red-500/20 text-red-300 text-[8.5px] rounded text-center font-sans tracking-wide">
                  ⚠️ Driver butuh istirahat! Batas 4 jam terlampaui.
                </div>
              ` : ''}
            </div>
          </div>

          <button class="cta-popup-btn w-full mt-2 py-2.5 rounded-xl border border-white/15 bg-white/5 hover:bg-[#00e676]/15 hover:border-[#00e676] text-white text-[11px] font-semibold tracking-wide transition-all cursor-pointer">
            Buka Detail & AI Advisor ▶
          </button>
        `;

        // Inject vanilla click bindings to state engine
        cardHtml.querySelector('.cta-popup-btn')?.addEventListener('click', () => {
          setSelectedTruckId(truck.id);
          setRightPanelOpen(true);
          map.closePopup();
          map.flyTo(truck.coords, 14, { duration: 1.2 });
        });

        return cardHtml;
      };

      if (!markersRef.current[truck.id]) {
        const leafMarker = L.marker(truck.coords, { icon: pinIcon }).addTo(map);

        leafMarker.bindPopup(getPopupElement, {
          closeButton: false,
          className: 'custom-card-container-popup'
        });

        leafMarker.on('click', () => {
          setSelectedTruckId(truck.id);
          setRightPanelOpen(true);
          map.flyTo(truck.coords, 13.5, { duration: 1.0 });
        });

        markersRef.current[truck.id] = leafMarker;
      } else {
        // Redraw and re-bind popups dynamically if status / data updates
        const leafMarker = markersRef.current[truck.id];
        leafMarker.setIcon(pinIcon);
        leafMarker.setLatLng(truck.coords);
        leafMarker.unbindPopup();
        leafMarker.bindPopup(getPopupElement, {
          closeButton: false,
          className: 'custom-card-container-popup'
        });
      }
    });
  }, [trucks, selectedTruckId]);

  // Handle selected truck changes (flies map, opens route highlighting)
  const selectTruck = (id: string) => {
    setSelectedTruckId(id);
    setRightPanelOpen(true);
    const truck = trucks.find(t => t.id === id);
    if (truck && mapInstanceRef.current) {
      mapInstanceRef.current.flyTo(truck.coords, 14, { duration: 1.2 });
    }
  };

  // Dispatch bulky requests harian
  const dispatchBulkyRequest = (id: string) => {
    setBulkyRequests(prev => {
      const updated = prev.map(r => {
        if (r.id === id) {
          const nextStatus = r.status === 'pending' ? 'scheduled' : 'picked_up';
          
          // Trigger notification and toast for the dispatcher
          const timestampStr = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
          
          let notifTitle = '';
          let notifMsg = '';
          let toastMsg = '';
          let toastType: 'amber' | 'purple' = 'amber';

          if (nextStatus === 'scheduled') {
            notifTitle = `Pemberangkatan Tim Bulky Waste: ${r.id}`;
            notifMsg = `Layanan Angkutan: Armada patroli unit reaksi cepat Dinas Lingkungan Hidup DKI Jakarta meluncur menjemput ${r.item} milik ${r.name} di Sektor ${r.area}.`;
            toastMsg = `[JEMPUT BULK] URC meluncur ke ${r.area} untuk penjemputan sampah besar!`;
            toastType = 'purple';
          } else {
            notifTitle = `Sukses Angkut Sampah Besar: ${r.id}`;
            notifMsg = `Terselesaikan harian: Sampah berdimensi besar (${r.item}) seberat ${r.size} berhasil diangkut ke Depo Sektor ${r.area} untuk daur ulang / pengolahan material kayu.`;
            toastMsg = `[BULK SUKSES] Sampah besar ${r.id} berhasil terangkut ke depo!`;
            toastType = 'amber';
          }

          setNotifications(prevNotifs => [
            {
              id: 'NOTIF-DISPATCH-' + Math.floor(Math.random() * 10000),
              type: 'feedback',
              icon: '🛋️',
              title: notifTitle,
              message: notifMsg,
              timestamp: timestampStr + " WIB",
              resolved: true,
              category: 'Tindakan',
              truckId: undefined
            },
            ...prevNotifs
          ]);

          setToasts(prevToasts => [
            {
              id: 'TOAST-DISPATCH-' + Math.floor(Math.random() * 10000),
              type: toastType,
              icon: '🛋️',
              message: toastMsg,
              timestamp: timestampStr
            },
            ...prevToasts
          ]);
          setCurrentToastIdx(0);

          return { ...r, status: nextStatus };
        }
        return r;
      });
      return updated;
    });
  };

  // Expose bulky waste dispatching globally for Leaflet click popups
  useEffect(() => {
    (window as any).dispatchBulkyWaste = (id: string) => {
      dispatchBulkyRequest(id);
    };
    return () => {
      delete (window as any).dispatchBulkyWaste;
    };
  }, [bulkyRequests]);

  // Render Bulky Waste markers onto the Leaflet map dynamically
  useEffect(() => {
    const L = (window as any).L;
    const map = mapInstanceRef.current;
    if (!L || !map) return;

    // Repopulate map layers for bulky request items
    bulkyRequests.forEach(req => {
      if (req.status === 'picked_up') {
        // Remove if it exists
        if (bulkyMarkersRef.current[req.id]) {
          map.removeLayer(bulkyMarkersRef.current[req.id]);
          delete bulkyMarkersRef.current[req.id];
        }
        return;
      }

      const color = req.status === 'scheduled' ? '#448aff' : '#ffab40'; // Scheduled (blue), Pending (amber)
      const labelText = req.status === 'scheduled' ? 'TERJADWAL' : 'PENDING';

      const divHtml = `
        <div class="relative flex flex-col items-center select-none" style="filter: drop-shadow(0 2px 4px rgba(0,0,0,0.5));">
          <!-- Small bouncy element -->
          <div class="w-8 h-8 rounded-xl border border-white/10 bg-dark-900 flex items-center justify-center shadow-lg transition-transform hover:scale-110"
               style="border-color: ${color}; box-shadow: 0 0 10px ${color}88;">
            <span class="text-sm select-none">${req.icon}</span>
          </div>
          <div class="mt-1 px-1.5 py-0.5 rounded bg-dark-950 border border-white/5 text-[7px] font-mono leading-none font-bold uppercase tracking-wider"
               style="color: ${color};">
            ${labelText}
          </div>
        </div>
      `;

      const customIcon = L.divIcon({
        html: divHtml,
        className: `bulky-icon-node-${req.id}`,
        iconSize: [40, 50],
        iconAnchor: [20, 25]
      });

      const popupHtml = document.createElement('div');
      popupHtml.className = 'w-[195px] bg-dark-950 text-white p-3.5 rounded-xl border border-white/10 select-none';
      popupHtml.innerHTML = `
        <div class="flex items-center gap-2 pb-2 border-b border-white/5">
          <span class="text-base">${req.icon}</span>
          <div>
            <h4 class="font-bold text-[11px] text-white leading-tight">${req.item}</h4>
            <span class="text-[8px] font-mono uppercase font-black" style="color: ${color};">${labelText}</span>
          </div>
        </div>
        <div class="py-2 text-[10px] space-y-1 text-gray-400">
          <p>🧑 <strong>Warga:</strong> ${req.name}</p>
          <p>📞 <strong>Telp:</strong> ${req.phone}</p>
          <p>📍 <strong>Sektor:</strong> ${req.area}</p>
          <p>⚖️ <strong>Estimasi:</strong> ${req.size}</p>
        </div>
        <button class="dispatch-popup-inner-btn w-full mt-1 py-1.5 bg-[#ffab40] hover:bg-amber-400 text-black font-extrabold text-[9px] rounded-lg cursor-pointer flex items-center justify-center gap-1 uppercase transition-all">
          ${req.status === 'scheduled' ? '✓ SELESAI ANGKUT' : '🚛 TUGASKAN TIM'}
        </button>
      `;

      popupHtml.querySelector('.dispatch-popup-inner-btn')?.addEventListener('click', () => {
        dispatchBulkyRequest(req.id);
        map.closePopup();
      });

      if (!bulkyMarkersRef.current[req.id]) {
        const leafMarker = L.marker(req.coords, { icon: customIcon }).addTo(map);
        leafMarker.bindPopup(popupHtml, {
          closeButton: false,
          className: 'custom-card-container-popup'
        });
        bulkyMarkersRef.current[req.id] = leafMarker;
      } else {
        const leafMarker = bulkyMarkersRef.current[req.id];
        leafMarker.setIcon(customIcon);
        leafMarker.setLatLng(req.coords);
        leafMarker.unbindPopup();
        leafMarker.bindPopup(popupHtml, {
          closeButton: false,
          className: 'custom-card-container-popup'
        });
      }
    });

    // Clean up markers that are no longer in active requests (i.e., picked up or deleted)
    Object.keys(bulkyMarkersRef.current).forEach(id => {
      const existsInList = bulkyRequests.some(r => r.id === id && r.status !== 'picked_up');
      if (!existsInList) {
        map.removeLayer(bulkyMarkersRef.current[id]);
        delete bulkyMarkersRef.current[id];
      }
    });
  }, [bulkyRequests, mapInstance]);

  // Periodic generator for dynamic citizen complaints & feedbacks (satisfies request 2)
  useEffect(() => {
    const generatorTimer = setInterval(() => {
      // 80% chance every 28 seconds
      if (Math.random() > 0.20) {
        const areas = ['Gambir', 'Senen', 'Menteng', 'Kebayoran Baru', 'Penjaringan', 'Kelapa Gading', 'Duren Sawit', 'Cakung', 'Tebet', 'Menteng', 'Sudirman'];
        const mockFeedbacks = [
          {
            type: 'complaint',
            icon: '💬',
            title: 'Laporan Warga: Ceceran Lindi',
            message: 'Ditemukan genangan air lindi sisa pengangkutan mengeluarkan bau busuk menyengat dan membahayakan pengendara motor.',
          },
          {
            type: 'complaint',
            icon: '💬',
            title: 'Aduan Warga: Penumpukan TPS',
            message: 'Tumpukan sampah basah di TPS lingkungan meluap ke gerbang komplek, butuh segera armada dumper pendorong.',
          },
          {
            type: 'complaint',
            icon: '💬',
            title: 'Aduan CS: Parkir Truk Menghalang',
            message: 'Unit dump truck parkir memakan setengah jalur pertigaan padat pemukiman harian, memicu antrean kendaraan.',
          },
          {
            type: 'feedback',
            icon: '👍',
            title: 'Apresiasi Warga: Kebersihan TPS',
            message: 'Sangat puas dengan tim dumper orange yang membersihkan sisa ceceran pasir & bau lindi dengan disinfektan wangi harian.',
          },
          {
            type: 'feedback',
            icon: '💡',
            title: 'Saran Warga: Pemasangan Bak Pilah',
            message: 'Saran agar dipasang bak penampung sampah pecahan kaca terpisah di dekat pos ronda pelayanan terintegrasi warga.',
          },
          {
            type: 'feedback',
            icon: '👍',
            title: 'Apresiasi Warga: Respon Cepat LH',
            message: 'Terima kasih laporan penumpukan sampah liar di trotoar diselesaikan kurang dari 2 jam harian oleh kru Sektor.',
          }
        ];

        const item = mockFeedbacks[Math.floor(Math.random() * mockFeedbacks.length)];
        const area = areas[Math.floor(Math.random() * areas.length)];
        const truckIds = ["TRK-001", "TRK-002", "TRK-003", "TRK-005", "TRK-006", "TRK-008", "TRK-010", "TRK-012", "TRK-014", "TRK-020", "TRK-026", "TRK-031"];
        const linkTruck = Math.random() > 0.35;
        const linkedTruckId = linkTruck ? truckIds[Math.floor(Math.random() * truckIds.length)] : undefined;

        const newId = 'AUTO-CITIZEN-' + Math.floor(Math.random() * 10000);
        const timestampStr = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

        const finalMsg = linkedTruckId 
          ? `${item.message} (Terkait armada ${linkedTruckId} di Sektor Area ${area})`
          : `${item.message} (Koordinasi Sektor Area ${area})`;

        const newNotif = {
          id: newId,
          type: item.type,
          icon: item.icon,
          title: `${item.title} (${area})`,
          message: finalMsg,
          timestamp: timestampStr + " WIB",
          resolved: false,
          category: 'Masyarakat',
          truckId: linkedTruckId
        };

        setNotifications(prev => [newNotif, ...prev]);

        // Trigger rolling toast
        setToasts(prev => [
          {
            id: 'TOAST-' + newId,
            type: item.type === 'complaint' ? 'amber' : 'purple',
            icon: item.icon,
            message: `[KABAR CS] ${newNotif.title} - ${newNotif.message.substring(0, 48)}...`,
            timestamp: timestampStr
          },
          ...prev
        ]);
        setCurrentToastIdx(0);
      }
    }, 28000); // stable frequency 28s

    return () => clearInterval(generatorTimer);
  }, []);

  // Close AI sidebar
  const closeSidebar = () => {
    setRightPanelOpen(false);
  };

  // Filter trucks list based on search and selected filter pills
  const filteredTrucks = useMemo(() => {
    return trucks.filter(t => {
      const matchSearch = t.id.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          t.driver.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          t.area.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          t.truckType.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (t.isEWaste && (
                            searchQuery.toLowerCase().includes('ewaste') || 
                            searchQuery.toLowerCase().includes('e-waste') || 
                            searchQuery.toLowerCase().includes('b3') || 
                            searchQuery.toLowerCase().includes('elektronik') ||
                            searchQuery.toLowerCase().includes('limbah')
                          ));
      
      if (!matchSearch) return false;

      if (statusFilter === 'Semua') return true;
      if (statusFilter === 'On Route') return t.status === 'active';
      if (statusFilter === 'Warning') return t.status === 'warning' || t.status === 'violation';
      if (statusFilter === 'Darurat') return t.status === 'breakdown' || t.status === 'accident';
      return true;
    });
  }, [trucks, searchQuery, statusFilter]);

  // Execute tactical decisions and adjust municipal fleet state dynamically
  const executeRecommendationAction = (type: string, details: string, customTruckId?: string) => {
    const targetId = customTruckId || selectedTruckId;
    if (targetId) {
      setTrucks(prevTrucks => {
        return prevTrucks.map(truck => {
          if (truck.id !== targetId) {
            // Assistance truck TRK-023 load transfer logic
            if (type === 'Muatan Alih' && truck.id === 'TRK-023') {
              return {
                ...truck,
                load: 85,
                status: 'active',
                isMoving: true,
                speed: 38
              };
            }
            return truck;
          }

          // 1. Fuel replenishment
          if (type.includes('solar') || type.includes('BBM') || type === 'Isi solar SPBU') {
            const dest = truck.targetTpa || "Bantargebang";
            const spbuCoords: [number, number] = [-6.1150, 106.7910]; // SPBU Pluit
            return {
              ...truck,
              bbm: 100,
              status: 'active',
              isMoving: true,
              speed: 40,
              startCoords: truck.coords,
              endCoords: spbuCoords,
              isGmapsSynced: false,
              waypoints: getJakartaRealRoute(truck.area, dest),
              currentWaypointIndex: 0,
              routeProgress: 0.0
            };
          }

          // 2. Route redirection / diversion
          if (type === 'Divert Landfill' || type === 'Alihkan Rute Queue') {
            const newTpa = "Sunter TPST";
            const sunterCoords: [number, number] = [-6.1345, 106.8778];
            const originalTpa = truck.targetTpa || "Bantargebang";
            return {
              ...truck,
              targetTpa: newTpa,
              status: 'active',
              isMoving: true,
              speed: 36,
              startCoords: truck.coords,
              endCoords: sunterCoords,
              isGmapsSynced: false,
              waypoints: getJakartaRealRoute(truck.area, newTpa),
              currentWaypointIndex: 0,
              routeProgress: 0.0,
              isReroutedByAi: true,
              originalTargetTpa: originalTpa,
              aiDivertReason: `Rekomendasi Pintar AI: Pengalihan muatan cerdas ke ${newTpa} demi menghindari antrean kritis di ${originalTpa}.`,
              rerouteTimestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
            };
          }

          // 3. Correction of route deviation (violation)
          if (type === 'Koreksi Rute' || type === 'Ubah Rute' || type === 'Redirect ke Rute Izin') {
            const dest = truck.targetTpa || "Bantargebang";
            const bantarCoords: [number, number] = [-6.3475, 106.9660];
            const originalTpa = truck.targetTpa || "Bantargebang";
            return {
              ...truck,
              status: 'active',
              isMoving: true,
              speed: 35,
              startCoords: truck.coords,
              endCoords: bantarCoords,
              isGmapsSynced: false,
              waypoints: getJakartaRealRoute(truck.area, dest),
              currentWaypointIndex: 0,
              routeProgress: 0.0,
              isReroutedByAi: true,
              originalTargetTpa: originalTpa,
              aiDivertReason: "Koreksi Deviasi: Penyesuaian rute otomatis pasca deteksi pelanggaran koridor jalur hijau instansi.",
              rerouteTimestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
            };
          }

          // 4. Breakdown towing dispatch
          if (type === 'Kirim Towing' || type === 'Derek/Perbaikan') {
            const workshopPos: [number, number] = [-6.1724, 106.8243]; // Bengkel Pusat
            return {
              ...truck,
              status: 'active', // repaired and moving to workshop or tow completed
              isMoving: true,
              speed: 30,
              targetTpa: "Bengkel Pusat",
              startCoords: truck.coords,
              endCoords: workshopPos,
              isGmapsSynced: false,
              waypoints: getJakartaPreciseRoute(truck.coords, workshopPos),
              currentWaypointIndex: 0,
              routeProgress: 0.0
            };
          }

          // 5. Transfer of breakdown load
          if (type === 'Muatan Alih') {
            return {
              ...truck,
              load: 0,
              status: 'idle',
              isMoving: false,
              speed: 0
            };
          }

          // 6. Emergency coordination (ambulance, police)
          if (type.includes('Ambulans') || type.includes('Police') || type.includes('Call')) {
            const depotPos: [number, number] = [-6.2921, 106.8012]; // Depot Selatan coords
            return {
              ...truck,
              status: 'idle',
              load: 0,
              speed: 0,
              isMoving: false,
              startCoords: truck.coords,
              endCoords: depotPos,
              isGmapsSynced: false,
              waypoints: getJakartaPreciseRoute(truck.coords, depotPos),
              currentWaypointIndex: 0,
              routeProgress: 1.0
            };
          }

          // 7. Driver fatigue recovery
          if (type === 'Pesan Istirahat') {
            return {
              ...truck,
              fatigueScore: 0,
              driveHours: 0.0,
              status: 'active',
              isMoving: true,
              speed: 38
            };
          }

          // 8. Return path optimizations
          if (type === 'Reroute Pulang') {
            const newTpa = "Sunter TPST";
            const sunterCoords: [number, number] = [-6.1345, 106.8778];
            return {
              ...truck,
              targetTpa: newTpa,
              load: 55, // Picked up more waste!
              startCoords: truck.coords,
              endCoords: sunterCoords,
              isGmapsSynced: false,
              waypoints: getJakartaRealRoute(truck.area, newTpa),
              currentWaypointIndex: 0,
              routeProgress: 0.0,
              isMoving: true,
              speed: 35
            };
          }

          return truck;
        });
      });
    }

    const alertId = (toasts.length + 1).toString();
    const isCrisis = type.includes('Call') || type.includes('Ambulans') || type.includes('Police') || type.includes('Siaga');
    const isMaintenance = type.includes('Towing') || type.includes('Laporan');

    const newToast: ToastAlert = {
      id: alertId,
      type: isCrisis ? 'red' : isMaintenance ? 'purple' : 'amber',
      icon: type.includes('solar') || type.includes('BBM') ? '⛽' : type.includes('Towing') ? '🛠️' : type.includes('Rest') || type.includes('Istirahat') ? '💤' : type.includes('Rute') || type.includes('Divert') ? '🔀' : '📋',
      message: `Tindakan DIEKSEKUSI: ${type} (${details}) - Sinkronisasi Armada Sukses.`,
      timestamp: new Date().toLocaleTimeString('id-ID')
    };

    setToasts(prev => [newToast, ...prev]);
    setCurrentToastIdx(0);

    // Sync to centralized notifications state
    const newNotifItem = {
      id: "ACT-" + Math.floor(Math.random() * 10000),
      type: isCrisis ? 'danger' : isMaintenance ? 'danger' : 'feedback',
      icon: newToast.icon,
      title: `Tindakan Pengawas: ${type}`,
      message: `Rekomendasi tindakan '${type}' berhasil diaplikasikan ke ${targetId || 'Armada'}. Detail: ${details}`,
      timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      resolved: true,
      category: 'Tindakan',
      truckId: targetId || undefined
    };
    setNotifications(prev => [newNotifItem, ...prev]);
  };

  // Swap shift for driver with > 8 hours
  const replaceDriverShift = (truckId: string) => {
    // 1. Find the truck
    const targetTruck = trucks.find(t => t.id === truckId);
    if (!targetTruck) return;

    // 2. Find eligible drivers in standby (not currently driving any active truck)
    const activeDrivers = trucks.map(t => t.driver);
    const standbyDrivers = ["Joni Hendrata", "Suparman Sukro", "Gatot Subroto", "Rully Cahyadi", "Syarif Hidayatollah", "Wahyu Nugroho", "Asep Sunandar", "Agung Laksono", "Hadi Sunyoto", "Darmawan"].filter(d => !activeDrivers.includes(d));
    
    // Pick one standby driver
    const chosenNewDriver = standbyDrivers.length > 0 ? standbyDrivers[Math.floor(Math.random() * standbyDrivers.length)] : "Kurniawan (Backup Shift)";

    const oldDriver = targetTruck.driver;

    // 3. Update the truck's driver and reset their work metrics
    setTrucks(prevTrucks => {
      return prevTrucks.map(t => {
        if (t.id === truckId) {
          // Clear "Kelebihan Shift Kerja > 8 Jam" from violations history
          const cleanedViolations = (t.violations || []).filter(v => !v.includes("Kelebihan Shift Kerja") && !v.includes("8 Jam"));
          return {
            ...t,
            driver: chosenNewDriver,
            workHours: 0.0,
            driveHours: 0.0,
            breakHours: 0.0,
            rating: Number((4.1 + Math.random() * 0.8).toFixed(1)),
            status: 'active' as const, // return to active status
            violations: cleanedViolations
          };
        }
        return t;
      });
    });

    // 4. Create toast and notification
    const timestampStr = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const toastMsg = {
      id: "SHIFT-" + Math.floor(Math.random() * 10000),
      type: 'purple' as const,
      icon: '🔄',
      message: `[KORIDOR SHIFT] Driver standby ${chosenNewDriver} resmi menggantikan ${oldDriver} di ${truckId} harian.`,
      timestamp: timestampStr
    };
    setToasts(prev => [toastMsg, ...prev]);
    setCurrentToastIdx(0);

    setNotifications(prev => [
      {
        id: "SHIFT-" + Math.floor(Math.random() * 10000),
        type: 'feedback',
        icon: '🔄',
        title: `Ganti Shift Sukses: ${truckId}`,
        message: `Driver standby ${chosenNewDriver} resmi menggantikan driver ${oldDriver} di ${truckId} karena jam kerja telah melebihi batas 8 jam. Indikator jam kerja di-reset kembali ke 0.0 jam.`,
        timestamp: timestampStr + " WIB",
        resolved: true,
        category: 'Kepatuhan',
        truckId: truckId
      },
      ...prev
    ]);
  };

  // Register global TPA popup callback for Leaflet markers
  useEffect(() => {
    (window as any).showTpaDashboard = (name: string) => {
      const found = facilitiesList.find(f => f.name === name);
      if (found) {
        setSelectedTpaForDashboard(found);
      }
    };
    return () => {
      delete (window as any).showTpaDashboard;
    };
  }, [facilitiesList]);

  // Lock a TPA and divert all inbound trucks heading there to an alternative safe landfill
  const toggleLockTpaAndRedirectFleets = (tpaName: string) => {
    // 1. Find the TPA in our state
    const currentTpa = facilitiesList.find(f => f.name === tpaName);
    if (!currentTpa) return;

    const nextLockedState = !currentTpa.locked;

    // 2. Update the TPA state in facilitiesList
    let chosenAlternativeName = "";
    setFacilitiesList(prevList => {
      return prevList.map(f => {
        if (f.name === tpaName) {
          return { ...f, locked: nextLockedState, status: nextLockedState ? 'full' : 'ok' };
        }
        return f;
      });
    });

    const timestampStr = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

    if (nextLockedState) {
      // Find safe alternative TPA that is NOT locked and has the lowest capacity
      const safeAlternative = facilitiesList
        .filter(f => f.type === 'tpa' && f.name !== tpaName && !f.locked)
        .sort((a, b) => (a.capacity || 0) - (b.capacity || 0))[0] || facilitiesList.find(f => f.type === 'tpa' && f.name !== tpaName);

      if (safeAlternative) {
        chosenAlternativeName = safeAlternative.name;

        // Redirect all trucks heading there in real-time
        setTrucks(prevTrucks => {
          let affectedCount = 0;
          const updated = prevTrucks.map(tr => {
            if (tr.targetTpa === tpaName) {
              affectedCount++;
              return {
                ...tr,
                targetTpa: safeAlternative.name,
                isGmapsSynced: false,
                startCoords: tr.coords,
                endCoords: safeAlternative.coords,
                waypoints: getJakartaRealRoute(tr.area, safeAlternative.name),
                currentWaypointIndex: 0,
                routeProgress: 0,
                speed: Math.round(35 + Math.random() * 10), // refresh speed
                isReroutedByAi: true,
                originalTargetTpa: tpaName,
                aiDivertReason: `Mitigasi Darurat: Pengalihan rute taktis akibat penutupan gerbang pembuangan di sektor ${tpaName}.`,
                rerouteTimestamp: timestampStr
              };
            }
            return tr;
          });

          // Send notification of AI rerouting event
          if (affectedCount > 0) {
            setNotifications(prev => [
              {
                id: "DIVERT-" + Math.floor(Math.random() * 10000),
                type: 'warning',
                icon: '🔀',
                title: `AI Reroute Aktif: ${tpaName} Locked`,
                message: `Dekompresi Jalur: Sebanyak ${affectedCount} unit armada pengangkut dialihkan secara otomatis dari TPA ${tpaName} ke ${safeAlternative.name} demi menghindari peningkatan antrean disposal kritis!`,
                timestamp: timestampStr + " WIB",
                resolved: true,
                category: 'Tindakan',
                truckId: undefined
              },
              ...prev
            ]);
          }
          return updated;
        });

        // Add toast alert
        setToasts(prev => [
          {
            id: "DIVERT-TOAST-" + Math.floor(Math.random() * 10000),
            type: 'purple',
            icon: '🔀',
            message: `[LOCK & DIVERT] TPA ${tpaName} ditutup! Armada dialihkan ke ${safeAlternative.name}`,
            timestamp: timestampStr
          },
          ...prev
        ]);
        setCurrentToastIdx(0);
      }
    } else {
      // Unlock: post positive feedback
      setNotifications(prev => [
        {
          id: "DIVERT-UNLOCK-" + Math.floor(Math.random() * 10000),
          type: 'feedback',
          icon: '🔓',
          title: `Disposal TPA Dibuka: ${tpaName}`,
          message: `Gerbang pembuangan di TPA ${tpaName} kembali diaktifkan untuk melayani bongkar muat reguler. Alokasi rute kembali ke kondisi standar.`,
          timestamp: timestampStr + " WIB",
          resolved: true,
          category: 'Tindakan',
          truckId: undefined
        },
        ...prev
      ]);

      setToasts(prev => [
        {
          id: "UNLOCK-TOAST-" + Math.floor(Math.random() * 10000),
          type: 'amber',
          icon: '🔓',
          message: `TPA ${tpaName} dibuka kembali untuk pembuangan umum.`,
          timestamp: timestampStr
        },
        ...prev
      ]);
      setCurrentToastIdx(0);
    }

    // Refresh selected TPA dashboard modal state if applicable
    setSelectedTpaForDashboard(prev => {
      if (prev && prev.name === tpaName) {
        return { ...prev, locked: nextLockedState, status: nextLockedState ? 'full' : 'ok' };
      }
      return prev;
    });
  };

  // Chat conversation messenger submit trigger (Real Server-side Gemini integration!)
  const handleSendMessage = async (truckId: string) => {
    const textMsg = chatInputs[truckId];
    if (!textMsg || !textMsg.trim()) return;

    // Flush client textbox
    setChatInputs(prev => ({ ...prev, [truckId]: '' }));

    const currentMsg: ChatMessage = {
      role: 'user',
      text: textMsg,
      timestamp: new Date().toLocaleTimeString('id-ID', { hour12: false })
    };

    // Update state conversation log
    setTruckChats(prev => ({
      ...prev,
      [truckId]: [...(prev[truckId] || []), currentMsg]
    }));

    setAiLoading(true);

    try {
      // Find historical conversations for context injection
      const chatHistory = truckChats[truckId] || [];

      // POST to our server api `/api/ai-advisor`
      const activeTruck = trucks.find(t => t.id === truckId);

      const response = await fetch('/api/ai-advisor', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          truck: activeTruck,
          chatHistory: chatHistory,
          customMessage: textMsg
        })
      });

      const responseData = await response.json();

      const aiReply: ChatMessage = {
        role: 'ai',
        text: responseData.text,
        timestamp: new Date().toLocaleTimeString('id-ID', { hour12: false })
      };

      setTruckChats(prev => ({
        ...prev,
        [truckId]: [...(prev[truckId] || []), aiReply]
      }));

    } catch (err) {
      console.error("AI Communication error:", err);
    } finally {
      setAiLoading(false);
    }
  };

  // Keyboard layout keypress triggers
  const handleKeyDown = (e: React.KeyboardEvent, truckId: string) => {
    if (e.key === 'Enter') {
      handleSendMessage(truckId);
    }
  };

  // Handle sending a general fleet monitoring chatbot message
  const handleSendMonitoringMessage = async (customText?: string) => {
    const textToSend = customText !== undefined ? customText : generalChatInput;
    if (!textToSend.trim() || generalChatLoading) return;

    if (customText === undefined) {
      setGeneralChatInput('');
    }

    const currentMsg: ChatMessage = {
      role: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
    };

    const newChatHistory = [...generalChatMessages, currentMsg];
    setGeneralChatMessages(newChatHistory);
    setGeneralChatLoading(true);

    try {
      // Compile live fleet summary for intelligent contextual responses
      const fleetSummary = {
        totalTrucks: trucks.length,
        active: trucks.filter(t => t.status === 'active').length,
        warning: trucks.filter(t => t.status === 'warning').length,
        violation: trucks.filter(t => t.status === 'violation').length,
        breakdown: trucks.filter(t => t.status === 'breakdown').length,
        accident: trucks.filter(t => t.status === 'accident').length,
        idle: trucks.filter(t => t.status === 'idle').length,
        tpaStatus: facilitiesList.filter(f => f.type === 'tpa').map(f => ({
          name: f.name,
          capacity: f.capacity,
          queue: f.queue,
          status: f.capacity && f.capacity > 90 ? 'critical' : f.capacity && f.capacity > 60 ? 'busy' : 'optimal'
        }))
      };

      const res = await fetch('/api/monitoring-chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          message: textToSend,
          chatHistory: newChatHistory.slice(-8), // last 8 messages
          fleetSummary: fleetSummary
        })
      });

      const responseData = await res.json();
      
      const aiReply: ChatMessage = {
        role: 'ai',
        text: responseData.text,
        timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
      };

      setGeneralChatMessages(prev => [...prev, aiReply]);
    } catch (err) {
      console.error("AI Assistant general chat error:", err);
      // Fallback response inside simulated/offline conditions
      const aiReply: ChatMessage = {
        role: 'ai',
        text: t(
          `[EcoRoute AI - Mode Simulasi] Terjadi hambatan koneksi ke server asisten pusat. Laporan taktis: saat ini ada ${trucks.filter(t => t.status === 'breakdown' || t.status === 'accident').length} armada dalam status darurat kritis, ${trucks.filter(t => t.status === 'warning').length} unit warning BBM, dan Bantargebang berada di kapasitas ${facilitiesList.find(f => f.name === 'Bantargebang')?.capacity || 94}%.`,
          `[EcoRoute AI - Simulation Mode] Server connection timeout. Tactical report: currently there are ${trucks.filter(t => t.status === 'breakdown' || t.status === 'accident').length} fleet units in critical emergency status, ${trucks.filter(t => t.status === 'warning').length} units on low-fuel warning, and Bantargebang capacity is at ${facilitiesList.find(f => f.name === 'Bantargebang')?.capacity || 94}%.`
        ),
        timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
      };
      setGeneralChatMessages(prev => [...prev, aiReply]);
    } finally {
      setGeneralChatLoading(false);
    }
  };

  // Keyboard trigger for general monitoring chat
  const handleGeneralChatKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSendMonitoringMessage();
    }
  };

  // Save manual notes trigger
  const handleSaveNotes = (truckId: string) => {
    const currentNoteValue = truckNotes[truckId];
    if (currentNoteValue) {
      executeRecommendationAction('Catatan Pengawas', `Notes: "${currentNoteValue.slice(0, 20)}..." disimpan.`);
    }
  };

  // Current ticking date
  const [liveTimeString, setLiveTimeString] = useState('');
  useEffect(() => {
    const timer = setInterval(() => {
      setLiveTimeString(new Date().toLocaleTimeString('id-ID', { hour12: false }));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div id="ecoroute-system" className="flex flex-col h-screen w-screen bg-[#0a0a0a] font-sans antialiased text-[#efefef] select-none overflow-hidden selection:bg-[#00e676]/30">
      
      {/* 1. TOPBAR - 52px */}
      <nav id="ecoroute-topbar" className="h-[52px] min-h-[52px] w-full bg-[#0a0a0a] border-b border-white/5 px-4 flex items-center justify-between z-40 select-none">
        
        {/* Left segment */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="text-[#00e676] text-xl">♻️</span>
            <span className="font-disp font-extrabold text-[#00e676] text-base tracking-tight syne">EcoRoute</span>
          </div>
          <div className="h-4 w-[1px] bg-white/10"></div>
          
          <div className="flex items-center gap-2 px-2 py-0.5 rounded-full bg-[#00e676]/10 border border-[#00e676]/20">
            <div className="w-1.5 h-1.5 rounded-full bg-[#00e676] animate-pulse"></div>
            <span className="font-mono text-[10px] uppercase font-bold text-[#00e676] tracking-wider">LIVE</span>
          </div>
          <div className="h-4 w-[1px] bg-white/10 hidden md:block"></div>
          
          <span className="text-[11px] font-sans text-[#888888] hidden md:block">
            {t('Pusat Komando Armada Sampah DKI Jakarta', 'DKI Jakarta Waste Fleet Command')}
          </span>
        </div>

        {/* Center segment stats pills */}
        <div id="pills-container" className="hidden lg:flex items-center gap-1.5 bg-white/[0.03] p-1 rounded-full border border-white/5">
          <button onClick={() => setStatusFilter('Semua')} className={`px-3 py-1 rounded-full text-[11px] font-medium transition-all flex items-center gap-1.5 cursor-pointer ${statusFilter === 'Semua' ? 'bg-white/5 text-white font-bold' : 'text-gray-400 hover:text-white'}`}>
            <span className="w-1.5 h-1.5 rounded-full bg-[#efefef]"></span>
            <span>{t('Semua', 'All')} [{statsSummary.total}]</span>
          </button>
          
          <button onClick={() => setStatusFilter('On Route')} className={`px-3 py-1 rounded-full text-[11px] font-medium transition-all flex items-center gap-1.5 cursor-pointer ${statusFilter === 'On Route' ? 'bg-[#00e676]/10 text-[#00e676] border border-[#00e676]/20 font-bold' : 'text-gray-400 hover:text-[#00e676]'}`}>
            <span className="w-1.5 h-1.5 rounded-full bg-[#00e676]"></span>
            <span>{t('Dalam Rute', 'On Route')} [{statsSummary.onRoute}]</span>
          </button>

          <button onClick={() => setStatusFilter('Warning')} className={`px-3 py-1 rounded-full text-[11px] font-medium transition-all flex items-center gap-1.5 cursor-pointer ${statusFilter === 'Warning' ? 'bg-[#ffab40]/10 text-[#ffab40] border border-[#ffab40]/20 font-bold' : 'text-gray-400 hover:text-[#ffab40]'}`}>
            <span className="w-1.5 h-1.5 rounded-full bg-[#ffab40]"></span>
            <span>{t('Anomali', 'Anomaly')} [{statsSummary.warning + statsSummary.violation}]</span>
          </button>

          <button onClick={() => setStatusFilter('Darurat')} className={`px-3 py-1 rounded-full text-[11px] font-medium transition-all flex items-center gap-1.5 cursor-pointer ${statusFilter === 'Darurat' ? 'bg-[#ff5252]/10 text-[#ff5252] border border-[#ff5252]/20 font-bold animate-pulse' : 'text-gray-400 hover:text-[#ff5252]'}`}>
            <span className="w-1.5 h-1.5 rounded-full bg-[#ff5252]"></span>
            <span>{t('Darurat', 'Emergency')} [{statsSummary.darurat}]</span>
          </button>
        </div>

        {/* Right segment clock and notifications bell */}
        <div className="flex items-center gap-4">
          {/* OSM Status Badge */}
          <div 
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg border text-[11px] font-semibold tracking-wide transition-all group relative cursor-help bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
          >
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>
              {t('OSM NAVIGASI: AKTIF', 'OSM NAVIGATION: ACTIVE')}
            </span>
            {/* Tooltip on hover */}
            <div className="absolute right-0 top-full mt-2 w-72 bg-[#121212] border border-white/10 text-gray-300 text-[10px] p-3 rounded-lg shadow-xl opacity-0 scale-95 origin-top-right group-hover:opacity-100 group-hover:scale-100 pointer-events-none transition-all duration-200 z-50 leading-relaxed font-sans font-normal">
              <strong className="text-white block mb-1">{t('Status Navigasi OpenStreetMap', 'OpenStreetMap Navigation Status')}</strong>
              <span>
                {t(
                  'Rute perjalanan disinkronisasikan secara live menggunakan OSRM (Open Source Routing Machine) API untuk koordinat jalan tol & arteri di Jakarta secara presisi 100% tanpa kunci API eksternal.',
                  'Travel routes are synchronized live using the OSRM (Open Source Routing Machine) API for precise 100% toll road and arterial coordinates in Jakarta without external API keys.'
                )}
              </span>
            </div>
          </div>

          {/* Sync View Toggle */}
          <button 
            id="sync-view-toggle"
            onClick={() => setSyncView(!syncView)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-[11px] font-semibold tracking-wide transition-all cursor-pointer ${
              syncView 
                ? 'bg-[#00e676]/10 border-[#00e676]/30 text-[#00e676]' 
                : 'bg-white/[0.02] border-white/10 text-gray-400 hover:border-white/20 hover:text-white'
            }`}
            title={selectedTruckId ? t(`Lacak posisi ${selectedTruckId}`, `Track position of ${selectedTruckId}`) : t('Pilih truk untuk melacak posisinya', 'Select a truck to track is position')}
          >
            <div className={`w-2.5 h-2.5 rounded-full transition-all ${
              syncView ? 'bg-[#00e676] animate-pulse shadow-glow' : 'bg-gray-500'
            }`} style={syncView ? { boxShadow: '0 0 8px #00e676' } : {}}></div>
            <span className="font-mono uppercase transition-colors tracking-wider">
              {t('Fokus Peta', 'Sync View')}: {syncView ? t('AUTO AKTIF', 'AUTO ON') : 'OFF'}
            </span>
          </button>

          {/* New Central Terminal Dashboard Toggle */}
          <button 
            onClick={() => { setIsMonitoringDashboardOpen(true); setActiveDashboardTab('tps'); }}
            className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-lg text-[11px] font-bold tracking-wide transition-all shadow-md shadow-emerald-900/10 hover:shadow-emerald-500/10 cursor-pointer animate-pulse shrink-0 border border-emerald-500/30"
          >
            {t('📋 Terminal Monitoring TPS & Supir', '📋 TPS & Driver Monitoring Terminal')}
          </button>

          <button 
            onClick={() => setIsFeedbackFormOpen(true)} 
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-purple-900/80 to-indigo-900/80 border border-purple-500/40 text-purple-200 rounded-lg text-[11px] font-bold tracking-wide transition-all cursor-pointer shadow-sm shadow-purple-900/40 shrink-0 hover:from-purple-800 hover:to-indigo-800"
            title={t('Saluran Pengaduan & Feedback Warga', 'Citizen Complaint & Feedback Channel')}
          >
            {t('💬 Laporkan Kasus (CS)', '💬 Report CSR Case')}
          </button>

          <button 
            onClick={() => setIsGuidelineOpen(true)} 
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-[#1a237e]/80 to-[#0d47a1]/80 border border-blue-500/40 text-blue-200 rounded-lg text-[11px] font-bold tracking-wide transition-all cursor-pointer shadow-sm shadow-blue-900/40 shrink-0 hover:from-[#1565c0] hover:to-[#1e88e5]"
            title={t('Panduan Operasional & Hub Desk', 'Operational Guideline & Hub Desk')}
          >
            {t('📘 Panduan & Prompt', '📘 Guide & Prompt')}
          </button>

          {/* New Premium Lang Switcher Toggle Button */}
          <button 
            id="lang-switcher"
            onClick={() => setLanguage(lang => lang === 'id' ? 'en' : 'id')}
            className="flex items-center gap-1.5 px-2.5 py-1.5 bg-gradient-to-b from-[#151a22] to-[#0e1216] border border-white/10 hover:border-[#00e676]/50 text-[#efefef] hover:text-[#00e676] rounded-lg text-[11px] font-extrabold tracking-wider transition-all cursor-pointer shadow-md shrink-0 focus:outline-none"
            title={language === 'id' ? 'Switch to English' : 'Ubah ke Bahasa Indonesia'}
          >
            {language === 'id' ? '🇮🇩 ID | EN' : '🇬🇧 EN | ID'}
          </button>

          <span className="font-mono text-xs text-[#888888] bg-white/[0.02] px-2.5 py-1 rounded-lg border border-white/5">{liveTimeString || '00:00:00'}</span>
          
          <button 
            onClick={() => setIsNotificationModalOpen(true)} 
            className="relative cursor-pointer hover:scale-105 transition-transform flex items-center justify-center p-2 rounded-lg bg-white/5 border border-white/10 hover:border-white/20"
            title="Buka Pusat Notifikasi & CS Feedback"
          >
            <span className="text-xl leading-none">🔔</span>
            <div className="absolute -top-1.5 -right-1.5 min-w-4 h-4 px-1 bg-red-500 rounded-full text-[9px] text-[#efefef] flex items-center justify-center font-bold">
              {notifications.filter(n => !n.resolved).length}
            </div>
          </button>
        </div>

      </nav>

      {/* MID SECTION - SPLIT LEFT SIDEBAR & RIGHT CANVAS MAP */}
      <main className="flex flex-1 overflow-hidden relative">
        {/* 2. LEFT SIDEBAR (30% WIDTH) */}
        <section id="sidebar-jakarta" className="hidden md:flex flex-col w-[30%] min-w-[315px] bg-[#0e0e0e] border-r border-white/5 shrink-0 select-none h-full overflow-hidden">
          
          {/* Sidebar Tabs Selector */}
          <div className="flex border-b border-white/5 bg-[#0e0e0e] text-[9.5px]">
            <button 
              onClick={() => setActiveSidebarTab('trucks')}
              className={`flex-1 py-3 text-center border-b-2 uppercase font-mono font-extrabold transition-all cursor-pointer ${activeSidebarTab === 'trucks' ? 'text-[#00e676] border-[#00e676]' : 'text-gray-500 border-transparent hover:text-white'}`}
            >
              🚛 {t('Armada', 'Fleet')} ({filteredTrucks.length})
            </button>
            <button 
              onClick={() => setActiveSidebarTab('tpa')}
              className={`flex-1 py-3 text-center border-b-2 uppercase font-mono font-extrabold transition-all relative cursor-pointer ${activeSidebarTab === 'tpa' ? 'text-[#00e676] border-[#00e676]' : 'text-gray-500 border-transparent hover:text-white'}`}
            >
              📊 {t('TPA', 'Landfills')}
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-red-400 animate-ping"></span>
            </button>
            <button 
              onClick={() => setActiveSidebarTab('bulky')}
              className={`flex-1 py-3 text-center border-b-2 uppercase font-mono font-extrabold transition-all relative cursor-pointer ${activeSidebarTab === 'bulky' ? 'text-orange-400 border-orange-400' : 'text-gray-500 border-transparent hover:text-white'}`}
              title={t('Manajemen Sampah Besar DKI', 'DKI Bulky Waste Management')}
            >
              🛋️ {t('Sampah Besar', 'Bulky')}
              <span className="absolute top-1.5 right-0.5 w-1.5 h-1.5 rounded-full bg-orange-400 animate-pulse"></span>
            </button>
            <button 
              onClick={() => setActiveSidebarTab('ai-chat')}
              className={`flex-1 py-3 text-center border-b-2 uppercase font-mono font-extrabold transition-all relative cursor-pointer ${activeSidebarTab === 'ai-chat' ? 'text-[#ce93d8] border-[#ce93d8]' : 'text-gray-500 border-transparent hover:text-white'}`}
            >
              💬 {t('Chat AI', 'AI Chat')}
            </button>
          </div>

          {/* TAB 1: TRUCKS */}
          {activeSidebarTab === 'trucks' && (
            <div className="flex flex-col flex-1 overflow-hidden">
              {/* Header */}
              <div className="p-3 border-b border-white/5 bg-[#0e0e0e]">
                {/* Search */}
                <div className="relative w-full mb-2">
                  <input 
                    type="text" 
                    placeholder={t('Cari ID / supir / area...', 'Search ID / driver / area...')}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-[#151515] border border-white/10 rounded-lg py-1.5 px-3 text-xs text-[#efefef] placeholder-gray-500 focus:outline-none focus:border-[#00e676]/50"
                  />
                  <span className="absolute right-3 top-2 opacity-40">🔍</span>
                </div>

                {/* Filter pills under search inside sidebar */}
                <div className="flex gap-1 overflow-x-auto pb-0.5 custom-scrollbar">
                  {['Semua', 'On Route', 'Darurat'].map(pill => (
                    <button 
                      key={pill}
                      onClick={() => setStatusFilter(pill)}
                      className={`px-3 py-1 rounded text-[10px] border transition-all cursor-pointer whitespace-nowrap ${statusFilter === pill ? 'bg-[#00e676]/20 text-[#00e676] border-[#00e676]/30 font-bold' : 'bg-white/5 text-[#888888] border-white/10 hover:border-white/20'}`}
                    >
                      {pill}
                    </button>
                  ))}
                </div>
              </div>

              {/* Scrollable list */}
              <div className="flex-1 overflow-y-auto p-2 space-y-1 bg-[#0e0e0e] custom-scrollbar">
                {filteredTrucks.length === 0 ? (
                  <div className="py-12 text-center text-gray-500 font-sans">
                    <p className="text-xs">Tidak ada armada cocok dengan filter</p>
                    <button onClick={() => { setSearchQuery(''); setStatusFilter('Semua'); }} className="mt-2 text-[11px] text-[#00e676] hover:underline">Reset Filter</button>
                  </div>
                ) : (
                  filteredTrucks.map(truck => {
                    const isSelected = selectedTruckId === truck.id;
                    const color = truck.isEWaste
                       ? '#00f5ff'
                       : truck.status === 'active' 
                          ? '#00e676' 
                          : truck.status === 'warning' 
                            ? '#ffab40' 
                            : truck.status === 'violation' 
                              ? '#ff5252' 
                              : truck.status === 'idle' 
                                ? '#888888' 
                                : '#ce93d8';

                    const emoji = truck.isEWaste ? '⚡' : truck.status === 'breakdown' || truck.status === 'accident' ? '⚠️' : '🚛';
                    const pulseClass = truck.isEWaste ? 'animate-pulse' : (truck.status === 'violation' || truck.status === 'breakdown' || truck.status === 'accident') ? 'pulse-red' : '';
                    const etaText = calculateETA(truck);

                    return (
                      <div 
                        key={truck.id}
                        onClick={() => selectTruck(truck.id)}
                        className={`p-2.5 rounded flex items-center gap-3 cursor-pointer transition-all ${isSelected ? 'bg-white/[0.04] border-l-[3px]' : 'hover:bg-white/[0.02] border-l-[3px] border-l-transparent opacity-70'}`}
                        style={{ borderLeftColor: isSelected ? color : 'transparent' }}
                      >
                        <div className="flex flex-col items-center shrink-0">
                          <div className={`w-9 h-9 rounded-full border bg-dark-900 flex items-center justify-center text-sm transition-transform ${pulseClass}`}
                               style={{ borderColor: color, background: truck.isEWaste ? '#00f5ff15' : `${color}10` }}>
                            <span>{emoji}</span>
                          </div>
                          <div className="mt-1 bg-white/5 border border-white/10 rounded px-1 text-[8.5px] text-[#efefef] leading-none"
                               style={{ color: truck.isEWaste ? '#00f5ff' : 'inherit', borderColor: truck.isEWaste ? '#00f5ff1a' : '' }}>
                            {truck.load}%
                          </div>
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-start">
                            <span className="text-xs font-bold font-mono tracking-tight text-[#efefef]">{truck.id}</span>
                            <div className="flex items-center gap-1">
                              {truck.isEWaste && (
                                <span className="bg-cyan-950/55 border border-cyan-500/30 text-[#00f5ff] px-1 py-0.2 rounded text-[7.5px] font-mono leading-none font-bold uppercase animate-pulse">B3</span>
                              )}
                              <span className="bg-emerald-950/40 border border-emerald-500/10 text-[#00e676] px-1 py-0.2 rounded text-[8px] font-mono leading-none">{truck.plateNo}</span>
                            </div>
                          </div>
                          <div className="text-[10px] text-gray-300 truncate font-semibold leading-relaxed">{truck.driver}</div>
                          <div className="text-[10px] text-gray-400 truncate">{truck.area} → {truck.targetTpa}</div>
                          <div className="text-[9px] mt-0.5 font-mono flex items-center gap-1.5 flex-wrap">
                            <span className="text-[#00e676]">{truck.speed}km/h</span>
                            <span className="text-[#888888]">•</span>
                            <span className={truck.driveHours >= 4.0 ? 'text-red-400 font-bold animate-pulse font-mono' : 'text-gray-400 font-mono'}>
                              ⏱️ {truck.driveHours}j mudi
                            </span>
                            {truck.isMoving && (
                              <>
                                <span className="text-[#888888]">•</span>
                                <span className="text-emerald-400 font-bold animate-pulse">{etaText.split('(')[0]}</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* TAB 2: TPA DASHBOARD & AI PREDICTIONS */}
          {activeSidebarTab === 'tpa' && (
            <div className="flex-1 flex flex-col overflow-hidden bg-[#0a0a0a]">
              {/* Info banner */}
              <div className="p-3 bg-red-950/20 border-b border-red-900/10 text-red-300 flex items-center gap-2 text-[10px]">
                <span className="text-sm animate-pulse">📢</span>
                <div>
                  <strong className="font-bold">Pusat Komando DLH:</strong> Aliran pembuangan Jakarta harian kritis.
                </div>
              </div>

              {/* Scrollable list */}
              <div className="flex-1 overflow-y-auto p-3 space-y-3 custom-scrollbar">
                {facilitiesList.filter(f => f.type === 'tpa').map(tpa => {
                  const prediction = getTPAPrediction(tpa.name, tpa.capacity || 0);
                  const colorClass = prediction.alert === 'red' ? 'text-red-400 border-red-500/20' : prediction.alert === 'yellow' ? 'text-amber-400 border-amber-500/20' : 'text-emerald-400 border-emerald-500/20';
                  const bgClass = prediction.alert === 'red' ? 'bg-red-950/20' : prediction.alert === 'yellow' ? 'bg-amber-950/20' : 'bg-emerald-950/20';

                  return (
                    <div key={tpa.name} className="bg-white/[0.02] border border-white/5 rounded-xl p-3 space-y-2.5 transition-all hover:bg-white/[0.04]">
                      {/* Name & status */}
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-display font-medium text-xs text-[#efefef] flex items-center gap-1.5">
                            <span className="text-sm">🏢</span> {tpa.name}
                          </h4>
                          <span className="text-[9px] text-gray-500 font-mono">{t('SEKTOR INTEGRITAS DLH', 'DLH INTEGRITY SECTOR')}</span>
                        </div>
                        <div className="flex gap-1.5">
                          <button 
                            onClick={() => {
                              setSelectedTpaForDashboard(tpa);
                            }}
                            className="px-2 py-0.5 rounded bg-[#00e676]/10 text-[#00e676] text-[8.5px] hover:bg-[#00e676]/25 border border-[#00e676]/25 transition-all cursor-pointer font-bold font-sans"
                          >
                            {t('📊 Grafik Detil', '📊 Detailed Chart')}
                          </button>
                          <button 
                            onClick={() => {
                              if (mapInstanceRef.current && tpa.coords) {
                                mapInstanceRef.current.flyTo(tpa.coords, 14, { duration: 1.2 });
                              }
                            }}
                            className="px-2 py-0.5 rounded bg-white/5 text-gray-400 text-[8.5px] hover:text-[#00e676] hover:bg-[#00e676]/10 border border-white/5 transition-all cursor-pointer font-sans"
                          >
                            {t('📌 Map', '📌 Map')}
                          </button>
                        </div>
                      </div>

                      {/* Meter / Visual indicators */}
                      <div>
                        <div className="flex justify-between text-[10px] mb-1 font-mono">
                          <span className="text-gray-400">{t('Kapasitas Terisi', 'Used Capacity')}</span>
                          <span className={`${tpa.capacity && tpa.capacity > 90 ? 'text-red-400' : 'text-gray-300'} font-bold`}>{tpa.capacity}%</span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-white/5 overflow-hidden">
                          <div 
                            className={`h-full rounded-full transition-all duration-500 ${tpa.capacity && tpa.capacity > 90 ? 'bg-red-500' : tpa.capacity && tpa.capacity > 65 ? 'bg-amber-400' : 'bg-emerald-500'}`}
                            style={{ width: `${tpa.capacity}%` }}
                          />
                        </div>
                      </div>

                      {/* Secondary metrics */}
                      <div className="grid grid-cols-2 gap-1.5 font-mono text-[9.5px]">
                        <div className="bg-[#121212] p-1.5 rounded border border-white/5 text-center">
                          <span className="block text-gray-500 text-[8px] mb-0.5">{t('ARMADA ANTRI', 'FLEETS QUEUED')}</span>
                          <span className="font-bold text-[#efefef]">{tpa.queue} {t('unit', 'units')}</span>
                        </div>
                        <div className="bg-[#121212] p-1.5 rounded border border-white/5 text-center">
                          <span className="block text-[#888] text-[8px] mb-0.5">{t('LAJU INFLOW', 'INFLOW RATE')}</span>
                          <span className="font-bold text-[#00e676]">{tpa.name === 'Bantargebang' ? t('7,800 Ton/hari', '7,800 Tons/day') : tpa.name === 'Sunter TPST' ? t('1,500 Ton/hari', '1,500 Tons/day') : t('650 Ton/hari', '650 Tons/day')}</span>
                        </div>
                      </div>

                      {/* AI Prediction Alert box */}
                      <div className={`p-2.5 rounded-lg border flex items-start gap-1.5 text-[10px] leading-relaxed ${bgClass} ${colorClass}`}>
                        <span className="text-xs shrink-0 font-sans">🤖</span>
                        <div className="font-sans">
                          <span className="font-bold text-[9px] uppercase tracking-wide block font-mono">{t('ESTIMASI SATURASI AI', 'AI SATURATION ESTIMATION')}</span>
                          {prediction.text}
                        </div>
                      </div>

                      {/* Quick Advisory Request to Chat */}
                      <button 
                        onClick={() => {
                          setActiveSidebarTab('ai-chat');
                          const query = language === 'id' 
                            ? `Tolong berikan analisis rute dan saran mitigasi darurat untuk ${tpa.name} yang saat ini terisi ${tpa.capacity}% dengan antrean ${tpa.queue} truk!`
                            : `Please provide route analysis and emergency mitigation advice for ${tpa.name} which is currently ${tpa.capacity}% full with ${tpa.queue} trucks queued!`;
                          handleSendMonitoringMessage(query);
                        }}
                        className="w-full py-1.5 bg-white/5 hover:bg-[#00e676]/15 hover:border-[#00e676] border border-white/10 rounded-lg text-[9.5px] font-semibold text-gray-300 transition-all cursor-pointer"
                      >
                        {t('🤖 Hubungi AI Advisor untuk Mitigasi Rute', '🤖 Consult AI Advisor for Route Mitigation')}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 3: COMMAND CHATBOT ASSISTANT */}
          {activeSidebarTab === 'ai-chat' && (
            <div className="flex-1 flex flex-col overflow-hidden bg-[#0e0e0e]">
              <div className="p-3 bg-white/[0.02] border-b border-white/5 flex items-center gap-1.5">
                <span className="animate-pulse text-xs">🟢</span>
                <div>
                  <h3 className="font-semibold text-xs text-[#efefef]">DLH EcoRoute Assistant</h3>
                  <p className="text-[9px] text-[#00e676] font-mono leading-none font-bold">{t('PUSAT OPERASI LIVE', 'LIVE OPERATIONS DESK')}</p>
                </div>
              </div>

              {/* Message scroll container */}
              <div className="flex-1 overflow-y-auto p-3 space-y-3 custom-scrollbar flex flex-col">
                {generalChatMessages.map((msg, idx) => (
                  <div 
                    key={idx} 
                    className={`max-w-[85%] rounded-xl p-3 text-[11.5px] leading-relaxed relative ${msg.role === 'ai' ? 'bg-white/5 text-gray-200 border border-white/5 rounded-tl-none self-start font-sans' : 'bg-[#00e676]/15 border border-[#00e676]/20 text-[#efefef] rounded-tr-none self-end'}`}
                  >
                    <div className="select-text">
                      <p className="whitespace-pre-line">{msg.text}</p>
                    </div>
                    <span className="text-[8px] text-gray-500 font-mono block text-right mt-1.5 leading-none">{msg.timestamp}</span>
                  </div>
                ))}

                {generalChatLoading && (
                  <div className="bg-white/5 border border-white/5 self-start rounded-xl rounded-tl-none p-3 max-w-[85%] flex items-center gap-2">
                    <div className="flex gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#00e676] animate-bounce" style={{ animationDelay: '0ms' }} />
                      <span className="w-1.5 h-1.5 rounded-full bg-[#00e676] animate-bounce" style={{ animationDelay: '150ms' }} />
                      <span className="w-1.5 h-1.5 rounded-full bg-[#00e676] animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                    <span className="text-[9px] font-mono text-gray-400">{t('Commander menganalisis...', 'Commander analyzing...')}</span>
                  </div>
                )}
              </div>

              {/* Suggestions grid */}
              <div className="p-2 border-t border-white/5 bg-[#0a0a0a] space-y-1">
                <p className="text-[9px] text-gray-500 font-mono pl-1 uppercase">{t('Pilih Pertanyaan Rekomendasi:', 'Recommended Prompts:')}</p>
                <div className="grid grid-cols-2 gap-1">
                  {[
                    t("⚠️ Ringkasan status darurat armada?", "⚠️ Fleet emergency status summary?"),
                    t("📦 TPA mana yang paling penuh hari ini?", "📦 Which landfill is fullest today?"),
                    t("🚛 Bagaimana status TRK-016 mogok?", "🚛 What is TRK-016's breakdown status?"),
                    t("🗺️ Solusi pengalihan rute karena macet?", "🗺️ Rerouting solutions for heavy traffic?")
                  ].map(suggestion => (
                    <button
                      key={suggestion}
                      onClick={() => handleSendMonitoringMessage(suggestion.replace(/[^\w\s-?:]/g, '').trim())}
                      className="p-1 px-1.5 text-left bg-white/[0.02] border border-white/5 hover:border-[#00e676]/40 hover:text-white rounded text-[9.5px] text-gray-400 truncate tracking-wide transition-all cursor-pointer"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>

              {/* Input section */}
              <div className="p-3 bg-[#0a0a0a] border-t border-white/5 flex gap-2">
                <input 
                  type="text"
                  placeholder={t('Ketik instruksi komando...', 'Type commander instruction...')}
                  value={generalChatInput}
                  onChange={(e) => setGeneralChatInput(e.target.value)}
                  onKeyDown={handleGeneralChatKeyDown}
                  disabled={generalChatLoading}
                  className="flex-1 bg-[#121212] border border-white/10 rounded-lg py-2 px-3 text-xs text-[#efefef] placeholder-gray-500 focus:outline-none focus:border-[#00e676]/50 font-sans"
                />
                <button 
                  onClick={() => handleSendMonitoringMessage()}
                  disabled={generalChatLoading || !generalChatInput.trim()}
                  className="p-2 bg-[#00e676] disabled:bg-white/5 text-black disabled:text-gray-500 rounded-lg shrink-0 transition-all cursor-pointer flex items-center justify-center font-bold"
                >
                  <Send className="w-4 h-4 cursor-pointer" />
                </button>
              </div>
            </div>
          )}
          {activeSidebarTab === 'bulky' && (
            <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar bg-[#0e0e0e]">
              <div className="border-b border-white/5 pb-3">
                <div className="flex items-center justify-between">
                  <span className="text-[9px] bg-orange-950/70 border border-orange-500/30 text-orange-400 px-2 py-0.5 rounded font-mono font-bold uppercase tracking-widest animate-pulse">{t('JEMPUT SAMPAH BESAR', 'BULKY WASTE COLLECTION')}</span>
                  <span className="text-[9px] font-mono text-gray-500">{t('Satpel LH Kecamatan', 'District LH Sektor officers')}</span>
                </div>
                <h3 className="font-disp font-extrabold text-sm text-[#efefef] mt-1.5">{t('Sistem Bulky Waste DKI Jakarta', 'DKI Jakarta Bulky Waste System')}</h3>
                <p className="text-[10px] text-gray-400 leading-relaxed mt-1">
                  {t(
                    'Layanan penjemputan gratis harian sampah rumah tangga berdimensi besar seperti kasur sofa lecek, dahan kayu penebasan, kulkas mati, atau mebel bekas di wilayah DKI Jakarta.',
                    'Free daily scheduled collection service for oversized household waste like old mattresses, sofas, cut tree branches, dead electronics, or scrap furniture in DKI Jakarta.'
                  )}
                </p>
              </div>

              {/* Statistics Overview Grid */}
              <div className="grid grid-cols-2 gap-2">
                <div className="bg-white/[0.02] border border-white/5 p-2.5 rounded-xl text-center">
                  <span className="text-[8px] text-gray-500 font-mono block">{t('PENDING JEMPUT', 'PENDING PICKUP')}</span>
                  <span className="text-sm font-mono font-extrabold text-orange-400">{bulkyRequests.filter(r => r.status === 'pending').length} {t('Order', 'Orders')}</span>
                </div>
                <div className="bg-white/[0.02] border border-white/5 p-2.5 rounded-xl text-center">
                  <span className="text-[8px] text-gray-500 font-mono block">{t('TERJADWAL / JALAN', 'SCHEDULED / DISPATCHED')}</span>
                  <span className="text-sm font-mono font-extrabold text-blue-400">{bulkyRequests.filter(r => r.status === 'scheduled').length} {t('Unit', 'Units')}</span>
                </div>
              </div>

              {/* Add Custom Request Inline Form inside Bulky Tab */}
              <div className="bg-white/[0.01] border border-white/5 p-3 rounded-xl space-y-3">
                <div className="flex justify-between items-center pb-1.5 border-b border-white/5">
                  <h4 className="text-[10px] font-bold text-orange-300 font-mono uppercase tracking-wide">💼 {t('Input Order Jemput Baru', 'Create New Collection Order')}</h4>
                </div>
                
                <div className="space-y-2 text-[10.5px]">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[8px] text-gray-500 font-mono uppercase mb-0.5">{t('Nama Pemohon', 'Applicant Name')}</label>
                      <input 
                        type="text" 
                        placeholder={t('Contoh: Pak Doddy', 'e.g. Mr. Doddy')}
                        id="bulky-new-name"
                        className="w-full bg-white/5 border border-white/10 p-1.5 rounded text-white text-[11px] focus:outline-none focus:border-orange-500 placeholder:text-gray-600 font-sans"
                      />
                    </div>
                    <div>
                      <label className="block text-[8px] text-gray-500 font-mono uppercase mb-0.5">{t('No Kontak HP', 'Phone Number')}</label>
                      <input 
                        type="text" 
                        placeholder="0812-xxxx" 
                        id="bulky-new-phone"
                        className="w-full bg-white/5 border border-white/10 p-1.5 rounded text-white text-[11px] focus:outline-none focus:border-orange-500 placeholder:text-gray-600 font-sans"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[8px] text-gray-500 font-mono uppercase mb-0.5">{t('Kecamatan Sektor', 'District Sector')}</label>
                      <select 
                        id="bulky-new-area"
                        className="w-full bg-dark-900 border border-white/10 p-1.5 rounded text-white text-[11px] focus:outline-none focus:border-orange-500 font-sans"
                      >
                        {['Gambir', 'Senen', 'Menteng', 'Kebayoran Baru', 'Penjaringan', 'Kelapa Gading', 'Duren Sawit', 'Cakung'].map(area => (
                          <option key={area} value={area}>{area}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[8px] text-gray-500 font-mono uppercase mb-0.5">{t('Jenis Sampah', 'Item Category')}</label>
                      <select 
                        id="bulky-new-item"
                        className="w-full bg-dark-900 border border-white/10 p-1.5 rounded text-white text-[11px] focus:outline-none focus:border-orange-500 font-sans cursor-pointer"
                      >
                        <option value="Kasur Springbed Bekas">🛌 {t('Kasur Springbed Bekas', 'Old Springbed Mattress')}</option>
                        <option value="Lemari Kayu Jati Rusak">🚪 {t('Lemari Kayu Jati Rusak', 'Broken Wooden Cabinet')}</option>
                        <option value="Sofa Kulit 3 Dudukan">🛋️ {t('Sofa Kulit 3 Dudukan', '3-Seater Leather Sofa')}</option>
                        <option value="Dahan Kayu & Penebangan">🪵 {t('Dahan Kayu / Penebangan', 'Tree Branches / Garden Logs')}</option>
                        <option value="Mesin Cuci & Kulkas Mati">🔌 {t('Mesin Cuci / Kulkas Rusak', 'Dead Washer / Refrigerator')}</option>
                        <option value="Material Bongkaran Rumah">🧱 {t('Puing Bongkaran Rumah', 'Demolition Scrap Wood/Brick')}</option>
                      </select>
                    </div>
                  </div>

                  <button 
                    onClick={() => {
                      const nameInput = document.getElementById('bulky-new-name') as HTMLInputElement;
                      const phoneInput = document.getElementById('bulky-new-phone') as HTMLInputElement;
                      const areaSelect = document.getElementById('bulky-new-area') as HTMLSelectElement;
                      const itemSelect = document.getElementById('bulky-new-item') as HTMLSelectElement;

                      const nameVal = nameInput?.value?.trim() || 'Warga Jakarta';
                      const phoneVal = phoneInput?.value?.trim() || '0812-9922-3344';
                      const areaVal = areaSelect?.value || 'Gambir';
                      const itemVal = itemSelect?.value || 'Kasur Springbed Bekas';

                      let emo = '🛏️';
                      if (itemVal.includes('Lemari')) emo = '🚪';
                      else if (itemVal.includes('Sofa')) emo = '🛋️';
                      else if (itemVal.includes('Dahan') || itemVal.includes('Penebangan')) emo = '🪵';
                      else if (itemVal.includes('Mesin') || itemVal.includes('Kulkas')) emo = '🔌';
                      else if (itemVal.includes('Material') || itemVal.includes('Puing')) emo = '🧱';

                      const JAKARTA_AREAS: { [key: string]: [number, number] } = {
                        'Gambir': [-6.1794, 106.8202],
                        'Senen': [-6.1862, 106.8491],
                        'Menteng': [-6.2023, 106.8293],
                        'Kebayoran Baru': [-6.2484, 106.7925],
                        'Penjaringan': [-6.1264, 106.7845],
                        'Kelapa Gading': [-6.1512, 106.9118],
                        'Duren Sawit': [-6.2214, 106.9115],
                        'Cakung': [-6.1950, 106.9530],
                      };

                      const areaCoords = JAKARTA_AREAS[areaVal] || [-6.2088, 106.8456];
                      // Add slight jitter so it doesn't overlap perfectly on center coordinates
                      const jitterCoords: [number, number] = [
                        areaCoords[0] + (Math.random() - 0.5) * 0.015,
                        areaCoords[1] + (Math.random() - 0.5) * 0.015
                      ];

                      const newIdNumber = Math.floor(Math.random() * 900 + 100);
                      const isId = language === 'id';
                      const newReq = {
                        id: 'BLK-' + newIdNumber,
                        name: nameVal,
                        phone: phoneVal,
                        item: itemVal,
                        area: areaVal,
                        coords: jitterCoords,
                        status: 'pending',
                        date: isId ? 'Hari Ini' : 'Today',
                        size: isId ? 'Besar (±50kg)' : 'Large (±50kg)',
                        icon: emo
                      };

                      setBulkyRequests(prev => [newReq, ...prev]);

                      // Trigger notification of the submission
                      const timestampStr = new Date().toLocaleTimeString(isId ? 'id-ID' : 'en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
                      setNotifications(prev => [
                        {
                          id: 'NOTIF-' + newReq.id,
                          type: 'feedback',
                          icon: '🛋️',
                          title: isId ? `Permintaan Bulky Waste (${areaVal})` : `Bulky Waste Request (${areaVal})`,
                          message: isId 
                            ? `Permohonan baru Lapor Sampah Besar masuk atas nama ${nameVal} untuk pengangkutan: ${itemVal}. Tugaskan tim reaksi cepat untuk menjemput!`
                            : `New Bulky Waste requested by ${nameVal} to transport: ${itemVal}. Delegate quick response team to pick up!`,
                          timestamp: timestampStr + (isId ? " WIB" : ""),
                          resolved: false,
                          category: 'Masyarakat',
                          truckId: undefined
                        },
                        ...prev
                      ]);

                      setToasts(prev => [
                        {
                          id: 'TOAST-' + newReq.id,
                          type: 'purple',
                          icon: '🛋️',
                          message: isId 
                            ? `[BULKY WASTE] Jemput sampah besar di ${areaVal} terdaftar harian!`
                            : `[BULKY WASTE] Bulky collection in ${areaVal} registered daily!`,
                          timestamp: timestampStr
                        },
                        ...prev
                      ]);
                      setCurrentToastIdx(0);

                      // Clear fields
                      if (nameInput) nameInput.value = '';
                      if (phoneInput) phoneInput.value = '';
                    }}
                    className="w-full py-1.5 bg-orange-600 hover:bg-orange-500 text-black font-extrabold rounded text-[10px] uppercase transition-all whitespace-nowrap cursor-pointer hover:scale-[1.02]"
                  >
                    {t('📝 Daftarkan Order Jemput Bulky Waste', '📝 Register Bulky Collection Order')}
                  </button>
                </div>
              </div>

              {/* Active Requests List */}
              <div className="space-y-2">
                <span className="block text-[10px] text-gray-400 font-mono uppercase tracking-wider">{t(`Antrean Order Aktif (${bulkyRequests.filter(r => r.status !== 'picked_up').length})`, `Active Collection Queue (${bulkyRequests.filter(r => r.status !== 'picked_up').length})`)}</span>
                {bulkyRequests.length === 0 ? (
                  <p className="text-[10px] text-gray-500 font-mono text-center py-4">{t('Semua order bulky waste telah selesai diangkut!', 'All bulky waste orders completed!')}</p>
                ) : (
                  bulkyRequests.map(r => {
                    const isPending = r.status === 'pending';
                    const isScheduled = r.status === 'scheduled';
                    const isPickedUp = r.status === 'picked_up';

                    return (
                      <div 
                        key={r.id} 
                        className={`p-3 rounded-xl border relative transition-all ${
                          isPickedUp 
                            ? 'bg-emerald-950/20 border-emerald-500/10 opacity-60' 
                            : isScheduled 
                              ? 'bg-blue-950/25 border-blue-500/30 shadow-md shadow-blue-500/5' 
                              : 'bg-orange-950/25 border-orange-500/30'
                        }`}
                      >
                        <div className="flex gap-2.5 items-start">
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border border-white/5 text-base bg-dark-900`}>
                            <span>{r.icon}</span>
                          </div>
                          
                          <div className="flex-1 min-w-0">
                            <div className="flex justify-between items-start">
                              <span className="text-[10px] font-mono font-bold tracking-tight text-white">{r.id}</span>
                              <span className={`text-[8px] font-mono font-bold px-1.5 py-0.5 rounded uppercase ${
                                isPickedUp 
                                  ? 'bg-emerald-900/40 text-emerald-400 border border-emerald-500/20' 
                                  : isScheduled 
                                    ? 'bg-blue-900/40 text-blue-400 border border-blue-500/20 animate-pulse' 
                                    : 'bg-orange-900/40 text-orange-400 border border-orange-500/20'
                              }`}>
                                {isPending ? t('menunggu', 'pending') : isScheduled ? t('terjadwal', 'dispatched') : t('diambil', 'collected')}
                              </span>
                            </div>

                            <p className="text-[11.5px] font-bold text-gray-100 mt-1 leading-tight">
                              {/* Translate standard items if they match initial static data */}
                              {r.item === 'Kasur Springbed Bekas' ? t('🛌 Kasur Springbed Bekas', '🛌 Old Springbed Mattress') :
                               r.item === 'Lemari Baju Jati Rusak' || r.item === 'Lemari Kayu Jati Rusak' ? t('🚪 Lemari Kayu Jati Rusak', 'Broken Wooden Cabinet') :
                               r.item === 'Sofa Kulit 3 Dudukan' ? t('🛋️ Sofa Kulit 3 Dudukan', '3-Seater Leather Sofa') :
                               r.item === 'Dahan Kayu & Penebangan' ? t('🪵 Dahan Kayu / Penebangan', 'Tree Branches / Garden Logs') :
                               r.item === 'Mesin Cuci & Kulkas Mati' ? t('🔌 Mesin Cuci & Kulkas Mati', 'Dead Washer & Refrigerator') :
                               r.item}
                            </p>
                            
                            <div className="grid grid-cols-2 gap-x-1 gap-y-0.5 text-[9px] text-gray-400 mt-2 font-sans leading-none">
                              <p className="truncate">🧑 {t('Pemohon', 'Requestor')}: {r.name}</p>
                              <p className="truncate">📞 {t('Telp', 'Phone')}: {r.phone}</p>
                              <p className="truncate">📍 {t('Sektor', 'Sector')}: {r.area}</p>
                              <p className="truncate">⚖️ {t('Ukur', 'Size')}: {
                                r.size === 'Besar (±45kg)' ? t('Besar (±45kg)', 'Large (±45kg)') :
                                r.size === 'Sangat Besar (±80kg)' ? t('Sangat Besar (±80kg)', 'Very Large (±80kg)') :
                                r.size === 'Besar (±55kg)' ? t('Besar (±55kg)', 'Large (±55kg)') :
                                r.size === 'Sedang (±30kg)' ? t('Sedang (±30kg)', 'Medium (±30kg)') :
                                r.size === 'Besar (±40kg)' ? t('Besar (±40kg)', 'Large (±40kg)') :
                                r.size === 'Besar (±50kg)' ? t('Besar (±50kg)', 'Large (±50kg)') :
                                r.size
                              }</p>
                            </div>

                            {/* Dispatch buttons */}
                            <div className="flex justify-between gap-1.5 mt-2.5 pt-2 border-t border-white/5 items-center flex-wrap">
                              <button 
                                onClick={() => {
                                  if (mapInstanceRef.current && r.coords) {
                                    mapInstanceRef.current.flyTo(r.coords, 14, { duration: 1.0 });
                                  }
                                }}
                                className="text-[9px] text-gray-400 hover:text-white underline cursor-pointer font-mono decoration-dotted"
                              >
                                {t('🎯 Fokus Peta', '🎯 Center Map')}
                              </button>

                              {!isPickedUp && (
                                <button 
                                  onClick={() => dispatchBulkyRequest(r.id)}
                                  className="px-2.5 py-1 text-[9px] bg-emerald-600 hover:bg-emerald-500 text-black font-extrabold rounded cursor-pointer transition-colors uppercase leading-none shadow shadow-black/30 hover:scale-[1.02]"
                                >
                                  {isScheduled ? t('✓ Selesai Angkut', '✓ Collection Done') : t('🚛 Tugaskan Patroli', '🚛 Dispatch Patrol')}
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

        </section>

        {/* 3. MAP CANVAS (70% WIDTH) */}
        <div id="canvas-wrapper-map" className="relative flex-1 h-full select-none bg-[#0a0a0a]">
          
          <div id="map-canvas" ref={mapContainerRef} className="w-full h-full z-10" />

          {/* FLOATING OPENSTREETMAP LAYER CONTROLLER */}
          <div id="osm-layer-selector" className="absolute top-4 left-4 bg-[#0e0e0e]/95 border border-white/10 rounded-xl p-2.5 z-30 select-none shadow-2xl backdrop-blur-md flex flex-col gap-1 w-44">
            <div className="flex items-center gap-1.5 px-1 py-0.5 border-b border-white/5 pb-2 mb-1">
              <span className="text-xs">🗺️</span>
              <span className="font-semibold text-[10px] text-[#efefef] tracking-widest uppercase font-mono">OSM Map Layers</span>
            </div>
            
            <button 
              onClick={() => setMapStyle('osm-satellite')}
              className={`flex items-center justify-between w-full px-2.5 py-1.5 rounded-lg text-left transition-all cursor-pointer ${mapStyle === 'osm-satellite' ? 'bg-[#00e676]/15 border border-[#00e676]/30 text-[#00e676] font-bold' : 'border border-transparent text-[#888888] hover:text-white hover:bg-white/5'}`}
            >
              <div className="flex items-center gap-1.5">
                <span className="text-xs">🛰️</span>
                <span className="text-[10px] font-sans">Esri Satellite</span>
              </div>
              {mapStyle === 'osm-satellite' && <span className="text-[9px] text-[#00e676]">●</span>}
            </button>

            <button 
              onClick={() => setMapStyle('osm-street')}
              className={`flex items-center justify-between w-full px-2.5 py-1.5 rounded-lg text-left transition-all cursor-pointer ${mapStyle === 'osm-street' ? 'bg-[#00e676]/15 border border-[#00e676]/30 text-[#00e676] font-bold' : 'border border-transparent text-[#888888] hover:text-white hover:bg-white/5'}`}
            >
              <div className="flex items-center gap-1.5">
                <span className="text-xs">🛣️</span>
                <span className="text-[10px] font-sans">OSM Standard</span>
              </div>
              {mapStyle === 'osm-street' && <span className="text-[9px] text-[#00e676]">●</span>}
            </button>

            <button 
              onClick={() => setMapStyle('osm-humanitarian')}
              className={`flex items-center justify-between w-full px-2.5 py-1.5 rounded-lg text-left transition-all cursor-pointer ${mapStyle === 'osm-humanitarian' ? 'bg-[#00e676]/15 border border-[#00e676]/30 text-[#00e676] font-bold' : 'border border-transparent text-[#888888] hover:text-white hover:bg-white/5'}`}
            >
              <div className="flex items-center gap-1.5">
                <span className="text-xs">🏥</span>
                <span className="text-[10px] font-sans">Humanitarian</span>
              </div>
              {mapStyle === 'osm-humanitarian' && <span className="text-[9px] text-[#00e676]">●</span>}
            </button>

            <button 
              onClick={() => setMapStyle('dark-mode')}
              className={`flex items-center justify-between w-full px-2.5 py-1.5 rounded-lg text-left transition-all cursor-pointer ${mapStyle === 'dark-mode' ? 'bg-[#00e676]/15 border border-[#00e676]/30 text-[#00e676] font-bold' : 'border border-transparent text-[#888888] hover:text-white hover:bg-white/5'}`}
            >
              <div className="flex items-center gap-1.5">
                <span className="text-xs">🌑</span>
                <span className="text-[10px] font-sans">Dark Matter</span>
              </div>
              {mapStyle === 'dark-mode' && <span className="text-[9px] text-[#00e676]">●</span>}
            </button>
          </div>

          {/* BLUEPRINT / DOT GRAPH LAYER FOR HIGHEST FIDELITY BENTO FEEL */}
          <div className="absolute inset-0 opacity-20 pointer-events-none z-20" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, #333 1px, transparent 0)', backgroundSize: '40px 40px' }} />

          {/* MAP OVERLAY SHADOW TO DIM WHEN RHS PANEL IS OPEN */}
          <div className={`absolute inset-0 bg-black/40 z-20 pointer-events-none transition-opacity duration-300 ${rightPanelOpen ? 'opacity-100' : 'opacity-0'}`} />

          {/* FEATURE 1 — FLOATING PREDICTIVE QUEUE AVOIDANCE */}
          <div id="queue-avoidance-card" className="absolute bottom-4 left-1/2 -translate-x-1/2 w-[93%] max-w-[540px] bg-[#0a0a0a]/95 border border-[#00e676]/20 rounded-xl backdrop-blur-2xl p-3 z-30 select-none shadow-2xl">
            
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <span className="text-lg">🔮</span>
                <div className="text-[11px]">
                  <div className="font-bold text-[#00e676] font-disp syne">
                    {t('Prediksi Antrian TPA — 2 Jam ke Depan', 'Landfill Queue Prediction — Next 2 Hours')}
                  </div>
                  <div className="flex items-center gap-3 mt-1.5">
                    <span className="text-[10px] text-gray-400">Bantargebang</span>
                    <div className="w-24 h-1.5 bg-white/10 rounded-full overflow-hidden">
                      <div className="bg-[#ff5252] h-full" style={{ width: '94%' }}></div>
                    </div>
                    <span className="font-mono text-[10px] text-[#ff5252] font-semibold">94%</span>
                  </div>
                </div>
              </div>

              <div className="bg-[#00e676]/10 border border-[#00e676]/20 rounded-lg px-3 py-2 flex items-center gap-3 shrink-0">
                <div className="text-[10px] leading-tight text-gray-300">
                  {t('AI Rekomendasi:', 'AI Recommendation:')} <br />
                  <span className="font-bold text-[#00e676]">{t('Alihkan 12 armada ke Sunter', 'Divert 12 fleets to Sunter')}</span>
                </div>
                <button 
                  onClick={() => executeRecommendationAction('Alihkan Rute Queue', '12 armada dialokasikan ke Sunter TPST')}
                  className="bg-[#00e676] text-[#0a0a0a] px-2.5 py-1 rounded text-[9px] font-bold hover:bg-emerald-400 cursor-pointer transition-colors"
                >
                  {t('TERAPKAN', 'APPLY')}
                </button>
              </div>
            </div>

          </div>

          {/* 4. RIGHT SLIDE-IN AI DETAIL PANEL (310px WIDE) */}
          <aside 
            id="ecoroute-ai-detail-panel" 
            className="absolute top-0 right-0 h-full w-[315px] bg-[#0e0e0e]/98 border-l border-white/10 shadow-2xl z-30 flex flex-col transition-transform duration-300 transform select-none backdrop-blur-md"
            style={{
              transform: rightPanelOpen ? 'translateX(0)' : 'translateX(100%)',
              transition: 'transform 0.35s cubic-bezier(0.32, 0.72, 0, 1)'
            }}
          >
            
            {/* Header top row */}
            <div className="p-4 border-b border-white/5 flex items-center justify-between select-none bg-[#0e0e0e]">
              <span className="text-[10px] font-mono tracking-widest text-[#00e676] uppercase font-bold text-xs">
                {t('Panel Armada', 'Fleet Panel')}
              </span>
              <button 
                onClick={closeSidebar}
                className="p-1.5 rounded-lg border border-white/5 bg-white/5 hover:bg-white/10 transition-all cursor-pointer"
              >
                <X className="w-4 h-4 text-gray-300" />
              </button>
            </div>

            {/* If no selected truck, prompt warning */}
            {!selectedTruck ? (
              <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-gray-500 select-none">
                <TruckIcon className="w-10 h-10 mb-2 opacity-20" />
                <p className="text-xs">
                  {t('Silakan pilih armada di list atau klik marker untuk membuka AI Command Advisor.', 'Please select a fleet from the list or click a marker to open the AI Command Advisor.')}
                </p>
              </div>
            ) : (
              <>
                {/* Visual state selector tabs */}
                <div className="flex border-b border-white/5 select-none scrollbar-none overflow-x-auto text-[10px] bg-[#0e0e0e]">
                  {['detail', 'ai', 'riwayat', 'aksi'].map(tab => (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab as any)}
                      className={`flex-1 py-3 text-center transition-colors uppercase whitespace-nowrap font-sans font-extrabold cursor-pointer border-b-2 text-[10px] ${activeTab === tab ? 'text-[#00e676] border-b-[#00e676] font-bold' : 'text-gray-500 border-b-transparent hover:text-white'}`}
                    >
                      {tab === 'ai' ? 'AI Advisor' : tab === 'riwayat' ? t('Riwayat', 'History') : tab === 'aksi' ? t('Aksi', 'Actions') : tab === 'detail' ? t('Detail', 'Detail') : tab}
                    </button>
                  ))}
                </div>

                {/* Tab contents panel */}
                <div className="flex-1 overflow-y-auto">

                  {/* TAB 1: TECH DETAIL VIEW */}
                  {activeTab === 'detail' && (
                    <div className="p-4 space-y-4 font-sans text-xs bg-[#0e0e0e]">
                      
                      {/* Name section card */}
                      <div className="bg-white/5 border border-white/10 p-4 rounded-lg text-center">
                        <h3 className="font-disp font-black text-2xl text-emerald-400 leading-none mb-1 tracking-tight syne">{selectedTruck.id}</h3>
                        <p className="text-[11px] text-gray-400 mb-2">Driver: {selectedTruck.driver}</p>
                        <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold tracking-widest uppercase inline-block border ${selectedTruck.status === 'active' ? 'text-emerald-400 border-emerald-500/30 bg-emerald-950/20' : selectedTruck.status === 'warning' ? 'text-amber-400 border-amber-500/30 bg-amber-950/20 animate-pulse' : 'text-red-400 border-red-500/30 bg-red-950/20 animate-pulse'}`}>
                          {selectedTruck.status}
                        </span>
                      </div>

                      {/* Info grid */}
                      <div className="grid grid-cols-2 gap-2">
                        <div className="bg-[#121212] border border-white/5 p-2 rounded">
                          <span className="block text-[9px] text-gray-500 font-mono">{t('STATUS', 'STATUS')}</span>
                          <span className="font-semibold text-gray-200 uppercase">{selectedTruck.status}</span>
                        </div>
                        <div className="bg-[#121212] border border-white/5 p-2 rounded">
                          <span className="block text-[9px] text-gray-500 font-mono">{t('LOKASI SEKTOR', 'SECTOR LOCATION')}</span>
                          <span className="font-semibold text-gray-300 truncate block">{selectedTruck.area}</span>
                        </div>
                        <div className="bg-[#121212] border border-white/5 p-2 rounded">
                          <span className="block text-[9px] text-gray-500 font-mono">{t('LANJUT KE TPA', 'PROCEED TO LANDFILL')}</span>
                          <span className="font-semibold text-gray-300 truncate block">{selectedTruck.targetTpa}</span>
                        </div>
                        <div className="bg-[#121212] border border-white/5 p-2 rounded">
                          <span className="block text-[9px] text-gray-500 font-mono">{t('KECEPATAN', 'SPEED')}</span>
                          <span className="font-semibold text-[#00e676] block">{selectedTruck.speed} km/h</span>
                        </div>
                      </div>

                      {/* Progress trackers gauges */}
                      <div className="space-y-4">
                        {/* Shift Work Hours Info */}
                        <div className="bg-white/[0.02] border border-white/5 p-2.5 rounded-lg space-y-2">
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <span className="block text-[8.5px] text-gray-500 font-mono tracking-wider uppercase">⏱️ {t('TOTAL JAM KERJA', 'TOTAL WORK HOURS')}</span>
                              <span className={`font-mono text-sm font-extrabold ${selectedTruck.workHours > 8.0 ? 'text-red-400' : 'text-[#00e676]'}`}>{selectedTruck.workHours} {t('Jam', 'Hrs')}</span>
                            </div>
                            <div>
                              <span className="block text-[8.5px] text-gray-500 font-mono tracking-wider uppercase">💤 {t('TOTAL ISTIRAHAT', 'TOTAL REST')}</span>
                              <span className="font-mono text-sm font-extrabold text-indigo-400">{selectedTruck.breakHours} {t('Jam', 'Hrs')}</span>
                            </div>
                          </div>

                          {selectedTruck.workHours > 8.0 ? (
                            <div className="pt-1 text-center bg-red-950/25 p-2 rounded border border-red-500/20">
                              <p className="text-[10px] text-red-300 leading-tight mb-2">
                                🚨 <strong>Overtime Limit!</strong> {t(`Driver ${selectedTruck.driver} telah menyetir melebihi 8 jam shift harian. Pergantian shift wajib segera dilakukan!`, `Driver ${selectedTruck.driver} has been driving beyond the 8 hours daily shift limit. Immediate shift swap is mandatory!`)}
                              </p>
                              <button
                                onClick={() => replaceDriverShift(selectedTruck.id)}
                                className="w-full py-1.5 bg-purple-600 hover:bg-purple-500 text-white font-extrabold text-[10.5px] rounded transition-all flex items-center justify-center gap-1.5 shadow-lg shadow-purple-900/40 cursor-pointer"
                              >
                                {t('🔄 Ganti Shift Supir Sekarang', '🔄 Swap Driver Shift Now')}
                              </button>
                            </div>
                          ) : selectedTruck.workHours >= 7.5 ? (
                            <div className="pt-1 text-center bg-amber-950/20 p-2 rounded border border-amber-500/20">
                              <p className="text-[9.5px] text-amber-300 leading-tight mb-2">
                                {t('⏳ Shift supir hampir berakhir dalam 30 menit. Silakan lakukan pergantian shift lebih awal.', '⏳ Driver\'s shift is ending in 30 minutes. Please perform an early shift replacement.')}
                              </p>
                              <button
                                onClick={() => replaceDriverShift(selectedTruck.id)}
                                className="w-full py-1 bg-purple-800 hover:bg-purple-700 text-purple-200 hover:text-white font-bold text-[10px] rounded transition-all cursor-pointer"
                              >
                                {t('⏳ Ganti Shift (Early Swap)', '⏳ Swap Shift (Early Swap)')}
                              </button>
                            </div>
                          ) : null}
                        </div>

                        {/* Gauge 2: Load */}
                        <div>
                          <div className="flex justify-between text-[10px] text-gray-400 mb-1 font-mono uppercase tracking-widest">
                            <span className="flex items-center gap-1">🚛 {t('Muatan Bak', 'Cargo Payload')}</span>
                            <span className="font-mono font-bold text-rose-300">{selectedTruck.load}%</span>
                          </div>
                          <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                            <div className="h-full bg-rose-500" style={{ width: `${selectedTruck.load}%` }} />
                          </div>
                        </div>

                        {/* Gauge 3: Continuous Drive Duration Tracker */}
                        <div className="p-3 bg-white/5 border border-white/10 rounded-lg">
                          <div className="flex justify-between items-center mb-1 text-[11px]">
                            <span className="font-bold text-gray-400">⏱️ {t('Durasi Mengemudi Aktif', 'Active Driving Duration')}</span>
                            <span className={`font-mono px-1.5 py-0.2 rounded text-[10px] font-bold ${selectedTruck.driveHours >= 4.0 ? 'text-red-400 bg-red-950/40 animate-pulse' : 'text-emerald-400 bg-emerald-950/20'}`}>
                              {selectedTruck.driveHours} {t('Jam', 'Hrs')} {selectedTruck.driveHours >= 4.0 ? `⚠️ (${t('Overlimit', 'Overlimit')})` : `(${t('Aman', 'Safe')})`}
                            </span>
                          </div>
                          <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden mb-2.5">
                            <div className={`h-full ${selectedTruck.driveHours >= 4.0 ? 'bg-red-500 animate-pulse' : 'bg-[#00e676]'}`} style={{ width: `${Math.min(100, (selectedTruck.driveHours / 4) * 100)}%` }} />
                          </div>
                          
                          {selectedTruck.driveHours >= 4.0 ? (
                            <div className="space-y-1.5">
                              <p className="text-[10px] text-red-300 leading-tight">{t('Sopir telah melampaui batas berkendara aman (maksimal 4 jam). Instruksikan berhenti segera!', 'Driver has exceeded safe driving limits (maximum 4 hours). Instruct immediate rest stop!')}</p>
                              <button 
                                onClick={() => executeRecommendationAction('Pesan Istirahat', `Driver ${selectedTruck.driver} wajib beristirahat 30 mnt di Rest Area terdekat.`)}
                                className="w-full py-1.5 text-[10px] bg-red-500/10 hover:bg-red-500 hover:text-black border border-red-500/30 text-red-400 font-bold rounded transition-all cursor-pointer"
                              >
                                {t('💤 Kirim Pesan Istirahat ke Driver', '💤 Send Rest Instruction to Driver')}
                              </button>
                            </div>
                          ) : (
                            <p className="text-[9.5px] text-[#00e676]/80 leading-tight font-sans">
                              {t('Sisa waktu berkendara aman:', 'Safe driving time remaining:')} <strong>{(4.0 - selectedTruck.driveHours).toFixed(1)} {t('jam lagi', 'hours')}</strong> {t('sebelum wajib tidur/istirahat.', 'before mandatory rest.')}
                            </p>
                          )}
                        </div>

                        {/* Driver performance ratings & active violations */}
                        <div className="p-3 bg-white/5 border border-white/10 rounded-lg space-y-2">
                          <div className="flex justify-between items-center text-[11px]">
                            <span className="font-bold text-gray-400">⭐ {t('Rating Supir', 'Driver Rating')}</span>
                            <span className="text-amber-400 font-black font-mono flex items-center gap-1 bg-amber-950/30 px-1.5 py-0.5 border border-amber-500/20 rounded">
                              ⭐ {selectedTruck.rating} / 5.0
                            </span>
                          </div>
                          
                          <div className="text-[10px] space-y-1">
                            <span className="font-bold text-gray-500 block">{t('Riwayat Pelanggaran:', 'Violation Log:')}</span>
                            {selectedTruck.violations && selectedTruck.violations.length > 0 ? (
                              <ul className="list-disc pl-4 text-red-400 space-y-1">
                                {selectedTruck.violations.map((v, i) => (
                                  <li key={i}>{translateText(v)}</li>
                                ))}
                              </ul>
                            ) : (
                              <p className="text-emerald-400">✓ {t('Bersih (Bebas Pelanggaran Tugas harian ini)', 'Clean (No Active Violations during this shift)')}</p>
                            )}
                          </div>
                        </div>

                        {/* 🛣️ RUTE PERJALANAN & PROGRES LINTASAN */}
                        <div className="p-3 bg-black/40 border border-white/10 rounded-lg space-y-3">
                          <div className="flex justify-between items-center text-[11px] border-b border-white/5 pb-1.5">
                            <span className="font-bold text-gray-300 flex items-center gap-1.5 font-mono text-[9.5px]">
                              🛣️ {t('RUTE & KEMAJUAN LINTASAN', 'ROUTE & PATHWAY PROGRESS')}
                            </span>
                            <span className="text-[9px] text-[#00e676] bg-[#00e676]/10 px-1 rounded font-bold uppercase font-mono">
                              {Math.round((selectedTruck.routeProgress || 0) * 100)}% {t('Selesai', 'Completed')}
                            </span>
                          </div>

                          {/* If Rerouted by AI, show AI Redirection banner */}
                          {selectedTruck.isReroutedByAi && (
                            <div className="p-2.5 bg-purple-950/40 border border-purple-500/30 rounded-lg space-y-1.5 text-purple-200">
                              <div className="flex items-center gap-1.5">
                                <span className="text-xs animate-pulse">🔀</span>
                                <strong className="text-[10px] uppercase font-mono tracking-wider font-extrabold text-purple-300">
                                  {t('RUTE DIALIHKAN OLEH AI-ROUTE', 'ROUTE REDIRECTED BY AI-ROUTE')}
                                </strong>
                              </div>
                              <p className="text-[10px] leading-relaxed text-gray-300">
                                {selectedTruck.aiDivertReason ? translateText(selectedTruck.aiDivertReason) : t("Sistem mendeteksi antrean kritis di gerbang disposal asal, rute dialihkan.", "System detected critical queue peaks at origin disposal gateway, route dynamically diverted.")}
                              </p>
                              <div className="grid grid-cols-2 gap-1.5 pt-1.5 border-t border-purple-500/15 text-[9px] font-mono text-gray-400">
                                <div>
                                  <span className="block text-gray-500">{t('TPA ASAL:', 'ORIGIN TPA:')}</span>
                                  <span className="line-through text-red-400 font-semibold">{selectedTruck.originalTargetTpa || "Bantargebang"}</span>
                                </div>
                                <div>
                                  <span className="block text-gray-500">{t('OPTIMASI BARU:', 'NEW OPTIMISATION:')}</span>
                                  <span className="text-emerald-400 font-bold">{selectedTruck.targetTpa}</span>
                                </div>
                              </div>
                              <span className="text-[8.5px] text-purple-400/80 block font-mono italic text-right pt-0.5">
                                {t('Terdeteksi pukul', 'Detected at')} {selectedTruck.rerouteTimestamp || "14:20"}
                              </span>
                            </div>
                          )}

                          {/* Vertical Stepper Timeline showing "Sudah Kemana Saja" and "Akan Kemana Rutenya" */}
                          {(() => {
                            // Compute milestone labels and statuses
                            const waypointsCount = selectedTruck.waypoints?.length || 5;
                            const currentIndex = selectedTruck.currentWaypointIndex || 0;
                            const progressRatio = selectedTruck.routeProgress || 0.0;

                            // Let's divide the route into 5 logical milestones:
                            const checkpoints = [
                              {
                                id: 1,
                                label: `${t('Sektor TPS', 'TPS Sector')} ${selectedTruck.area}`,
                                desc: t("Penimbangan kontainer & pembungkusan terpal sampah.", "Container weighing & tarpaulin cargo wraps procedure."),
                                isCompleted: currentIndex > 0 || progressRatio > 0,
                                isActive: progressRatio === 0 || currentIndex === 0,
                              },
                              {
                                id: 2,
                                label: `${t('Jalur Arteri Sektor', 'Arterial Road Sector')} ${selectedTruck.area}`,
                                desc: t("Navigasi jalan reguler keluar dari wilayah administrasi.", "Regular street navigation exit from local administration zone."),
                                isCompleted: currentIndex >= Math.floor(waypointsCount * 0.3) && progressRatio > 0.1,
                                isActive: currentIndex >= 1 && currentIndex < Math.floor(waypointsCount * 0.3),
                              },
                              {
                                id: 3,
                                label: t("Gerbang Tol / Trans-Jakarta Bypass", "Tol Gate / Trans-Jakarta Bypass Corridor"),
                                desc: t("Jalur koridor logistik cepat bebas macet Sektor Dishub.", "High-speed logistics highway cleared of commuter traffic congestion."),
                                isCompleted: currentIndex >= Math.floor(waypointsCount * 0.7) && progressRatio > 0.4,
                                isActive: currentIndex >= Math.floor(waypointsCount * 0.3) && currentIndex < Math.floor(waypointsCount * 0.7),
                              },
                              {
                                id: 4,
                                label: `${t('Pos Pantau & Timbang DLH', 'DLH Checkpoint & Weighbridge')} ${selectedTruck.targetTpa}`,
                                desc: t("Verifikasi muatan digital, uji kelayakan, & antrean jembatan.", "Digital cargo checks, vehicle fitness scan, & weighbridge queue hub."),
                                isCompleted: progressRatio >= 0.95,
                                isActive: currentIndex >= Math.floor(waypointsCount * 0.7) && progressRatio < 0.95,
                              },
                              {
                                id: 5,
                                label: `${t('Disposal Area TPA', 'Disposal Area Landfill TPA')} ${selectedTruck.targetTpa}`,
                                desc: t("Proses bongkar muat & hydrolic-lift dumping kontainer.", "Unloading operations & hydraulic lift tipping container actions."),
                                isCompleted: progressRatio >= 1.0 || (!selectedTruck.isMoving && progressRatio > 0.9),
                                isActive: progressRatio >= 0.95 && progressRatio < 1.0 && selectedTruck.isMoving,
                              },
                            ];

                            return (
                              <div className="relative pl-3.5 space-y-4 pt-1">
                                {/* Running Line background */}
                                <div className="absolute left-[7px] top-2 bottom-2 w-[1.5px] bg-white/10" />

                                {checkpoints.map((cp, idx) => {
                                  // Determine visual coloring states
                                  let bgClass = "bg-neutral-800 border-neutral-700 text-gray-500";
                                  let fontClass = "text-gray-400";
                                  let dotIcon = "○";
                                  
                                  if (cp.isCompleted) {
                                    bgClass = "bg-[#00e676]/10 text-[#00e676] border-[#00e676]/35";
                                    fontClass = "text-gray-300 font-medium";
                                    dotIcon = "✓";
                                  } else if (cp.isActive) {
                                    bgClass = "bg-[#00e676] text-black border-white animate-pulse shadow-sm shadow-[#00e676]/50";
                                    fontClass = "text-white font-bold";
                                    dotIcon = "●";
                                  }

                                  return (
                                    <div key={idx} className="relative flex gap-3 text-[10.5px]">
                                      {/* Node circle indicators */}
                                      <div className={`absolute -left-[18.2px] top-1 w-[11.5px] h-[11.5px] rounded-full border border-dark-900 flex items-center justify-center font-mono text-[7px] ${bgClass} z-10 font-extrabold`}>
                                        {dotIcon}
                                      </div>

                                      <div className="flex-1 min-w-0">
                                        <div className="flex justify-between items-baseline">
                                          <h5 className={`text-[11px] tracking-tight truncate uppercase leading-tight ${fontClass}`}>
                                            {cp.label}
                                          </h5>
                                          <span className="text-[8.5px] font-mono text-gray-500">
                                            {cp.isCompleted ? t("SELESAI", "COMPLETED") : cp.isActive ? t("AKTIF", "ACTIVE") : "PLAN"}
                                          </span>
                                        </div>
                                        <p className="text-[9.5px] text-gray-500 leading-normal mt-0.5">
                                          {cp.desc}
                                        </p>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            );
                          })()}
                        </div>

                      </div>

                    </div>
                  )}

                  {/* TAB 2: FLAGSHIP CONVERSATIONAL GEOLOCATED AI ADVISOR */}
                  {activeTab === 'ai' && (
                    <div className="p-4 flex flex-col h-full space-y-4 text-xs font-sans bg-[#0e0e0e]">
                      
                      {/* AI STATUS BLOCK EMBED */}
                      <div className="bg-[#00e676]/5 border border-[#00e676]/10 p-3 rounded-lg">
                        <div className="flex items-center gap-2 mb-1.5">
                          <span className="text-sm">🤖</span>
                          <div>
                            <h4 className="font-disp font-black text-white leading-none tracking-wide text-xs">EcoRoute AI</h4>
                            <p className="text-[9.5px] text-gray-400 leading-none">Smart Municipal Decision System</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 text-[#00e676] text-[10.5px]">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#00e676] animate-pulse"></span>
                          <span>{t(`Sedang menganalisis rute ${selectedTruck.id}...`, `Analyzing route of ${selectedTruck.id}...`)}</span>
                        </div>
                      </div>

                      {/* INLINE AI CONTEXT SENSITIVE ADVISOR RECOMMENDATIONS */}
                      <div className="bg-dark-950/80 border border-white/5 rounded-xl p-3 select-none">
                        
                        {/* CASE E-WASTE B3 SPECIAL CONTROL */}
                        {selectedTruck.isEWaste && (
                          <div className="space-y-3">
                            <div className="flex justify-between items-center pb-1.5 border-b border-cyan-500/10">
                              <span className="text-cyan-400 font-mono tracking-tight text-[11px] font-black uppercase flex items-center gap-1">⚡ {t('PROSEDUR KHUSUS B3:', 'B3 SPECIAL PROCEDURE:')}</span>
                              <span className="text-[#00f5ff] font-mono font-black text-[9px] animate-pulse bg-cyan-950/40 px-1 rounded border border-cyan-500/30">{t('LINDUNG INTEGRITAS', 'PROTECT INTEGRITY')}</span>
                            </div>
                            <div className="p-2.5 rounded bg-cyan-500/10 text-cyan-200 border border-cyan-500/30 space-y-1.5 leading-relaxed">
                              <p className="font-sans text-[10.5px]">✓ <strong>{t('Rute Terproteksi Aktif:', 'Active Protected Route:')}</strong> {t('Armada melewati area industri terintegrasi untuk menghindari pemukiman padat harian sesuai PP No. 22 Tahun 2021.', 'Fleet is routing via integrated industrial zone to avoid dense residential wards in alignment with PP No. 22 / 2021.')}</p>
                              <div className="grid grid-cols-2 gap-1.5 text-[9px] font-mono text-cyan-400 pt-1">
                                <span className="bg-cyan-950/40 p-1 rounded text-center">🌡️ {t('Suhu Bak:', 'Temp:')} 26.8°C</span>
                                <span className="bg-cyan-950/40 p-1 rounded text-center">🛡️ {t('Segel: TERKUNCI', 'Seal: LOCKED')}</span>
                              </div>
                            </div>
                            
                            <div className="space-y-1.5">
                              <span className="block text-[9.5px] text-gray-400 uppercase font-mono tracking-wide">{t('TINDAKAN MITIGASI B3:', 'B3 MITIGATION ACTIONS:')}</span>
                              <button 
                                onClick={() => executeRecommendationAction('Verifikasi Manifest B3', `Manifes digital pengangkutan limbah B3 KLHK untuk ${selectedTruck.id} diverifikasi`)}
                                className="w-full text-left p-2 rounded bg-white/3 hover:bg-[#00f5ff]/15 border border-white/5 hover:border-[#00f5ff] text-gray-200 hover:text-white transition-all text-[10px] flex items-center justify-between cursor-pointer animate-pulse"
                              >
                                <span>📋 {t('Verifikasi Manifes Digital (KLHK)', 'Verify Digital Manifest (KLHK)')}</span>
                                <span className="font-mono text-[9px] text-[#00f5ff]">SOP-01</span>
                              </button>
                              <button 
                                onClick={() => executeRecommendationAction('Pindai Kontaminasi', `Uji visual emisi gas elektrokimia harian sukses`)}
                                className="w-full text-left p-2 rounded bg-white/3 hover:bg-[#00f5ff]/15 border border-white/5 hover:border-[#00f5ff] text-gray-200 hover:text-white transition-all text-[10px] flex items-center justify-between cursor-pointer"
                              >
                                <span>🔋 {t('Swa-Uji Gas Kebocoran Lithium', 'Self-Test Lithium leakage gas')}</span>
                                <span className="font-mono text-[9px] text-[#00f5ff]">SOP-02</span>
                              </button>
                            </div>
                          </div>
                        )}

                        {/* CASE A: Active Normal Fleet */}
                        {selectedTruck.status === 'active' && !selectedTruck.isEWaste && (
                          <div className="space-y-3">
                            <div className="flex justify-between items-center">
                              <span className="text-gray-400 tracking-tight text-[11px]">{t('Dynamic Trip Optimasi:', 'Dynamic Trip Optimisation:')}</span>
                              <span className="text-[var(--green)] font-mono font-bold">87/100 {t('Efisiensi', 'Efficiency')}</span>
                            </div>
                            <div className="p-2 px-2.5 rounded bg-emerald-500/5 text-emerald-400 border border-emerald-500/10">
                              ✓ {t('Armada berjalan optimal. Pertahankan kecepatan 35-40km/h untuk konsumsi solar hemat.', 'Fleet cruising optimally. Maintain speed of 35-40km/h for progressive fuel savings.')}
                            </div>
                            <p className="text-[10px] text-gray-400 leading-tight block">{t('Kecukupan solar aman untuk sisa 2 trip pembuangan.', 'Fuel level sufficient for 2 remaining disposal trips.')}</p>
                          </div>
                        )}

                        {/* CASE B: Warning fuel or motor fleet (Interactive triggers) */}
                        {selectedTruck.status === 'warning' && (
                          <div className="space-y-3">
                            <div className="p-2.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20 leading-relaxed">
                              ⚠️ <strong>{t('Analisis AI:', 'AI Analysis:')}</strong> {t(`BBM kritis (${selectedTruck.bbm}%). Estimasi sisa range: 14 km. Jarak ke TPA Bantargebang: 34 km. Sektor rawan macet tol dalam kota.`, `Critical fuel (${selectedTruck.bbm}%). Estimated remaining range: 14 km. Distance to TPA Bantargebang: 34 km. High-traffic inner city toll sector.`)}
                            </div>
                            <div className="space-y-1.5">
                              <span className="block text-[9.5px] text-gray-400 uppercase font-mono tracking-wide">AI Recommendations:</span>
                              <button 
                                onClick={() => executeRecommendationAction('Isi solar SPBU', `TRK-004 rerouted to SPBU Pluit via Tol`)}
                                className="w-full text-left p-2 rounded bg-white/3 hover:bg-[#ffab40]/15 border border-white/5 hover:border-[#ffab40] text-gray-200 hover:text-white transition-all text-[10px] flex items-center justify-between cursor-pointer"
                              >
                                <span>⛽ {t('Isi BBM — SPBU Pluit (1.8 km)', 'Replenish Fuel — SPBU Pluit (1.8 km)')}</span>
                                <span className="font-mono text-[9px] text-[#ffab40]">Reroute</span>
                              </button>
                              <button 
                                onClick={() => executeRecommendationAction('Divert Landfill', `Direct to Sunter TPST (shorter queue)`)}
                                className="w-full text-left p-2 rounded bg-white/3 hover:bg-[#ffab40]/15 border border-white/5 hover:border-[#ffab40] text-gray-200 hover:text-white transition-all text-[10px] flex items-center justify-between cursor-pointer"
                              >
                                <span>🔀 {t('Alihkan ke TPA lebih dekat', 'Divert to closer TPA')}</span>
                                <span className="font-mono text-[9px] text-[#ffab40]">Optimize</span>
                              </button>
                              <button 
                                onClick={() => executeRecommendationAction('Broadcast Supervisor', `Alert sent to DLH Sektor Senen`)}
                                className="w-full text-left p-2 rounded bg-white/3 hover:bg-[#ffab40]/15 border border-white/5 hover:border-[#ffab40] text-gray-200 hover:text-white transition-all text-[10px] flex items-center justify-between cursor-pointer"
                              >
                                <span>📱 {t('Notifikasi Supervisor', 'Notify Supervisor')}</span>
                                <span className="font-mono text-[9px] text-gray-500">Alert</span>
                              </button>
                            </div>
                          </div>
                        )}

                        {/* CASE C: Violation deviation route tracker */}
                        {selectedTruck.status === 'violation' && (
                          <div className="space-y-3">
                            <div className="p-2.5 rounded bg-rose-500/10 text-rose-400 border border-rose-500/20 leading-tight">
                              ⚠️ <strong>{t('DEVIASI RUTE TERDETEKSI', 'ROUTE DEVIATION DETECTED')}</strong><br />
                              {t('Sekarang di:', 'Currently at:')} <strong>Sunter Agung</strong> ({t('Devitasi', 'Deviation')} +2.3 km)<br />
                              {t('Confidence AI pengendara liar:', 'AI Driver Deviation Confidence:')} <strong>94%</strong>
                            </div>
                            <div className="space-y-1.5">
                              <button 
                                onClick={() => executeRecommendationAction('Radio Kontak', `Panggilan suara darurat dikirim ke ${selectedTruck.driver}`)}
                                className="w-full text-left p-2 rounded bg-dark-900 hover:bg-rose-500/15 border border-white/10 hover:border-red-500 text-gray-200 transition-all text-[10px] flex items-center justify-between cursor-pointer"
                              >
                                <span>📡 {t(`Hubungi Driver ${selectedTruck.id}`, `Contact Driver ${selectedTruck.id}`)}</span>
                                <span className="text-red-400">{t('Hubungi', 'Call')}</span>
                              </button>
                              <button 
                                onClick={() => executeRecommendationAction('Form Dinas', `Laporan pelanggaran rute log DKI-LH diisi`)}
                                className="w-full text-left p-2 rounded bg-dark-900 hover:bg-rose-500/15 border border-white/10 hover:border-red-500 text-gray-200 transition-all text-[10px] flex items-center justify-between cursor-pointer"
                              >
                                <span>📋 {t('Kirim Laporan Pelanggaran ke Dinas LH', 'Submit Violation Report to DLH Office')}</span>
                                <span className="text-red-400">{t('Kirim', 'Submit')}</span>
                              </button>
                            </div>
                          </div>
                        )}

                        {/* CASE D: Breakdown emergency triage */}
                        {selectedTruck.status === 'breakdown' && (
                          <div className="space-y-3">
                            <div className="p-2.5 rounded bg-purple-500/10 text-purple-300 border border-purple-500/20 space-y-1 leading-tight">
                              <p className="font-bold">🔴 {t('KERUSAKAN SISTEM HIDROLIK', 'HYDRAULIC SYSTEM MALFUNCTION')}</p>
                              <p>{t(`Minyak bocor terdeteksi di ${selectedTruck.area}. GPS: [-6.212, 106.821]. Kepercayaan AI diagnosa:`, `Oil leakage detected in ${selectedTruck.area}. GPS: [-6.212, 106.821]. Diagnosis AI confidence:`)} <strong>91%</strong></p>
                            </div>
                            
                            <div className="space-y-1.5 pr-1 font-sans">
                              <h5 className="font-bold text-[9.5px] uppercase text-purple-400 tracking-wider">AI Tactical Action Tree:</h5>
                              <button 
                                onClick={() => executeRecommendationAction('Kirim Towing', 'Derek posko LH Pusat diluncurkan')}
                                className="w-full text-left p-2 rounded bg-purple-500/10 border border-purple-500/30 text-white font-semibold flex flex-col cursor-pointer"
                              >
                                <span className="text-[10px] text-purple-300">🔧 {t('TINDAKAN UTAMA', 'PRIMARY ACTION')}</span>
                                <span className="text-[9px] text-gray-300">{t('Kirim Derek Bengkel LH Pusat (ETA 18 min)', 'Dispatch Central LH Workshop Tow Truck (ETA 18 min)')}</span>
                              </button>
                              
                              <button 
                                onClick={() => executeRecommendationAction('Muatan Alih', 'TRK-023 dialihkan untuk loading')}
                                className="w-full text-left p-2 rounded bg-white/3 border border-emerald-500/30 text-gray-200 flex flex-col hover:bg-[var(--green)]/10 hover:border-[var(--green)] cursor-pointer"
                              >
                                <span className="text-[10px] text-emerald-300">🚛 {t('Alihkan Muatan ke TRK-023', 'Transfer Cargo to TRK-023')}</span>
                                <span className="text-[9px] text-gray-400">{t('Gunakan sisa box kosong truk bantuan', 'Utilise remaining backup truck storage')}</span>
                              </button>
                            </div>
                          </div>
                        )}

                        {/* CASE E: Accident */}
                        {selectedTruck.status === 'accident' && (
                          <div className="space-y-3">
                            <div className="p-2.5 rounded bg-rose-500/10 border border-red-500/25 text-rose-300 uppercase font-bold text-[10px] leading-tight flex items-center gap-1.5 animate-pulse">
                              <span>🚨 {t('TABRAKAN JALAN RAYA SEKTOR', 'HIGHWAY SECTOR COLLISION')}</span>
                            </div>
                            <div className="text-gray-300 text-[10px] space-y-1 leading-relaxed">
                              <p>{t('Laporan insiden sensor G-Force kabin di Jl. Perintis Kemerdekaan. AI telah otomatis meluncurkan sinyal darurat ke instansi terkait DKI.', 'Cabin G-Force sensor incident log on Jl. Perintis Kemerdekaan. AI has auto-dispatched emergency warning signals to state services.')}</p>
                            </div>

                            <div className="space-y-1.5">
                              <button 
                                onClick={() => executeRecommendationAction('Call Ambulans', 'Call center 119 dihubungi')}
                                className="w-full text-center py-2.5 rounded bg-red-600 hover:bg-red-700 text-black text-xs font-black tracking-wide cursor-pointer"
                              >
                                🚑 {t('TELEPON 119 — AMBULANS (ETA 8 min)', 'CALL 119 — AMBULANCE (ETA 8 min)')}
                              </button>
                              <button 
                                onClick={() => executeRecommendationAction('Call Police', 'Call center 110 dihubungi')}
                                className="w-full text-center py-2 bg-red-800 text-white text-xs font-bold leading-normal cursor-pointer"
                              >
                                🚔 {t('TELEPON 110 — KEPOLISIAN', 'CALL 110 — NATIONAL POLICE')}
                              </button>
                            </div>
                          </div>
                        )}

                      </div>

                      {/* FEATURE 5 — RETURN TRIP OPTIMIZER FOR EMPTY TRUCKS */}
                      {selectedTruck.load === 15 && (
                        <div className="p-3 bg-white/3 border border-emerald-500/10 rounded-xl space-y-2 select-none">
                          <h5 className="font-disp font-semibold text-[10.5px] text-[#00e676] tracking-tight">🔄 {t('Optimasi Trip Kembali', 'Return Trip Optimisation')}</h5>
                          <p className="text-[10px] text-gray-300 leading-tight">{t('3 TPS belum terlayani di rute pulang Anda:', '3 TPS not yet served on your return route:')}</p>
                          <ul className="text-[9.5px] text-gray-400 space-y-1 list-disc pl-3">
                            <li>{t('TPS Cakung Barat (1.2 km dari rute utama)', 'Cakung Barat TPS (1.2 km from main route)')}</li>
                            <li>{t('TPS Klender (2.1 km dari rute utama)', 'Klender TPS (2.1 km from main route)')}</li>
                          </ul>
                          <p className="text-[9.5px] text-[#00e5ff] font-semibold">{t('Estimasi: +2.3 ton sampah terkumpul tambahan.', 'Estimation: +2.3 additional tons of waste gathered.')}</p>
                          <div className="flex gap-2">
                            <button onClick={() => executeRecommendationAction('Reroute Pulang', 'Rute koreksi TPS Cakung dikirim')} className="flex-1 py-1.5 text-[9.5px] bg-emerald-500 text-black font-bold rounded-lg cursor-pointer">{t('Terima Rute Baru', 'Accept New Route')}</button>
                            <button className="px-3.5 py-1.5 text-[9.5px] bg-dark-900 hover:bg-white/10 border border-white/10 rounded-lg cursor-pointer">{t('Lewati', 'Skip')}</button>
                          </div>
                        </div>
                      )}

                      {/* FEATURE 2 — CONVOY SCHEDULING WIDGET */}
                      <div className="bg-dark-950/40 border border-white/5 rounded-xl p-3 select-none">
                        <h5 className="font-disp font-bold text-[10px] text-gray-300 uppercase tracking-widest mb-2 select-none">{t('Jadwal Konvoi Optimal', 'Optimal Convoy Scheduling')}</h5>
                        <div className="space-y-1.5 font-mono text-[9px] text-gray-300">
                          <p className="text-emerald-400 font-semibold mb-1">{t('Gelombang Bantargebang (10:00 WIB)', 'Bantargebang Wave (10:00 AM)')}</p>
                          <div className="flex justify-between">
                            <span>TRK-001</span>
                            <span className="text-[#00e676]">✓ Ready</span>
                          </div>
                          <div className="flex justify-between">
                            <span>TRK-003</span>
                            <span className="text-[#00e676]">✓ Ready</span>
                          </div>
                          <div className="flex justify-between">
                            <span>TRK-008</span>
                            <span className="text-[#00e676]">✓ Ready</span>
                          </div>
                          <div className="flex justify-between">
                            <span>TRK-010</span>
                            <span className="text-[#ffab40]">→ reroute</span>
                          </div>
                        </div>
                      </div>

                      {/* INTERACTIVE LIVE AI CONVERSATION CHANNEL (CHAT PANEL LOG) */}
                      <div className="flex-1 flex flex-col bg-white/5 border border-white/5 rounded-lg min-h-[250px] overflow-hidden">
                        
                        <div className="p-3 bg-white/[0.03] border-b border-white/5 flex items-center justify-between">
                          <span className="font-disp font-semibold text-[10.5px] tracking-wide text-gray-300">{t('Live AI Chat', 'Live AI Chat')}</span>
                          <span className="text-[8.5px] font-mono text-[#00e676] px-1 py-0.2 rounded bg-emerald-950/30 uppercase tracking-wide border border-emerald-500/10">{t('Connected', 'Connected')}</span>
                        </div>

                        {/* Conversational chat logs list */}
                        <div className="flex-1 p-2.5 space-y-2.5 overflow-y-auto max-h-[160px]">
                          {/* Default initial contextual diagnostic state */}
                          <div className="bg-white/[0.02] p-2.5 rounded border border-white/5">
                            <span className="block font-disp font-extrabold text-[#00e676] text-[9.5px] uppercase tracking-wide mb-1">{t('SYSTEM INSIGHT', 'SYSTEM INSIGHT')}</span>
                            <p className="text-[10px] leading-relaxed text-gray-300">
                              {t(`Halo, saya EcoRoute AI. Status armada ${selectedTruck.id} di sektor ${selectedTruck.area} terdeteksi ${selectedTruck.status.toUpperCase()}. Apa petunjuk taktis rujukan yang Anda butuhkan untuk diteruskan ke kabin pengemudi?`, `Hello, I am EcoRoute AI. Fleet status for ${selectedTruck.id} in sector ${selectedTruck.area} is detected as ${selectedTruck.status.toUpperCase()}. What tactical guidance reference do you need to dispatch to the driver's cabin?`)}
                            </p>
                          </div>

                          {/* Historical chats */}
                          {(truckChats[selectedTruck.id] || []).map((msg, idx) => (
                            <div key={idx} className={`p-2.5 rounded border max-w-[90%] ${msg.role === 'user' ? 'ml-auto bg-emerald-950/30 text-emerald-300 border-emerald-500/20' : 'bg-white/3 border-white/10 text-gray-100'}`}>
                              <span className="block text-[8px] text-gray-500 font-mono mb-0.5">{msg.role === 'user' ? t('Operator', 'Operator') : t('AI Companion', 'AI Companion')}</span>
                              <p className="text-[10px] font-sans antialiased whitespace-pre-wrap leading-relaxed">{msg.text}</p>
                            </div>
                          ))}

                          {aiLoading && (
                            <div className="flex items-center gap-1.5 p-2.5 text-gray-400 animate-pulse bg-white/3 border border-white/5 rounded max-w-[80%]">
                              <Sparkles className="w-3 h-3 text-[#00e676] animate-spin" />
                              <span className="text-[10px] font-mono font-medium">{t('AI sedang berpikir...', 'AI is thinking...')}</span>
                            </div>
                          )}
                        </div>

                        {/* Text area chat prompt input bar */}
                        <div className="p-2 border-t border-white/5 flex items-center gap-1.5 bg-[#0e0e0e] select-none">
                          <input 
                            type="text" 
                            placeholder={t("Tanya rute alternatif...", "Ask for alternative routes...")}
                            value={chatInputs[selectedTruck.id] || ''}
                            onChange={(e) => setChatInputs(prev => ({ ...prev, [selectedTruck.id]: e.target.value }))}
                            onKeyDown={(e) => handleKeyDown(e, selectedTruck.id)}
                            className="flex-1 px-3 py-2 rounded bg-[#121212] border border-white/10 focus:outline-none focus:border-[#00e676] text-xs text-white"
                          />
                          <button 
                            onClick={() => handleSendMessage(selectedTruck.id)}
                            disabled={aiLoading}
                            className="p-2 rounded bg-[#00e676] hover:bg-emerald-400 text-black cursor-pointer transition-colors flex items-center justify-center shrink-0"
                          >
                            <SendHorizontal className="w-4 h-4" />
                          </button>
                        </div>

                      </div>

                    </div>
                  )}

                  {/* TAB 3: TELEMETRY ALERTS TIMELINE EVENT LIST */}
                  {activeTab === 'riwayat' && (
                    <div className="p-4 space-y-4">
                      <div className="flex justify-between items-center pb-2 border-b border-white/5">
                        <h4 className="font-disp font-semibold text-xs tracking-wider text-gray-400 uppercase">{t('Kronologis Peristiwa Hari Ini', 'Today\'s Chronicle Timeline')}</h4>
                        {selectedTruck.isEWaste && (
                          <span className="text-[8px] bg-cyan-950/40 text-cyan-400 border border-cyan-500/25 px-1.5 py-0.5 rounded uppercase font-black tracking-wider animate-pulse">{t('SOP B3 Terbuka', 'B3 SOP ACTIVE')}</span>
                        )}
                      </div>
                      
                      {/* Timeline flow */}
                      <div className="relative border-l border-white/10 pl-4 ml-1.5 space-y-4">
                        
                        {selectedTruck.isEWaste ? (
                          <>
                            {/* E-Waste Event A */}
                            <div className="relative">
                              <div className="absolute -left-[20.5px] top-1 w-3.5 h-3.5 rounded-full bg-cyan-400 border border-dark-900" />
                              <span className="block font-mono text-[9px] text-cyan-400">13:14 WIB</span>
                              <h5 className="font-bold text-[11px] text-[#efefef] mt-0.5">{t('Monitoring Sensor Suhu & Gas B3', 'B3 Temperature & Gas Safety Scan')}</h5>
                              <p className="text-[10px] text-gray-400 leading-normal font-sans">{t('Sensor kompartemen baterai lithium stabil di 26.8°C. Detektor gas beracun aktif & aman.', 'Lithium battery chamber temperature stable at 26.8°C. Hazardous gas leakage scan is normal & secure.')}</p>
                            </div>

                            {/* E-Waste Event B */}
                            <div className="relative">
                              <div className="absolute -left-[20.5px] top-1 w-3.5 h-3.5 rounded-full bg-emerald-500 border border-dark-900" />
                              <span className="block font-mono text-[9px] text-gray-500">11:05 WIB</span>
                              <h5 className="font-bold text-[11px] text-[#efefef] mt-0.5">{t('Validasi Manifest KLHK & Penyegelan', 'KLHK Manifest Validation & Sealing')}</h5>
                              <p className="text-[10px] text-gray-400 leading-normal font-sans font-normal">{t('Dokumen manifes angkutan limbah elektronik terverifikasi oleh KLHK DKI. Kontainer muatan disegel anti-kontaminasi udara.', 'Electronic waste manifest data validated successfully by national LH. Logistics cargo container sealed to safeguard regional air.')}</p>
                            </div>

                            {/* E-Waste Event C */}
                            <div className="relative">
                              <div className="absolute -left-[20.5px] top-1 w-3.5 h-3.5 rounded-full bg-blue-500 border border-dark-900" />
                              <span className="block font-mono text-[9px] text-gray-500">08:00 WIB</span>
                              <h5 className="font-bold text-[11px] text-[#efefef] mt-0.5">{t('Inspeksi Swa-Uji B3 & APAR', 'B3 Self-Test Inspection & Fire Extinguisher checks')}</h5>
                              <p className="text-[10px] text-gray-400 leading-normal font-sans font-normal">{t('Kit emergency spill, sarung tangan dielektrik tegangan tinggi, APAR CO2, dan kelistrikan kendaraan lolos uji jalan harian.', 'Spill kits, spark protective safety gloves, CO2 extinguishers, and overall vehicle circuitry successfully cleared daily dispatch tests.')}</p>
                            </div>
                          </>
                        ) : (
                          <>
                            {/* Event A */}
                            <div className="relative">
                              <div className={`absolute -left-[20.5px] top-1 w-3.5 h-3.5 rounded-full border border-dark-900 ${selectedTruck.status === 'accident' ? 'bg-[#ff5252] animate-ping' : 'bg-emerald-500'}`} />
                              <span className="block font-mono text-[9px] text-gray-500">10:52 WIB</span>
                              <h5 className="font-bold text-[11px] text-gray-200 mt-0.5">{t('Komunikasi Telemetri Ticks', 'Telemetry Communication Ticks')}</h5>
                              <p className="text-[10px] text-gray-400 leading-normal font-sans font-normal">{t('Pengiriman telemetry ID berkala terdeteksi aman tanpa loss paket data.', 'Periodic telemetry state data transmissions detected secure without packet loss.')}</p>
                            </div>

                            {/* Event B */}
                            <div className="relative">
                              <div className="absolute -left-[20.5px] top-1 w-3.5 h-3.5 rounded-full bg-amber-500 border border-dark-900" />
                              <span className="block font-mono text-[9px] text-gray-500">09:12 WIB</span>
                              <h5 className="font-bold text-[11px] text-gray-200 mt-0.5">{t('Penimbangan Awal', 'Initial Weight Measurement')}</h5>
                              <p className="text-[10px] text-gray-400 leading-normal font-sans font-normal">{t(`Muatan sampah organik/anorganik dimuat di TPS Sektor ${selectedTruck.area}. Kontainer ditutup terpal.`, `Organic/inorganic municipal waste loaded at Sector TPS ${selectedTruck.area}. Cargo container secured with tarpaulin wraps.`)}</p>
                            </div>

                            {/* Event C */}
                            <div className="relative">
                              <div className="absolute -left-[20.5px] top-1 w-3.5 h-3.5 rounded-full bg-blue-500 border border-dark-900" />
                              <span className="block font-mono text-[9px] text-gray-500">08:00 WIB</span>
                              <h5 className="font-bold text-[11px] text-gray-200 mt-0.5">{t('Cek Fisik Kendaraan', 'Pre-departure Fitness Inspection')}</h5>
                              <p className="text-[10px] text-gray-400 leading-normal font-sans font-normal">{t('Pemeriksaan BBM, Hidrolik lift dumper, oli mesin, dan rem dinyatakan LULUS.', 'Inspection of fuel, hydraulic lift tipping assemblies, engine motor oil, & brakes is rated PASSED.')}</p>
                            </div>
                          </>
                        )}

                      </div>
                    </div>
                  )}

                  {/* TAB 4: CONTROL OPERATIONS ACTIONS GRID */}
                  {activeTab === 'aksi' && (
                    <div className="p-4 space-y-4 bg-[#0e0e0e]">
                      <h4 className="font-disp font-bold text-[10px] text-gray-500 tracking-wider uppercase font-mono">{t('Tindakan Pengawas', 'Supervisor Control Desk')}</h4>
                      
                      {/* Grid 2x2 of rapid control items */}
                      <div className="grid grid-cols-2 gap-2">
                        <button 
                          onClick={() => executeRecommendationAction('Suara Driver', `Instruksi verbal radio pengawas dialokasikan ke ${selectedTruck.id}`)}
                          className="p-3 bg-[#121212] border border-white/5 rounded hover:bg-neutral-800 hover:border-[#00e676] flex flex-col items-center gap-1.5 cursor-pointer text-center text-[10.5px] font-semibold transition-colors"
                        >
                          <span className="text-base">📡</span>
                          <span>{t('Hubungi Driver', 'Contact Driver')}</span>
                        </button>
                        
                        <button 
                          onClick={() => executeRecommendationAction('Buat Laporan', `Laporan audit LH resmi untuk driver ${selectedTruck.driver} ditandatangani`)}
                          className="p-3 bg-[#121212] border border-white/5 rounded hover:bg-neutral-800 hover:border-[#00e676] flex flex-col items-center gap-1.5 cursor-pointer text-center text-[10.5px] font-semibold transition-colors"
                        >
                          <span className="text-base">📋</span>
                          <span>{t('Buat Laporan', 'File Formal Audit')}</span>
                        </button>

                        <button 
                          onClick={() => executeRecommendationAction('Koreksi Rute', `Polylines rute Bantargebang alternatif dikirim`)}
                          className="p-3 bg-[#121212] border border-white/5 rounded hover:bg-neutral-800 hover:border-[#00e676] flex flex-col items-center gap-1.5 cursor-pointer text-center text-[10.5px] font-semibold transition-colors"
                        >
                          <span className="text-base">🔀</span>
                          <span>{t('Ubah Rute', 'Reroute Vehicle')}</span>
                        </button>

                        <button 
                          onClick={() => executeRecommendationAction('Tingkat Siaga', 'Kirim peringatan darurat merah tingkat 1')}
                          className="p-3 bg-[#121212] border border-white/5 rounded hover:bg-neutral-800 hover:border-red-500 flex flex-col items-center gap-1.5 cursor-pointer text-center text-[10.5px] font-semibold transition-colors"
                        >
                          <span className="text-base">🔔</span>
                          <span>{t('Alert Supervisor', 'Trigger Priority Warning')}</span>
                        </button>
                      </div>

                      {/* Manual text area notes for operators */}
                      <div className="space-y-2 pt-3 border-t border-white/5">
                        <label className="block text-[10.5px] font-semibold text-gray-300">{t('Catatan Harian Pengawas', 'Supervisor Shift Notes Log')}</label>
                        <textarea 
                          rows={3}
                          value={truckNotes[selectedTruck.id] || ''}
                          onChange={(e) => setTruckNotes(prev => ({ ...prev, [selectedTruck.id]: e.target.value }))}
                          placeholder={t("Masukkan catatan spesifik mengenai kepatuhan pengemudi, isu kemacetan atau bahan bakar...", "Enter specific observations concerning driver compliance, municipal traffic peaks, cargo anomalies, etc.")}
                          className="w-full p-2.5 rounded bg-[#121212] text-xs border border-white/10 text-white placeholder-gray-600 focus:outline-none focus:border-[#00e676]"
                        />
                        <button 
                          onClick={() => handleSaveNotes(selectedTruck.id)}
                          className="w-full py-2 bg-[#00e676] hover:bg-emerald-400 text-black font-disp font-extrabold tracking-widest text-[10px] rounded transition-colors cursor-pointer uppercase font-mono"
                        >
                          {t('Simpan Catatan', 'Persist Notes')}
                        </button>
                      </div>

                    </div>
                  )}

                </div>
              </>
            )}

          </aside>

        </div>

      </main>

      {/* 5. BOTTOM STATUS BAR - 44px */}
      <footer id="ecoroute-bottom" className="h-[44px] min-h-[44px] w-full bg-[#0a0a0a] border-t border-white/10 px-4 flex items-center justify-between z-40 relative select-none text-[10px] font-mono tracking-wider uppercase text-gray-400">
        
        {/* Dynamic slow stats ticker row */}
        <div className="flex items-center gap-2 text-[10px]">
          <div className="flex items-center gap-1.5 bg-white/5 px-2.5 py-1 rounded">
            <span className="text-gray-500 font-sans">SAMPAH:</span>
            <span className="text-white font-bold">{liveStats.sampahHari} TON</span>
          </div>

          <div className="flex items-center gap-1.5 bg-white/5 px-2.5 py-1 rounded">
            <span className="text-gray-500 font-sans">JARAK:</span>
            <span className="text-white font-bold">{liveStats.kmTempuh} KM</span>
          </div>

          <div className="flex items-center gap-1.5 bg-white/5 px-2.5 py-1 rounded">
            <span className="text-gray-500 font-sans">TRIPS:</span>
            <span className="text-white font-bold">{liveStats.tripSelesai}</span>
          </div>

          <div className="items-center gap-1.5 hidden sm:flex bg-red-950/25 text-[#ff5252] border border-red-500/10 px-2.5 py-1 rounded">
            <span className="font-sans">VIOLATIONS:</span>
            <span className="font-bold">{liveStats.pelanggaran}</span>
          </div>
          <div className="h-3 w-[1px] bg-white/5 hidden sm:block"></div>

          <div className="items-center gap-1.5 hidden sm:flex bg-amber-950/25 text-amber-400 border border-amber-500/10 px-2.5 py-1 rounded">
            <span className="font-sans">EMERGENCY:</span>
            <span className="font-bold">{liveStats.darurat}</span>
          </div>
        </div>

        {/* Real-time TPA capacity badges index */}
        <div className="hidden lg:flex items-center gap-3 text-[10.5px]">
          <span className="text-gray-500 font-sans">KAPASITAS TPA:</span>
          
          <div className="flex items-center gap-1.5 bg-white/5 px-2.5 py-1 rounded border border-red-500/15 text-[10px]">
            <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse"></span>
            <span>Bantargebang 94%</span>
          </div>

          <div className="flex items-center gap-1.5 bg-white/5 px-2.5 py-1 rounded border border-amber-500/15 text-[10px]">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
            <span>Sunter TPST 67%</span>
          </div>

          <div className="flex items-center gap-1.5 bg-white/5 px-2.5 py-1 rounded border border-[#00e676]/15 text-[10px]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#00e676]"></span>
            <span>Kedoya 38%</span>
          </div>
        </div>

      </footer >

      {/* 6. TOAST NOTIFICATIONS CENTER */}
      <div id="toast-portal" className="absolute top-[64px] left-1/2 -translate-x-1/2 z-50 pointer-events-none select-none">
        {toasts[currentToastIdx] && (
          <div 
            className={`px-5 py-3 rounded-full border shadow-2xl flex items-center gap-3 backdrop-blur-md text-xs font-medium cursor-pointer transition-all duration-300 transform animate-pulse border-white/10 ${toasts[currentToastIdx].type === 'red' ? 'bg-red-950/90 text-red-200 shadow-red-950/50' : toasts[currentToastIdx].type === 'purple' ? 'bg-purple-950/90 text-purple-200 shadow-purple-950/50' : 'bg-amber-950/90 text-amber-200 shadow-amber-950/30'}`}
          >
            <span className="w-2.5 h-2.5 rounded-full inline-block animate-ping" style={{ backgroundColor: toasts[currentToastIdx].type === 'red' ? '#ff5252' : toasts[currentToastIdx].type === 'purple' ? '#ce93d8' : '#ffab40' }}></span>
            <span>{toasts[currentToastIdx].icon}</span>
            <span className="font-sans antialiased text-[11px] leading-tight select-none">{translateText(toasts[currentToastIdx].message)}</span>
            <span className="text-[9px] font-mono text-gray-400 opacity-60">[{toasts[currentToastIdx].timestamp}]</span>
          </div>
        )}
      </div>

      {/* ========================================= */}
      {/* 7. MODAL A: COMPLEX MONITORING DASHBOARD (TPS & DRIVERS) */}
      {/* ========================================= */}
      {isMonitoringDashboardOpen && (
        <div id="monitoring-dashboard-modal" className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-3 md:p-6 select-none font-sans overflow-hidden">
          <div className="w-full max-w-6xl bg-[#0b0b0b] border border-white/10 rounded-2xl shadow-2xl flex flex-col h-[90vh] text-white">
            
            {/* Modal Header */}
            <div className="p-4 bg-[#111] border-b border-white/10 rounded-t-2xl flex justify-between items-center">
              <div>
                <h2 className="text-base md:text-lg font-extrabold tracking-tight text-emerald-400 flex items-center gap-2 syne uppercase">
                  <span>📊</span> REGULATORY FLEET & TPS HUB - DLH JAKARTA
                </h2>
                <p className="text-[10px] text-gray-400">Pusat kendali operasional petugas timbangan TPA, manajemen giliran kerja, dan rating kepatuhan sopir.</p>
              </div>
              <button 
                onClick={() => setIsMonitoringDashboardOpen(false)}
                className="w-8 h-8 rounded-full border border-white/10 bg-white/5 hover:bg-red-500/10 hover:text-red-400 hover:border-red-500/20 text-gray-400 flex items-center justify-center font-extrabold transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Dashboard Subnetwork Tabs */}
            <div className="flex border-b border-white/5 bg-[#090909] text-[11px] font-mono tracking-wide">
              <button 
                onClick={() => { setActiveDashboardTab('tps'); setSelectedDriverForViolationDetail(null); }}
                className={`px-6 py-3 font-bold border-b-2 transition-all flex items-center gap-2 cursor-pointer uppercase ${activeDashboardTab === 'tps' ? 'text-emerald-400 border-emerald-400 bg-white/[0.02]' : 'text-gray-500 border-transparent hover:text-white'}`}
              >
                <span>📊</span> Monitoring TPS & Jam Kerja Petugas ({facilitiesList.length})
              </button>
              <button 
                onClick={() => setActiveDashboardTab('supir')}
                className={`px-6 py-3 font-bold border-b-2 transition-all flex items-center gap-2 cursor-pointer uppercase ${activeDashboardTab === 'supir' ? 'text-emerald-400 border-emerald-400 bg-white/[0.02]' : 'text-gray-500 border-transparent hover:text-white'}`}
              >
                <span>🚛</span> Kehadiran & Riwayat Pelanggaran Supir ({trucks.length})
              </button>
            </div>

            {/* Modal Scrollable Container */}
            <div className="flex-1 overflow-y-auto p-4 md:p-6 bg-[#0c0c0c] custom-scrollbar">

              {/* TAB 1: OPERASI STASIUN TPS & PETUGAS */}
              {activeDashboardTab === 'tps' && (
                <div className="space-y-6">
                  {/* Summary metrics header inside dashboard */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <div className="bg-white/[0.02] border border-white/5 p-3 rounded-lg">
                      <span className="block text-[9px] text-gray-400 font-mono">TPS TERPANTAU</span>
                      <span className="text-xl font-black text-white">5 Lokasi</span>
                    </div>
                    <div className="bg-white/[0.02] border border-white/5 p-3 rounded-lg">
                      <span className="block text-[9px] text-gray-400 font-mono">TOTAL PETUGAS ON-DUTY</span>
                      <span className="text-xl font-black text-emerald-400">76 Anggota</span>
                    </div>
                    <div className="bg-white/[0.02] border border-white/5 p-3 rounded-lg">
                      <span className="block text-[9px] text-gray-400 font-mono">PETUGAS ISTIRAHAT</span>
                      <span className="text-xl font-black text-indigo-400">11 Anggota</span>
                    </div>
                    <div className="bg-white/[0.02] border border-white/5 p-3 rounded-lg">
                      <span className="block text-[9px] text-gray-400 font-mono">RATA RESIDUAL RATE</span>
                      <span className="text-xl font-black text-amber-500">+0.34% / jam</span>
                    </div>
                  </div>

                  <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest font-mono">Kapasitas TPA & Giliran Regu Pembuangan</h3>
                  
                  {/* Grid card per facility (TPS) */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {facilitiesList.map(fac => {
                      const queuedTrucks = trucks.filter(t => t.targetTpa === fac.name);
                      const pred = getTPAPrediction(fac.name, fac.capacity);
                      
                      // Static staff shift schedule mapping based on real TPS workload
                      let shiftName = "Shift Pagi (06:00 - 14:00 WIB)";
                      let staffCount = 14;
                      let breakStaffCount = 2;
                      let shiftSupervisor = "Heryanto DLH";

                      if (fac.name === 'Bantargebang') {
                        shiftName = "Grup A - Shift Pagi Berjalan";
                        staffCount = 28;
                        breakStaffCount = 4;
                        shiftSupervisor = "Ir. Rudi Lesmana";
                      } else if (fac.name === 'Sunter TPST') {
                        shiftName = "Grup B - Shift Pagi Arteri";
                        staffCount = 18;
                        breakStaffCount = 2;
                        shiftSupervisor = "M. Setyawan";
                      } else if (fac.name === 'Kedoya') {
                        shiftName = "Shift Bersih Siang";
                        staffCount = 12;
                        breakStaffCount = 1;
                        shiftSupervisor = "Budi Hartono";
                      } else if (fac.name === 'Rawa Bunga') {
                        shiftName = "Patroli Pagi Rawas";
                        staffCount = 10;
                        breakStaffCount = 2;
                        shiftSupervisor = "Dahlan Iskan, S.ST";
                      } else {
                        shiftName = "Sektor Barat Pagi";
                        staffCount = 8;
                        breakStaffCount = 1;
                        shiftSupervisor = "Andi Wijaya";
                      }

                      return (
                        <div key={fac.id} className="bg-white/[0.02] border border-white/5 hover:border-white/10 p-4 rounded-xl transition-all space-y-4">
                          
                          {/* Heading description info */}
                          <div className="flex justify-between items-start gap-4 pb-2 border-b border-white/5">
                            <div>
                              <h4 className="font-extrabold text-[#efefef] text-sm tracking-tight">{fac.name}</h4>
                              <p className="text-[9.5px] text-gray-400 font-mono tracking-wide">{fac.type.toUpperCase()} · Sektor {fac.region}</p>
                            </div>
                            <span className="text-[9px] bg-emerald-950/40 text-emerald-400 px-1.5 py-0.5 rounded border border-emerald-500/20 font-mono font-bold">
                              {queuedTrucks.length} Armada Mengarah
                            </span>
                          </div>

                          {/* Capacity indicators & real time prediction */}
                          <div className="space-y-1">
                            <div className="flex justify-between text-[10px]">
                              <span className="text-gray-400">Terisi: <strong>{fac.capacity}%</strong></span>
                              <span className="text-gray-500">Sisa Kapasitas: {(100 - fac.capacity).toFixed(0)}%</span>
                            </div>
                            <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                              <div 
                                className={`h-full ${fac.capacity > 85 ? 'bg-red-500' : fac.capacity > 65 ? 'bg-amber-500 animate-pulse' : 'bg-emerald-500'}`} 
                                style={{ width: `${fac.capacity}%` }} 
                              />
                            </div>
                            
                            {/* Prediksi AI */}
                            <p className={`text-[10px] py-1 px-1.5 rounded bg-white/[0.02] mt-2 border select-text ${pred.alert === 'red' ? 'text-red-400 border-red-500/10' : pred.alert === 'yellow' ? 'text-amber-400 border-amber-500/10' : 'text-emerald-400 border-emerald-500/10'}`}>
                              💡 <strong>Estimasi AI DLH:</strong> {pred.text} 
                              {pred.hoursLeft > 0 && <span className="block text-[8.5px] text-gray-500 mt-0.5 mt-0.5-spacing font-mono font-mono leading-relaxed">Prediksi TPA Penuh dalam {pred.hoursLeft.toFixed(1)} jam operasional kontinyu harian.</span>}
                            </p>
                          </div>

                          {/* Staff shift schedules & resting monitors (As requested) */}
                          <div className="p-3 bg-white/[0.01] border border-white/5 rounded-lg space-y-2 text-[10px]">
                            <div className="flex justify-between text-gray-400 items-center">
                              <span className="font-mono text-[9px] text-indigo-400 font-semibold flex items-center gap-1">👥 JADWAL SHIFT TPS</span>
                              <span className="bg-gray-800 text-gray-300 font-mono px-1 py-0.2 rounded text-[8.5px]">{shiftSupervisor} (Koor)</span>
                            </div>
                            <p className="text-gray-300 font-medium">{shiftName}</p>
                            
                            <div className="grid grid-cols-2 gap-2 pt-1 border-t border-white/5">
                              <div>
                                <span className="block text-[8px] text-gray-500">PETUGAS ON-DUTY (KERJA)</span>
                                <span className="font-bold text-emerald-400">{staffCount} Anggota DLH</span>
                              </div>
                              <div>
                                <span className="block text-[8px] text-gray-500">PETUGAS RECOVERY (ISTIRAHAT)</span>
                                <span className="font-bold text-indigo-400">{breakStaffCount} Anggota (1 Jam)</span>
                              </div>
                            </div>
                          </div>

                          {/* Live truck list queue detail */}
                          {queuedTrucks.length > 0 && (
                            <div className="text-[10px] p-2 bg-[#0d0d0d] rounded-md border border-white/5">
                              <span className="text-gray-500 block text-[8px] font-mono mb-1">ARMADA ON THE WAY (ETA SINKRON)</span>
                              <div className="flex flex-wrap gap-1">
                                {queuedTrucks.map(tr => (
                                  <span 
                                    key={tr.id} 
                                    onClick={() => { selectTruck(tr.id); setIsMonitoringDashboardOpen(false); setRightPanelOpen(true); }}
                                    className="px-1.5 py-0.5 rounded bg-white/5 text-gray-300 border border-white/10 hover:border-white/20 text-[9px] cursor-pointer inline-flex items-center gap-1"
                                    title={`Driver: ${tr.driver}`}
                                  >
                                    🚛 {tr.id} ({tr.speed} km/h)
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}

                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* TAB 2: SUPIR & KETENTUAN KEPATUHAN */}
              {activeDashboardTab === 'supir' && (
                <div className="space-y-4">
                  {/* Search filters row */}
                  <div className="flex justify-between items-center gap-4 flex-wrap bg-white/[0.02] border border-white/5 p-3 rounded-xl mb-4 text-xs font-mono">
                    <div className="flex-1 min-w-[200px] flex items-center gap-2">
                      <span className="text-gray-400">Cari Supir:</span>
                      <input 
                        type="text"
                        placeholder="Masukkan nama driver atau plat truk..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="flex-1 bg-white/5 border border-white/10 p-1.5 px-3 rounded text-white text-xs font-sans focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => setSearchQuery('TRK-')} 
                        className="bg-white/5 hover:bg-white/10 border border-white/10 p-1.5 rounded cursor-pointer"
                      >
                        Reset Filter
                      </button>
                    </div>
                  </div>

                  {/* Drivers compliance details table */}
                  <div className="overflow-x-auto bg-white/[0.01] border border-white/5 rounded-xl text-left">
                    <table className="w-full text-[11px] font-sans border-collapse">
                      <thead>
                        <tr className="bg-white/[0.03] text-gray-400 font-mono text-[9px] tracking-wider border-b border-white/10 uppercase">
                          <th className="p-3 text-center">{t('ID Armada', 'Fleet ID')}</th>
                          <th className="p-3">{t('Info Sopir & Plat', 'Driver & License Info')}</th>
                          <th className="p-3 text-center">{t('Rating Kinerja', 'Performance Rating')}</th>
                          <th className="p-3 text-center">{t('Jam Kerja Berjalan', 'Current Shift hours')}</th>
                          <th className="p-3 text-center">{t('Total Istirahat', 'Total Rest')}</th>
                          <th className="p-3 text-center">{t('Waktu Setir Kontinyu', 'Continuous Steering')}</th>
                          <th className="p-3 text-center">{t('Pelanggaran Ringkas', 'Violations Summary')}</th>
                          <th className="p-3 text-center">{t('Instruksi Pengawas', 'Supervisor action')}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {trucks
                          .filter(t => t.driver.toLowerCase().includes(searchQuery.toLowerCase()) || t.id.toLowerCase().includes(searchQuery.toLowerCase()))
                          .map(tr => {
                            const isOverlimit = tr.driveHours >= 4.0;
                            const scoreColor = isOverlimit ? 'text-red-400' : 'text-gray-200';
                            
                            return (
                              <React.Fragment key={tr.id}>
                                <tr className={`hover:bg-white/[0.02] transition-colors ${isOverlimit ? 'bg-red-950/10' : ''}`}>
                                  {/* Truck ID Link */}
                                  <td className="p-3 text-center">
                                    <button 
                                      onClick={() => { selectTruck(tr.id); setIsMonitoringDashboardOpen(false); setRightPanelOpen(true); }}
                                      className="font-mono font-bold text-emerald-400 hover:underline cursor-pointer"
                                    >
                                      {tr.id}
                                    </button>
                                  </td>
                                  
                                  {/* Driver Info */}
                                  <td className="p-3 whitespace-nowrap">
                                    <div className="font-bold text-gray-200">{tr.driver}</div>
                                    <div className="text-[10px] text-gray-400 font-mono flex items-center gap-1.5">
                                      <span>{tr.plateNo}</span>
                                      <span>•</span>
                                      <span className="text-emerald-400/80">{translateText(tr.truckType)}</span>
                                    </div>
                                  </td>

                                  {/* Performance rating */}
                                  <td className="p-3 text-center whitespace-nowrap">
                                    <span className={`px-2 py-0.5 font-mono font-bold rounded text-[10px] flex items-center gap-1 justify-center ${tr.rating >= 4.5 ? 'bg-emerald-950/30 text-emerald-400 border border-emerald-500/20' : tr.rating >= 4.0 ? 'bg-amber-950/30 text-amber-400 border border-amber-500/20' : 'bg-red-950/30 text-red-400 border border-red-500/25'}`}>
                                      ⭐ {tr.rating}
                                    </span>
                                  </td>

                                  {/* Shift Hours Worked */}
                                  <td className="p-3 text-center whitespace-nowrap">
                                    <div className="font-mono font-semibold text-gray-300">
                                      {tr.workHours} {t('Jam', 'Hrs')}
                                    </div>
                                    {tr.workHours > 8.0 && (
                                      <span className="text-[8px] font-bold text-red-400 bg-red-950/45 px-1 py-[1px] border border-red-500/20 rounded mt-0.5 inline-block font-sans uppercase">
                                        🚨 OVERLIMIT &gt; 8 {t('JAM', 'HRS')}
                                      </span>
                                    )}
                                  </td>

                                  {/* Rest Times accumulated */}
                                  <td className="p-3 text-center whitespace-nowrap font-mono font-semibold text-[#ce93d8]">
                                    {tr.breakHours} {t('Jam', 'Hrs')}
                                  </td>

                                  {/* Current continuous ride hours */}
                                  <td className="p-3 text-center">
                                    <span className={`font-mono font-extrabold px-2 py-0.5 rounded leading-none ${isOverlimit ? 'text-red-400 bg-red-950/50 border border-red-500/25 animate-pulse' : 'text-emerald-400 font-bold'}`}>
                                      ⏱️ {tr.driveHours}h / 4.0h
                                    </span>
                                  </td>

                                  {/* Active violations toggle */}
                                  <td className="p-3 text-center">
                                    {tr.violations && tr.violations.length > 0 ? (
                                      <button 
                                        onClick={() => setSelectedDriverForViolationDetail(selectedDriverForViolationDetail === tr.id ? null : tr.id)}
                                        className="px-1.5 py-0.5 rounded text-[10px] bg-red-500/10 hover:bg-red-500 hover:text-black border border-red-500/20 text-red-300 font-semibold cursor-pointer whitespace-nowrap transition-all"
                                      >
                                        ⚠️ {t('Harian', 'Daily')} ({tr.violations.length}) ▼
                                      </button>
                                    ) : (
                                      <span className="text-emerald-400/80 font-mono text-[10px]">✓ {t('Bersih (Ok)', 'Clean (Passed)')}</span>
                                    )}
                                  </td>

                                  {/* Operational message rest triggers */}
                                  <td className="p-3 text-center whitespace-nowrap">
                                    <div className="flex flex-col gap-1 items-center justify-center">
                                      {tr.workHours > 8.0 ? (
                                        <button 
                                          onClick={() => replaceDriverShift(tr.id)}
                                          className="px-2 py-1 text-[9px] bg-purple-600 hover:bg-purple-500 text-white font-extrabold rounded transition-all cursor-pointer whitespace-nowrap flex items-center gap-1 shadow"
                                        >
                                          🔄 {t('Ganti Shift Supir', 'Swap Driver Shift')}
                                        </button>
                                      ) : tr.workHours >= 7.5 ? (
                                        <button 
                                          onClick={() => replaceDriverShift(tr.id)}
                                          className="px-2 py-1 text-[9px] bg-purple-950 text-purple-300 hover:bg-purple-800 hover:text-white font-semibold rounded border border-purple-500/20 transition-all cursor-pointer whitespace-nowrap"
                                        >
                                          ⏳ {t('Ganti Shift (Early)', 'Swap Shift (Early)')}
                                        </button>
                                      ) : null}

                                      {isOverlimit ? (
                                        <button 
                                          onClick={() => executeRecommendationAction('Pesan Istirahat', `Driver ${tr.driver} diinstruksikan istirahat via dasbor dinas.`, tr.id)}
                                          className="px-2.5 py-1 text-[9.5px] bg-red-500 text-black font-extrabold rounded hover:bg-red-400 transition-colors cursor-pointer whitespace-nowrap"
                                        >
                                          💤 {t('Berhentikan/Istirahat', 'Order Rest Stop')}
                                        </button>
                                      ) : (tr.workHours <= 7.5 ? (
                                        <span className="text-[10px] text-gray-500 font-mono">{t('Status Stamina Aman', 'Stamina Levels Safe')}</span>
                                      ) : null)}
                                    </div>
                                  </td>
                                </tr>

                                {/* Expanded Violation Logs pane for specific row click */}
                                {selectedDriverForViolationDetail === tr.id && tr.violations && tr.violations.length > 0 && (
                                  <tr className="bg-red-950/20">
                                    <td colSpan={8} className="p-4 border-l-2 border-l-red-500 bg-[#160b0b]">
                                      <div className="space-y-1.5">
                                        <h5 className="font-bold text-xs text-red-200">{t('Riwayat Pelanggaran Berjalan Hari Ini -', 'Today\'s Active Violation Logs -')} {tr.driver} ({tr.id})</h5>
                                        <ul className="list-decimal pl-5 text-[10.5px] text-gray-300 space-y-1">
                                          {tr.violations.map((v, idx) => (
                                            <li key={idx}><strong>{translateText(v)}</strong> - {t('Terdeteksi oleh EcoRoute Telemetry Sensor DLH Jakarta.', 'Detected by EcoRoute Telemetry Sensors, DLH Jakarta.')}</li>
                                          ))}
                                        </ul>
                                        <p className="text-[10px] text-gray-400 italic pt-1">{t('Sanksi & peringatan tertulis otomatis ditambahkan ke sistem slip gaji komisi pengangkutan.', 'Penalties & formal warnings are automatically appended to commission slip systems.')}</p>
                                      </div>
                                    </td>
                                  </tr>
                                )}
                              </React.Fragment>
                            );
                          })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

            </div>

            {/* Footer buttons row */}
            <div className="p-4 bg-[#111] border-t border-white/10 rounded-b-2xl flex justify-between items-center text-xs text-gray-400">
              <span>{t('EcoRoute DLH Jakarta Pro Dashboard · Terakhir Disinkronisasi:', 'EcoRoute DLH Jakarta Pro Dashboard · Last Synchronized:')} <strong>{liveTimeString || 'Live'}</strong></span>
              <button 
                onClick={() => setIsMonitoringDashboardOpen(false)}
                className="px-4 py-2 bg-white/10 hover:bg-white/20 border border-white/10 text-white rounded font-bold cursor-pointer transition-all"
              >
                {t('Tutup Dasbor', 'Close Dashboard')}
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ========================================= */}
      {/* 8. MODAL B: UNIFIED NOTIFICATIONS PAGE */}
      {/* ========================================= */}
      {isNotificationModalOpen && (
        <div id="notification-hub-modal" className="fixed inset-0 bg-black/90 backdrop-blur-md z-50 flex items-center justify-center p-3 md:p-6 select-none font-sans overflow-hidden">
          <div className="w-full max-w-4xl bg-[#090909] border border-white/10 rounded-2xl shadow-2xl flex flex-col h-[90vh] text-white">
            
            {/* Modal Header */}
            <div className="p-4 bg-[#111] border-b border-white/10 rounded-t-2xl flex justify-between items-center">
              <div>
                <h2 className="text-base md:text-lg font-black tracking-tight text-emerald-400 flex items-center gap-2 uppercase syne">
                  <span>🔔</span> {t('PUSAT LOG NOTIFIKASI & MONITORING ARMADA', 'UNIFIED NOTIFICATION HUB & FLEET LOGS')}
                </h2>
                <p className="text-[10px] text-gray-400">
                  {t('Pusat pemantauan real-time log insiden, aduan masyarakat Jakarta, kepatuhan supir, dan status operasional harian.', 'Real-time hub tracking incident logs, citizen feedback, driver safety compliance, and Jakarta fleet daily operations.')}
                </p>
              </div>
              <button 
                onClick={() => setIsNotificationModalOpen(false)}
                className="w-8 h-8 rounded-full border border-white/10 bg-white/5 hover:bg-red-500/10 hover:text-red-400 hover:border-red-500/20 text-gray-400 flex items-center justify-center font-extrabold transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Flat Core Contents: full-width notification stream list */}
            <div className="flex-1 flex overflow-hidden bg-[#0c0c0c]">
              
              {/* Stream Logs list Column right side */}
              <div className="flex-1 flex flex-col overflow-hidden">
                
                {/* Active Notification Stream Subheader */}
                <div className="p-4 bg-white/[0.02] border-b border-white/5 flex justify-between items-center text-xs">
                  <span className="font-mono text-gray-400 uppercase text-[10.5px]">
                    {t(`📊 LOG NOTIFIKASI AKTIF & MASUK (${notifications.length} TERKUMPUL)`, `📊 ACTIVE NOTIFICATION STREAM (${notifications.length} COLLECTED)`)}
                  </span>
                  <button 
                    onClick={() => {
                      // Mark all unresolved notification as resolved
                      setNotifications(prev => prev.map(n => ({ ...n, resolved: true })));
                    }}
                    className="text-[10px] text-emerald-400 hover:underline cursor-pointer font-semibold font-mono"
                  >
                    {t('✓ Atasi Semua Log Sekaligus', '✓ Dismiss All Logs')}
                  </button>
                </div>

                {/* Vertical Scroll Area showing logs */}
                <div className="flex-1 overflow-y-auto p-4 space-y-2 db-logs-stream custom-scrollbar">
                  {notifications.map(notif => {
                    const isComplaint = notif.type === 'complaint';
                    const isFeedback = notif.type === 'feedback';
                    const isDanger = notif.type === 'danger';
                    const isWarning = notif.type === 'warning';
                    
                    let bgBorder = 'bg-white/[0.02] border-white/5';
                    if (isDanger) bgBorder = 'bg-red-500/[0.02] border-red-500/20';
                    else if (isWarning) bgBorder = 'bg-amber-500/[0.02] border-amber-500/20';
                    else if (isComplaint) bgBorder = 'bg-red-500/[0.02] border-red-500/10 border-dashed';
                    else if (isFeedback) bgBorder = 'bg-[#00e676]/[0.02] border-[#00e676]/10 border-dashed';

                    return (
                      <div 
                        key={notif.id}
                        className={`p-3.5 rounded-xl border flex gap-3 transition-colors ${bgBorder} ${!notif.resolved ? 'shadow-lg shadow-white/[0.01]' : 'opacity-50'}`}
                      >
                        {/* Icon */}
                        <div className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center shrink-0 font-bold">
                          <span>{notif.icon}</span>
                        </div>

                        {/* Text Detail */}
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-start flex-wrap gap-x-2 gap-y-1">
                            <h4 className="text-xs font-black text-gray-200 tracking-tight leading-none">
                              {translateText(notif.title)}
                            </h4>
                            <span className="font-mono text-[9px] text-gray-500 select-all">{notif.timestamp} {t('WIB', 'WIB')}</span>
                          </div>
                          
                          <p className="text-[11px] text-gray-300 mt-1 select-text leading-relaxed font-sans">
                            {translateText(notif.message)}
                          </p>
                          
                          {/* Attached Truck ID reference tag */}
                          <div className="flex justify-between items-center mt-2.5 flex-wrap gap-2 pt-2 border-t border-white/5">
                            <div className="flex gap-2">
                              <span className="bg-white/5 text-[8.5px] px-1.5 py-0.2 rounded border border-white/10 font-mono">
                                Tag: {t(notif.category, notif.category === 'Armada' ? 'Fleet' : notif.category === 'Kepatuhan' ? 'Compliance' : 'Public / CS')}
                              </span>
                              {notif.truckId && (
                                <button 
                                  onClick={() => { selectTruck(notif.truckId!); setIsNotificationModalOpen(false); setRightPanelOpen(true); }}
                                  className="bg-emerald-950/40 text-emerald-400 text-[8.5px] px-1.5 py-0.2 rounded border border-emerald-500/15 font-mono font-bold hover:underline cursor-pointer"
                                  title={t('Lokasikan dan Buka di Command Center', 'Locate and open in Command Center')}
                                >
                                  📍 {t(`Lokasi ${notif.truckId}`, `Locate ${notif.truckId}`)}
                                </button>
                              )}
                            </div>

                            {/* Resolve status trigger */}
                            {!notif.resolved ? (
                              <button 
                                onClick={() => {
                                  // Mark as resolved
                                  setNotifications(prev => prev.map(n => n.id === notif.id ? { ...n, resolved: true } : n));
                                }}
                                className="px-2 py-0.5 text-[9px] bg-red-500/10 hover:bg-emerald-500 hover:text-black border border-red-500/30 hover:border-emerald-500 text-red-300 rounded font-bold transition-all cursor-pointer"
                              >
                                {t('🔔 Atasi Laporan CS ini', '🔔 Resolve This Case')}
                              </button>
                            ) : (
                              <span className="text-[#00e676] font-mono text-[9px] font-bold flex items-center gap-1 bg-emerald-950/20 px-1.5 py-0.5 rounded border border-emerald-500/10">
                                {t('✓ Laporan Teratasi (Resolved)', '✓ Resolved')}
                              </span>
                            )}
                          </div>
                        </div>

                      </div>
                    );
                  })}
                </div>

              </div>

            </div>

            {/* Footer */}
            <div className="p-4 bg-[#111] border-t border-white/10 rounded-b-2xl flex justify-between items-center text-xs text-gray-400">
              <span>{t('Pusat Layanan Pelanggan DKI Jakarta (Complaint desk) · DLH Sektor Pengaduan Terintegrasi', 'DKI Jakarta Customer Service (Complaint Desk) · DLH Integrated Complaints Sector')}</span>
              <button 
                onClick={() => setIsNotificationModalOpen(false)}
                className="px-4 py-2 bg-white/10 hover:bg-white/20 border border-white/10 text-white rounded font-bold cursor-pointer transition-all"
              >
                {t('Tutup Pusat Notifikasi', 'Close Notification Hub')}
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Standalone Citizen Feedback Form Modal (separated, satisfies request 1) */}
      {isFeedbackFormOpen && (
        <div id="citizen-cs-modal" className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4 select-none font-sans overflow-hidden">
          <div className="w-full max-w-lg bg-[#0e0e0e] border border-purple-500/30 rounded-2xl shadow-2xl flex flex-col h-[85vh] max-h-[640px] text-white animate-fade-in">
            
            {/* Modal Header */}
            <div className="p-4 bg-purple-950/20 border-b border-white/5 flex justify-between items-center">
              <div>
                <h2 className="text-sm md:text-base font-black tracking-wider text-purple-300 flex items-center gap-1.5 uppercase font-disp font-extrabold pb-0.5">
                  <span>💬</span> {t('KANAL ADUAN & ASPIRASI WARGA', 'CITIZEN COMPLAINT & FEEDBACK CHANNEL')}
                </h2>
                <p className="text-[10px] text-gray-400 mt-0.5 font-sans leading-relaxed">
                  {t('Sampaikan keluhan ceceran air lindi harian, over-kapasitas TPS, atau apresiasi kebersihan tim di lapangan.', 'Submit complaints regarding daily leachate leaks, overloaded local facilities, or direct appreciations for field crews.')}
                </p>
              </div>
              <button 
                onClick={() => setIsFeedbackFormOpen(false)}
                className="w-7 h-7 rounded-full border border-white/10 bg-white/5 hover:bg-red-500/10 hover:text-red-400 hover:border-red-500/20 text-gray-400 flex items-center justify-center font-extrabold transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Modal Scroll Content */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              <form 
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!csFormText.trim()) return;
                  
                  const isId = language === 'id';
                  const categoryLabel = 'Masyarakat';
                  const newId = 'CS-' + Math.floor(Math.random() * 10000);
                  const timestampStr = new Date().toLocaleTimeString(isId ? 'id-ID' : 'en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

                  const newNotif = {
                    id: newId,
                    type: csFormType === 'complaint' ? 'complaint' : 'feedback',
                    icon: csFormType === 'complaint' ? '💬' : '👍',
                    title: csFormType === 'complaint' 
                      ? (isId ? `Aduan Warga (${csFormArea})` : `Citizen Complaint (${csFormArea})`)
                      : (isId ? `Apresiasi Warga (${csFormArea})` : `Citizen Appreciation (${csFormArea})`),
                    message: isId 
                      ? `Laporan dari ${csFormSender || 'Warga Jakarta'}: ${csFormText} ${csFormTruckId ? `(Menyangkut armada ${csFormTruckId})` : '(Koordinasi Sektor Terkait)'}`
                      : `Report from ${csFormSender || 'Jakarta Citizen'}: ${csFormText} ${csFormTruckId ? `(Regarding fleet ${csFormTruckId})` : '(Related Sector Coordination)'}`,
                    timestamp: timestampStr + (isId ? " WIB" : ""),
                    resolved: false,
                    category: categoryLabel,
                    truckId: csFormTruckId || undefined
                  };

                  setNotifications(prev => [newNotif, ...prev]);

                  // Trigger rolling toast
                  setToasts(prev => [{
                    id: newId,
                    type: csFormType === 'complaint' ? 'amber' : 'purple',
                    icon: newNotif.icon,
                    message: `[KABAR CS] ${newNotif.title} - ${newNotif.message.substring(0, 48)}...`,
                    timestamp: timestampStr
                  }, ...prev]);
                  setCurrentToastIdx(0);

                  // Clean fields & close modal
                  setCsFormSender('');
                  setCsFormText('');
                  setCsFormTruckId('');
                  setIsFeedbackFormOpen(false);
                }}
                className="space-y-4 text-[11px] font-sans"
              >
                {/* Sender Field */}
                <div>
                  <label className="block text-[8.5px] text-gray-400 uppercase font-mono mb-1">{t('Nama Pelapor (Saksi/Warga)', 'Reporter Name (Witness/Citizen)')}</label>
                  <input 
                    type="text" 
                    placeholder={t('Contoh: Ibu Lestari / RT 05', 'e.g. Mrs. Lestari / RT 05')}
                    value={csFormSender}
                    onChange={(e) => setCsFormSender(e.target.value)}
                    required
                    className="w-full bg-white/5 border border-white/10 p-2 rounded-lg text-white text-xs font-sans focus:outline-none focus:border-purple-500 placeholder:text-gray-600 font-sans"
                  />
                </div>

                {/* Area Field */}
                <div>
                  <label className="block text-[8.5px] text-gray-400 uppercase font-mono mb-1">{t('Kecamatan Sektor Kejadian', 'Incident District Sector')}</label>
                  <select 
                    value={csFormArea} 
                    onChange={(e) => setCsFormArea(e.target.value)}
                    className="w-full bg-dark-900 border border-white/10 p-2 rounded-lg text-white text-xs font-sans focus:outline-none font-sans"
                  >
                    {['Gambir', 'Senen', 'Menteng', 'Kebayoran Baru', 'Penjaringan', 'Kelapa Gading', 'Duren Sawit', 'Cakung'].map(ar => (
                      <option key={ar} value={ar}>{ar}</option>
                    ))}
                  </select>
                </div>

                {/* Truck ID Link dropdown (Can be blank) */}
                <div>
                  <label className="block text-[8.5px] text-gray-400 uppercase font-mono mb-1">{t('Pilih Armada Bermasalah (Opsional)', 'Select Incident Fleet (Optional)')}</label>
                  <select 
                    value={csFormTruckId} 
                    onChange={(e) => setCsFormTruckId(e.target.value)}
                    className="w-full bg-dark-900 border border-white/10 p-2 rounded-lg text-white text-xs font-sans focus:outline-none font-sans cursor-pointer"
                  >
                    <option value="">{t('-- Sektor Umum / Tidak Tahu --', '-- General Sector / Unknown --')}</option>
                    {trucks.map(t => (
                      <option key={t.id} value={t.id}>{t.id} - Driver: {t.driver}</option>
                    ))}
                  </select>
                </div>

                {/* Feedback Type Toggle radio */}
                <div>
                  <label className="block text-[8.5px] text-gray-400 uppercase font-mono mb-1">{t('Jenis Layanan / Laporan', 'Service / Report Category')}</label>
                  <div className="flex gap-3 p-1 bg-white/5 border border-white/10 rounded-lg">
                    <label className="flex-1 text-center p-2 rounded cursor-pointer transition-colors flex items-center justify-center gap-1 font-bold font-sans text-[10px] uppercase text-red-400"
                           style={csFormType === 'complaint' ? { backgroundColor: 'rgba(239, 83, 80, 0.12)' } : {}}>
                      <input 
                        type="radio" 
                        name="csFormTypeSeparate" 
                        checked={csFormType === 'complaint'} 
                        onChange={() => setCsFormType('complaint')}
                        className="hidden" 
                      />
                      <span>💬 {t('ADUAN WARGA', 'CITIZEN COMPLAINT')}</span>
                    </label>
                    <label className="flex-1 text-center p-2 rounded cursor-pointer transition-colors flex items-center justify-center gap-1 font-bold font-sans text-[10px] uppercase text-[#00e676]"
                           style={csFormType === 'feedback' ? { backgroundColor: 'rgba(0, 230, 118, 0.12)' } : {}}>
                      <input 
                        type="radio" 
                        name="csFormTypeSeparate" 
                        checked={csFormType === 'feedback'} 
                        onChange={() => setCsFormType('feedback')}
                        className="hidden" 
                      />
                      <span>👍 {t('APRESIASI TIM', 'CREW APPRECIATION')}</span>
                    </label>
                  </div>
                </div>

                {/* Laporan Lindi text */}
                <div>
                  <label className="block text-[8.5px] text-gray-400 uppercase font-mono mb-1">{t('Deskripsi Laporan Kejaram', 'Incident Report Details')}</label>
                  <textarea 
                    rows={3}
                    placeholder={t(
                      "Masukkan rincian aduan (Contoh: Air lindi menetes dari armada saat beroperasi di dekat pasar, memicu polusi bau harian)...",
                      "Enter report details (e.g. Leachate liquid leaking from cargo box near local market, causing foul odor)..."
                    )}
                    value={csFormText}
                    onChange={(e) => setCsFormText(e.target.value)}
                    required
                    className="w-full bg-white/5 border border-white/10 p-2 rounded-lg text-white text-xs font-sans focus:outline-none focus:border-purple-500 placeholder:text-gray-600 resize-none font-sans"
                  />
                </div>

                {/* Submit Form Button */}
                <button 
                  type="submit" 
                  className="w-full py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-extrabold tracking-wide rounded-lg transition-all uppercase cursor-pointer hover:scale-[1.01]"
                >
                  🚀 {t('Kirim Laporan Aspirasi Warga', 'Submit Citizen Report Case')}
                </button>
              </form>
            </div>
            
            <div className="p-3 bg-purple-950/10 border-t border-white/5 text-center text-[9px] text-gray-500 font-mono">
              {t('KANAL RESMI SATPEL LH PROVINSI DKI JAKARTA harian', 'OFFICIAL CHANNEL SATELLITE LH PROVINCE OF DKI JAKARTA')}
            </div>
          </div>
        </div>
      )}

      {/* ========================================= */}
      {/* 8.5 MODAL: ENGLISH SYSTEM GUIDELINE & PROMPT BLUEPRINTS */}
      {/* ========================================= */}
      {isGuidelineOpen && (
        <div id="english-guideline-modal" className="fixed inset-0 bg-black/90 backdrop-blur-md z-50 flex items-center justify-center p-3 md:p-6 select-none font-sans overflow-hidden">
          <div className="w-full max-w-5xl bg-[#090b10] border border-blue-500/30 rounded-2xl shadow-2xl flex flex-col h-[90vh] text-white animate-fade-in font-sans">
            
            {/* Header */}
            <div className="p-4 bg-[#0d1527] border-b border-blue-500/15 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <span className="text-2xl leading-none">📘</span>
                <div>
                  <h2 className="text-sm md:text-base font-black tracking-wider text-blue-300 flex items-center gap-1.5 uppercase font-mono">
                    ECOROUTE SYSTEM COCKPIT · ENGLISH PLAYBOOK
                  </h2>
                  <p className="text-[10px] text-gray-400 mt-0.5 font-sans leading-relaxed">Comprehensive SOP, system prompt blueprints, and compliance instructions in full-stack architecture.</p>
                </div>
              </div>
              <button 
                onClick={() => setIsGuidelineOpen(false)}
                className="w-7 h-7 rounded-full border border-blue-500/30 bg-blue-500/10 hover:bg-red-500/10 hover:text-red-400 hover:border-red-500/20 text-gray-300 flex items-center justify-center font-extrabold transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Content Core with Tab Selection */}
            <div className="flex-1 overflow-hidden flex flex-col md:flex-row bg-[#06080d]">
              {/* Sidebar Tabs inside Modal */}
              <div className="w-full md:w-56 bg-[#0a0d14] border-b md:border-b-0 md:border-r border-blue-500/10 p-3 shrink-0 flex md:flex-col gap-2">
                <button 
                  onClick={() => setGuidelineSubTab('sop')}
                  className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-mono font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center gap-2 ${guidelineSubTab === 'sop' ? 'bg-blue-500/20 border border-blue-500/30 text-blue-300' : 'text-gray-400 hover:text-white hover:bg-white/5 border border-transparent'}`}
                >
                  📡 SOP & System Map
                </button>
                <button 
                  onClick={() => setGuidelineSubTab('prompt')}
                  className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-mono font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center gap-2 ${guidelineSubTab === 'prompt' ? 'bg-blue-500/20 border border-blue-500/30 text-blue-300' : 'text-gray-400 hover:text-white hover:bg-white/5 border border-transparent'}`}
                >
                  🚀 Code AI Prompt
                </button>
              </div>

              {/* Main Content Pane */}
              <div className="flex-1 overflow-y-auto p-4 md:p-6 bg-[#05070a]">
                
                {/* SUB TAB A: SOP */}
                {guidelineSubTab === 'sop' && (
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-xs md:text-sm font-extrabold text-blue-300 uppercase tracking-widest font-mono mb-2">1. Operating Guidelines for Dispatch Operators</h3>
                      <p className="text-xs text-gray-400 leading-relaxed font-sans">
                        As a dispatcher within Dinas Lingkungan Hidup (DLH) DKI Jakarta, your objective is to maintain sustainable and timely waste gathering across all Jakarta administrative sectors. Ensure minimal delay, check leachate safety compliance, and direct overloaded vehicles to backup facilities.
                      </p>
                    </div>

                    {/* Step-by-Step Flowchart Card */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <div className="p-3.5 bg-blue-950/20 border border-blue-500/10 rounded-lg">
                        <div className="font-mono text-[10px] md:text-xs font-bold text-[#00e676] mb-1">STAGE 01: INGESTION</div>
                        <p className="text-[10px] text-gray-400 leading-relaxed">
                          Scan the dashboard daily. Filter trucks by warning states or low-battery alerts to identify operational bottlenecks before they delay disposal.
                        </p>
                      </div>
                      <div className="p-3.5 bg-blue-950/20 border border-blue-500/10 rounded-lg">
                        <div className="font-mono text-[10px] md:text-xs font-bold text-amber-400 mb-1">STAGE 02: REDIRECTION</div>
                        <p className="text-[10px] text-gray-400 leading-relaxed">
                          In case TPA Bantargebang encounters rain triggers or extreme queue lines, use the **Emergency Redirection Commands** inside the TPA Forecast portal.
                        </p>
                      </div>
                      <div className="p-3.5 bg-blue-950/20 border border-blue-500/10 rounded-lg">
                        <div className="font-mono text-[10px] md:text-xs font-bold text-pink-400 mb-1">STAGE 03: CS & CITIZENS</div>
                        <p className="text-[10px] text-gray-400 leading-relaxed">
                          Monitor the **DKI Bulky Waste** claims queue. Dispatch available sector-based trucks directly to user coordinate locations via Leaflet mappings.
                        </p>
                      </div>
                    </div>

                    <div className="border-t border-blue-500/10 pt-4">
                      <h3 className="text-xs md:text-sm font-extrabold text-blue-300 uppercase tracking-widest font-mono mb-2">2. Emergency Compliance Directives</h3>
                      <ul className="text-xs text-gray-400 space-y-2 list-disc list-inside font-sans ml-1">
                        <li><strong>Leachate Tank Sealing (Patroli Lindi):</strong> Drivers MUST check seal status before highway departure to avoid urban spills.</li>
                        <li><strong>Working Hours Safety:</strong> Limit consecutive shifts to 8 hours max; automatically alert driver via AI Terminal.</li>
                        <li><strong>Bantargebang Inflow Cap:</strong> Restrict peak daily queue rate to under 8,200 tons to avoid slide-outs.</li>
                      </ul>
                    </div>
                  </div>
                )}

                {/* SUB TAB B: CODE AI PROMPT */}
                {guidelineSubTab === 'prompt' && (
                  <div className="space-y-4">
                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
                      <div>
                        <h3 className="text-sm font-extrabold text-[#00e676] uppercase tracking-widest font-mono">Master System Prompt Blueprint</h3>
                        <p className="text-[10px] text-gray-400 mt-1">Copy this curated professional system prompt to instruct any Advanced LLM or developer on recreating this complete suite.</p>
                      </div>
                      <button 
                        onClick={() => {
                          const clipboardText = getSystemPromptText();
                          navigator.clipboard.writeText(clipboardText);
                          
                          const newId = 'TST-' + Math.floor(Math.random() * 10000);
                          setToasts(prev => [{
                            id: newId,
                            type: 'green',
                            icon: '📋',
                            message: 'Success: Copied English System Prompt Blueprint!',
                            timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
                          }, ...prev]);
                          setCurrentToastIdx(0);
                        }}
                        className="px-3.5 py-1.5 bg-[#00e676]/10 hover:bg-[#00e676]/20 border border-[#00e676]/30 text-[#00e676] rounded font-bold text-[10.5px] cursor-pointer transition-all flex items-center gap-1 uppercase self-start sm:self-auto"
                      >
                        ⚡ Copy Prompt
                      </button>
                    </div>

                    {/* Copiable Code TextArea */}
                    <div className="relative">
                      <textarea 
                        readOnly
                        value={getSystemPromptText()}
                        className="w-full h-80 bg-black/60 border border-white/10 rounded-lg p-3 text-[10px] font-mono text-gray-300 focus:outline-none focus:border-blue-500/30 resize-none leading-relaxed select-text cursor-text"
                      />
                      <div className="absolute top-2 right-2 bg-black/80 px-2 py-0.5 rounded border border-white/5 text-[9px] text-[#00e676] uppercase font-mono">
                        Markdown Format
                      </div>
                    </div>
                  </div>
                )}

              </div>
            </div>

            {/* Footer */}
            <div className="p-3 bg-[#0d1527] border-t border-blue-500/10 flex justify-between items-center text-[9px] text-gray-500 font-mono">
              <span>EcoRoute DLH Jakarta Pro Developer Blueprints</span>
              <span className="text-blue-300">SYSTEM STYLING COHESION: ENG-SOP-V1</span>
            </div>

          </div>
        </div>
      )}

      {/* ========================================= */}
      {/* 9. MODAL C: TPA FORECAST DASHBOARD & EMERGENCY REDIRECTION COMMAND */}
      {/* ========================================= */}
      {selectedTpaForDashboard && (() => {
        const tpa = selectedTpaForDashboard;
        const cap = tpa.capacity || 0;
        
        // Baseline specifications for each waste facility in Jakarta
        let baseInflow = 650;
        let maxCapTons = 8000;
        if (tpa.name === 'Bantargebang') {
          baseInflow = 7800;
          maxCapTons = 85000;
        } else if (tpa.name === 'Sunter TPST') {
          baseInflow = 1500;
          maxCapTons = 16000;
        } else if (tpa.name === 'Kedoya') {
          baseInflow = 550;
          maxCapTons = 6000;
        } else if (tpa.name === 'Duri Kosambi') {
          baseInflow = 650;
          maxCapTons = 7500;
        } else if (tpa.name === 'Rawa Bunga') {
          baseInflow = 800;
          maxCapTons = 8500;
        }

        // Compute simulated dynamic values using slider states
        const liveInflow = Math.round(baseInflow * (inflowModifier / 100));
        const liveRecycled = Math.round(liveInflow * (recyclingRate / 100) * (compressRatio / 1.2));
        const liveProcessed = Math.round(liveInflow * 0.12 * compressRatio); // incinerator / treatment
        const netDailyAddedTons = Math.max(15, liveInflow - liveRecycled - liveProcessed);

        // Compute 5-day capacity projection using simulation variables
        const dailyPercentGrowthBase = tpa.name === 'Bantargebang' ? 6 : tpa.name === 'Sunter TPST' ? 12 : 18;
        const inflowMultiplier = inflowModifier / 100;
        const mitigationFactor = Math.max(0.04, 1 - (recyclingRate / 100) * (compressRatio / 1.1));
        const dailyPercentGrowth = dailyPercentGrowthBase * inflowMultiplier * mitigationFactor;

        const d0 = cap;
        const d1 = Math.min(100, Math.round(cap + dailyPercentGrowth * 1));
        const d2 = Math.min(100, Math.round(cap + dailyPercentGrowth * 2));
        const d3 = Math.min(100, Math.round(cap + dailyPercentGrowth * 3));
        const d4 = Math.min(100, Math.round(cap + dailyPercentGrowth * 4));
        const d5 = Math.min(100, Math.round(cap + dailyPercentGrowth * 5));

        const chartData = [
          {
            day: t('Hari 0 (Kini)', 'Day 0 (Now)'),
            'Tingkat Saturation (%)': d0,
            'Inflow Gross (Ton/hari)': liveInflow,
            'Terolah & Terpilah (Ton)': liveRecycled + liveProcessed,
            'Netto Masuk TPA (Ton)': netDailyAddedTons,
            'Saturasi': d0,
            'Inflow': liveInflow,
            'Outflow': liveRecycled + liveProcessed,
            'Net': netDailyAddedTons,
            'Estimasi Tunggu (Menit)': Math.round(tpa.queue ? tpa.queue * 1.5 : 20)
          },
          {
            day: t('Hari 1', 'Day 1'),
            'Tingkat Saturation (%)': d1,
            'Inflow Gross (Ton/hari)': liveInflow,
            'Terolah & Terpilah (Ton)': liveRecycled + liveProcessed,
            'Netto Masuk TPA (Ton)': netDailyAddedTons,
            'Saturasi': d1,
            'Inflow': liveInflow,
            'Outflow': liveRecycled + liveProcessed,
            'Net': netDailyAddedTons,
            'Estimasi Tunggu (Menit)': Math.round((tpa.queue ? tpa.queue * 1.5 : 20) * (1 + (d1 - d0) / 100))
          },
          {
            day: t('Hari 2', 'Day 2'),
            'Tingkat Saturation (%)': d2,
            'Inflow Gross (Ton/hari)': liveInflow,
            'Terolah & Terpilah (Ton)': liveRecycled + liveProcessed,
            'Netto Masuk TPA (Ton)': netDailyAddedTons,
            'Saturasi': d2,
            'Inflow': liveInflow,
            'Outflow': liveRecycled + liveProcessed,
            'Net': netDailyAddedTons,
            'Estimasi Tunggu (Menit)': Math.round((tpa.queue ? tpa.queue * 1.5 : 20) * (1 + (d2 - d0) / 100))
          },
          {
            day: t('Hari 3', 'Day 3'),
            'Tingkat Saturation (%)': d3,
            'Inflow Gross (Ton/hari)': liveInflow,
            'Terolah & Terpilah (Ton)': liveRecycled + liveProcessed,
            'Netto Masuk TPA (Ton)': netDailyAddedTons,
            'Saturasi': d3,
            'Inflow': liveInflow,
            'Outflow': liveRecycled + liveProcessed,
            'Net': netDailyAddedTons,
            'Estimasi Tunggu (Menit)': Math.round((tpa.queue ? tpa.queue * 1.5 : 20) * (1 + (d3 - d0) / 100))
          },
          {
            day: t('Hari 4', 'Day 4'),
            'Tingkat Saturation (%)': d4,
            'Inflow Gross (Ton/hari)': liveInflow,
            'Terolah & Terpilah (Ton)': liveRecycled + liveProcessed,
            'Netto Masuk TPA (Ton)': netDailyAddedTons,
            'Saturasi': d4,
            'Inflow': liveInflow,
            'Outflow': liveRecycled + liveProcessed,
            'Net': netDailyAddedTons,
            'Estimasi Tunggu (Menit)': Math.round((tpa.queue ? tpa.queue * 1.5 : 20) * (1 + (d4 - d0) / 100))
          },
          {
            day: t('Hari 5', 'Day 5'),
            'Tingkat Saturation (%)': d5,
            'Inflow Gross (Ton/hari)': liveInflow,
            'Terolah & Terpilah (Ton)': liveRecycled + liveProcessed,
            'Netto Masuk TPA (Ton)': netDailyAddedTons,
            'Saturasi': d5,
            'Inflow': liveInflow,
            'Outflow': liveRecycled + liveProcessed,
            'Net': netDailyAddedTons,
            'Estimasi Tunggu (Menit)': Math.round((tpa.queue ? tpa.queue * 1.5 : 20) * (1 + (d5 - d0) / 100))
          }
        ];

        // Find alternative detour recommendation
        const detourAlternative = facilitiesList
          .filter(f => f.type === 'tpa' && f.name !== tpa.name && !f.locked)
          .sort((a, b) => (a.capacity || 0) - (b.capacity || 0))[0] || facilitiesList.find(f => f.type === 'tpa' && f.name !== tpa.name);

        const predictionInfo = getTPAPrediction(tpa.name, cap);

        return (
          <div id="tpa-dashboard-forecast-modal" className="fixed inset-0 bg-black/92 backdrop-blur-md z-50 flex items-center justify-center p-4 font-sans overflow-hidden">
            <div className="w-full max-w-6xl bg-[#090909] border border-white/10 rounded-2xl shadow-2xl flex flex-col h-[90vh] text-white animate-fade-in">
              
              {/* Modal Header */}
              <div className="p-4 bg-[#111] border-b border-white/10 rounded-t-2xl flex justify-between items-center shrink-0">
                <div className="flex items-center gap-3">
                  <span className="text-2xl animate-pulse text-emerald-400 font-sans">📊</span>
                  <div>
                    <h2 className="text-base md:text-lg font-black tracking-tight text-emerald-400 flex items-center gap-2 uppercase font-sans">
                      {t(`CORE PREDICTOR: ANALISIS SATURASI & SIMULASI INTERAKTIF ${tpa.name.toUpperCase()}`, `CORE PREDICTOR: SATURATION ANALYSIS & INTERACTIVE SIMULATION ${tpa.name.toUpperCase()}`)}
                    </h2>
                    <p className="text-[10px] text-gray-400">
                      {t('Visualisasi 5-hari saturation index harian, mitigasi pengolahan 3R, dan parameter volume armada sampah Jakarta.', 'Visualization of 5-day saturation index, 3R processing mitigation, and DKI Jakarta waste fleet volume parameters.')}
                    </p>
                  </div>
                </div>
                <button 
                  onClick={() => setSelectedTpaForDashboard(null)}
                  className="w-8 h-8 rounded-full border border-white/10 bg-white/5 hover:bg-red-500/10 hover:text-red-400 hover:border-red-500/20 text-gray-400 flex items-center justify-center font-extrabold transition-colors cursor-pointer"
                >
                  ✕
                </button>
              </div>

              {/* Modal Body */}
              <div className="flex-1 flex flex-col md:flex-row overflow-hidden bg-[#0c0c0c]">
                
                {/* Left Column: Interactive Simulation and Dynamic Recharts Graphs */}
                <div className="flex-1 p-5 overflow-y-auto space-y-5 border-b md:border-b-0 md:border-r border-white/5 custom-scrollbar">
                  
                  {/* Sector Title and Status Header */}
                  <div className="flex justify-between items-center border-b border-white/5 pb-3">
                    <div>
                      <h3 className="text-sm font-bold text-white flex items-center gap-2 uppercase">
                        🏢 {tpa.name} Landfill Sector
                      </h3>
                      <p className="text-[10.5px] text-[#00e676] font-mono">
                        {t('Batas Daya Tampung Maksimum:', 'Maximum Storage Capacity:')} {maxCapTons.toLocaleString()} {t('Ton', 'Tons')}
                      </p>
                    </div>
                    <div>
                      {tpa.locked ? (
                        <span className="px-2.5 py-1 text-[10px] font-mono font-black uppercase text-red-400 bg-red-950/40 border border-red-500/30 rounded animate-pulse">
                          🛑 {t('GATE TERKUNCI & DIVERTED', 'GATE LOCKED & DIVERTED')}
                        </span>
                      ) : cap > 80 ? (
                        <span className="px-2.5 py-1 text-[10px] font-mono font-black uppercase text-amber-400 bg-amber-950/40 border border-amber-500/30 rounded animate-pulse w-full">
                          ⚠️ {t('KRITIS (SIAGA SATURASI)', 'CRITICAL (SATURATION WARNING)')}
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 text-[10px] font-mono font-semibold text-emerald-400 bg-emerald-950/20 border border-emerald-500/20 rounded">
                          ✓ {t('OPERASIONAL AMAN', 'OPERATIONAL SAFE')}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Summary Metric Strip */}
                  <div className="grid grid-cols-4 gap-3">
                    <div className="bg-[#121212] p-3 rounded-lg border border-white/5 text-center">
                      <span className="text-[9px] text-gray-500 block uppercase font-mono tracking-wider font-bold">
                        {t('Kapasitas Hari Ini', "Today's Capacity")}
                      </span>
                      <span className={`text-lg font-black font-mono block mt-1 ${cap > 80 ? 'text-red-400' : 'text-emerald-400'}`}>
                        {cap}%
                      </span>
                    </div>
                    <div className="bg-[#121212] p-3 rounded-lg border border-white/5 text-center">
                      <span className="text-[9px] text-gray-500 block uppercase font-mono tracking-wider font-bold">
                        {t('Inflow Simulasi', 'Simulated Inflow')}
                      </span>
                      <span className="text-lg font-black font-mono block mt-1 text-cyan-400">
                        {liveInflow.toLocaleString()} {t('Ton', 'Tons')}
                      </span>
                    </div>
                    <div className="bg-[#121212] p-3 rounded-lg border border-white/5 text-center">
                      <span className="text-[9px] text-gray-500 block uppercase font-mono tracking-wider font-bold">
                        {t('Terolah/Daur Ulang', 'Recycled / Processed')}
                      </span>
                      <span className="text-lg font-black font-mono block mt-1 text-[#b388ff]">
                        {(liveRecycled + liveProcessed).toLocaleString()} {t('Ton', 'Tons')}
                      </span>
                    </div>
                    <div className="bg-[#121212] p-3 rounded-lg border border-white/5 text-center">
                      <span className="text-[9px] text-gray-500 block uppercase font-mono tracking-wider font-bold">
                        {t('Inflow Netto', 'Net Inflow')}
                      </span>
                      <span className="text-lg font-black font-mono block mt-1 text-emerald-400">
                        +{netDailyAddedTons.toLocaleString()} {t('Ton', 'Tons')}
                      </span>
                    </div>
                  </div>

                  {/* Interactive Slider Controller Box */}
                  <div className="bg-white/[0.02] border border-white/5 rounded-xl p-4 space-y-4">
                    <div className="flex items-center justify-between border-b border-white/5 pb-2 mb-2">
                      <h4 className="text-xs font-bold text-gray-200 flex items-center gap-1.5 uppercase font-mono tracking-wider">
                        <span>🎛️</span> {t('Parameter Prediksi Interaktif (Realtime Simulator)', 'Interactive Prediction Parameters (Real-time Simulator)')}
                      </h4>
                      <button 
                        onClick={() => {
                          setInflowModifier(100);
                          setRecyclingRate(15);
                          setCompressRatio(1.2);
                        }}
                        className="text-[9.5px] font-mono text-cyan-400 hover:text-cyan-300 font-bold cursor-pointer bg-transparent border-none outline-none"
                      >
                        {t('[RESET REGULER]', '[RESET SYSTEM]')}
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {/* Control 1 */}
                      <div className="space-y-1 rounded bg-[#101010] p-2.5 border border-white/5">
                        <div className="flex justify-between items-center text-[10.5px]">
                          <span className="text-gray-300 font-semibold font-mono">{t('1. Volume Inflow', '1. Inflow Volume')}</span>
                          <span className="text-cyan-400 font-mono font-bold text-xs">{inflowModifier}%</span>
                        </div>
                        <input 
                          type="range"
                          min="50"
                          max="160"
                          step="5"
                          value={inflowModifier}
                          onChange={(e) => setInflowModifier(Number(e.target.value))}
                          className="w-full accent-cyan-400 h-1 bg-white/10 rounded-lg cursor-pointer"
                        />
                        <p className="text-[8.5px] text-gray-500 leading-normal">
                          {t('Mengontrol limpahan volume muatan dari armada pengangkutan Jakarta harian.', 'Controls the overflow of cargo volume from Jakarta\'s daily waste transportation fleet.')}
                        </p>
                      </div>

                      {/* Control 2 */}
                      <div className="space-y-1 rounded bg-[#101010] p-2.5 border border-white/5">
                        <div className="flex justify-between items-center text-[10.5px]">
                          <span className="text-gray-300 font-semibold font-mono">{t('2. Mitigasi 3R / Pemilah', '2. 3R Mitigation / Hand Sorting')}</span>
                          <span className="text-[#b388ff] font-mono font-bold text-xs">{recyclingRate}%</span>
                        </div>
                        <input 
                          type="range"
                          min="0"
                          max="60"
                          step="2"
                          value={recyclingRate}
                          onChange={(e) => setRecyclingRate(Number(e.target.value))}
                          className="w-full accent-[#b388ff] h-1 bg-white/10 rounded-lg cursor-pointer"
                        />
                        <p className="text-[8.5px] text-gray-500 leading-normal">
                          {t('Laju reduksi sampah sebelum masuk basin pembuangan akhir (TPST/TPA).', 'Rate of waste reduction before entering the final disposal basin (TPST/TPA).')}
                        </p>
                      </div>

                      {/* Control 3 */}
                      <div className="space-y-1 rounded bg-[#101010] p-2.5 border border-white/5">
                        <div className="flex justify-between items-center text-[10.5px]">
                          <span className="text-gray-300 font-semibold font-mono">{t('3. Efisiensi Kompresor', '3. Compactor Efficiency')}</span>
                          <span className="text-emerald-400 font-mono font-bold text-xs">{compressRatio}x</span>
                        </div>
                        <input 
                          type="range"
                          min="1.0"
                          max="2.0"
                          step="0.1"
                          value={compressRatio}
                          onChange={(e) => setCompressRatio(Number(e.target.value))}
                          className="w-full accent-emerald-400 h-1 bg-white/10 rounded-lg cursor-pointer"
                        />
                        <p className="text-[8.5px] text-gray-500 leading-normal">
                          {t('Multiplikator pampat mekanikal mesin pemadat hydraulic kru truk penolak limpah.', 'Mechanical packing multiplier of the hydraulic compactor system managed by fleet crew.')}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Recharts Chart Frame with Sub Tabs */}
                  <div className="bg-[#121212]/40 border border-white/5 rounded-xl p-4 flex flex-col space-y-4">
                    
                    {/* Graph Selection Tabs bar */}
                    <div className="flex justify-between items-center flex-wrap gap-2 border-b border-white/5 pb-2">
                      <div className="text-[10.5px] font-bold text-gray-300 tracking-wider flex items-center gap-1.5 font-mono uppercase">
                        <span>📊</span> {t('Analitik Masa Depan (Rentang 5 Hari Depan)', 'Predictive Analytics (Next 5-Day Range)')}
                      </div>
                      <div className="flex gap-1 bg-[#161616] border border-white/5 p-1 rounded-lg">
                        <button 
                          onClick={() => setActiveChartTab('saturation')}
                          className={`px-2.5 py-1 rounded text-[9.5px] font-bold transition-all cursor-pointer ${activeChartTab === 'saturation' ? 'bg-[#00e676]/10 text-[#00e676] border border-[#00e676]/30' : 'text-gray-500 hover:text-white'}`}
                        >
                          {t('📈 Saturasi (%)', '📈 Saturation (%)')}
                        </button>
                        <button 
                          onClick={() => setActiveChartTab('volumes')}
                          className={`px-2.5 py-1 rounded text-[9.5px] font-bold transition-all cursor-pointer ${activeChartTab === 'volumes' ? 'bg-[#00e676]/10 text-[#00e676] border border-[#00e676]/30' : 'text-gray-500 hover:text-white'}`}
                        >
                          {t('🚛 Laju Volume (Ton)', '🚛 Net Volume Rate (Tons)')}
                        </button>
                        <button 
                          onClick={() => setActiveChartTab('waiting')}
                          className={`px-2.5 py-1 rounded text-[9.5px] font-bold transition-all cursor-pointer ${activeChartTab === 'waiting' ? 'bg-[#00e676]/10 text-[#00e676] border border-[#00e676]/30' : 'text-gray-500 hover:text-white'}`}
                        >
                          {t('⏳ Antrean & Tunggu', '⏳ Queue & Idle Times')}
                        </button>
                      </div>
                    </div>

                    {/* Active Chart Slot */}
                    <div className="w-full h-[230px] font-mono text-[10px]">
                      {activeChartTab === 'saturation' && (
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                            <defs>
                              <linearGradient id="saturationColor" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor={d5 >= 90 ? "#ff5252" : d5 >= 75 ? "#ffb300" : "#00e676"} stopOpacity={0.4}/>
                                <stop offset="95%" stopColor="#000000" stopOpacity={0.01}/>
                              </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#222" />
                            <XAxis dataKey="day" stroke="#555" tickLine={false} />
                            <YAxis domain={[0, 100]} stroke="#555" tickLine={false} />
                            <RechartsTooltip content={<CustomTooltip />} />
                            <ReferenceLine y={90} stroke="#ff5252" strokeDasharray="4 4" label={{ value: t('AMBANG SATURASI (90%)', 'SATURATION THRESHOLD (90%)'), fill: '#ff5252', position: 'top', className: 'text-[8.5px] font-black' }} />
                            <Area 
                              type="monotone" 
                              name={t("Saturasi", "Saturation")}
                              dataKey="Tingkat Saturation (%)" 
                              stroke={d5 >= 90 ? "#ff1744" : d5 >= 75 ? "#ffb300" : "#00b0ff"} 
                              strokeWidth={3}
                              fillOpacity={1} 
                              fill="url(#saturationColor)" 
                            />
                          </AreaChart>
                        </ResponsiveContainer>
                      )}

                      {activeChartTab === 'volumes' && (
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#222" />
                            <XAxis dataKey="day" stroke="#555" tickLine={false} />
                            <YAxis stroke="#555" tickLine={false} />
                            <RechartsTooltip content={<CustomTooltip />} />
                            <RechartsLegend verticalAlign="top" height={24} iconSize={8} wrapperStyle={{ fontSize: '9px', fontWeight: 'bold' }} />
                            <Bar dataKey="Inflow Gross (Ton/hari)" fill="#29b6f6" name={t("Volume Gross Masuk", "Gross Inflow")} radius={[3, 3, 0, 0]} />
                            <Bar dataKey="Terolah & Terpilah (Ton)" fill="#ab47bc" name={t("Sampah Terpilah 3R", "3R Recycled Waste")} radius={[3, 3, 0, 0]} />
                            <Bar dataKey="Netto Masuk TPA (Ton)" fill="#66bb6a" name={t("Masuk Basin Netto", "Net Inflow")} radius={[3, 3, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      )}

                      {activeChartTab === 'waiting' && (
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#222" />
                            <XAxis dataKey="day" stroke="#555" tickLine={false} />
                            <YAxis stroke="#555" tickLine={false} />
                            <RechartsTooltip content={<CustomTooltip />} />
                            <Line 
                              type="monotone" 
                              dataKey="Estimasi Tunggu (Menit)" 
                              stroke="#ffd54f" 
                              strokeWidth={3} 
                              name={t("Waktu Tunggu Bongkar (Menit)", "Unloading Wait Time (Mins)")} 
                              activeDot={{ r: 8 }} 
                            />
                          </LineChart>
                        </ResponsiveContainer>
                      )}
                    </div>

                    <div className="flex items-start gap-2 bg-[#0a0a0a] p-3 rounded-lg border border-white/5 text-[9.5px] leading-relaxed text-gray-400">
                      <span className="text-amber-400">💡</span>
                      <p>
                        *Note: Model prediksi dihitung secara realtime menggunakan filter integrasi rute logistik DKI. Meningkatkan <strong>Persentase Mitigasi 3R</strong> &amp; <strong>Efisiensi Kompresor</strong> secara drastis menunda waktu jenuh area {tpa.name} dan memotong antrean bongkar di lapangan.
                      </p>
                    </div>

                  </div>

                </div>

                {/* Right Column: Tactical Information and Commando Actions */}
                <div className="w-full md:w-[35%] p-5 bg-[#0e0e0e]/50 flex flex-col justify-between space-y-4 font-sans border-t md:border-t-0 border-white/5 overflow-y-auto custom-scrollbar">
                  
                  <div className="space-y-4">
                    
                    {/* Segment Insight block */}
                    <div className="p-3 bg-indigo-950/15 border border-indigo-500/10 rounded-xl space-y-1.5 text-indigo-300">
                      <h4 className="text-[11px] font-bold font-mono uppercase tracking-wider flex items-center gap-1">
                        <span>🔬</span> {t('AI Route Analysis Sektor', 'AI Route Analysis Sector')} {tpa.name}
                      </h4>
                      <p className="text-[10.5px] leading-relaxed text-gray-300">
                        {t('Sistem mendeteksi laju pembuangan menuju', 'The system detects that the disposal flow rate heading towards')} {tpa.name} {t('berada pada volume harian yang sangat tinggi dan membahayakan.', 'is at a very high and critical daily volume.')} {cap > 80 ? '' : t('masih terkendali dibanding rerata tahunan DKI.', 'remains controllable compared to the DKI annual average.')} 
                      </p>
                      <div className="text-[10px] font-mono text-[#00e676] bg-black/40 p-2 rounded border border-white/5 mt-2">
                        <strong>{t('Laporan AI:', 'AI Report:')}</strong> {translateText(predictionInfo.text)}
                      </div>
                    </div>

                    {/* Alternative Recommendation Target */}
                    <div className="p-3.5 bg-[#121212] border border-white/5 rounded-xl space-y-2">
                      <span className="block text-[8px] font-mono font-bold text-[#ce93d8] tracking-widest uppercase">
                        {t('REKOMENDASI ALTERNATIF PRE-OPTIMAL', 'PRE-OPTIMAL ALTERNATIVE RECOMMENDATION')}
                      </span>
                      
                      <div className="flex items-center gap-2.5">
                        <span className="text-xl">🔀</span>
                        <div>
                          <strong className="block text-xs font-bold text-gray-200">{t('Detour Ideal Terdekat:', 'Nearest Ideal Detour:')}</strong>
                          <span className="text-[10.5px] text-[#00e676] font-mono font-bold uppercase">
                            {detourAlternative ? detourAlternative.name : 'Duri Kosambi Landfill'}
                          </span>
                        </div>
                      </div>

                      <p className="text-[10px] text-gray-400 leading-normal">
                        {t('Kapasitas detour', 'Current detour capacity of')} {detourAlternative ? detourAlternative.name : 'Duri Kosambi'} {t('saat ini berada di angka', 'stands at')} <strong className="text-white">{(detourAlternative && detourAlternative.capacity) || 35}%</strong> {t('dengan antrean minimal, aman sebagai limpahan beban taktis.', 'with minimal queues, making it safe for tactical load spilling.')}
                      </p>
                    </div>

                    {/* Command rules guidelines info block */}
                    <div className="p-3 bg-black/35 border border-white/5 rounded-xl space-y-1.5 text-[10px] leading-relaxed text-gray-400 font-normal">
                      <span className="font-bold text-gray-400 block uppercase font-mono text-[8.5px] tracking-wide">
                        {t('Dampak Lockdown Sektor (Lock & Divert):', 'Sector Lockdown Guidelines (Lock & Divert):')}
                      </span>
                      <ul className="space-y-1 list-disc pl-4">
                        <li>{t('Seluruh armada bermuatan limbah yang mengarah ke', 'All fleets carrying waste directed towards')} <strong className="text-white">{tpa.name}</strong> {t('akan dialihkan otomatis.', 'will be automatically rerouted.')}</li>
                        <li>{t('Sistem kompresi rute navigasi Leaflet/OSRM memperbarui tujuannya ke penampungan alternatif terdekat secara realtime.', 'The Leaflet/OSRM navigation route compression system updates destinations to the nearest alternative in real-time.')}</li>
                        <li>{t('Notifikasi otomatis didorong ke mobile panel supir di jalan raya DKI.', 'Automated notifications are pushed directly to drivers\' mobile consoles on DKI Jakarta roads.')}</li>
                      </ul>
                    </div>

                  </div>

                  {/* EMERGENCY REDIRECT TRIGGER COMMAND BOX */}
                  <div className="p-4 bg-red-950/15 border border-red-500/20 rounded-xl space-y-3 shrink-0">
                    <div className="flex items-center gap-2">
                      <span className="text-lg animate-pulse">⚡</span>
                      <strong className="text-xs uppercase font-mono tracking-wider font-extrabold text-red-400">{t('DEKOMPRESI ARMADA DARURAT', 'EMERGENCY FLEET LOCKDOWN')}</strong>
                    </div>

                    <p className="text-[10px] text-gray-300 leading-normal">
                      {t('Gunakan kendali di bawah untuk mendiverter gerbang masuk', 'Use the controls below to divert the gates of')} {tpa.name}. {t('Ketika diaktifkan, AI akan menyetel kembali semua laju truk Jakarta secara live:', 'Once activated, AI will dynamically re-route Jakarta fleet flows in real-time:')}
                    </p>

                    {tpa.locked ? (
                      <button 
                        onClick={() => toggleLockTpaAndRedirectFleets(tpa.name)}
                        className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 border border-emerald-500/50 text-white font-extrabold text-xs rounded-xl shadow-lg transition-all transform hover:-translate-y-0.5 cursor-pointer flex items-center justify-center gap-1.5 font-sans"
                      >
                        🔓 {t('BUKA GERBANG DISPOSAL & NORMALISASI', 'OPEN DISPOSAL GATE & NORMALISE')}
                      </button>
                    ) : (
                      <button 
                        onClick={() => toggleLockTpaAndRedirectFleets(tpa.name)}
                        className="w-full py-2.5 bg-red-600 hover:bg-red-500 border border-red-500/50 text-white font-black text-xs rounded-xl shadow-lg shadow-red-950/50 hover:shadow-red-500/20 transition-all transform hover:-translate-y-0.5 cursor-pointer flex items-center justify-center gap-1.5 font-sans"
                      >
                        🛑 {t('KUNCI GERBANG DISPOSAL & DIVERT SEMUA', 'LOCK DISPOSAL GATE & DIVERT ALL')}
                      </button>
                    )}
                  </div>

                </div>

              </div>

              {/* Footer */}
              <div className="p-4 bg-[#111] border-t border-white/10 rounded-b-2xl flex justify-between items-center text-xs text-gray-400 shrink-0">
                <span>{t('Pusat Kendali Satuan Tugas DLH DKI Jakarta · Sektor Data Realtime', 'DKI Jakarta LH Task Force Command Center · Real-time Data Sector')}</span>
                <button 
                  onClick={() => setSelectedTpaForDashboard(null)}
                  className="px-4 py-2 bg-white/10 hover:bg-white/20 border border-white/10 text-white rounded font-bold cursor-pointer transition-all"
                >
                  {t('Tutup Tinjauan', 'Close Overview')}
                </button>
              </div>

            </div>
          </div>
        );
      })()}

    </div>
  );
}

// Custom Tooltip for Recharts Predictive Dashboard inside App.tsx
function CustomTooltip({ active, payload, label }: any) {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#0e0e0e] border border-white/10 p-3 rounded-lg shadow-2xl font-mono text-[10px] space-y-1">
        <p className="text-gray-400 font-bold tracking-widest uppercase mb-1 border-b border-white/5 pb-1">{label}</p>
        {payload.map((entry: any, index: number) => (
          <p key={index} style={{ color: entry.color || entry.stroke || '#fff' }} className="font-bold">
            {entry.name}: <span className="text-white">{entry.value.toLocaleString()}</span>
            {entry.name.includes('%') || entry.name === 'Saturasi' ? '%' : entry.name.includes('Menit') ? ' m' : ' Ton'}
          </p>
        ))}
      </div>
    );
  }
  return null;
}
