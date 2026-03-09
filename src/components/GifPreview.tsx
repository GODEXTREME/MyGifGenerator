'use client';

import { Download, Loader2, ImageOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';

interface GifPreviewProps {
  gifUrl: string | null;
  isGenerating: boolean;
  progress: number;
  frameCount: number;
  onDownload: () => void;
}

export function GifPreview({ gifUrl, isGenerating, progress, frameCount, onDownload }: GifPreviewProps) {
  return (
    <div className="flex flex-col items-center gap-4">
      {/* Preview area */}
      <div className="relative w-full rounded-xl border border-border bg-muted/40 flex items-center justify-center overflow-hidden min-h-[200px]">
        {frameCount === 0 ? (
          <div className="flex flex-col items-center gap-2 text-muted-foreground py-12">
            <ImageOff className="h-8 w-8" />
            <p className="text-sm">Adicione frames para visualizar o GIF</p>
          </div>
        ) : isGenerating ? (
          <div className="flex flex-col items-center gap-3 py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-sm text-muted-foreground">Gerando GIF...</p>
            <div className="w-48">
              <Progress value={progress} className="h-2" />
            </div>
            <p className="text-xs text-muted-foreground">{progress}%</p>
          </div>
        ) : gifUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={gifUrl}
            alt="GIF preview"
            className="max-w-full max-h-[400px] object-contain"
          />
        ) : null}
      </div>

      {/* Download button */}
      <Button
        onClick={onDownload}
        disabled={!gifUrl || isGenerating}
        className="w-full gap-2"
      >
        <Download className="h-4 w-4" />
        Baixar GIF
      </Button>
    </div>
  );
}
