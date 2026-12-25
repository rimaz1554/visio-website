import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CameraOff, Maximize2, Minimize2, Video, VideoOff } from 'lucide-react';
import { CameraConnectionStatus, Point } from '../../types';

interface SimulatedCctvCanvasProps {
  cameraName: string;
  cameraId?: string;
  zoneName: string;
  status: CameraConnectionStatus;
  peopleCount: number;
  polygonPoints: Point[];
  webcamMode?: boolean;
  onToggleWebcamMode?: () => void;
  compact?: boolean;
}

interface BoundingBox {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  confidence: number;
}

function generateDeterministicBoxes(count: number, points: Point[]): BoundingBox[] {
  const safeCount = Math.max(0, Math.min(90, count));
  if (safeCount === 0) return [];

  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  const minX = Math.max(10, (xs.length ? Math.min(...xs) : 14) + 3);
  const maxX = Math.min(90, (xs.length ? Math.max(...xs) : 86) - 6);
  const minY = Math.max(18, (ys.length ? Math.min(...ys) : 20) + 4);
  const maxY = Math.min(86, (ys.length ? Math.max(...ys) : 84) - 10);

  const spanX = Math.max(12, maxX - minX);
  const spanY = Math.max(12, maxY - minY);

  const boxes: BoundingBox[] = [];
  for (let i = 0; i < safeCount; i++) {
    // Golden-ratio quasi-random distribution inside zone bounding box
    const fx = ((i * 0.61803398875) % 1);
    const fy = (((i * 0.38196601125) + (i % 5) * 0.13) % 1);
    const x = minX + fx * spanX;
    const y = minY + fy * spanY;
    const conf = 88 + ((i * 7) % 11);
    boxes.push({
      id: `P${String(i + 1).padStart(2, '0')}`,
      x: Math.round(x * 10) / 10,
      y: Math.round(y * 10) / 10,
      w: 3.8,
      h: 7.4,
      confidence: conf,
    });
  }
  return boxes;
}

export const SimulatedCctvCanvas: React.FC<SimulatedCctvCanvasProps> = ({
  cameraName,
  cameraId,
  zoneName,
  status,
  peopleCount,
  polygonPoints,
  webcamMode = false,
  onToggleWebcamMode,
  compact = false,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [webcamError, setWebcamError] = useState<string | null>(null);
  const [webcamActive, setWebcamActive] = useState(false);
  const [analysis, setAnalysis] = useState('');
  const [analysing, setAnalysing] = useState(false);
  const [testPoints,setTestPoints]=useState<{x:number;y:number;confidence:number}[]>([]);
  useEffect(()=>{setAnalysis('');setTestPoints([]);},[cameraId,webcamMode,status]);
  const analyseFrame = async () => {
    if (!cameraId || !videoRef.current || !webcamActive || analysing) return;
    setAnalysing(true); setAnalysis(''); setTestPoints([]);
    try {
      const video=videoRef.current; const canvas=document.createElement('canvas');
      canvas.width=Math.min(960,video.videoWidth); canvas.height=Math.round(canvas.width*video.videoHeight/video.videoWidth);
      const ctx=canvas.getContext('2d'); if (!ctx || !canvas.width || !canvas.height) throw new Error('Camera frame unavailable');
      ctx.drawImage(video,0,0,canvas.width,canvas.height);
      const blob=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,'image/jpeg',0.78));
      if(!blob) throw new Error('Cannot prepare frame');
      const res=await fetch('/api/staff/vision/analyse?cameraId='+encodeURIComponent(cameraId),{method:'POST',headers:{'Content-Type':'image/jpeg'},body:blob,credentials:'same-origin'});
      if(!res.ok) throw new Error('Vision service unavailable or busy. Try again.');
      const result=await res.json();setTestPoints(result.detections||[]); setAnalysis(result.count+' people detected · '+result.zoneCount+' in configured zone (test only) · '+new Date(result.timestamp).toLocaleTimeString());
    } catch(e){setAnalysis(e instanceof Error?e.message:'Analysis failed');} finally {setAnalysing(false);}
  };

  const isOffline = status === 'Offline';

  const boxes = useMemo(
    () => (isOffline || webcamMode ? [] : generateDeterministicBoxes(peopleCount, polygonPoints)),
    [isOffline, webcamMode, peopleCount, polygonPoints]
  );

  const polygonAttr = useMemo(
    () => polygonPoints.map((p) => `${p.x},${p.y}`).join(' '),
    [polygonPoints]
  );

  useEffect(() => {
    let stream: MediaStream | null = null;
    let cancelled = false;

    async function startWebcam() {
      if (!webcamMode || isOffline) {
        setWebcamActive(false);
        setWebcamError(null);
        return;
      }

      if (!navigator.mediaDevices?.getUserMedia) {
        setWebcamError('Browser camera permission API is not available in this environment.');
        setWebcamActive(false);
        return;
      }

      try {
        setWebcamError(null);
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => undefined);
        }
        setWebcamActive(true);
      } catch (err) {
        setWebcamActive(false);
        setWebcamError(
          err instanceof Error
            ? `Camera permission declined or unavailable (${err.message}).`
            : 'Unable to access local browser camera.'
        );
      }
    }

    startWebcam();

    return () => {
      cancelled = true;
      if (stream) {
        stream.getTracks().forEach((t) => t.stop());
      }
    };
  }, [webcamMode, isOffline]);

  const handleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen?.().then(() => setIsFullscreen(true)).catch(() => {
        setIsFullscreen((prev) => !prev);
      });
    } else {
      document.exitFullscreen?.().then(() => setIsFullscreen(false)).catch(() => {
        setIsFullscreen(false);
      });
    }
  };

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  return (
    <div
      ref={containerRef}
      className={`visio-cctv relative rounded-xl overflow-hidden bg-[#071318] border border-[#30445E] ${
        compact ? 'aspect-[16/10]' : 'aspect-[16/9]'
      }`}
    >
      {!isOffline && !webcamMode && <div aria-hidden="true" className="visio-scan-line" />}
      {/* Top overlay metadata bar */}
      <div className="absolute top-0 inset-x-0 z-20 flex items-center justify-between gap-3 px-3.5 py-2.5 bg-gradient-to-b from-[#0B1426]/90 via-[#0B1426]/65 to-transparent text-xs">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded font-mono text-[11px] font-semibold uppercase tracking-wide ${
              isOffline
                ? 'bg-[#647A82]/25 text-[#A8B8D0] border border-[#647A82]/40'
                : webcamMode
                  ? 'bg-[#172842] text-[#F4F7FF] border border-[#30445E]'
                  : 'bg-[#172842] text-[#61E5D3] border border-[#61E5D3]/30'
            }`}
          >
            {isOffline ? 'OFFLINE' : webcamMode ? 'WEBCAM PREVIEW' : 'SIMULATED FEED'}
          </span>
          <span className="text-[#F4F7FF] font-medium truncate">{cameraName}</span>
          <span className="hidden sm:inline text-[#A8B8D0] truncate">· {zoneName}</span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {onToggleWebcamMode && !isOffline && (
            <button
              type="button"
              onClick={onToggleWebcamMode}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#142139] border border-[#30445E] text-[11px] font-medium text-[#F4F7FF] hover:border-[#61E5D3]/60 transition-colors"
            >
              {webcamMode ? <VideoOff className="w-3.5 h-3.5" /> : <Video className="w-3.5 h-3.5" />}
              <span>{webcamMode ? 'Use Simulated Feed' : 'Webcam Preview'}</span>
            </button>
          )}
          {!compact && (
            <button
              type="button"
              onClick={handleFullscreen}
              aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen preview'}
              className="p-1.5 rounded bg-[#142139] border border-[#30445E] text-[#A8B8D0] hover:text-[#F4F7FF] transition-colors"
            >
              {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            </button>
          )}
        </div>
      </div>

      {/* Offline State */}
      {isOffline ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-[#08151A]">
          <div className="w-12 h-12 rounded-xl bg-[#142139] border border-[#30445E] flex items-center justify-center text-[#A8B8D0] mb-3">
            <CameraOff className="w-6 h-6" />
          </div>
          <p className="text-sm font-semibold text-[#F4F7FF]">Camera Signal Unavailable</p>
          <p className="text-xs text-[#A8B8D0] mt-1 max-w-sm">
            Connection to this camera source is currently interrupted. Overcrowding alerts and short-term forecasts are paused.
          </p>
        </div>
      ) : webcamMode ? (
        /* Local Browser Webcam Preview (No AI detection claimed) */
        <div className="relative w-full h-full bg-[#071318]">
          <video
            ref={videoRef}
            muted
            playsInline
            className="w-full h-full object-cover"
          />
          {!webcamActive && (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-[#08151A]/90">
              <Video className="w-8 h-8 text-[#A8B8D0] mb-2" />
              <p className="text-sm font-medium text-[#F4F7FF]">
                {webcamError ? 'Webcam Preview Unavailable' : 'Requesting Browser Camera Access...'}
              </p>
              <p className="text-xs text-[#A8B8D0] mt-1 max-w-md">
                {webcamError ||
                  'Allow camera permission in your browser to test local video input preview.'}
              </p>
            </div>
          )}
          <div className="absolute bottom-3 inset-x-3 z-20 px-3 py-2 rounded-lg bg-[#0B1426]/85 border border-[#30445E] text-[11px] text-[#A8B8D0] flex items-center justify-between gap-2">
            <span>
              Controlled webcam test. Only an explicitly requested frame is sent for YOLOX analysis; frames are not stored.
            </span>
            {cameraId && webcamActive && <button type="button" disabled={analysing} onClick={analyseFrame} className="shrink-0 rounded-md bg-[#61E5D3] text-[#0B1426] px-3 py-1.5 font-semibold">{analysing?'Analysing…':'Analyse frame'}</button>}
          </div>
          {analysis && <div role="status" className="absolute bottom-20 inset-x-3 z-30 rounded-lg bg-[#0B1426]/90 border border-[#30445E] p-3 text-xs text-[#F4F7FF]"><div className="font-semibold">{analysis}</div>{testPoints.length>0&&<p className="mt-1 text-[#A8B8D0]">Mean person confidence: {Math.round(100*testPoints.reduce((n,d)=>n+d.confidence,0)/testPoints.length)}%. Frame discarded after analysis.</p>}</div>}
        </div>
      ) : (
        /* Simulated Architectural CCTV Scene + Zone Polygon + Bounding Boxes */
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="w-full h-full block"
          aria-label={`Simulated CCTV view for ${cameraName} showing ${peopleCount} detected bounding boxes`}
        >
          {/* Perspective floor grid */}
          <rect x="0" y="0" width="100" height="100" fill="#08161C" />
          <g stroke="#132D36" strokeWidth="0.35">
            <line x1="0" y1="20" x2="100" y2="20" />
            <line x1="0" y1="36" x2="100" y2="36" />
            <line x1="0" y1="52" x2="100" y2="52" />
            <line x1="0" y1="68" x2="100" y2="68" />
            <line x1="0" y1="84" x2="100" y2="84" />
            <line x1="20" y1="12" x2="6" y2="100" />
            <line x1="40" y1="12" x2="34" y2="100" />
            <line x1="60" y1="12" x2="66" y2="100" />
            <line x1="80" y1="12" x2="94" y2="100" />
          </g>

          {/* Service Counter Desk Architectural Outline */}
          <rect
            x="16"
            y="13"
            width="68"
            height="6.5"
            rx="0.8"
            fill="#142139"
            stroke="#30445E"
            strokeWidth="0.45"
          />
          <text x="50" y="17.2" textAnchor="middle" fill="#A8B8D0" fontSize="2.2" fontFamily="monospace">
            SERVICE COUNTERS · 01 – 06
          </text>

          {/* Waiting Bench Rows */}
          <rect x="20" y="54" width="24" height="3.2" rx="0.6" fill="#172842" stroke="#30445E" strokeWidth="0.35" />
          <rect x="56" y="54" width="24" height="3.2" rx="0.6" fill="#172842" stroke="#30445E" strokeWidth="0.35" />

          {/* Monitoring Zone Polygon */}
          {polygonPoints.length >= 3 && (
            <polygon
              points={polygonAttr}
              fill="rgba(97, 229, 211, 0.06)"
              stroke="#61E5D3"
              strokeWidth="0.55"
              strokeDasharray="1.8 1.2"
            />
          )}

          {/* Zone Vertices */}
          {polygonPoints.map((pt, idx) => (
            <circle key={`v-${idx}`} cx={pt.x} cy={pt.y} r="0.85" fill="#61E5D3" />
          ))}

          {/* Simulated Person Bounding Boxes */}
          {boxes.map((box) => (
            <g key={box.id}>
              <rect
                x={box.x}
                y={box.y}
                width={box.w}
                height={box.h}
                rx="0.5"
                fill="rgba(97, 229, 211, 0.14)"
                stroke="#61E5D3"
                strokeWidth="0.45"
              />
              {/* Head/shoulder silhouette marker */}
              <circle
                cx={box.x + box.w / 2}
                cy={box.y + 2.1}
                r="0.9"
                fill="#61E5D3"
                opacity="0.8"
              />
              {!compact && peopleCount <= 45 && (
                <text
                  x={box.x}
                  y={box.y - 0.8}
                  fill="#61E5D3"
                  fontSize="1.9"
                  fontFamily="monospace"
                >
                  {box.id}
                </text>
              )}
            </g>
          ))}
        </svg>
      )}

      {/* Bottom simulation caption */}
      {!isOffline && !webcamMode && (
        <div className="absolute bottom-0 inset-x-0 z-10 flex items-center justify-between px-3.5 py-2 bg-gradient-to-t from-[#0B1426]/90 to-transparent text-[11px] text-[#A8B8D0] font-mono tabular-nums">
          <span>ROI Polygon Active · Anonymous Bounding Boxes Only</span>
          <span className="text-[#F4F7FF]">Detected: {peopleCount}</span>
        </div>
      )}
    </div>
  );
};
