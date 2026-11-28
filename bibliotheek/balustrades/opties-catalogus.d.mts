// types voor opties-catalogus.mjs (gebruikt door bibliotheek/tests/qaBalustrades.test.ts)
export interface Optie { titel: string; uitleg: string; groep?: string; prof?: string | null; voor?: string }
export declare const LEUNINGEN: Record<string, Optie>;
export declare const EINDEN: Record<string, Optie>;
export declare const HOEKTYPES: Record<string, Optie>;
export declare const HOEKZIJDEN: Record<string, Optie>;
export declare const OVERGANGEN: Record<string, Optie>;
export declare const UITLOPEN: number[];
export declare const HOEKSTRALEN: number[];
export declare const TRAPHOOGTES: number[];
export declare const BEPERKINGEN: Record<string, Record<string, string>>;
export declare function rMin(prof: string, vlak?: string): number | null;
export declare function leuningProf(k: Record<string, any>): string | null;
export declare function geldig(wat: string, id: string, k: Record<string, any>, kant?: string): { ok: boolean; reden: string };
export declare function catalogus(k: Record<string, any>): Record<string, ({ id: string; ok: boolean; reden: string } & Optie)[]>;
