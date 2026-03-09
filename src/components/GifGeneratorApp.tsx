'use client';

import { useGifGenerator } from '@/hooks/useGifGenerator';
import { ImageUploader } from './ImageUploader';
import { FrameList } from './FrameList';
import { Controls } from './Controls';
import { GifPreview } from './GifPreview';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Layers, Settings2, Eye } from 'lucide-react';

export function GifGeneratorApp() {
  const {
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
  } = useGifGenerator();

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight">GIF Generator</h1>
          <p className="text-muted-foreground text-sm">
            Adicione imagens, reordene os frames e baixe seu GIF animado.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left column: frames */}
          <div className="space-y-4">
            {/* Upload */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Layers className="h-4 w-4" />
                  Frames
                  {frames.length > 0 && (
                    <span className="ml-auto text-xs font-normal text-muted-foreground">
                      {frames.length} frame{frames.length !== 1 ? 's' : ''}
                    </span>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <ImageUploader onFilesAdded={addFrames} />
                <Separator />
                <FrameList
                  frames={frames}
                  onReorder={reorderFrames}
                  onRemove={removeFrame}
                />
              </CardContent>
            </Card>

            {/* Controls */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Settings2 className="h-4 w-4" />
                  Configurações
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Controls settings={settings} onChange={updateSettings} />
              </CardContent>
            </Card>
          </div>

          {/* Right column: preview */}
          <div>
            <Card className="sticky top-4">
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Eye className="h-4 w-4" />
                  Preview
                  {settings.width && settings.height && (
                    <span className="ml-auto text-xs font-normal text-muted-foreground">
                      {settings.width} × {settings.height}px
                    </span>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <GifPreview
                  gifUrl={gifUrl}
                  isGenerating={isGenerating}
                  progress={progress}
                  frameCount={frames.length}
                  onDownload={downloadGif}
                />
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
