'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { GifFrame, GifSettings } from '@/lib/types';
import { drawFrameToCanvas } from '@/lib/gifUtils';

export function useGifGenerator() {
  const [frames, setFrames] = useState<GifFrame[]>([]);
  const [settings, setSettings] = useState<GifSettings>({
    delay: 200,
    width: 480,
    height: 360,
    quality: 10,
    removeBackground: false,
    bgEngine: 'ai',
    backgroundThreshold: 30,
  });
  const [gifUrl, setGifUrl] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(0);

  const gifInstanceRef = useRef<InstanceType<typeof import('gif.js')> | null>(null);
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  const generateGif = useCallback(async (currentFrames: GifFrame[], currentSettings: GifSettings) => {
    if (currentFrames.length === 0) return;

    if (gifInstanceRef.current && gifInstanceRef.current.running) {
      gifInstanceRef.current.abort();
    }

    setIsGenerating(true);
    setProgress(0);

    try {
      const GIF = (await import('gif.js')).default;

      const gif = new GIF({
        workers: 2,
        quality: currentSettings.quality,
        width: currentSettings.width,
        height: currentSettings.height,
        workerScript: '/gif.worker.js',
        repeat: 0,
      });

      gifInstanceRef.current = gif;

      for (const frame of currentFrames) {
        const canvas = await drawFrameToCanvas(
          frame,
          currentSettings.width,
          currentSettings.height,
          currentSettings.removeBackground,
          currentSettings.bgEngine,
          currentSettings.backgroundThreshold
        );
        gif.addFrame(canvas, { delay: currentSettings.delay, copy: true });
      }

      gif.on('progress', (p: number) => setProgress(Math.round(p * 100)));

      gif.on('finished', (blob: Blob) => {
        setGifUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return URL.createObjectURL(blob);
        });
        setIsGenerating(false);
        setProgress(100);
      });

      gif.render();
    } catch (err) {
      console.error('GIF generation failed:', err);
      setIsGenerating(false);
    }
  }, []);

  useEffect(() => {
    clearTimeout(debounceTimerRef.current);

    if (frames.length === 0) {
      setGifUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return null;
      });
      setIsGenerating(false);
      return;
    }

    debounceTimerRef.current = setTimeout(() => {
      generateGif(frames, settings);
    }, 400);

    return () => clearTimeout(debounceTimerRef.current);
  }, [frames, settings, generateGif]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      frames.forEach((f) => URL.revokeObjectURL(f.objectUrl));
      if (gifUrl) URL.revokeObjectURL(gifUrl);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const addFrames = useCallback((files: File[]) => {
    const imageFiles = files.filter((f) => f.type.startsWith('image/'));
    const newFrames: GifFrame[] = imageFiles.map((file) => ({
      id: crypto.randomUUID(),
      file,
      objectUrl: URL.createObjectURL(file),
    }));
    setFrames((prev) => [...prev, ...newFrames]);
  }, []);

  const reorderFrames = useCallback((sourceIndex: number, destIndex: number) => {
    setFrames((prev) => {
      const next = [...prev];
      const [removed] = next.splice(sourceIndex, 1);
      next.splice(destIndex, 0, removed);
      return next;
    });
  }, []);

  const removeFrame = useCallback((id: string) => {
    setFrames((prev) => {
      const frame = prev.find((f) => f.id === id);
      if (frame) URL.revokeObjectURL(frame.objectUrl);
      return prev.filter((f) => f.id !== id);
    });
  }, []);

  const updateSettings = useCallback((partial: Partial<GifSettings>) => {
    setSettings((prev) => ({ ...prev, ...partial }));
  }, []);

  const downloadGif = useCallback(() => {
    if (!gifUrl) return;
    const a = document.createElement('a');
    a.href = gifUrl;
    a.download = 'animation.gif';
    a.click();
  }, [gifUrl]);

  return {
    frames,
    settings,
    gifUrl,
    isGenerating,
    progress,
    addFrames,
    reorderFrames,
    removeFrame,
    updateSettings,
    downloadGif,
  };
}
