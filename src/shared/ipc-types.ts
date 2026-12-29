import type { Board, BoardSerial, DriverResult, UploadProgress, UploadResult } from './board-types';
import type { CompileKind, CompileResult, ExportMode, ExportResult } from './compile-types';
import type { ProjectProblem } from './migrations';
import type { Project, ProjectSummary } from './project-schema';
import type { Settings, SettingsPatch } from './settings-schema';

export interface AppInfo {
  version: string;
  /** Language of the operating system, for example `tr-TR`. */
  systemLanguage: string;
}

export type ProjectResult = { ok: true; project: Project } | { ok: false; problem: ProjectProblem };
/** Blocks hang on each other, so a long program is too deep for Electron's bridge; projects cross it as JSON text. */
export type ProjectAnswer = { ok: true; project: string } | { ok: false; problem: ProjectProblem };
/** The name can differ from the wanted one when that was taken. */
export interface SavedState {
  name: string;
  modified: number;
}

export interface SketchExport {
  name: string;
  code: string;
  /** Kind of the board. */
  board: string;
  mode: ExportMode;
  texts: { readmeName: string; readme: string; readmeWithLibraries: string };
}

/** Everything the interface can ask from the main process. It never receives or sends file paths. */
export interface Api {
  app: {
    info(): Promise<AppInfo>;
    /** Opens the introduction of the first start again. */
    showIntro(): Promise<void>;
    /** Closes the introduction. */
    finishIntro(firstTask: boolean): Promise<void>;
    /** The introduction can change the settings; `firstTask` is true when the user wants to begin with it. */
    onIntroEnded(listener: (firstTask: boolean) => void): () => void;
    /** The window is about to close; unsaved work must be written before the promise ends. */
    onBeforeClose(save: () => Promise<void>): () => void;
  };
  window: {
    minimize(): Promise<void>;
    toggleMaximize(): Promise<void>;
    close(): Promise<void>;
    isMaximized(): Promise<boolean>;
    onMaximizedChange(listener: (maximized: boolean) => void): () => void;
  };
  projects: {
    list(): Promise<ProjectSummary[]>;
    create(project: string): Promise<ProjectAnswer>;
    open(id: string): Promise<ProjectAnswer>;
    save(project: string): Promise<SavedState>;
    rename(id: string, name: string): Promise<SavedState>;
    duplicate(id: string): Promise<ProjectAnswer>;
    remove(id: string): Promise<void>;
    /** Asks for a file and copies it into the projects. Null when the user cancelled. */
    openFile(): Promise<ProjectAnswer | null>;
    /** Asks for a place and copies the project there. False when the user cancelled. */
    saveFile(id: string): Promise<boolean>;
    /** Asks for a place and writes the picture of a circuit there. False when the user cancelled. */
    savePicture(name: string, png: Uint8Array): Promise<boolean>;
  };
  tools: {
    /** A newer request ends the older one, which then gives `cancelled`. */
    compile(code: string, kind: CompileKind, board: string): Promise<CompileResult>;
    cancel(): Promise<void>;
    /** Asks for a place and writes a folder for the Arduino IDE there. */
    exportSketch(sketch: SketchExport): Promise<ExportResult>;
  };
  board: {
    /** Boards that are plugged in, the most likely one first. */
    list(): Promise<Board[]>;
    onChange(listener: (boards: Board[]) => void): () => void;
    /** Compiles and writes. `tools.cancel` ends it only before the writing begins. */
    upload(code: string, port: string, board: string): Promise<UploadResult>;
    onProgress(listener: (progress: UploadProgress) => void): () => void;
    openSerial(port: string, speed: number): Promise<void>;
    closeSerial(): Promise<void>;
    sendSerial(text: string): Promise<void>;
    onSerial(listener: (news: BoardSerial) => void): () => void;
    /** Windows asks the user for permission. */
    installDriver(): Promise<DriverResult>;
  };
  settings: {
    get(): Promise<Settings>;
    update(patch: SettingsPatch): Promise<Settings>;
  };
}
