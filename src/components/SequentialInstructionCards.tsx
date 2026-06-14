import React, { useEffect, useState, useRef } from "react";
import { DiagnosisResult } from "../types";
import { 
  Sparkles, 
  ArrowRight, 
  CornerDownRight, 
  Check, 
  ShieldAlert, 
  Sliders, 
  Play, 
  Pause, 
  RotateCcw, 
  Volume2, 
  VolumeX, 
  Eye, 
  Radio, 
  HelpCircle 
} from "lucide-react";

interface SequentialInstructionCardsProps {
  imageUrl: string; // The uploaded image src
  analysisResult: DiagnosisResult;
  manualClawPosition: { x: number; y: number } | null;
}

export default function SequentialInstructionCards({
  imageUrl,
  analysisResult,
  manualClawPosition
}: SequentialInstructionCardsProps) {
  const [stepsData, setStepsData] = useState<Array<{ title: string; desc: string; image: string; tag: string }>>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [aspectRatio, setAspectRatio] = useState<number>(4 / 3);
  const imageRef = useRef<HTMLImageElement | null>(null);

  // Real-time customizer variables to match claw size and shape of background photo (automatically calculated based on setting type)
  const [craneScale, setCraneScale] = useState<number>(1.00);
  const [craneWidth, setCraneWidth] = useState<number>(1.00);
  const [craneLength, setCraneLength] = useState<number>(1.00);
  const [cableLength, setCableLength] = useState<number>(130);
  const [forceThreeProng, setForceThreeProng] = useState<"2" | "3" | "detect">("detect");
  const [craneCurve, setCraneCurve] = useState<number>(0.3); // Curve deviation (0 = straight, 1.5 = high curved J-claw)
  const [tipAngle, setTipAngle] = useState<number>(45); // Inward sharp bent degrees for the rubber prong ends
  const [prongThickness, setProngThickness] = useState<number>(1.0); // Pipe boldness multiplier (0.5 to 2.0)
  const [rubberColor, setRubberColor] = useState<"pink" | "blue" | "yellow" | "none">("pink"); // Cover color

  useEffect(() => {
    const st = analysisResult.settingType;
    if (st === "3本爪確率機" || st === "トリプル") {
      setCraneScale(1.1);
      setCraneWidth(1.2);
      setCraneLength(1.10);
      setCraneCurve(0.90);
      setTipAngle(60);
      setProngThickness(1.20);
      setRubberColor("pink");
    } else if (st === "橋渡し" || st === "縦ハメ") {
      setCraneScale(1.15);
      setCraneWidth(1.30);
      setCraneLength(1.05);
      setCraneCurve(1.1);
      setTipAngle(65);
      setProngThickness(1.05);
      setRubberColor("pink");
    } else {
      setCraneScale(1.0);
      setCraneWidth(1.1);
      setCraneLength(1.0);
      setCraneCurve(0.3);
      setTipAngle(45);
      setProngThickness(1.0);
      setRubberColor("pink");
    }
  }, [analysisResult.settingType]);

  // Derive target coordinates
  const posX = manualClawPosition ? manualClawPosition.x : analysisResult.targetX;
  const posY = manualClawPosition ? manualClawPosition.y : analysisResult.targetY;

  // Render labels for directions
  const getHorizontalLabel = (x: number) => {
    if (x < 25) return "左端付近";
    if (x < 45) return "中央から左側";
    if (x <= 55) return "中央付近";
    if (x <= 75) return "中央から右側";
    return "右端付近";
  };


  const drawVirtualCraneLocal = (
    ctx: CanvasRenderingContext2D,
    px: number,
    py: number,
    clawState: "open" | "reaching" | "closed",
    canvasWidth: number,
    canvasHeight: number,
    customCableLength?: number
  ) => {
    ctx.save();
    const S = craneScale;
    const W = craneWidth;
    const H = craneLength;
    const C = customCableLength !== undefined ? customCableLength : cableLength;
    const CurveVal = craneCurve;
    const ThicknessVal = prongThickness;
    const trolleyY = py - C;
    const isThreeProng = forceThreeProng === "3" ? true : (forceThreeProng === "2" ? false : (analysisResult.settingType === "3本爪確率機"));

    // 1. Draw Overhead Rails & Trolley box
    ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
    ctx.strokeStyle = "rgba(6, 182, 212, 0.9)";
    ctx.lineWidth = 2.5 * S;
    ctx.beginPath();
    ctx.roundRect(px - 26 * S, trolleyY - 14 * S, 52 * S, 22 * S, 6 * S);
    ctx.fill();
    ctx.stroke();
    
    // Trolley status indicators
    ctx.fillStyle = "#00f0ff";
    ctx.beginPath(); ctx.arc(px - 14 * S, trolleyY - 3 * S, 2 * S, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ff007f";
    ctx.beginPath(); ctx.arc(px + 14 * S, trolleyY - 3 * S, 2 * S, 0, Math.PI * 2); ctx.fill();

    // Horizontal rails indicator
    ctx.strokeStyle = "rgba(100, 116, 139, 0.3)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, trolleyY - 3 * S);
    ctx.lineTo(canvasWidth, trolleyY - 3 * S);
    ctx.stroke();

    // 2. Dual Hanging Steel Cable Lines (Realistic suspension)
    ctx.strokeStyle = "rgba(226, 232, 240, 0.9)";
    ctx.lineWidth = 1.2 * S;
    ctx.beginPath();
    ctx.moveTo(px - 5 * S, trolleyY + 8 * S);
    ctx.lineTo(px - 5 * S, py - 35 * S);
    ctx.moveTo(px + 5 * S, trolleyY + 8 * S);
    ctx.lineTo(px + 5 * S, py - 35 * S);
    ctx.stroke();

    // Support function to draw a single premium grade mechanical claw prong with perfect curvature matching
    const drawDetailedProng = (
      hx: number, hy: number, // Hinge joint
      ex: number, ey: number, // Elbow joint
      tx: number, ty: number, // Tip point
      txBent: number, tyBent: number, // Sharp tip end pointing inward
      isBackground: boolean = false
    ) => {
      ctx.save();

      // Determine left vs right claw side relative to body center px (-1 = left, 1 = right, 0 = center)
      let side = 0;
      if (hx < px - 2) side = -1;
      if (hx > px + 2) side = 1;

      // Custom tip bent calculation using tipAngle instead of static txBent
      const baseAngle = Math.atan2(ty - ey, tx - ex);
      // The tip should fold inwards. If left side, fold to the right (positive angle), if right side, fold to the left (negative angle)
      const bendRad = (tipAngle * Math.PI) / 180;
      const bendAngle = baseAngle + (side <= 0 ? bendRad : -bendRad);
      
      const bentLength = 16 * S;
      const customTxBent = tx + Math.cos(bendAngle) * bentLength;
      const customTyBent = ty + Math.sin(bendAngle) * bentLength;

      // Control point for the curved steel pipe upper frame (from hx,hy to ex,ey)
      const midX = (hx + ex) / 2;
      const midY = (hy + ey) / 2;
      const dx = ex - hx;
      const dy = ey - hy;
      const len = Math.sqrt(dx*dx + dy*dy) || 1;
      const nx = -dy / len;
      const ny = dx / len;
      
      // Outward normal curves depending on side position
      const curveOffsetDistance = side === 0 ? 0 : side * 40 * CurveVal * S;
      const ctrlX = midX + nx * curveOffsetDistance;
      const ctrlY = midY + ny * curveOffsetDistance;

      // Configuration values adjusted by prongThickness
      const primaryThickness = 11 * S * ThicknessVal;
      const steelThickness1 = 6 * S * ThicknessVal;
      const steelThickness2 = 5 * S * ThicknessVal;
      const rubberThickness = 9.5 * S * ThicknessVal;

      // Determine rubbers
      let rubberMain = "#f43f5e"; // pink
      let rubberHighlight = "#fda4af";
      let rubberOutline = "#be123c";

      if (rubberColor === "blue") {
        rubberMain = "#0ea5e9";
        rubberHighlight = "#7dd3fc";
        rubberOutline = "#0369a1";
      } else if (rubberColor === "yellow") {
        rubberMain = "#eab308";
        rubberHighlight = "#fef08a";
        rubberOutline = "#a16207";
      } else if (rubberColor === "none") {
        rubberMain = "transparent";
      }

      // 1. Outer thick outline for deep shadows and 3D feel
      ctx.strokeStyle = "rgba(9, 13, 22, 0.95)";
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.lineWidth = primaryThickness;
      ctx.beginPath();
      ctx.moveTo(hx, hy);
      ctx.quadraticCurveTo(ctrlX, ctrlY, ex, ey);
      ctx.lineTo(tx, ty);
      ctx.lineTo(customTxBent, customTyBent);
      ctx.stroke();

      // 2. Stainless Steel Metallic Core
      ctx.strokeStyle = isBackground ? "#64748b" : "#cbd5e1"; 
      ctx.lineWidth = steelThickness1;
      ctx.beginPath();
      ctx.moveTo(hx, hy);
      ctx.quadraticCurveTo(ctrlX, ctrlY, ex, ey);
      ctx.stroke();

      ctx.strokeStyle = isBackground ? "#475569" : "#94a3b8"; 
      ctx.lineWidth = steelThickness2;
      ctx.beginPath();
      ctx.moveTo(ex, ey);
      ctx.lineTo(tx, ty);
      ctx.lineTo(customTxBent, customTyBent);
      ctx.stroke();

      // Highlight sheen strip on metal upper
      if (!isBackground) {
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1.8 * S;
        ctx.beginPath();
        ctx.moveTo(hx, hy);
        ctx.quadraticCurveTo(ctrlX + 1.2 * S, ctrlY - 0.5 * S, ex, ey);
        ctx.stroke();
      }

      // 3. Joint Bolt Core
      ctx.fillStyle = isBackground ? "#334155" : "#475569";
      ctx.strokeStyle = isBackground ? "#475569" : "#f1f5f9";
      ctx.lineWidth = 1.5 * S;
      ctx.beginPath();
      ctx.arc(ex, ey, 6.5 * S, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Pivot brass pin center
      ctx.fillStyle = isBackground ? "#b45309" : "#fbbf24";
      ctx.beginPath();
      ctx.arc(ex, ey, 2.5 * S, 0, Math.PI * 2);
      ctx.fill();

      // 4. Flexible non-slip rubber sleeve
      if (rubberColor !== "none" && rubberMain !== "transparent") {
        ctx.strokeStyle = isBackground ? rubberOutline : rubberMain;
        ctx.lineWidth = rubberThickness;
        ctx.beginPath();
        const rx = ex + (tx - ex) * 0.45;
        const ry = ey + (ty - ey) * 0.45;
        ctx.moveTo(rx, ry);
        ctx.lineTo(tx, ty);
        ctx.lineTo(customTxBent, customTyBent);
        ctx.stroke();

        ctx.strokeStyle = isBackground ? rubberMain : rubberHighlight;
        ctx.lineWidth = 2.5 * S * ThicknessVal;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(tx, ty);
        ctx.lineTo(customTxBent, customTyBent);
        ctx.stroke();
      }

      ctx.restore();
    };

    // 3. IF 3-PRONG SETTING: Draw back arm
    if (isThreeProng) {
      let chx = px;
      let chy = py - 4 * S;
      let cex = px;
      let cey = py + 36 * S * H;
      let ctx_p = px;
      let cty = py + 78 * S * H;
      let ctxten = px - 14 * S * W;
      let ctyten = py + 84 * S * H;

      if (clawState === "reaching") {
        cey = py + 26 * S * H;
        cty = py + 72 * S * H;
        ctxten = px - 11 * S * W;
        ctyten = py + 78 * S * H;
      } else if (clawState === "closed") {
        cey = py + 45 * S * H;
        cty = py + 84 * S * H;
        ctxten = px - 10 * S * W;
        ctyten = py + 88 * S * H;
      }

      drawDetailedProng(chx, chy, cex, cey, ctx_p, cty, ctxten, ctyten, true);
    }

    // 4. Main Center dome cover
    const silverGrad = ctx.createLinearGradient(px - 18 * S, 0, px + 18 * S, 0);
    silverGrad.addColorStop(0, "#475569");
    silverGrad.addColorStop(0.2, "#cbd5e1");
    silverGrad.addColorStop(0.5, "#f1f5f9");
    silverGrad.addColorStop(0.8, "#94a3b8");
    silverGrad.addColorStop(1, "#334155");

    ctx.fillStyle = silverGrad;
    ctx.strokeStyle = "rgba(15, 23, 42, 0.95)";
    ctx.lineWidth = 2.5 * S;

    ctx.beginPath();
    ctx.roundRect(px - 18 * S, py - 35 * S, 36 * S, 31 * S, [10 * S, 10 * S, 4 * S, 4 * S]);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#fbbf24";
    ctx.strokeStyle = "#b45309";
    ctx.lineWidth = 1 * S;
    ctx.fillRect(px - 18 * S, py - 22 * S, 36 * S, 6 * S);
    ctx.strokeRect(px - 18 * S, py - 22 * S, 36 * S, 6 * S);

    const ledColor = clawState === "closed" ? "#22c55e" : (clawState === "reaching" ? "#ef4444" : "#06b6d4");
    ctx.fillStyle = ledColor;
    ctx.shadowColor = ledColor;
    ctx.shadowBlur = 6 * S;
    ctx.beginPath();
    ctx.arc(px, py - 28 * S, 4 * S, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.fillStyle = "#1e293b";
    ctx.fillRect(px - 22 * S, py - 4 * S, 44 * S, 5 * S);

    ctx.fillStyle = "rgba(15, 23, 42, 1)";
    ctx.beginPath();
    ctx.arc(px - 11 * S, py - 1 * S, 4.5 * S, 0, Math.PI * 2);
    ctx.arc(px + 11 * S, py - 1 * S, 4.5 * S, 0, Math.PI * 2);
    ctx.fill();

    // 5. Draw Left and Right frontend prongs
    let lhx = px - 11 * S, lhy = py;
    let rhx = px + 11 * S, rhy = py;

    let lex = px - 52 * S * W, ley = py + 32 * S * H;
    let rex = px + 52 * S * W, rey = py + 32 * S * H;

    let ltx = px - 35 * S * W, lty = py + 78 * S * H;
    let rtx = px + 35 * S * W, rty = py + 78 * S * H;

    let ltxb = px - 14 * S * W, ltyb = py + 86 * S * H;
    let rtxb = px + 14 * S * W, rtyb = py + 86 * S * H;

    if (clawState === "reaching") {
      lex = px - 72 * S * W; ley = py + 22 * S * H;
      rex = px + 72 * S * W; rey = py + 22 * S * H;
      ltx = px - 58 * S * W; lty = py + 72 * S * H;
      rtx = px + 58 * S * W; rty = py + 72 * S * H;
      ltxb = px - 36 * S * W; ltyb = py + 82 * S * H;
      rtxb = px + 36 * S * W; rtyb = py + 82 * S * H;
    } else if (clawState === "closed") {
      lex = px - 32 * S * W; ley = py + 40 * S * H;
      rex = px + 32 * S * W; rey = py + 40 * S * H;
      ltx = px - 14 * S * W; lty = py + 84 * S * H;
      rtx = px + 14 * S * W; rty = py + 84 * S * H;
      ltxb = px + 8 * S * W; ltyb = py + 88 * S * H;
      rtxb = px - 8 * S * W; rtyb = py + 88 * S * H;
    }

    drawDetailedProng(lhx, lhy, lex, ley, ltx, lty, ltxb, ltyb, false);
    drawDetailedProng(rhx, rhy, rex, rey, rtx, rty, rtxb, rtyb, false);

    ctx.restore();
  };

  const getVerticalLabel = (y: number) => {
    if (y < 25) return "最奥（バック）";
    if (y < 45) return "中奥";
    if (y < 65) return "中央";
    if (y < 85) return "手前";
    return "最手前（フロント）";
  };

  // --- STATIC DIAGRAM CONFIG ---
  const activeStep = 0;
  const diagramCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // 1. Listen for background images load status and aspect ratio updates
  useEffect(() => {
    const img = new Image();
    img.src = imageUrl;
    img.crossOrigin = "anonymous";
    img.onload = () => {
      imageRef.current = img;
      if (img.naturalWidth && img.naturalHeight) {
        setAspectRatio(img.naturalWidth / img.naturalHeight);
      }
      setLoading(false);
    };
    img.onerror = () => {
      console.error("Failed to load step-by-step canvas helper.");
      setLoading(false);
    };
  }, [imageUrl]);

  // 4. Draw detailed Static Diagram layers for each active tab
  useEffect(() => {
    const canvas = diagramCanvasRef.current;
    if (!canvas || !imageRef.current) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const img = imageRef.current;
    const currentRatio = img.naturalWidth / img.naturalHeight;
    canvas.width = 800;
    canvas.height = Math.round(800 / currentRatio);

    // 1. Draw uploaded image as the background
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    const px = (posX / 100) * canvas.width;
    const py = (posY / 100) * canvas.height;

    const S = craneScale;
    const W = craneWidth;
    const H = craneLength;

    // Helper functions for overlays
    const drawGlowCircle = (cx: number, cy: number, r: number, color: string, alpha = 0.45) => {
      ctx.save();
      // Thick solid backdrop curve to highlight against complex/colorful game photographs
      ctx.strokeStyle = "rgba(10, 15, 30, 0.95)";
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();

      ctx.shadowColor = color;
      ctx.shadowBlur = r * 0.8;
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.5;
      ctx.fillStyle = `rgba(${(color === "#ffe600" || color === "#f59e0b") ? "245, 158, 11" : "6, 182, 212"}, ${alpha})`;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    };

    // Set up collision avoidance bounds storage list
    interface AvoidBox {
      x1: number;
      y1: number;
      x2: number;
      y2: number;
    }
    const avoidBoxes: AvoidBox[] = [];

    // Chute region in bottom-left corner
    const chuteW = 460;
    const chuteH = 140;
    avoidBoxes.push({
      x1: 0,
      y1: canvas.height - chuteH - 35,
      x2: chuteW + 25,
      y2: canvas.height
    });

    // Top-left HUD label / pill tag
    avoidBoxes.push({
      x1: 0,
      y1: 0,
      x2: 250,
      y2: 50
    });

    // Top-right HUD step / pill tag
    avoidBoxes.push({
      x1: canvas.width - 160,
      y1: 0,
      x2: canvas.width,
      y2: 50
    });

    // Crane footprint
    const craneC = cableLength * 0.4;
    const craneY = py - craneC;
    const craneHeight = 86 * S * H;
    const craneLeft = px - 85 * S * W;
    const craneRight = px + 85 * S * W;
    const craneTop = craneY - 35 * S;
    const craneBottom = craneY + craneHeight;
    avoidBoxes.push({
      x1: craneLeft - 10,
      y1: craneTop - 10,
      x2: craneRight + 10,
      y2: craneBottom + 10
    });

    const drawLabel = (text: string, rawX: number, rawY: number, color = "#00f0ff"): { x: number; y: number } => {
      ctx.save();
      
      // Dynamic auto-resizing: Start with a readable large size and scale down if it exceeds boundaries.
      let fontSize = 35;
      ctx.font = `bold ${fontSize}px system-ui, -apple-system, sans-serif`;
      let metrics = ctx.measureText(text);
      
      const maxAllowedW = canvas.width - 40; // Avoid touching left/right borders
      while (metrics.width + 36 > maxAllowedW && fontSize > 14) {
        fontSize -= 2;
        ctx.font = `bold ${fontSize}px system-ui, -apple-system, sans-serif`;
        metrics = ctx.measureText(text);
      }

      const w = metrics.width + 30;
      const h = fontSize + 18;

      // Define collision avoidance checking helper
      const overlapsAny = (cx: number, cy: number, cw: number, ch: number) => {
        const x1 = cx - cw / 2 - 12;
        const x2 = cx + cw / 2 + 12;
        const y1 = cy - ch / 2 - 8;
        const y2 = cy + ch / 2 + 8;
        
        for (const box of avoidBoxes) {
          if (x1 < box.x2 && x2 > box.x1 && y1 < box.y2 && y2 > box.y1) {
            return true;
          }
        }
        return false;
      };

      // Priority list of test angles to search around preferred coordinates
      const angles = [
        -Math.PI / 2, // Up (first preference)
        Math.PI / 2,  // Down
        0,            // Right
        Math.PI,      // Left
        -Math.PI / 4, // Top Right
        -3 * Math.PI / 4, // Top Left
        Math.PI / 4,  // Bottom Right
        3 * Math.PI / 4, // Bottom Left
      ];

      const candidates: { x: number; y: number }[] = [];
      candidates.push({ x: rawX, y: rawY });

      // Search systematically with concentric radial expansions
      for (const d of [35, 75, 115, 155, 195, 235]) {
        for (const angle of angles) {
          candidates.push({
            x: rawX + Math.cos(angle) * d,
            y: rawY + Math.sin(angle) * d
          });
        }
      }

      let finalX = rawX;
      let finalY = rawY;
      let foundSafespot = false;

      for (const cand of candidates) {
        let cx = cand.x;
        let cy = cand.y;
        const marginX = w / 2 + 15;
        const marginY = h / 2 + 15;

        if (cx < marginX) cx = marginX;
        if (cx > canvas.width - marginX) cx = canvas.width - marginX;
        if (cy < marginY) cy = marginY;
        if (cy > canvas.height - marginY) cy = canvas.height - marginY;

        if (!overlapsAny(cx, cy, w, h)) {
          finalX = cx;
          finalY = cy;
          foundSafespot = true;
          break;
        }
      }

      if (!foundSafespot) {
        // Fallback to clamped preferred spot
        const marginX = w / 2 + 15;
        const marginY = h / 2 + 15;
        if (finalX < marginX) finalX = marginX;
        if (finalX > canvas.width - marginX) finalX = canvas.width - marginX;
        if (finalY < marginY) finalY = marginY;
        if (finalY > canvas.height - marginY) finalY = canvas.height - marginY;
      }

      // Record final collision box to protect it from subsequent labels
      avoidBoxes.push({
        x1: finalX - w / 2 - 12,
        y1: finalY - h / 2 - 8,
        x2: finalX + w / 2 + 12,
        y2: finalY + h / 2 + 8
      });

      // Heavy neon-friendly card drop shadow
      ctx.shadowColor = "rgba(0, 0, 0, 0.9)";
      ctx.shadowBlur = 14;
      ctx.shadowOffsetX = 3;
      ctx.shadowOffsetY = 4;

      ctx.fillStyle = "rgba(10, 15, 30, 0.95)";
      ctx.strokeStyle = color;
      ctx.lineWidth = Math.max(3.5, fontSize * 0.12);
      ctx.beginPath();
      ctx.roundRect(finalX - w / 2, finalY - h / 2, w, h, 10);
      ctx.fill();
      ctx.stroke();

      // Clear heavy shadows before rendering crisp text
      ctx.shadowColor = "transparent";
      ctx.shadowBlur = 0;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 0;

      // Pure flat text drop shadow for absolute legibility on high-DPI displays
      ctx.shadowColor = "rgba(0, 0, 0, 1)";
      ctx.shadowBlur = 5;
      ctx.shadowOffsetX = 1.5;
      ctx.shadowOffsetY = 1.5;

      ctx.fillStyle = "#ffffff";
      ctx.textBaseline = "middle";
      ctx.textAlign = "center";
      ctx.fillText(text, finalX, finalY);
      ctx.restore();

      return { x: finalX, y: finalY };
    };

    const drawDottedLeader = (x1: number, y1: number, x2: number, y2: number, color = "#cbd5e1") => {
      ctx.save();
      
      // Heavy solid backing line to guarantee readability over detailed prize photos
      ctx.strokeStyle = "rgba(0, 0, 0, 0.95)";
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      ctx.strokeStyle = color;
      ctx.lineWidth = 2.5;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      
      // Backing circles for connections
      ctx.fillStyle = "rgba(0, 0, 0, 0.95)";
      ctx.beginPath();
      ctx.arc(x1, y1, 6.5, 0, Math.PI * 2);
      ctx.arc(x2, y2, 6.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x1, y1, 4.0, 0, Math.PI * 2);
      ctx.arc(x2, y2, 4.0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    if (activeStep === 0) {
      // --- TAB 1: MOVEMENT TRAJECTORY & BUTTON PRESS INFO ---
      const startX = 60;
      const startY = 60;
      const st = analysisResult.settingType;

      // Draw specialized conceptual physics guide overlays based on settingType to perfectly match the expert guidelines
      if (st === "橋渡し" || st === "縦ハメ") {
        ctx.save();
        ctx.strokeStyle = "rgba(249, 115, 22, 0.45)"; // Orange rubber slide bars
        ctx.lineWidth = 14;
        ctx.lineCap = "round";

        const barY1 = py - 60;
        ctx.beginPath();
        ctx.moveTo(35, barY1);
        ctx.lineTo(canvas.width - 35, barY1);
        ctx.stroke();

        const barY2 = py + 60;
        ctx.beginPath();
        ctx.moveTo(35, barY2);
        ctx.lineTo(canvas.width - 35, barY2);
        ctx.stroke();

        ctx.fillStyle = "rgba(249, 115, 22, 0.9)";
        ctx.font = "bold 18px sans-serif";
        ctx.fillText("➖ 滑り止め突っ張りバー ①", 45, barY1 - 15);
        ctx.fillText("➖ 滑り止め突っ張りバー ②", 45, barY2 + 30);
        ctx.restore();
      } else if (st === "たこ焼き") {
        ctx.save();
        const plateX = px;
        const plateY = py + 25;
        ctx.strokeStyle = "rgba(239, 68, 68, 0.45)"; // Red plate
        ctx.lineWidth = 4;
        ctx.strokeRect(plateX - 100, plateY - 10, 200, 100);
        ctx.fillStyle = "rgba(239, 68, 68, 0.1)";
        ctx.fillRect(plateX - 100, plateY - 10, 200, 100);

        ctx.fillStyle = "rgba(30, 27, 75, 0.85)";
        for (let ox = -60; ox <= 60; ox += 40) {
          for (let oy = 25; oy <= 75; oy += 40) {
            if (ox === 20 && oy === 65) {
              ctx.fillStyle = "rgba(239, 68, 68, 0.9)";
              ctx.beginPath();
              ctx.arc(plateX + ox, plateY + oy, 12, 0, Math.PI * 2);
              ctx.fill();
              ctx.fillStyle = "#ffffff";
              ctx.font = "bold 10px sans-serif";
              ctx.fillText("アタリ", plateX + ox - 14, plateY + oy - 14);
              ctx.fillStyle = "rgba(30, 27, 75, 0.85)";
            } else {
              ctx.beginPath();
              ctx.arc(plateX + ox, plateY + oy, 10, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
        ctx.fillStyle = "#ef4444";
        ctx.font = "bold 15px sans-serif";
        ctx.fillText("🔴 たこ焼きプレート枠", plateX - 90, plateY + 115);
        ctx.restore();
      } else if (st === "3本爪確率機" || st === "トリプル") {
        ctx.save();
        ctx.strokeStyle = "rgba(168, 85, 247, 0.55)"; 
        ctx.lineWidth = 4.5;
        ctx.setLineDash([4, 6]);

        const shieldX = 260;
        ctx.beginPath();
        ctx.moveTo(shieldX, canvas.height);
        ctx.lineTo(shieldX, canvas.height - 200);
        ctx.stroke();

        ctx.fillStyle = "rgba(168, 85, 247, 0.9)";
        ctx.font = "bold 18px sans-serif";
        ctx.fillText("🧱 獲得口の仕切りシールド壁", shieldX + 15, canvas.height - 170);
        ctx.restore();
      }

      // Draw home crane starting footprint
      ctx.save();
      ctx.strokeStyle = "rgba(148, 163, 184, 0.5)";
      ctx.lineWidth = 2;
      ctx.setLineDash([2, 4]);
      ctx.beginPath();
      ctx.arc(startX, startY, 20, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Only draw initial position text if there's enough horizontal space to avoid overlap
      let labelHome;
      if (px > 180 || py > 180) {
        labelHome = drawLabel("🏠 クレーン初期位置", startX + 110, startY - 25, "rgba(148, 163, 184, 0.85)");
      } else {
        labelHome = drawLabel("🏠 初期位置", startX, startY - 35, "rgba(148, 163, 184, 0.85)");
      }
      drawDottedLeader(startX, startY, labelHome.x, labelHome.y, "rgba(148, 163, 184, 0.7)");

      // Trajectory paths
      ctx.save();
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 3;
      ctx.setLineDash([4, 4]);
      
      // Horizontal segment
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.lineTo(px, startY);
      ctx.stroke();

      // Vertical segment
      ctx.beginPath();
      ctx.moveTo(px, startY);
      ctx.lineTo(px, py - cableLength * 0.4);
      ctx.stroke();
      ctx.restore();

      // Horizontal arrows and annotation - Offset vertically if too close to top
      const midHorizontalX = (startX + px) / 2;
      let horizY = (py < 120) ? (startY + 45) : (startY - 26);
      if (px < 220) {
        horizY = startY + 45; // Shift down to avoid clashing with starting point text
      }
      drawLabel(`① 横移動: 右へ約${secX}秒`, midHorizontalX, horizY, "#38bdf8");

      // Vertical arrows and annotation - Steer right/left depending on target position
      const midVerticalY = (startY + (py - cableLength * 0.4)) / 2;
      let vertX = (px > 600) ? (px - 145) : (px + 145);
      if (px < 220) {
        vertX = px + 175; // Shunt further right if target is close to the home rail
      }
      drawLabel(`② 奥移動: 奥へ約${secY}秒`, vertX, midVerticalY, "#ec4899");

      // Dynamic custom annotation alignment based on chosen settingType to remove contradiction
      let customLabelText = "🎯 狙い箇所 (降下中心軸)";
      let labelColor = "#39ff14";
      if (st === "橋渡し") {
        customLabelText = "🎯 バーの隙間への爪ねじり込みポイント";
        labelColor = "#00f0ff";
      } else if (st === "縦ハメ") {
        customLabelText = "🎯 起き上がった角底への摩擦押し下げ点";
        labelColor = "#ffe600";
      } else if (st === "たこ焼き") {
        customLabelText = "🎯 山積みピンポン玉の最大効率すくい軸";
        labelColor = "#f43f5e";
      } else if (st === "3本爪確率機") {
        customLabelText = "🎯 ぬいぐるみ最重心キャッチの真上中心軸";
        labelColor = "#39ff14";
      }

      // Target drop spot
      drawGlowCircle(px, py, 26, labelColor, 0.15);
      const targetLabelPos = drawLabel(customLabelText, px, py + 125, labelColor);
      drawDottedLeader(px, py, targetLabelPos.x, targetLabelPos.y, labelColor);

      // Draw virtual crane hovering above (not yet dropped)
      drawVirtualCraneLocal(ctx, px, py - cableLength * 0.4, "open", canvas.width, canvas.height, cableLength * 0.4);
    }

    // Always draw Chute (獲得口) EXCEPT for たこ焼き which has no chute
    if (analysisResult.settingType !== "たこ焼き") {
      ctx.strokeStyle = "rgba(0, 240, 255, 0.5)";
      ctx.lineWidth = 4;
      ctx.setLineDash([5, 5]);
      ctx.strokeRect(20, canvas.height - chuteH - 20, chuteW, chuteH);
      ctx.setLineDash([]);
      ctx.fillStyle = "rgba(0, 240, 255, 0.15)";
      ctx.fillRect(20, canvas.height - chuteH - 20, chuteW, chuteH);
      ctx.fillStyle = "#00f0ff";
      ctx.font = "bold 40px system-ui, sans-serif";
      ctx.fillText("獲得口 (Chute)", 40, canvas.height - 75);
    }

  }, [imageUrl, posX, posY, activeStep, craneScale, craneCurve, craneWidth, craneLength, cableLength, forceThreeProng, rubberColor, tipAngle, prongThickness]);

  const secX = (posX * 0.05).toFixed(1);
  const secY = ((100 - posY) * 0.05).toFixed(1);

  return (
    <div className="space-y-6">
      
      {/* 🎬 物理攻略シミュレーター ＆ 操作手順 (景品獲得の3ステップ詳細手順) */}
      <div className="bg-slate-950/70 border border-slate-900 rounded-xl p-5 space-y-4 shadow-xl">
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-900 pb-3">
          <div>
            <h4 className="font-extrabold text-sm text-[#ffe600] flex items-center gap-1.5 uppercase tracking-wider">
              <Sparkles className="w-4 h-4 text-[#ffe600]" />
              実戦攻略手順 ＆ 景品獲得の物理コンタクト図
            </h4>
            <p className="text-[11px] text-slate-400 mt-0.5 font-sans">
              クレーン初期位置から降下中心軸（狙い箇所）への秒数タイミング・移動量をビジュアルで高精度に確認できます。
            </p>
          </div>
          <span className="self-start sm:self-auto flex items-center gap-1.5 text-[10px] text-[#00f0ff] font-mono border border-cyan-500/30 px-2.5 py-1 rounded bg-cyan-950/20 font-sans">
            <Radio className="w-3 animate-pulse" />
            <span>EXPLICIT PHYSICAL GUIDE</span>
          </span>
        </div>


        {/* Unified Diagram & Educational Panel Dashboard split */}
        <div className="flex flex-col gap-6">
          
          {/* Column A: Canvas Static Illustrator Overlay Screen */}
          <div className="w-full flex flex-col space-y-3">
            
            {/* Main high tech monitor overlay */}
            <div className="relative overflow-hidden bg-slate-950 border border-slate-800 rounded-xl shadow-2xl group">
              
              {/* Scanlines visual design effect */}
              <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_center,transparent_45%,rgba(0,0,0,0.15))] z-20" />
              
              <canvas 
                ref={diagramCanvasRef}
                className="w-full h-auto block max-h-[850px] shadow-lg object-contain mx-auto relative z-10"
              />

              {/* On-screen visual HUD overlay elements */}
              <div className="absolute top-3 left-3 bg-cyan-600/95 text-white font-extrabold px-2 py-0.5 rounded text-[8.5px] uppercase tracking-wider z-25 flex items-center gap-1 shadow font-sans">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                <span>STATIC PHYSICAL DIAGRAM</span>
              </div>



            </div>
            {/* Interactive Mobile-friendly rotation and zooming utility tip */}
            <div className="bg-slate-900/60 border border-slate-800/85 rounded-lg p-3 flex items-start gap-2.5">
              <span className="text-cyan-400 mt-0.5">💡</span>
              <p className="text-[11px] text-slate-300 leading-relaxed font-sans">
                <strong>スマホで見づらい場合のコツ:</strong> 各マーキングや文字には高輝度・高コントラストな黒い縁取り加工を施し、重なり防止の自動回避処理を組み込んでいます。スマホなどの小さな画面では、<strong>スマートフォンを横向き（横持ち）に回転</strong>させてのご閲覧をお試しください。イラストが幅一杯にダイナミックに拡大され、さらに快適に実戦攻略手順をご確認いただけます。
              </p>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
