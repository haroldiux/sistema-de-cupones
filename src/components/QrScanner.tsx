'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import jsQR from 'jsqr';
import { Camera, CameraOff, Search } from 'lucide-react';

interface QrScannerProps {
  onDetect: (code: string) => void;
  loading?: boolean;
}

export function QrScanner({ onDetect, loading = false }: QrScannerProps) {
  const [manualCode, setManualCode] = useState('');
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);

  const stopCamera = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }
    setCameraActive(false);
  }, []);

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  async function startCamera() {
    setCameraError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError(
        'Este navegador no permite acceso a la cámara. Ingrese el código manualmente.',
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      streamRef.current = stream;
      setCameraActive(true);

      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
        scanFrame();
      });
    } catch {
      setCameraError(
        'No se pudo activar la cámara. Verifique los permisos o use la búsqueda manual.',
      );
      stopCamera();
    }
  }

  function scanFrame() {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || !streamRef.current) return;

    if (video.readyState === video.HAVE_ENOUGH_DATA) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const decoded = jsQR(imageData.data, imageData.width, imageData.height, {
          inversionAttempts: 'dontInvert',
        });
        if (decoded?.data) {
          const code = decoded.data.trim();
          setManualCode(code);
          stopCamera();
          onDetect(code);
          return;
        }
      }
    }

    rafRef.current = requestAnimationFrame(scanFrame);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!manualCode.trim()) return;
    onDetect(manualCode.trim());
  }

  return (
    <div className="space-y-4 rounded-xl border border-[#d0ae72]/25 bg-[#141210] p-5 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-serif-display text-2xl font-normal text-[#f5efe6]">
            Escanear QR o buscar tarjeta
          </h3>
          <p className="text-xs text-[#a89e90]">
            Use la cámara de recepción o ingrese el código QR / número de tarjeta.
          </p>
        </div>

        <button
          type="button"
          onClick={cameraActive ? stopCamera : startCamera}
          className={`inline-flex items-center gap-2 rounded-sm border px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors ${
            cameraActive
              ? 'border-rose-500/40 bg-rose-950/60 text-rose-200 hover:bg-rose-900/60'
              : 'border-[#d0ae72] bg-[#d0ae72] text-[#0b0a09] hover:bg-[#e7ca92]'
          }`}
        >
          {cameraActive ? (
            <>
              <CameraOff className="h-4 w-4" />
              Detener cámara
            </>
          ) : (
            <>
              <Camera className="h-4 w-4" />
              Activar cámara QR
            </>
          )}
        </button>
      </div>

      {cameraError && (
        <div className="rounded-sm border border-amber-500/40 bg-amber-950/40 px-3.5 py-2.5 text-xs text-amber-200">
          {cameraError}
        </div>
      )}

      {cameraActive && (
        <div className="relative overflow-hidden rounded-lg border border-[#d0ae72]/35 bg-black">
          <video
            ref={videoRef}
            playsInline
            muted
            className="aspect-video w-full object-cover"
          />
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="h-44 w-44 rounded-xl border-2 border-[#e7ca92] shadow-[0_0_0_9999px_rgba(0,0,0,0.45)]" />
          </div>
          <canvas ref={canvasRef} className="hidden" />
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a89e90]" />
          <input
            type="text"
            value={manualCode}
            onChange={(e) => setManualCode(e.target.value)}
            placeholder="Ej. LUM-RADI-500A o 5892 4810..."
            className="w-full rounded-sm border border-[#d0ae72]/25 bg-[#0b0a09] py-2.5 pl-10 pr-4 text-sm font-medium text-[#f5efe6] placeholder:text-stone-600 focus:border-[#d0ae72] focus:outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={loading || !manualCode.trim()}
          className="inline-flex items-center justify-center rounded-sm border border-[#d0ae72] bg-[#d0ae72] px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0b0a09] transition-colors hover:bg-[#e7ca92] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? 'Buscando...' : 'Buscar tarjeta'}
        </button>
      </form>
    </div>
  );
}
