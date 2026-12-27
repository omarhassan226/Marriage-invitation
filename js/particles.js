/**
 * ============================================================================
 *  أنيميشن بتلات الورد المتطايرة، غبار الذهب، واحتفالية الـ Confetti
 * ============================================================================
 */

(function () {
  const prefersReducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* 1. بتلات الورد والنجوم الذهبية الهادئة في الخلفية */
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

    const colors = [
      "rgba(235, 194, 188, 0.58)",
      "rgba(246, 224, 218, 0.65)",
      "rgba(223, 190, 123, 0.52)",
      "rgba(255, 249, 240, 0.62)"
    ];

    const count = Math.min(28, Math.max(14, Math.floor(width / 55)));
    const items = Array.from({ length: count }, () => createPetal(width, height, colors, true));

    function createPetal(w, h, palette, randomY) {
      const isSparkle = Math.random() < 0.32;
      return {
        x: Math.random() * w,
        y: randomY ? Math.random() * h : -20 - Math.random() * 60,
        size: isSparkle ? 1.8 + Math.random() * 2.4 : 5 + Math.random() * 7,
        speedY: isSparkle ? 0.22 + Math.random() * 0.35 : 0.45 + Math.random() * 0.65,
        speedX: (Math.random() - 0.5) * 0.45,
        swayAmp: 0.4 + Math.random() * 0.9,
        swayPhase: Math.random() * Math.PI * 2,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.02,
        color: palette[Math.floor(Math.random() * palette.length)],
        isSparkle
      };
    }

    function animate() {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < items.length; i++) {
        const p = items[i];
        p.swayPhase += 0.014;
        p.x += p.speedX + Math.sin(p.swayPhase) * p.swayAmp;
        p.y += p.speedY;
        p.rotation += p.rotSpeed;

        if (p.y > height + 30) {
          items[i] = createPetal(width, height, colors, false);
          continue;
        }
        if (p.x > width + 30) p.x = -20;
        if (p.x < -30) p.x = width + 20;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);

        if (p.isSparkle) {
          ctx.fillStyle = "rgba(218, 178, 98, 0.68)";
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.moveTo(0, -p.size);
          ctx.bezierCurveTo(p.size * 0.85, -p.size * 0.55, p.size * 0.75, p.size * 0.7, 0, p.size);
          ctx.bezierCurveTo(-p.size * 0.75, p.size * 0.7, -p.size * 0.85, -p.size * 0.55, 0, -p.size);
          ctx.fill();
        }

        ctx.restore();
      }

      requestAnimationFrame(animate);
    }

    animate();
  }

  /* 2. انفجار بتلات الورد والذهب الاحتفالي (عند كسر الختم أو تأكيد الحضور) */
  function burstCelebration(originX, originY, amount = 75) {
    const canvas = document.getElementById("confetti-canvas");
    if (!canvas || prefersReducedMotion) return;
    const ctx = canvas.getContext("2d");

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const cx = typeof originX === "number" ? originX : canvas.width / 2;
    const cy = typeof originY === "number" ? originY : canvas.height * 0.48;

    const palette = ["#DFBE7B", "#C29648", "#F6E2B3", "#E9BEB7", "#B5495C", "#FFF9EE"];
    const particles = Array.from({ length: amount }, () => {
      const angle = Math.random() * Math.PI * 2;
      const speed = 3 + Math.random() * 9.5;
      return {
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 3.5,
        gravity: 0.14 + Math.random() * 0.08,
        drag: 0.985,
        size: 4 + Math.random() * 6,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.18,
        alpha: 1,
        color: palette[Math.floor(Math.random() * palette.length)],
        shape: Math.random() > 0.4 ? "petal" : "foil"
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
        if (frame > 55) p.alpha -= 0.015;

        if (p.alpha <= 0) continue;
        alive = true;

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;

        if (p.shape === "petal") {
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size, p.size * 0.58, 0, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.size * 0.5, -p.size * 0.35, p.size, p.size * 0.7);
        }
        ctx.restore();
      }

      frame += 1;
      if (alive && frame < 190) {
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
