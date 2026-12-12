export type DimensionMode = 'realspace' | 'hellspace';

export interface TeamLivery {
  id: string;
  name: string;
  code: string;
  tagline: string;
  origin: string;
  motto: string;
  typographyStamp: string;
  brandPosterUrl: string;
  hullPrimary: string;
  hullAccent: string;
  thrusterGlow: string;
  badgeColor: string;
}

export interface ShipSpec {
  id: 'aegis-01' | 'vulcan-ix' | 'aurora-s';
  name: string;
  modelUrl: string;
  conceptUrl: string;
  defaultTeamId: string;
  manufacturer: string;
  classification: string;
  pilotName: string;
  callsign: string;
  pilotImageUrl?: string;
  pilotBio: string;
  stats: {
    speed: number;
    thrust: number;
    handling: number;
    shield: number;
    riftStability: number;
  };
  notes: string;
}

export interface StarRouteNode {
  id: string;
  index: string;
  name: string;
  sector: string;
  distanceLy: string;
  riftProbability: number;
  phaseWindowSec: string;
  status: string;
  description: string;
}

export interface AudioTrack {
  id: string;
  index: string;
  title: string;
  bpm: number;
  style: string;
  cue: string;
  audioUrl: string;
}

export const TEAM_LIVERIES: TeamLivery[] = [
  {
    id: 'ag-sys',
    name: 'AG-SYSTEMS // NEO-TOKYO',
    code: '01',
    tagline: 'F7200 Founding Syndicate — Ceramic & Signal Red',
    origin: 'TOKYO ORBITAL SECTOR // JAPAN',
    motto: 'Sub-millisecond stability across quantum fold boundaries.',
    typographyStamp: 'システム 01 // AG-SYS ′97',
    brandPosterUrl: '/concepts/branding/brand-agsys.png',
    hullPrimary: '#DCDFD8',
    hullAccent: '#E61C24',
    thrusterGlow: '#00F0FF',
    badgeColor: '#E61C24',
  },
  {
    id: 'qirex',
    name: 'QIREX // URAL COMBINE',
    code: '02',
    tagline: 'Heavy Industrial — Gunmetal & Hazard Amber',
    origin: 'EKATERINBURG FOUNDRY // URAL FED.',
    motto: 'Brute-force hull mass engineered to survive unshielded fold jumps.',
    typographyStamp: 'КИРЕКС 02 // HEAVY DRIVE ′97',
    brandPosterUrl: '/concepts/branding/brand-qirex.png',
    hullPrimary: '#2A2F38',
    hullAccent: '#F5820D',
    thrusterGlow: '#FF5500',
    badgeColor: '#F5820D',
  },
  {
    id: 'feisar',
    name: 'FEISAR // EURO-ATLANTIC',
    code: '03',
    tagline: 'Aerospace Directorate — Cobalt & Acid Yellow',
    origin: 'GENEVA / SHEFFIELD // EURO-ATLANTIC',
    motto: 'Precision aerodynamic balance tuned for Alpha Centauri sprints.',
    typographyStamp: 'FEISAR 03 // F7200 EURO ′97',
    brandPosterUrl: '/concepts/branding/brand-feisar.png',
    hullPrimary: '#1145A6',
    hullAccent: '#DFFF00',
    thrusterGlow: '#66FFAA',
    badgeColor: '#DFFF00',
  },
  {
    id: 'event-00',
    name: 'EVENT-00 // PROXIMA SALVAGE',
    code: '00',
    tagline: 'Corrupted Rift Hull — Oxidized Iron & Blood Crimson',
    origin: 'UNKNOWN // PROXIMA HELLSPACE RIFT',
    motto: 'LIBERATE TUTEMET EX INFERIS — salvaged hull carrying black-box resonance.',
    typographyStamp: 'ERR://00 // GRAVITY BREACH',
    brandPosterUrl: '/concepts/cinematic/wormhole-hellscape-end.png',
    hullPrimary: '#1B1413',
    hullAccent: '#C8001A',
    thrusterGlow: '#FF2A00',
    badgeColor: '#C8001A',
  },
];

export const SHIPS: ShipSpec[] = [
  {
    id: 'aegis-01',
    name: 'AEGIS-01',
    modelUrl: '/models/aegis-01.glb',
    conceptUrl: '/concepts/ships/aegis-01.png',
    defaultTeamId: 'ag-sys',
    manufacturer: 'Neo-Tokyo Orbital Propulsion',
    classification: 'Asymmetric Twin-Boom Interceptor',
    pilotName: 'KENJI SATO',
    callsign: 'K-ZERO',
    pilotImageUrl: '/concepts/pilots/kenji-sato.png',
    pilotBio:
      'Former orbital mass-driver test jockey. Famous for threading 40-meter Phase Windows with sub-millisecond airbrake corrections.',
    stats: {
      speed: 84,
      thrust: 92,
      handling: 95,
      shield: 68,
      riftStability: 88,
    },
    notes:
      '20% extended port sensor boom balances a cantilevered starboard canopy and exposed single-gimbal Gravity-Fold Ring.',
  },
  {
    id: 'vulcan-ix',
    name: 'VULCAN-IX',
    modelUrl: '/models/vulcan-ix.glb',
    conceptUrl: '/concepts/ships/vulcan-ix.png',
    defaultTeamId: 'qirex',
    manufacturer: 'Ural Heavy Aerospace & Mining',
    classification: 'Brutalist Gothic-Rib Dreadnought',
    pilotName: 'ELENA VOLKOV',
    callsign: 'IRON-9',
    pilotImageUrl: '/concepts/pilots/elena-volkov.png',
    pilotBio:
      'Deep-core salvage veteran who survived a 14-second unshielded Gravity-Fold breach near Proxima B. Never backs off throttle.',
    stats: {
      speed: 96,
      thrust: 86,
      handling: 64,
      shield: 98,
      riftStability: 72,
    },
    notes:
      'Oversized starboard heat-sink nacelle braced by five riveted cathedral spine ribs and a cogged magnetic containment ring.',
  },
  {
    id: 'aurora-s',
    name: 'AURORA-S',
    modelUrl: '/models/aurora-s.glb',
    conceptUrl: '/concepts/ships/aurora-s.png',
    defaultTeamId: 'feisar',
    manufacturer: 'Euro-Atlantic Directorate',
    classification: 'Needle-Wing Fold Prototype',
    pilotName: 'MARCUS VANCE',
    callsign: 'VANCE-77',
    pilotImageUrl: '/concepts/pilots/marcus-vance.png',
    pilotBio:
      'F7200 championship prodigy obsessed with riding the razor edge of tunnel collapse to shave tenths off Alpha Centauri splits.',
    stats: {
      speed: 90,
      thrust: 88,
      handling: 87,
      shield: 82,
      riftStability: 91,
    },
    notes:
      'Asymmetric swept port gull-wing counterweighted by an exposed starboard intake turbine and dual concentric tail rings.',
  },
];

export const STAR_ROUTE: StarRouteNode[] = [
  {
    id: 'sol-relay',
    index: '01',
    name: 'SOL RELAY GATE',
    sector: '0.00 LY // ORBITAL LAUNCH',
    distanceLy: '0.00 LY',
    riftProbability: 8,
    phaseWindowSec: '14.0s',
    status: 'NOMINAL',
    description:
      'High-output quantum projector ring fires the initial realspace energy stream out of the Kuiper launch corridor.',
  },
  {
    id: 'oort-stream',
    index: '02',
    name: 'OORT PROJECTED STREAM',
    sector: '1.42 LY // DEEP STREAM',
    distanceLy: '1.42 LY',
    riftProbability: 34,
    phaseWindowSec: '6.5s',
    status: 'HIGH VELOCITY',
    description:
      'Maintain trajectory inside the glowing wireframe energy walls. Leaving the boundary shreds shield plating at 900+ KM/H.',
  },
  {
    id: 'event-anomaly',
    index: '03',
    name: 'GRAVITY-FOLD BREACH',
    sector: '3.18 LY // HELLSPACE RIFT',
    distanceLy: '3.18 LY',
    riftProbability: 99,
    phaseWindowSec: '2.1s',
    status: 'CRITICAL // BREACH',
    description:
      'The projected tunnel fractures into Event Horizon space—Gothic iron spires, burning rivals, and a fleeting Phase Escape Window.',
  },
  {
    id: 'alpha-centauri',
    index: '04',
    name: 'ALPHA CENTAURI FINISH',
    sector: '4.37 LY // TWIN-STAR GATE',
    distanceLy: '4.37 LY',
    riftProbability: 12,
    phaseWindowSec: 'OPEN',
    status: 'TARGET LOCK',
    description:
      'Thread the white-gold Phase Window before hull collapse to drop back into Realspace under the twin suns of Alpha Centauri.',
  },
];

export const AUDIO_TRACKS: AudioTrack[] = [
  {
    id: 'lyria-rave',
    index: '01',
    title: 'FUNKY RAVE DRIVE [LYRIA 3.5]',
    bpm: 146,
    style: '90s UK Big-Beat Breakbeat + 303 Acid',
    cue: 'Realspace Tunnel Stream',
    audioUrl: '/audio/lyria-realspace-rave.mp3',
  },
  {
    id: 'lyria-doom',
    index: '02',
    title: 'DOOM METAL BREACH [LYRIA 3.5]',
    bpm: 128,
    style: 'Drop-C Sludge Metal + Industrial Breaks',
    cue: 'Hellspace Course Tone-Shift',
    audioUrl: '/audio/lyria-hellspace-doom.mp3',
  },
  {
    id: 'boot-97',
    index: '03',
    title: 'BOOT SEQUENCE ′97',
    bpm: 142,
    style: 'TB-303 Acid + Chopped Breakbeat',
    cue: 'Hangar & System Init',
    audioUrl: '/audio/01-boot-sequence-97.mp3',
  },
  {
    id: 'centauri-drive',
    index: '04',
    title: 'ALPHA CENTAURI DRIVE',
    bpm: 156,
    style: 'Prodigy-Era Rave + Drop-D Metal Stabs',
    cue: 'Realspace Space-Tunnel',
    audioUrl: '/audio/02-alpha-centauri-drive.mp3',
  },
  {
    id: 'wormhole-doom',
    index: '05',
    title: 'WORMHOLE DOOM BREACH',
    bpm: 146,
    style: '90s Funky Rave → Crushing Doom Metal',
    cue: 'Wormhole Gate Tone-Shift',
    audioUrl: '/audio/05-wormhole-doom-breach.mp3',
  },
];
