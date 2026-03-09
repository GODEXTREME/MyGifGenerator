export interface GifFrame {
  id: string;
  file: File;
  objectUrl: string;
}

export type BgEngine = 'ai' | 'color';

export interface GifSettings {
  delay: number;
  width: number;
  height: number;
  quality: number;
  removeBackground: boolean;
  bgEngine: BgEngine;
  backgroundThreshold: number;
}
