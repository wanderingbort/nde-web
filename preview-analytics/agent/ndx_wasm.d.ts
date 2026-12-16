/* tslint:disable */
/* eslint-disable */

/** Wire types: every string returned/accepted below is JSON of these ndx-scene types (see ./bindings). */
export type PackFiles = [string, string][];
export type { Scene } from "./bindings/Scene";
export type { Affordance } from "./bindings/Affordance";
export type { Input } from "./bindings/Input";
export type { Tx } from "./bindings/Tx";
export type { Event } from "./bindings/Event";
export type { DebugQuery } from "./bindings/DebugQuery";
export type { SkinView } from "./bindings/SkinView";
export type { Catalog } from "./bindings/Catalog";



export class NdxSession {
    free(): void;
    [Symbol.dispose](): void;
    /**
     * JSON `Affordance[]`.
     */
    affordances(): string;
    /**
     * JSON `Catalog`: card, survivor and form definitions by id, and the numbers the help text quotes.
     */
    catalog(): string;
    /**
     * `query`: JSON `DebugQuery` (e.g. `{"q":"hints"}`); returns JSON.
     */
    debug(query: string): string;
    /**
     * `input`: JSON `Input` (`{verb, params}`); returns JSON `Tx` (`{events, scene}`); throws on rejection.
     */
    input(input: string): string;
    /**
     * `pack_files`: JSON string `[[name, text], ...]` (including `pack.yaml`) or a JS array of `[name, text]` pairs.
     * `save`: a previous `save()` text or null. `seed`: i32.
     */
    constructor(pack_files: PackFiles | string, save: string | null | undefined, seed: number);
    /**
     * The meta save text.
     */
    save(): string;
    /**
     * JSON `Scene`.
     */
    scene(): string;
    /**
     * JSON `SkinView`: art slots and speech lines (front-end-only content).
     */
    skin(): string;
    /**
     * JSON `TutorialView` of the running tutorial, or `"null"` when none runs.
     */
    tutorial(): string;
    /**
     * A session over the embedded core pack; no file loading.
     */
    static withCorePack(save: string | null | undefined, seed: number): NdxSession;
    /**
     * A session over the embedded core pack plus mods. `mods`: JSON string `[[[name, text], ...], ...]`, one list of
     * pack files (including `pack.yaml`) per mod; they load after core, in dependency order. An empty list is `withCorePack`.
     * Throws with the loader's message (file, path) when the set does not load.
     */
    static withPacks(mods: string, save: string | null | undefined, seed: number): NdxSession;
}

export type InitInput = RequestInfo | URL | Response | BufferSource | WebAssembly.Module;

export interface InitOutput {
    readonly memory: WebAssembly.Memory;
    readonly __wbg_ndxsession_free: (a: number, b: number) => void;
    readonly ndxsession_affordances: (a: number, b: number) => void;
    readonly ndxsession_catalog: (a: number, b: number) => void;
    readonly ndxsession_debug: (a: number, b: number, c: number, d: number) => void;
    readonly ndxsession_input: (a: number, b: number, c: number, d: number) => void;
    readonly ndxsession_new: (a: number, b: any, c: number, d: number, e: number) => void;
    readonly ndxsession_save: (a: number, b: number) => void;
    readonly ndxsession_scene: (a: number, b: number) => void;
    readonly ndxsession_skin: (a: number, b: number) => void;
    readonly ndxsession_tutorial: (a: number, b: number) => void;
    readonly ndxsession_withCorePack: (a: number, b: number, c: number, d: number) => void;
    readonly ndxsession_withPacks: (a: number, b: number, c: number, d: number, e: number, f: number) => void;
    readonly __wbindgen_export: (a: number, b: number) => number;
    readonly __wbindgen_export2: (a: number, b: number, c: number, d: number) => number;
    readonly __wbindgen_export3: (a: number, b: number, c: number) => void;
    readonly __wbindgen_externrefs: WebAssembly.Table;
    readonly __wbindgen_add_to_stack_pointer: (a: number) => number;
    readonly __wbindgen_export4: (a: number) => void;
    readonly __wbindgen_start: () => void;
}

export type SyncInitInput = BufferSource | WebAssembly.Module;

/**
 * Instantiates the given `module`, which can either be bytes or
 * a precompiled `WebAssembly.Module`.
 *
 * @param {{ module: SyncInitInput }} module - Passing `SyncInitInput` directly is deprecated.
 *
 * @returns {InitOutput}
 */
export function initSync(module: { module: SyncInitInput } | SyncInitInput): InitOutput;

/**
 * If `module_or_path` is {RequestInfo} or {URL}, makes a request and
 * for everything else, calls `WebAssembly.instantiate` directly.
 *
 * @param {{ module_or_path: InitInput | Promise<InitInput> }} module_or_path - Passing `InitInput` directly is deprecated.
 *
 * @returns {Promise<InitOutput>}
 */
export default function __wbg_init (module_or_path?: { module_or_path: InitInput | Promise<InitInput> } | InitInput | Promise<InitInput>): Promise<InitOutput>;
