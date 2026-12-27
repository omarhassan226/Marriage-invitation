/**
 * ============================================================================
 *  أنيميشن حديقة الورود المتطايرة (ورد جوري، ياسمين أبيض، فاوانيا، لافندر، بريق ذهبي)
 * ============================================================================
 */

(function () {
  const prefersReducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* رسم زهرة ياسمين بيضاء صغيرة بـ 5 بتلات */
  function drawJasmineBlossom(ctx, size) {
    ctx.fillStyle = "rgba(255, 253, 248, 0.85)";
    for (let k = 0; k < 5; k++) {
      ctx.save();
      ctx.rotate((k * Math.PI * 2) / 5);
      ctx.beginPath();
      ctx.ellipse(0, -size * 0.65, size * 0.34, size * 0.62, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = "rgba(226, 186, 98, 0.9)";
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.25, 0, Math.PI * 2);
    ctx.fill();
  }

  /* رسم بتلة ورد جوري أو فاوانيا منحنية */
  function drawRosePetal(ctx, size, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, -size);
    ctx.bezierCurveTo(size * 0.9, -size * 0.55, size * 0.8, size * 0.72, 0, size);
    ctx.bezierCurveTo(-size * 0.8, size * 0.72, -size * 0.9, -size * 0.55, 0, -size);
    ctx.fill();
  }

  /* 1. حديقة الورود والبتلات المتطايرة في الخلفية */
  function initAmbientPetals() {
    const canvas = document.getElementById("petals-canvas");
    if (!canvas || prefersReducedMotion) return;
    const ctx = canvas.getContext("2d");

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    window.addEventListener("resize", () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    });

    const petalColors = [
      "rgba(235, 182, 178, 0.62)", // ورد جوري ناعم
      "rgba(247, 206, 212, 0.68)", // فاوانيا وردية
      "rgba(250, 214, 196, 0.62)", // فاوانيا مشمشية
      "rgba(204, 184, 224, 0.52)", // لافندر هادئ
      "rgba(255, 250, 240, 0.72)"  // توليب عاجي
    ];

    const count = Math.min(38, Math.max(20, Math.floor(width / 42)));
    const items = Array.from({ length: count }, () => createFlora(width, height, petalColors, true));

    function createFlora(w, h, palette, randomY) {
      const r = Math.random();
      const kind = r < 0.22 ? "jasmine" : r < 0.42 ? "sparkle" : "petal";
      return {
        x: Math.random() * w,
        y: randomY ? Math.random() * h : -25 - Math.random() * 80,
        size: kind === "sparkle" ? 1.8 + Math.random() * 2.4 : kind === "jasmine" ? 6 + Math.random() * 4.5 : 5.5 + Math.random() * 7.5,
        speedY: kind === "sparkle" ? 0.22 + Math.random() * 0.35 : 0.42 + Math.random() * 0.65,
        speedX: (Math.random() - 0.5) * 0.5,
        swayAmp: 0.45 + Math.random() * 0.95,
        swayPhase: Math.random() * Math.PI * 2,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.022,
        color: palette[Math.floor(Math.random() * palette.length)],
        kind
      };
    }

    function animate() {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < items.length; i++) {
        const p = items[i];
        p.swayPhase += 0.015;
        p.x += p.speedX + Math.sin(p.swayPhase) * p.swayAmp;
        p.y += p.speedY;
        p.rotation += p.rotSpeed;

        if (p.y > height + 36) {
          items[i] = createFlora(width, height, petalColors, false);
          continue;
        }
        if (p.x > width + 36) p.x = -24;
        if (p.x < -36) p.x = width + 24;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);

        if (p.kind === "sparkle") {
          ctx.fillStyle = "rgba(218, 178, 98, 0.72)";
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === "jasmine") {
          drawJasmineBlossom(ctx, p.size);
        } else {
          drawRosePetal(ctx, p.size, p.color);
        }

        ctx.restore();
      }

      requestAnimationFrame(animate);
    }

    animate();
  }

  /* 2. انفجار بتلات الورود المتنوعة والياسمين والذهب الاحتفالي */
  function burstCelebration(originX, originY, amount = 85) {
    const canvas = document.getElementById("confetti-canvas");
    if (!canvas || prefersReducedMotion) return;
    const ctx = canvas.getContext("2d");

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const cx = typeof originX === "number" ? originX : canvas.width / 2;
    const cy = typeof originY === "number" ? originY : canvas.height * 0.48;

    const palette = ["#DFBE7B", "#F4BBC2", "#FBD7C4", "#D2BCE3", "#B5495C", "#FFF9EE"];
    const particles = Array.from({ length: amount }, () => {
      const angle = Math.random() * Math.PI * 2;
      const speed = 3 + Math.random() * 9.5;
      const r = Math.random();
      return {
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 3.6,
        gravity: 0.13 + Math.random() * 0.08,
        drag: 0.985,
        size: 4.5 + Math.random() * 6,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.18,
        alpha: 1,
        color: palette[Math.floor(Math.random() * palette.length)],
        shape: r < 0.25 ? "jasmine" : r < 0.72 ? "petal" : "foil"
      };
    });

    let frame = 0;
    function renderBurst() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = false;

      for (const p of particles) {
        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.rotSpeed;
        if (frame > 58) p.alpha -= 0.015;

        if (p.alpha <= 0) continue;
        alive = true;

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);

        if (p.shape === "jasmine") {
          drawJasmineBlossom(ctx, p.size);
        } else if (p.shape === "petal") {
          drawRosePetal(ctx, p.size, p.color);
        } else {
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size * 0.5, -p.size * 0.35, p.size, p.size * 0.7);
        }
        ctx.restore();
      }

      frame += 1;
      if (alive && frame < 195) {
        requestAnimationFrame(renderBurst);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }

    renderBurst();
  }

  window.WeddingParticles = {
    initAmbientPetals,
    burstCelebration
  };
})();
