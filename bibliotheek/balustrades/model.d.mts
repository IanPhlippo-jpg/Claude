// types voor model.mjs (gebruikt door src/qa/qaBalustrades.test.ts); bewust ruim gehouden
export type Punt = [number, number, number];
export interface Deel { pad?: Punt[]; buig?: { bochten: { R: number; hoek: number; krul?: boolean }[]; verstek?: number[]; toeslag: number }; buigvlak?: string; eind?: string; kant?: string; N?: Punt; rol: string; prof: string; koop?: string; ontlucht?: { z: number; d: number; kant: string }[]; trede?: number | null; werfnaad?: string; a: Punt; b: Punt; zaag?: [number, number]; zin?: [number, number]; seg: number; cat: string; L?: number; gaten?: { z: number }[]; dak?: { hoek: number; horizontaal?: number; tegen?: boolean }; snijA?: Punt | null; snijB?: Punt | null }
export interface Paneel { rol: string; trapplint?: boolean; stukken?: Punt[][]; helling?: number; pts: Punt[]; w: number; h: number; dikte: number; seg: number; opbouw?: string; patroon?: string; uv?: [number, number][] | null; hA?: number; hB?: number; schuin?: number }
export interface DakEinde { kant: 'begin' | 'eind'; seg: number; hoek: number; muur: number; spleet: number; xs: number; xk: number; xkE: number; tKnik: number; top0: number; topWand: number; nodig: boolean; past: boolean; muurplaat: boolean; beschikbaar: number; x110: number; thE: number; tanE: number }
export interface Segment { hrVan?: number; hrTot?: number; boogT?: number; boogR?: number; i: number; p0: Punt; d: Punt; N: Punt; Lh: number; L3: number; alfa: number; draai: number; posten?: number[]; veld3?: number; velden?: { ta: number; tb: number; muurA: boolean; muurB: boolean }[]; steunen?: { t: number; w: number; muur?: boolean; knik?: boolean }[]; punt(t: number): Punt }
export interface Opening { wat: string; mm: number; max: number; klim?: boolean; trap?: boolean }
export interface Ontwerp {
  k: Record<string, any>; S: Record<string, any>; st: Record<string, any>; segs: Segment[]; meldingen: string[];
  staanders: { seg: number; t: number; p: Punt; zVoet?: number | null; trede?: number | null }[]; delen: Deel[]; panelen: Paneel[]; klemmen: { p: Punt; muur?: boolean }[]; platen: { rol: string; p: Punt; w: number; h: number; t: number; gaten: number[][]; z: [number, number]; trede?: number | null }[];
  ankers: { p: Punt }[]; muurAnkers: { p: Punt; cat?: string; kant?: string }[]; dak: DakEinde[]; dakKnikken: number; openingen: Opening[]; hoeken: number; knikken: number; lengte: number; vereist: number; klim: boolean;
  staander?: { prof: string; a: number; aMax: number; voet: Record<string, any> }; afstand: number; glas: Record<string, any> | null; ankerType: string; ankerAfstand?: number; treden?: number; trede?: { g: number; r: number };
  rand: { hart: number; c: number; e: number }; ankerLengte: number | null; secties: { nr: number; seg: number; van: number; tot: number; lengte: number; staanders: number }[]; werfnaden: { seg: number; t: number; soort: string; uitzet?: boolean }[];
  einden: Record<string, { type: string; uitloop: number; uitsteek: number; dicht: boolean; bochten: { R: number; hoek: number }[]; laagste: number | null; wand: number; terug?: number }>; bogen: { seg: number; R: number; Rv: number; hoek: number; T: number; veld: number; spijlen: number; gat: number }[]; overgang?: { soort: string; R: number; Rmin?: number } | null; eindKoop: { key: string; n: number }[]; kappen: Record<string, any>[];
  vulling: { soort: string; wat: string; prof?: string; L: number; t?: number; h?: number }[]; spijlLengte?: number; spijlSteek?: number; hrProf: string; offN: number;
}
export declare const STD: Record<string, any>;
export declare const GRENZEN: Record<string, [number, number]>;
export declare const VORMEN: Record<string, string>;
export declare const ONDERGRONDEN: Record<string, string>;
export declare const HRH: Record<string, number>;
export declare const PLAATDIKTE: (k: Record<string, any>) => number;
export declare const MUURPLAAT: { b: number; t: number; onder: number };
export declare function verlaging(o: Ontwerp, s: Segment, t: number): { v: number; d: number; th: number; sig: number };
export declare function ontwerp(keuzes?: Record<string, any>): Ontwerp;
export declare function lengtes(d: Deel): { hart: number; lang: number };
