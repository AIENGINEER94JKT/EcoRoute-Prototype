export type TruckStatus = 'active' | 'warning' | 'violation' | 'breakdown' | 'accident' | 'idle';

export type Truck = {
  id: string;
  driver: string;
  status: TruckStatus;
  speed: number;
  bbm: number;
  load: number;
  area: string;
  targetTpa?: string;
  fatigueScore: number; // Keep for reverse-compatibility if needed, but we'll focus on hours
  driveHours: number;    // Continuous driving hours
  workHours: number;     // Total shift work hours today
  breakHours: number;    // Total break/rest hours today
  rating: number;        // Driver rating (1-5 star)
  violations: string[];  // History of duty violations
  coords: [number, number];
  startCoords: [number, number];
  endCoords: [number, number];
  waypoints: [number, number][];
  currentWaypointIndex: number;
  routeProgress: number; // 0 to 1
  isMoving: boolean;
  plateNo: string;
  truckType: string;
  capacityTons: number;
  isReroutedByAi?: boolean;
  originalTargetTpa?: string;
  aiDivertReason?: string;
  rerouteTimestamp?: string;
  isEWaste?: boolean;
};

export type Facility = {
  id?: string;
  name: string;
  coords: [number, number];
  type: 'tpa' | 'depot' | 'workshop' | 'spbu' | 'ewaste';
  capacity?: number; // percentage
  queue?: number; // in unit
  status?: string; // e.g. 'full' | 'busy' | 'ok'
  locked?: boolean;
  divertTargetName?: string;
  region?: string;
};

export type ChatMessage = {
  role: 'ai' | 'user';
  text: string;
  timestamp: string;
};

export type ToastAlert = {
  id: string;
  type: 'red' | 'purple' | 'amber';
  icon: string;
  message: string;
  timestamp: string;
};

// Map center for Jakarta
export const JAKARTA_CENTER: [number, number] = [-6.2088, 106.8456];

// TPA waste facilities in Jakarta
export const FACILITIES: Facility[] = [
  { id: "FAC-001", name: "Bantargebang", coords: [-6.3012, 106.9840], type: 'tpa', capacity: 94, queue: 847, status: 'full', region: 'Selatan' },
  { id: "FAC-002", name: "Sunter TPST", coords: [-6.1421, 106.8758], type: 'tpa', capacity: 67, queue: 124, status: 'busy', region: 'Utara' },
  { id: "FAC-003", name: "Duri Kosambi", coords: [-6.1521, 106.7398], type: 'tpa', capacity: 32, queue: 18, status: 'ok', region: 'Barat' },
  { id: "FAC-004", name: "Rawa Bunga", coords: [-6.2103, 106.8789], type: 'tpa', capacity: 45, queue: 41, status: 'ok', region: 'Timur' },
  { id: "FAC-005", name: "Kedoya", coords: [-6.1892, 106.7621], type: 'tpa', capacity: 38, queue: 22, status: 'ok', region: 'Barat' },
  
  // E-Waste Specialized processing centers (B3 toxic/electric management)
  { id: "FAC-013", name: "Pusat E-Waste Pulomas", coords: [-6.1750, 106.8920], type: 'ewaste', capacity: 42, queue: 3, status: 'ok', region: 'Timur' },
  { id: "FAC-014", name: "Sentra E-Waste Grogol", coords: [-6.1620, 106.7820], type: 'ewaste', capacity: 31, queue: 2, status: 'ok', region: 'Barat' },

  // Depots
  { id: "FAC-006", name: "Depot Utara", coords: [-6.1074, 106.7938], type: 'depot', region: 'Utara' },
  { id: "FAC-007", name: "Depot Selatan", coords: [-6.2921, 106.8012], type: 'depot', region: 'Selatan' },
  { id: "FAC-008", name: "Depot Timur", coords: [-6.1965, 106.9280], type: 'depot', region: 'Timur' },

  // Workshops (Bengkel)
  { id: "FAC-009", name: "Bengkel Pusat", coords: [-6.1724, 106.8243], type: 'workshop', region: 'Pusat' },
  { id: "FAC-010", name: "Bengkel Timur", coords: [-6.2100, 106.9100], type: 'workshop', region: 'Timur' },

  // SPBU
  { id: "FAC-011", name: "SPBU Pluit", coords: [-6.1150, 106.7910], type: 'spbu', region: 'Utara' },
  { id: "FAC-012", name: "SPBU Bekasi", coords: [-6.2215, 106.9050], type: 'spbu', region: 'Timur' }
];

// Helper to generate coordinates path with realistic highway legs/corners 
// between start area coordinates and target coordinates in Jakarta
export function buildWaypoints(
  start: [number, number], 
  end: [number, number], 
  bendsCount: number = 3
): [number, number][] {
  const points: [number, number][] = [start];
  
  for (let i = 1; i <= bendsCount; i++) {
    const ratio = i / (bendsCount + 1);
    // Interpolate + add some realistic city road curves
    const lat = start[0] + (end[0] - start[0]) * ratio;
    const lng = start[1] + (end[1] - start[1]) * ratio;
    
    // Add jitter perpendicular to the direct vector for cool street bends
    const jitterFactor = 0.012;
    const bendLat = lat + (Math.sin(ratio * Math.PI) * (i % 2 === 0 ? 1 : -1)) * jitterFactor * 0.4;
    const bendLng = lng + (Math.cos(ratio * Math.PI) * (i % 2 === 0 ? -1 : 1)) * jitterFactor * 0.6;
    
    points.push([bendLat, bendLng]);
  }
  
  points.push(end);
  return points;
}

// Named coordinate points for starting areas inside Jakarta quadrants
export const JAKARTA_AREAS: { [name: string]: [number, number] } = {
  "Penjaringan": [-6.1124, 106.7865],
  "Pluit": [-6.1264, 106.7925],
  "Gambir": [-6.1754, 106.8272],
  "Senen": [-6.1912, 106.8441],
  "Kemayoran": [-6.1623, 106.8524],
  "Tanah Abang": [-6.1856, 106.8143],
  "Kelapa Gading": [-6.1582, 106.9038],
  "Tanjung Priok": [-6.1214, 106.8912],
  "Pulo Gadung": [-6.1855, 106.9001],
  "Cakung": [-6.1824, 106.9538],
  "Duren Sawit": [-6.2174, 106.9015],
  "Jatinegara": [-6.2254, 106.8715],
  "Kramat Jati": [-6.2754, 106.8712],
  "Cipinang": [-6.2165, 106.8856],
  "Klender": [-6.2144, 106.8999],
  "Tebet": [-6.2215, 106.8488],
  "Pancoran": [-6.2464, 106.8399],
  "Mampang": [-6.2514, 106.8233],
  "Kebayoran Baru": [-6.2414, 106.7972],
  "Cilandak": [-6.2891, 106.7985],
  "Lebak Bulus": [-6.3024, 106.7766],
  "Cengkareng": [-6.1524, 106.6912],
  "Kembangan": [-6.1852, 106.7324],
  "Palmerah": [-6.2084, 106.7915],
  "Grogol": [-6.1674, 106.7885],
  "Sudirman": [-6.2124, 106.8212],
  "MT Haryono": [-6.2444, 106.8623],
  "Jl. Perintis Kemerdekaan": [-6.1774, 106.8856],
  "Sunter Agung": [-6.1324, 106.8654]
};

// Standard high-accuracy highway landmarks (Hubs) for Jakarta
const HUBS: { [id: string]: [number, number] } = {
  PLUIT: [-6.1174, 106.7865],
  TOMANG: [-6.1750, 106.7894],
  SEMANGGI: [-6.2198, 106.8123],
  PRIOK: [-6.1264, 106.8845],
  CAWANG: [-6.2423, 106.8724],
  CAKUNG: [-6.1824, 106.9538],
  PASAR_REBO: [-6.2950, 106.8750],
  BEKASI: [-6.2460, 106.9740],
  BANTARGEBANG: [-6.3012, 106.9840],
};

// Bidirectional highway segments in Jakarta mapped by key "HUB1-HUB2"
const SEGMENTS: { [key: string]: [number, number][] } = {
  "PLUIT-TOMANG": [
    [-6.1174, 106.7865],
    [-6.1285, 106.7850],
    [-6.1420, 106.7860],
    [-6.1550, 106.7890],
    [-6.1680, 106.7885],
    [-6.1750, 106.7894]
  ],
  "TOMANG-SEMANGGI": [
    [-6.1750, 106.7894],
    [-6.1850, 106.7915],
    [-6.1950, 106.7980],
    [-6.2080, 106.8020],
    [-6.2198, 106.8123]
  ],
  "SEMANGGI-CAWANG": [
    [-6.2198, 106.8123],
    [-6.2280, 106.8220],
    [-6.2340, 106.8400],
    [-6.2380, 106.8580],
    [-6.2423, 106.8724]
  ],
  "PLUIT-PRIOK": [
    [-6.1174, 106.7865],
    [-6.1120, 106.8120],
    [-6.1150, 106.8350],
    [-6.1210, 106.8580],
    [-6.1264, 106.8845]
  ],
  "PRIOK-CAKUNG": [
    [-6.1264, 106.8845],
    [-6.1180, 106.9150],
    [-6.1360, 106.9420],
    [-6.1620, 106.9510],
    [-6.1824, 106.9538]
  ],
  "PRIOK-CAWANG": [
    [-6.1264, 106.8845],
    [-6.1480, 106.8780],
    [-6.1850, 106.8830],
    [-6.2150, 106.8850],
    [-6.2423, 106.8724]
  ],
  "CAKUNG-BEKASI": [
    [-6.1824, 106.9538],
    [-6.2050, 106.9600],
    [-6.2230, 106.9680],
    [-6.2460, 106.9740]
  ],
  "CAKUNG-CAWANG": [
    [-6.1824, 106.9538],
    [-6.2020, 106.9380],
    [-6.2210, 106.9050],
    [-6.2423, 106.8724]
  ],
  "PASAR_REBO-CAWANG": [
    [-6.2950, 106.8750],
    [-6.2780, 106.8710],
    [-6.2580, 106.8680],
    [-6.2423, 106.8724]
  ],
  "PASAR_REBO-SEMANGGI": [
    [-6.2950, 106.8750],
    [-6.2820, 106.8450],
    [-6.2650, 106.8280],
    [-6.2450, 106.8230],
    [-6.2198, 106.8123]
  ],
  "CAWANG-BEKASI": [
    [-6.2423, 106.8724],
    [-6.2520, 106.8920],
    [-6.2610, 106.9150],
    [-6.2620, 106.9380],
    [-6.2460, 106.9740]
  ],
  "BEKASI-BANTARGEBANG": [
    [-6.2460, 106.9740],
    [-6.2650, 106.9780],
    [-6.2830, 106.9810],
    [-6.3012, 106.9840]
  ]
};

// Adjacency connections of Jakarta highway hubs
const hubConnections: { [key: string]: string[] } = {
  PLUIT: ["TOMANG", "PRIOK"],
  TOMANG: ["PLUIT", "SEMANGGI"],
  SEMANGGI: ["TOMANG", "CAWANG", "PASAR_REBO"],
  PRIOK: ["PLUIT", "CAKUNG", "CAWANG"],
  CAWANG: ["SEMANGGI", "PRIOK", "CAKUNG", "PASAR_REBO", "BEKASI"],
  CAKUNG: ["PRIOK", "BEKASI", "CAWANG"],
  PASAR_REBO: ["CAWANG", "SEMANGGI"],
  BEKASI: ["CAWANG", "CAKUNG", "BANTARGEBANG"],
  BANTARGEBANG: ["BEKASI"]
};

// Distance helper
function getDistance(p1: [number, number], p2: [number, number]): number {
  return Math.sqrt((p1[0] - p2[0]) ** 2 + (p1[1] - p2[1]) ** 2);
}

// Find closest hub geographically to snap into
function getClosestHub(pos: [number, number]): string {
  let closest = "CAWANG";
  let minDist = Infinity;
  for (const name in HUBS) {
    const dist = getDistance(pos, HUBS[name]);
    if (dist < minDist) {
      minDist = dist;
      closest = name;
    }
  }
  return closest;
}

// Get ordered road nodes connecting any two connected hubs
function getSegment(hub1: string, hub2: string): [number, number][] {
  const key1 = `${hub1}-${hub2}`;
  if (SEGMENTS[key1]) return [...SEGMENTS[key1]];
  const key2 = `${hub2}-${hub1}`;
  if (SEGMENTS[key2]) {
    const rev = [...SEGMENTS[key2]];
    rev.reverse();
    return rev;
  }
  return [HUBS[hub1], HUBS[hub2]];
}

// Minimal Breadth-First-Search routing on the Highway map graph
function findHubPath(startHub: string, endHub: string): string[] | null {
  if (startHub === endHub) return [startHub];
  const queue: { current: string; path: string[] }[] = [{ current: startHub, path: [startHub] }];
  const visited = new Set<string>([startHub]);
  
  while (queue.length > 0) {
    const { current, path } = queue.shift()!;
    if (current === endHub) return path;
    
    for (const neighbor of (hubConnections[current] || [])) {
      if (!visited.has(neighbor)) {
        visited.add(neighbor);
        queue.push({ current: neighbor, path: [...path, neighbor] });
      }
    }
  }
  return null;
}

// Generate precision-snapped highway coordinates path
export function getJakartaPreciseRoute(startPos: [number, number], endPos: [number, number]): [number, number][] {
  const dist = getDistance(startPos, endPos);
  
  // If extremely close (e.g. local street transport < 6km), return nice short-cut curves
  if (dist < 0.055) {
    return buildWaypoints(startPos, endPos, 2);
  }

  const hubStart = getClosestHub(startPos);
  const hubEnd = getClosestHub(endPos);
  
  const path = findHubPath(hubStart, hubEnd);
  if (!path || path.length === 0) {
    return buildWaypoints(startPos, endPos, 3);
  }

  const result: [number, number][] = [startPos];
  
  // Step 1: Connect start position to the starting highway hub
  if (getDistance(startPos, HUBS[hubStart]) > 0.005) {
    // Generate sub-turns towards the entrance of the toll road
    const startApproach = buildWaypoints(startPos, HUBS[hubStart], 1);
    result.push(...startApproach.slice(1, -1));
  }

  // Step 2: Push all highway segments in the paths
  for (let i = 0; i < path.length - 1; i++) {
    const segment = getSegment(path[i], path[i+1]);
    if (i > 0) {
      result.push(...segment.slice(1));
    } else {
      result.push(...segment);
    }
  }

  // Step 3: Connect the final exit toll road hub to ending landfill/depot target
  if (getDistance(HUBS[hubEnd], endPos) > 0.005) {
    const endApproach = buildWaypoints(HUBS[hubEnd], endPos, 1);
    result.push(...endApproach.slice(1));
  } else {
    result.push(endPos);
  }
  
  return result;
}

// Return realistic routes connecting to landfill and depots based on real map coordinates of Jakarta highways
export function getJakartaRealRoute(area: string, tpaName: string): [number, number][] {
  const startPos = JAKARTA_AREAS[area] || JAKARTA_CENTER;
  const tpaTarget = FACILITIES.find(f => f.name === tpaName) || FACILITIES[0];
  const endPos = tpaTarget.coords;

  return getJakartaPreciseRoute(startPos, endPos);
}

// Drivers roster for DLH DKI
const DRIVERS = [
  "Budi Santoso", "Agus Prasetyo", "Hendra Wijaya", "M. Yunus", "Slamet Riyadi",
  "Rudi Hartono", "Joni Iskandar", "Eko Susilo", "Ahmad Dahlan", "Dedi Setiadi",
  "Wawan Hermawan", "Taufik Hidayat", "Suryono", "Yanto Priyanto", "Bambang Pamungkas",
  "Dwi Cahyono", "Anwar Sadat", "Ujang Ujang", "Heri Santoso", "Imran Khan",
  "Guntur Triaji", "Aris Munandar", "Ade Wijaya", "Lukman Hakim", "Fajar Siddiq",
  "Syarifuddin", "Baskoro", "Didik Prasetyo", "Soleh Solihun", "Cecep Rahman"
];

// Compile 30 trucks with exact status breakdown requested:
// 18 Active, 3 Warning, 2 Violation, 2 Breakdown, 1 Accident, 4 Idle
export function getInitialTrucks(): Truck[] {
  const tpaList = FACILITIES.filter(f => f.type === 'tpa');
  const spbuList = FACILITIES.filter(f => f.type === 'spbu');
  const workshopList = FACILITIES.filter(f => f.type === 'workshop');
  const depotList = FACILITIES.filter(f => f.type === 'depot');

  // Hardcoded configuration representing the exact 30 truck states requested by user
  const initialConfigs: { id: string; status: TruckStatus; area: string; bbm: number; load: number; fatigue: number; speed: number; targetIdx: number; isEWaste?: boolean }[] = [
    { id: "TRK-001", status: "active", area: "Penjaringan", bbm: 78, load: 82, fatigue: 32, speed: 42, targetIdx: 0 }, 
    { id: "TRK-002", status: "active", area: "Pluit", bbm: 72, load: 85, fatigue: 45, speed: 38, targetIdx: 1 }, 
    { id: "TRK-003", status: "active", area: "Gambir", bbm: 88, load: 60, fatigue: 18, speed: 35, targetIdx: 2 }, 
    { id: "TRK-004", status: "warning", area: "Senen", bbm: 18, load: 90, fatigue: 72, speed: 15, targetIdx: 3 }, 
    { id: "TRK-005", status: "active", area: "Kemayoran", bbm: 65, load: 50, fatigue: 25, speed: 40, targetIdx: 1 }, 
    { id: "TRK-006", status: "active", area: "Tanah Abang", bbm: 58, load: 75, fatigue: 55, speed: 32, targetIdx: 2 },
    { id: "TRK-007", status: "violation", area: "Sunter Agung", bbm: 52, load: 80, fatigue: 68, speed: 48, targetIdx: 0 }, 
    { id: "TRK-008", status: "active", area: "Kelapa Gading", bbm: 81, load: 68, fatigue: 30, speed: 36, targetIdx: 1 },
    { id: "TRK-009", status: "active", area: "Tanjung Priok", bbm: 94, load: 45, fatigue: 12, speed: 41, targetIdx: 1 },
    { id: "TRK-010", status: "active", area: "Pulo Gadung", bbm: 70, load: 72, fatigue: 38, speed: 39, targetIdx: 3 },
    { id: "TRK-011", status: "warning", area: "Cakung", bbm: 64, load: 95, fatigue: 78, speed: 25, targetIdx: 0 }, 
    { id: "TRK-012", status: "active", area: "Duren Sawit", bbm: 75, load: 58, fatigue: 20, speed: 34, targetIdx: 3 },
    { id: "TRK-013", status: "active", area: "Jatinegara", bbm: 62, load: 66, fatigue: 41, speed: 30, targetIdx: 3 },
    { id: "TRK-014", status: "active", area: "Kramat Jati", bbm: 80, load: 70, fatigue: 15, speed: 44, targetIdx: 0 },
    { id: "TRK-015", status: "violation", area: "Cipinang", bbm: 45, load: 85, fatigue: 81, speed: 52, targetIdx: 0 }, 
    { id: "TRK-016", status: "breakdown", area: "Sudirman", bbm: 42, load: 95, fatigue: 50, speed: 0, targetIdx: 4 }, 
    { id: "TRK-017", status: "breakdown", area: "MT Haryono", bbm: 51, load: 100, fatigue: 60, speed: 0, targetIdx: 4 }, 
    { id: "TRK-018", status: "accident", area: "Jl. Perintis Kemerdekaan", bbm: 56, load: 40, fatigue: 85, speed: 0, targetIdx: 0 }, 
    { id: "TRK-019", status: "active", area: "Klender", bbm: 60, load: 88, fatigue: 33, speed: 37, targetIdx: 0 },
    { id: "TRK-020", status: "active", area: "Tebet", bbm: 55, load: 77, fatigue: 49, speed: 31, targetIdx: 3 },
    { id: "TRK-021", status: "warning", area: "Pancoran", bbm: 22, load: 82, fatigue: 71, speed: 20, targetIdx: 3 }, 
    { id: "TRK-022", status: "active", area: "Mampang", bbm: 68, load: 62, fatigue: 28, speed: 33, targetIdx: 3 },
    { id: "TRK-023", status: "active", area: "Kebayoran Baru", bbm: 74, load: 15, fatigue: 10, speed: 38, targetIdx: 4 }, 
    { id: "TRK-024", status: "idle", area: "Depot Selatan", bbm: 95, load: 0, fatigue: 0, speed: 0, targetIdx: 1 }, 
    { id: "TRK-025", status: "idle", area: "Lebak Bulus", bbm: 98, load: 0, fatigue: 0, speed: 0, targetIdx: 1 }, 
    { id: "TRK-026", status: "active", area: "Cengkareng", bbm: 85, load: 74, fatigue: 40, speed: 43, targetIdx: 4 }, 
    { id: "TRK-027", status: "active", area: "Kembangan", bbm: 71, load: 80, fatigue: 24, speed: 36, targetIdx: 4 }, 
    { id: "TRK-028", status: "active", area: "Palmerah", bbm: 63, load: 65, fatigue: 36, speed: 29, targetIdx: 2 }, 
    { id: "TRK-029", status: "idle", area: "Grogol", bbm: 100, load: 0, fatigue: 0, speed: 0, targetIdx: 0 }, 
    { id: "TRK-030", status: "idle", area: "Penjaringan Depot", bbm: 92, load: 0, fatigue: 0, speed: 0, targetIdx: 0 },
    // Dedicated Electronic E-Waste & B3 Trucks
    { id: "TRK-031", status: "active", area: "Senen", bbm: 82, load: 45, fatigue: 20, speed: 40, targetIdx: 0, isEWaste: true },
    { id: "TRK-032", status: "warning", area: "Gambir", bbm: 28, load: 75, fatigue: 72, speed: 32, targetIdx: 0, isEWaste: true },
    { id: "TRK-033", status: "active", area: "Kebayoran Baru", bbm: 74, load: 60, fatigue: 35, speed: 38, targetIdx: 1, isEWaste: true },
    { id: "TRK-034", status: "idle", area: "Depot Timur", bbm: 95, load: 0, fatigue: 0, speed: 0, targetIdx: 1, isEWaste: true }
  ];

  return initialConfigs.map((config, i) => {
    const startPos = JAKARTA_AREAS[config.area] || JAKARTA_CENTER;
    
    // Choose destination based on status and ewaste
    let endTarget: Facility;
    if (config.status === 'idle') {
      endTarget = depotList[i % depotList.length];
    } else if (config.isEWaste) {
      const ewasteList = FACILITIES.filter(f => f.type === 'ewaste');
      endTarget = ewasteList[config.targetIdx % ewasteList.length];
    } else {
      endTarget = tpaList[config.targetIdx % tpaList.length];
    }
    
    const endPos = endTarget.coords;
    const waypoints = getJakartaRealRoute(config.area, endTarget.name);

    // Dynamic realistic details for DKI Jakarta waste trucks
    const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const num = 9000 + i * 27;
    const suffix = `P${alphabet[i % 26]}${alphabet[(i + 4) % 26]}`;
    const plateNo = `B ${num} ${suffix}`;
    
    const truckTypes = ["Compactor (High Cap)", "Arm Roll Heavy", "Dump Truck Double", "Compactor Premium"];
    let truckType = truckTypes[i % truckTypes.length];
    let capacityTons = 10 + (i % 6) * 2; // Range 10 - 20 Tons
    if (config.isEWaste) {
      truckType = i % 2 === 0 ? "Box E-Waste B3 (Limbah Elektronik)" : "Compactor Khusus E-Waste B3";
      capacityTons = i % 2 === 0 ? 8 : 12;
    }

    // Continuous driving hours
    let driveHours = Number((1.2 + (i % 7) * 0.51).toFixed(1)); 
    if (config.status === 'warning' || config.status === 'violation') {
      driveHours = Number((4.1 + (i % 3) * 0.35).toFixed(1)); // Exceeds 4.0-hour limit!
    } else if (config.status === 'idle') {
      driveHours = 0.0;
    }

    // Work / Break hours
    const workHours = config.status === 'idle' ? Number((1.5 + (i % 3)).toFixed(1)) : Number((driveHours + 2.5 + (i % 4) * 0.8).toFixed(1));
    const breakHours = config.status === 'idle' ? Number((2.0 + (i % 2)).toFixed(1)) : Number((0.5 + (i % 3) * 0.5).toFixed(1));
    
    // Rating (3.8 - 4.9)
    const rating = Number((4.0 + (i % 10) * 0.09).toFixed(1));

    // Violations list
    const violationsPool = [
      "Melebihi batas kecepatan 50 km/j di dekat perumahan Senen",
      "Deviasi rute melewati area ganjil-genap Sudirman harian",
      "Berkati parkir liar >25 menit di sekitar pasar tradisional",
      "Tidur di kabin unit luar jam istirahat tersertifikasi",
      "Muatan limbah berceceran/tumpah ringan di koridor Bypass Jak-Tim",
      "Melewati jalur flyover bermuatan melebihi spek jembatan"
    ];
    let violations: string[] = [];
    if (config.status === 'violation') {
      violations = [
        violationsPool[i % violationsPool.length], 
        violationsPool[(i + 2) % violationsPool.length]
      ];
    } else if (i % 6 === 0 && config.status !== 'idle') {
      violations = [violationsPool[(i + 1) % violationsPool.length]];
    }

    return {
      id: config.id,
      driver: DRIVERS[i],
      status: config.status,
      speed: config.speed,
      bbm: config.bbm,
      load: config.load,
      area: config.area,
      targetTpa: endTarget.name,
      fatigueScore: config.fatigue,
      driveHours: driveHours,
      workHours: workHours,
      breakHours: breakHours,
      rating: rating,
      violations: violations,
      coords: [...startPos],
      startCoords: startPos,
      endCoords: endPos,
      waypoints: waypoints,
      currentWaypointIndex: 0,
      routeProgress: config.status === 'idle' ? 0.0 : Math.random() * 0.8, 
      isMoving: config.status !== 'breakdown' && config.status !== 'accident' && config.status !== 'idle',
      plateNo: plateNo,
      truckType: truckType,
      capacityTons: capacityTons,
      isEWaste: config.isEWaste
    };
  });
}
