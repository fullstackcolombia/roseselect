export type TTooltip = { visible: boolean; content: string };
export type QuadrantType = "NE" | "SE" | "SW" | "NW";
export type ThemeType =
  | "light"
  | "dark"
  | "forest"
  | "ocean"
  | "sunset"
  | "matrix"
  | "solarized";

export type Coordinates = { x: number; y: number };

export interface SegmentProps {
  index: number;
  azimuth: number;
}

type ToneNode = {
  connect: (destination: unknown) => unknown;
  chain: (...destinations: unknown[]) => unknown;
};

export type TTone = {
  start: () => Promise<void>;
  getDestination: () => unknown;
  Compressor: new (options: {
    threshold: number;
    ratio: number;
    attack: number;
    release: number;
  }) => ToneNode;
  Volume: new (volume: number) => ToneNode;
  Limiter: new (threshold: number) => ToneNode;
  MembraneSynth: new (options: {
    volume: number;
    octaves: number;
    pitchDecay: number;
  }) => ToneNode & {
    triggerAttackRelease: (note: string, duration: string) => void;
  };
  FMSynth: new (options: {
    volume: number;
    harmonicity: number;
    modulationIndex: number;
    envelope: { attack: number; decay: number; release: number };
  }) => ToneNode & {
    triggerAttackRelease: (note: string, duration: string) => void;
  };
  Synth: new (options: {
    volume: number;
    oscillator: { type: string };
    envelope: { attack: number; decay: number; release: number };
  }) => ToneNode & {
    triggerAttackRelease: (note: string, duration: string) => void;
  };
  MetalSynth: new (options: {
    volume: number;
    frequency: number;
    envelope: { attack: number; decay: number; release: number };
    harmonicity: number;
    modulationIndex: number;
    resonance: number;
    octaves: number;
  }) => ToneNode & {
    triggerAttackRelease: () => void;
  };
};

export type ActionSeparator = {
  type: "separator";
};

export type ActionInput = {
  type: "input";
  icon?: React.ReactNode;
  label: string;
  value: number;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
};

export type ActionOptions = {
  type: "options";
  icon?: React.ReactNode;
  label: string;
  value: string | number;
  options?: (string | number)[];
  onChange?: (value: string | number) => void;
};

export type ActionRegular = {
  type?: string;
  icon?: React.ReactNode;
  label: string;
  disabled?: boolean;
  onClick?: () => void;
  submenu?: ActionItem[];
};

export type ActionItem =
  | ActionSeparator
  | ActionInput
  | ActionOptions
  | ActionRegular;

export type Action = {
  type?: "separator" | "groupHeader" | "input" | "checkbox" | "radio";
  label?: string;
  icon?: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  submenu?: Array<Action>;
  checked?: boolean;
  value?: number;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
};
