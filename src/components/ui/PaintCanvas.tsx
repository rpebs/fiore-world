import { useCallback, useEffect, useRef } from 'react';
import { PaintTool, StampId } from '../../types';

interface PaintCanvasProps {
  active: boolean;
  tool: PaintTool;
  color: string;
  stampId: StampId;
  clearNonce: number;
  saveNonce: number;
  onStampPlaced: (stampId: StampId) => void;
  onBrushStrokeStart: () => void;
}

function drawVectorStamp(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  stampId: StampId
): void {
  ctx.save();
  ctx.translate(x, y);

  if (stampId === 'star') {
    ctx.fillStyle = '#FFD93D';
    ctx.strokeStyle = '#F0A818';
    ctx.lineWidth = 4;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      const r = i % 2 === 0 ? 34 : 16;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Cute eyes + smile
    ctx.fillStyle = '#2F2847';
    ctx.beginPath();
    ctx.arc(-8, -2, 3.2, 0, Math.PI * 2);
    ctx.arc(8, -2, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, 4, 5, 0, Math.PI);
    ctx.strokeStyle = '#2F2847';
    ctx.lineWidth = 2.4;
    ctx.stroke();
  } else if (stampId === 'heart') {
    ctx.fillStyle = '#FF5E78';
    ctx.beginPath();
    ctx.moveTo(0, 26);
    ctx.bezierCurveTo(-40, 2, -36, -30, 0, -10);
    ctx.bezierCurveTo(36, -30, 40, 2, 0, 26);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.beginPath();
    ctx.arc(-11, -11, 5, 0, Math.PI * 2);
    ctx.fill();
  } else if (stampId === 'cat') {
    // Ears
    ctx.fillStyle = '#FFAA66';
    ctx.beginPath();
    ctx.moveTo(-24, -10);
    ctx.lineTo(-28, -34);
    ctx.lineTo(-6, -24);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(24, -10);
    ctx.lineTo(28, -34);
    ctx.lineTo(6, -24);
    ctx.fill();

    // Head
    ctx.beginPath();
    ctx.ellipse(0, 0, 30, 25, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cheeks
    ctx.fillStyle = '#FF85A2';
    ctx.beginPath();
    ctx.arc(-16, 6, 5, 0, Math.PI * 2);
    ctx.arc(16, 6, 5, 0, Math.PI * 2);
    ctx.fill();

    // Eyes & nose
    ctx.fillStyle = '#2F2847';
    ctx.beginPath();
    ctx.arc(-10, -2, 3.8, 0, Math.PI * 2);
    ctx.arc(10, -2, 3.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FF5E78';
    ctx.beginPath();
    ctx.arc(0, 4, 3.8, 0, Math.PI * 2);
    ctx.fill();

    // Whiskers
    ctx.strokeStyle = '#5B4031';
    ctx.lineWidth = 2.2;
    [-1, 1].forEach((side) => {
      ctx.beginPath();
      ctx.moveTo(side * 16, 3);
      ctx.lineTo(side * 34, 0);
      ctx.moveTo(side * 16, 8);
      ctx.lineTo(side * 34, 10);
      ctx.stroke();
    });
  } else if (stampId === 'dino') {
    // Spikes
    ctx.fillStyle = '#FFE066';
    [-18, -6, 6].forEach((sx, i) => {
      ctx.beginPath();
      ctx.moveTo(sx - 6, -22);
      ctx.lineTo(sx, -35 + i * 2);
      ctx.lineTo(sx + 6, -22);
      ctx.fill();
    });
    // Cute rounded T-Rex head
    ctx.fillStyle = '#76D484';
    ctx.beginPath();
    ctx.ellipse(-2, 0, 30, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    // Eyes
    ctx.fillStyle = '#2F2847';
    ctx.beginPath();
    ctx.arc(-8, -6, 3.8, 0, Math.PI * 2);
    ctx.arc(10, -6, 3.8, 0, Math.PI * 2);
    ctx.fill();
    // Happy smile
    ctx.strokeStyle = '#2F2847';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(2, 6, 11, 0.1 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  } else if (stampId === 'flower') {
    ctx.fillStyle = '#FF85B3';
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 19, Math.sin(a) * 19, 13, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#FFD93D';
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2F2847';
    ctx.beginPath();
    ctx.arc(-5, -2, 2.5, 0, Math.PI * 2);
    ctx.arc(5, -2, 2.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (stampId === 'rainbow') {
    const bands = ['#FF5E78', '#FFA45B', '#FFD93D', '#6BCB77', '#4D96FF'];
    ctx.lineCap = 'round';
    bands.forEach((col, i) => {
      ctx.strokeStyle = col;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(0, 12, 34 - i * 5.5, Math.PI, 0);
      ctx.stroke();
    });
    // Fluffy clouds
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#DCE8F5';
    ctx.lineWidth = 2;
    [-30, 30].forEach((cx) => {
      ctx.beginPath();
      ctx.arc(cx, 14, 10, 0, Math.PI * 2);
      ctx.arc(cx - 7, 16, 7, 0, Math.PI * 2);
      ctx.arc(cx + 7, 16, 7, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  ctx.restore();
}

export function PaintCanvas({
  active,
  tool,
  color,
  stampId,
  clearNonce,
  saveNonce,
  onStampPlaced,
  onBrushStrokeStart,
}: PaintCanvasProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);
  const lastPtRef = useRef<{ x: number; y: number } | null>(null);
  const rainbowHueRef = useRef(0);
  const prevClearNonceRef = useRef(clearNonce);
  const prevSaveNonceRef = useRef(saveNonce);

  const fillBlankPaper = useCallback((ctx: CanvasRenderingContext2D, w: number, h: number) => {
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#FFFDF8';
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }, []);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const nextW = Math.round(rect.width * dpr);
      const nextH = Math.round(rect.height * dpr);
      if (canvas.width === nextW && canvas.height === nextH) return;

      // Preserve existing drawing bitmap when resizing
      let prevCopy: HTMLCanvasElement | null = null;
      if (canvas.width > 0 && canvas.height > 0) {
        prevCopy = document.createElement('canvas');
        prevCopy.width = canvas.width;
        prevCopy.height = canvas.height;
        prevCopy.getContext('2d')?.drawImage(canvas, 0, 0);
      }

      canvas.width = nextW;
      canvas.height = nextH;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      fillBlankPaper(ctx, nextW, nextH);
      if (prevCopy) {
        ctx.drawImage(prevCopy, 0, 0, nextW, nextH);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, [fillBlankPaper]);

  useEffect(() => {
    if (clearNonce === prevClearNonceRef.current) return;
    prevClearNonceRef.current = clearNonce;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (canvas && ctx) {
      fillBlankPaper(ctx, canvas.width, canvas.height);
    }
  }, [clearNonce, fillBlankPaper]);

  useEffect(() => {
    if (saveNonce === prevSaveNonceRef.current) return;
    prevSaveNonceRef.current = saveNonce;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = 'lukisan-fiore.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  }, [saveNonce]);

  const getLocalPt = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!active) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    try {
      e.currentTarget.setPointerCapture?.(e.pointerId);
    } catch {
      // Synthetic pointer events may not have an active pointer id
    }
    const pt = getLocalPt(e);

    if (tool === 'stamp') {
      drawVectorStamp(ctx, pt.x, pt.y, stampId);
      onStampPlaced(stampId);
      return;
    }

    drawingRef.current = true;
    lastPtRef.current = pt;
    onBrushStrokeStart();

    const strokeColor =
      tool === 'rainbow' ? `hsl(${rainbowHueRef.current}, 92%, 58%)` : color;
    ctx.fillStyle = strokeColor;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 9, 0, Math.PI * 2);
    ctx.fill();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!active || !drawingRef.current || tool === 'stamp') return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    const last = lastPtRef.current;
    if (!canvas || !ctx || !last) return;

    const pt = getLocalPt(e);
    if (tool === 'rainbow') {
      rainbowHueRef.current = (rainbowHueRef.current + 9) % 360;
    }
    const strokeColor =
      tool === 'rainbow' ? `hsl(${rainbowHueRef.current}, 92%, 58%)` : color;

    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 18;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(last.x, last.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();

    lastPtRef.current = pt;
  };

  const stopDraw = () => {
    drawingRef.current = false;
    lastPtRef.current = null;
  };

  return (
    <div
      ref={wrapRef}
      className={`paint-stage-overlay ${active ? 'visible' : ''}`}
      aria-hidden={!active}
    >
      <canvas
        ref={canvasRef}
        className="paint-canvas"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={stopDraw}
        onPointerCancel={stopDraw}
      />
    </div>
  );
}
