/**
 * Generates beautiful, detailed high-fidelity retro arcade crane game screenshots on a canvas.
 * Returns them as Base64 image URLs.
 * This provides immediate, zero-latency preset challenges that are highly realistic and visually rich.
 */

import { PresetChallenge } from "./types";

export function generatePresetChallenges(): PresetChallenge[] {
  const challenges: PresetChallenge[] = [
    {
      id: "hashiwatashi",
      name: "超難関！「橋渡し」フィギュア箱",
      type: "橋渡し",
      description: "手前がズリ落ち、奥が浮いている王道のハメ状態。縦ハメへの移行か、あるいは隙間に押し込むか！？",
      imageUrl: ""
    },
    {
      id: "sanbonzume",
      name: "確率無視！？「3本爪」もちもち猫ぬいぐるみ",
      type: "3本爪確率機",
      description: "アーム上昇後の脳死抜けを回避せよ！重心を狙うか、タグやヒモ、尻尾などの突起をハメるか！？",
      imageUrl: ""
    },
    {
      id: "takoyaki",
      name: "一撃を狙え！「たこ焼き」ピンポン玉",
      type: "たこ焼き",
      description: "アミダ状の土台に敷き詰められたピンポン玉。アームのツメで直接押し出すか、大漁すくいを狙うか！？",
      imageUrl: ""
    }
  ];

  // Helper to draw grid, text, shadows, and objects
  const createBase64Image = (id: string) => {
    const canvas = document.createElement("canvas");
    canvas.width = 600;
    canvas.height = 400;
    const ctx = canvas.getContext("2d");
    if (!ctx) return "";

    // Draw dark background (the crane machine inside)
    const gradient = ctx.createLinearGradient(0, 0, 0, 400);
    gradient.addColorStop(0, "#111122");
    gradient.addColorStop(0.5, "#0b0b18");
    gradient.addColorStop(1, "#05050f");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 600, 400);

    // Draw neon pink/cyan warning indicators
    ctx.lineWidth = 1;
    ctx.strokeStyle = "rgba(0, 240, 255, 0.15)";
    for (let i = 0; i < 600; i += 30) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 400);
      ctx.stroke();
    }
    for (let j = 0; j < 400; j += 30) {
      ctx.beginPath();
      ctx.moveTo(0, j);
      ctx.lineTo(600, j);
      ctx.stroke();
    }

    // Draw cabinet back glass reflecting light
    ctx.fillStyle = "rgba(255, 0, 128, 0.05)";
    ctx.beginPath();
    ctx.ellipse(300, 100, 280, 80, 0, 0, Math.PI * 2);
    ctx.fill();

    // Draw machine warning stripe at the top
    ctx.fillStyle = "#ffe600";
    ctx.fillRect(0, 0, 600, 15);
    ctx.fillStyle = "#111";
    for (let k = -20; k < 620; k += 40) {
      ctx.beginPath();
      ctx.moveTo(k, 0);
      ctx.lineTo(k + 15, 0);
      ctx.lineTo(k + 35, 15);
      ctx.lineTo(k + 20, 15);
      ctx.closePath();
      ctx.fill();
    }

    // Title label overlays inside cabinet
    ctx.font = '8px "Courier New", monospace';
    ctx.fillStyle = "#ff007f";
    ctx.fillText("CAM_A: FRONT_VIEW (L)", 20, 30);
    ctx.fillStyle = "#00f0ff";
    ctx.fillText("UFO CATCHER STAGE_18", 480, 30);

    if (id === "hashiwatashi") {
      // 2 horizontal parallel bars
      ctx.strokeStyle = "#8e9aaf";
      ctx.lineWidth = 12;
      ctx.lineCap = "round";

      // Rear bar (Y = 220)
      ctx.beginPath();
      ctx.moveTo(80, 210);
      ctx.lineTo(520, 210);
      ctx.stroke();

      // Front bar (Y = 280)
      ctx.beginPath();
      ctx.moveTo(80, 290);
      ctx.lineTo(520, 290);
      ctx.stroke();

      // Draw shiny highlights on rubber bars
      ctx.strokeStyle = "rgba(255, 255, 255, 0.3)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(90, 207);
      ctx.lineTo(510, 207);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(90, 287);
      ctx.lineTo(510, 287);
      ctx.stroke();

      // Prize box lying between bars
      // Box is rotated and slipping between rear and front bar.
      ctx.save();
      ctx.translate(280, 240);
      ctx.rotate(0.24); // Tilted

      // Box body shadow
      ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
      ctx.fillRect(-65, -80, 135, 150);

      // Gorgeous gradients box
      const boxGrad = ctx.createLinearGradient(-60, -80, 70, 70);
      boxGrad.addColorStop(0, "#833ab4");
      boxGrad.addColorStop(0.5, "#fd1d1d");
      boxGrad.addColorStop(1, "#fcb045");
      ctx.fillStyle = boxGrad;
      ctx.fillRect(-60, -75, 120, 140);

      // Border lines
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 3;
      ctx.strokeRect(-60, -75, 120, 140);

      // Box design/text
      ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
      ctx.font = 'bold 15px "Helvetica Neue", sans-serif';
      ctx.fillText("NEKO LUV", -45, -40);

      ctx.fillStyle = "rgba(255, 255, 255, 0.6)";
      ctx.font = '8px "Courier New", monospace';
      ctx.fillText("PREMIUM FIGURE", -45, -20);

      // Cute drawing inside box
      ctx.fillStyle = "#ffccd5";
      ctx.beginPath();
      ctx.arc(0, 15, 28, 0, Math.PI, true);
      ctx.fill();
      // Ears
      ctx.beginPath();
      ctx.moveTo(-25, 15);
      ctx.lineTo(-20, -5);
      ctx.lineTo(-10, 10);
      ctx.closePath();
      ctx.fillStyle = "#ff4d6d";
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(25, 15);
      ctx.lineTo(20, -5);
      ctx.lineTo(10, 10);
      ctx.closePath();
      ctx.fill();

      ctx.restore();

      // Draw virtual metal hook crane claws slightly in upper area
      ctx.save();
      ctx.translate(180, 100);
      ctx.strokeStyle = "#ced4da";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(0, 0, 14, 0, Math.PI, true);
      ctx.stroke();
      // left claw
      ctx.beginPath();
      ctx.moveTo(-14, 0);
      ctx.quadraticCurveTo(-35, 30, -5, 65);
      ctx.stroke();
      // right claw
      ctx.beginPath();
      ctx.moveTo(14, 0);
      ctx.quadraticCurveTo(35, 30, 5, 65);
      ctx.stroke();
      ctx.restore();

    } else if (id === "sanbonzume") {
      // Draw standard plastic bottom container
      ctx.fillStyle = "#2d1b4e";
      ctx.fillRect(50, 300, 500, 80);
      ctx.fillStyle = "rgba(0,0,0,0.4)";
      ctx.fillRect(40, 290, 520, 10);

      // Pile of colorful placeholder capsules/plushies background
      const colors = ["#ff595e", "#ffca3a", "#8ac926", "#1982c4", "#6a4c93", "#ffccd5"];
      for (let m = 0; m < 25; m++) {
        ctx.fillStyle = colors[m % colors.length];
        const px = 80 + m * 20 + Math.sin(m) * 10;
        const py = 310 + Math.cos(m) * 15;
        const rad = 15 + (m % 5);
        ctx.beginPath();
        ctx.arc(px, py, rad, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw main fluffy Pink Cat Plushie (stuck out of pile)
      ctx.save();
      ctx.translate(280, 240);

      // Body shadow
      ctx.fillStyle = "rgba(0, 0, 0, 0.3)";
      ctx.beginPath();
      ctx.ellipse(0, 30, 60, 40, 0, 0, Math.PI * 2);
      ctx.fill();

      // Body
      const bodyGrad = ctx.createRadialGradient(-10, -10, 5, 0, 0, 60);
      bodyGrad.addColorStop(0, "#ffafcc");
      bodyGrad.addColorStop(1, "#f35b8c");
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.arc(0, 0, 55, 0, Math.PI * 2);
      ctx.fill();

      // Ears
      // Left ear
      ctx.fillStyle = "#f35b8c";
      ctx.beginPath();
      ctx.moveTo(-45, -30);
      ctx.lineTo(-55, -70);
      ctx.lineTo(-15, -45);
      ctx.closePath();
      ctx.fill();
      // Inner Left ear
      ctx.fillStyle = "#ffe5ec";
      ctx.beginPath();
      ctx.moveTo(-40, -33);
      ctx.lineTo(-48, -60);
      ctx.lineTo(-20, -42);
      ctx.closePath();
      ctx.fill();

      // Right ear
      ctx.fillStyle = "#f35b8c";
      ctx.beginPath();
      ctx.moveTo(45, -30);
      ctx.lineTo(55, -70);
      ctx.lineTo(15, -45);
      ctx.closePath();
      ctx.fill();
      // Inner Right ear
      ctx.fillStyle = "#ffe5ec";
      ctx.beginPath();
      ctx.moveTo(40, -33);
      ctx.lineTo(48, -60);
      ctx.lineTo(20, -42);
      ctx.closePath();
      ctx.fill();

      // Big cute Eyes
      ctx.fillStyle = "#1d1a39";
      ctx.beginPath();
      ctx.arc(-22, -5, 8, 0, Math.PI * 2);
      ctx.arc(22, -5, 8, 0, Math.PI * 2);
      ctx.fill();

      // Sparkles in eyes
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(-24, -7, 3, 0, Math.PI * 2);
      ctx.arc(20, -7, 3, 0, Math.PI * 2);
      ctx.fill();

      // Cheeks blush
      ctx.fillStyle = "rgba(255, 12, 100, 0.4)";
      ctx.beginPath();
      ctx.arc(-30, 8, 9, 0, Math.PI * 2);
      ctx.arc(30, 8, 9, 0, Math.PI * 2);
      ctx.fill();

      // Nose & small cat mouth
      ctx.strokeStyle = "#1d1a39";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-5, 5);
      ctx.lineTo(5, 5);
      ctx.moveTo(0, 5);
      ctx.quadraticCurveTo(-4, 12, -8, 10);
      ctx.moveTo(0, 5);
      ctx.quadraticCurveTo(4, 12, 8, 10);
      ctx.stroke();

      // Gold collar / medal
      ctx.fillStyle = "#ffb703";
      ctx.beginPath();
      ctx.arc(0, 48, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.restore();

      // 3 Prong shiny metal claw hovering in center top Y=90
      ctx.save();
      ctx.translate(320, 80);
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 5;
      ctx.lineCap = "round";

      // Center ring
      ctx.beginPath();
      ctx.arc(0, 0, 15, 0, Math.PI * 2);
      ctx.stroke();

      // 3 Claws
      // Claw 1 (Left-Down)
      ctx.beginPath();
      ctx.moveTo(-11, 11);
      ctx.quadraticCurveTo(-40, 40, -15, 80);
      ctx.stroke();

      // Claw 2 (Right-Down)
      ctx.beginPath();
      ctx.moveTo(11, 11);
      ctx.quadraticCurveTo(40, 40, 15, 80);
      ctx.stroke();

      // Claw 3 (Back-Left/Up-tilted side)
      ctx.beginPath();
      ctx.moveTo(0, -15);
      ctx.quadraticCurveTo(-15, -45, -35, -5);
      ctx.stroke();

      ctx.restore();

    } else if (id === "takoyaki") {
      // Black takoyaki griddle grid in Y=180 to Y=380
      const gridStartY = 190;
      const holeSize = 35;
      const spacingX = 42;
      const spacingY = 32;

      ctx.fillStyle = "#22252a";
      ctx.fillRect(80, gridStartY - 10, 440, 200);

      // Gold hot borders
      ctx.strokeStyle = "#e76f51";
      ctx.lineWidth = 2;
      ctx.strokeRect(82, gridStartY - 8, 436, 196);

      // Draw 6 rows x 10 cols of holes
      for (let r = 0; r < 5; r++) {
        for (let c = 0; c < 9; c++) {
          const hx = 110 + c * spacingX;
          const hy = gridStartY + 20 + r * spacingY;

          // Target Red Hole (Row 2, Col 4) is shiny Red
          const isTarget = r === 2 && c === 4;

          ctx.fillStyle = isTarget ? "#d90429" : "#11141a";
          ctx.beginPath();
          ctx.arc(hx, hy, 16, 0, Math.PI * 2);
          ctx.fill();

          if (isTarget) {
            // Shiny highlight
            ctx.strokeStyle = "#ff002b";
            ctx.lineWidth = 2;
            ctx.stroke();
            // Star on targets
            ctx.fillStyle = "#ffffff";
            ctx.font = 'bold 8px system-ui';
            ctx.fillText("TARGET", hx - 17, hy - 20);
          } else {
            // Outer light border
            ctx.strokeStyle = "#3a3f47";
            ctx.lineWidth = 1;
            ctx.stroke();
          }

          // Filled with ping-pong ball (Randomly except red spot has no / or some has)
          const fillBall = (r + c) % 5 !== 0 && !isTarget;
          const nearTargetFilled = (r === 2 && c === 3) || (r === 1 && c === 4) || (r === 3 && c === 4);

          if (fillBall || nearTargetFilled) {
            const ballGrad = ctx.createRadialGradient(hx - 4, hy - 4, 2, hx, hy, 14);
            ballGrad.addColorStop(0, "#ffffff");
            ballGrad.addColorStop(0.8, "#e9ecef");
            ballGrad.addColorStop(1, "#adb5bd");
            ctx.fillStyle = ballGrad;
            ctx.beginPath();
            ctx.arc(hx, hy, 14, 0, Math.PI * 2);
            ctx.fill();

            // Ball outline
            ctx.strokeStyle = "#6c757d";
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }

      // Scoop claw carrying a single white ball hovering
      ctx.save();
      ctx.translate(280, 100);

      // Draw metal scoop holder
      ctx.strokeStyle = "#ced4da";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-15, 0);
      ctx.lineTo(15, 0);
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -40);
      ctx.stroke();

      // Claws holding ball
      ctx.beginPath();
      ctx.arc(0, 20, 18, 0, Math.PI);
      ctx.stroke();

      // Ball inside scoop
      const scoopBallGrad = ctx.createRadialGradient(-4, 16, 2, 0, 20, 13);
      scoopBallGrad.addColorStop(0, "#ffffff");
      scoopBallGrad.addColorStop(0.8, "#f8f9fa");
      scoopBallGrad.addColorStop(1, "#ced4da");
      ctx.fillStyle = scoopBallGrad;
      ctx.beginPath();
      ctx.arc(0, 20, 13, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    // Return as base64 string
    return canvas.toDataURL("image/png");
  };

  // Populate actual Base64 strings
  challenges[0].imageUrl = createBase64Image("hashiwatashi");
  challenges[1].imageUrl = createBase64Image("sanbonzume");
  challenges[2].imageUrl = createBase64Image("takoyaki");

  return challenges;
}
