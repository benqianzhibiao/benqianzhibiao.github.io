/* =========================================================
   科技暗黑风个人主页交互脚本（零依赖纯原生 JS）
   ========================================================= */

(() => {
  const root = document.documentElement;

  /* -------------------------------------------------------
     1. 霓虹主题色切换
     ------------------------------------------------------- */
  const themeButtons = document.querySelectorAll(".theme-btn");
  const themes = ["cyber", "violet", "emerald"];

  function setTheme(themeName) {
    if (!themes.includes(themeName)) return;
    root.setAttribute("data-accent", themeName);
    themeButtons.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.theme === themeName);
    });
    localStorage.setItem("nova-accent", themeName);
  }

  const savedTheme = localStorage.getItem("nova-accent");
  if (savedTheme && themes.includes(savedTheme)) {
    setTheme(savedTheme);
  }

  themeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      setTheme(btn.dataset.theme);
      showToast(`主题已切换为 ${btn.title}`);
    });
  });

  /* -------------------------------------------------------
     2. Canvas 交互式粒子星空连线 + 点击脉冲
     ------------------------------------------------------- */
  const canvas = document.getElementById("bg-canvas");
  const ctx = canvas.getContext("2d");
  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);

  const mouse = { x: null, y: null, radius: 150 };
  const particles = [];
  const ripples = [];
  const PARTICLE_COUNT = Math.min(85, Math.floor((width * height) / 16000));

  function getAccentRGB() {
    return getComputedStyle(root).getPropertyValue("--accent-rgb").trim() || "0, 240, 255";
  }

  class Particle {
    constructor(x, y, vx, vy, size, life = null) {
      this.x = x ?? Math.random() * width;
      this.y = y ?? Math.random() * height;
      this.vx = vx ?? (Math.random() - 0.5) * 0.55;
      this.vy = vy ?? (Math.random() - 0.5) * 0.55;
      this.size = size ?? Math.random() * 1.8 + 0.8;
      this.life = life;
      this.maxLife = life;
    }

    update() {
      this.x += this.vx;
      this.y += this.vy;

      if (this.life !== null) {
        this.life -= 1;
        this.vx *= 0.97;
        this.vy *= 0.97;
        return;
      }

      if (this.x < 0 || this.x > width) this.vx *= -1;
      if (this.y < 0 || this.y > height) this.vy *= -1;

      if (mouse.x !== null && mouse.y !== null) {
        const dx = mouse.x - this.x;
        const dy = mouse.y - this.y;
        const dist = Math.hypot(dx, dy);
        if (dist < mouse.radius && dist > 1) {
          const force = (mouse.radius - dist) / mouse.radius;
          this.x -= (dx / dist) * force * 1.2;
          this.y -= (dy / dist) * force * 1.2;
        }
      }
    }

    draw(rgb) {
      const alpha = this.life !== null ? Math.max(0, this.life / this.maxLife) : 0.7;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${rgb}, ${alpha})`;
      ctx.fill();
    }
  }

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    particles.push(new Particle());
  }

  function spawnBurst(x, y, count = 14) {
    ripples.push({ x, y, r: 4, maxR: 130, alpha: 0.65 });
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.3;
      const speed = Math.random() * 3.4 + 1.4;
      particles.push(
        new Particle(x, y, Math.cos(angle) * speed, Math.sin(angle) * speed, Math.random() * 2 + 1, 45)
      );
    }
  }

  window.addEventListener("mousemove", (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });

  window.addEventListener("mouseleave", () => {
    mouse.x = null;
    mouse.y = null;
  });

  window.addEventListener("click", (e) => {
    if (e.target.closest("a, button, input")) return;
    spawnBurst(e.clientX, e.clientY);
  });

  window.addEventListener("resize", () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  function animateCanvas() {
    ctx.clearRect(0, 0, width, height);
    const rgb = getAccentRGB();

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.update();
      if (p.life !== null && p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      p.draw(rgb);
    }

    // 粒子连线
    for (let i = 0; i < particles.length; i++) {
      if (particles[i].life !== null) continue;
      for (let j = i + 1; j < particles.length; j++) {
        if (particles[j].life !== null) continue;
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.hypot(dx, dy);
        if (dist < 125) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(${rgb}, ${(1 - dist / 125) * 0.18})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    }

    // 点击波纹
    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i];
      rp.r += 3.2;
      rp.alpha *= 0.94;
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(${rgb}, ${rp.alpha})`;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      if (rp.r >= rp.maxR || rp.alpha <= 0.02) {
        ripples.splice(i, 1);
      }
    }

    requestAnimationFrame(animateCanvas);
  }
  animateCanvas();

  /* -------------------------------------------------------
     3. Hero 打字机轮播
     ------------------------------------------------------- */
  const typewriterEl = document.getElementById("typewriter");
  const roles = [
    "创意全栈开发者 / 交互体验设计师",
    "Web 动效爱好者 & 独立产品构建者",
    "AI 时代的数字实验家"
  ];
  let roleIdx = 0;
  let charIdx = roles[0].length;
  let isDeleting = false;

  function tickTypewriter() {
    const current = roles[roleIdx];
    if (isDeleting) {
      charIdx -= 1;
      typewriterEl.textContent = current.slice(0, charIdx);
      if (charIdx === 0) {
        isDeleting = false;
        roleIdx = (roleIdx + 1) % roles.length;
        setTimeout(tickTypewriter, 350);
        return;
      }
      setTimeout(tickTypewriter, 45);
    } else {
      charIdx += 1;
      typewriterEl.textContent = current.slice(0, charIdx);
      if (charIdx === current.length) {
        isDeleting = true;
        setTimeout(tickTypewriter, 2200);
        return;
      }
      setTimeout(tickTypewriter, 85);
    }
  }
  setTimeout(() => {
    isDeleting = true;
    tickTypewriter();
  }, 2400);

  /* -------------------------------------------------------
     4. 3D 卡片倾斜 & 聚光灯追踪 & 磁吸按钮
     ------------------------------------------------------- */
  document.querySelectorAll(".tilt-card").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const rx = ((y / rect.height) - 0.5) * -12;
      const ry = ((x / rect.width) - 0.5) * 12;

      card.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
      card.style.setProperty("--mx", `${(x / rect.width) * 100}%`);
      card.style.setProperty("--my", `${(y / rect.height) * 100}%`);
    });

    card.addEventListener("mouseleave", () => {
      card.style.transform = "rotateX(0deg) rotateY(0deg) translateY(0)";
    });
  });

  document.querySelectorAll(".spotlight-card").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
      card.style.setProperty("--my", `${e.clientY - rect.top}px`);
    });
  });

  document.querySelectorAll(".magnetic").forEach((btn) => {
    btn.addEventListener("mousemove", (e) => {
      const rect = btn.getBoundingClientRect();
      const dx = (e.clientX - rect.left - rect.width / 2) * 0.22;
      const dy = (e.clientY - rect.top - rect.height / 2) * 0.22;
      btn.style.transform = `translate(${dx}px, ${dy}px)`;
    });
    btn.addEventListener("mouseleave", () => {
      btn.style.transform = "translate(0, 0)";
    });
  });

  /* -------------------------------------------------------
     5. 实时时钟
     ------------------------------------------------------- */
  const clockEl = document.getElementById("live-clock");
  function updateClock() {
    const now = new Date();
    clockEl.textContent = now.toTimeString().slice(0, 8);
  }
  updateClock();
  setInterval(updateClock, 1000);

  /* -------------------------------------------------------
     6. 交互式迷你终端
     ------------------------------------------------------- */
  const termForm = document.getElementById("terminal-form");
  const termInput = document.getElementById("terminal-input");
  const termOutput = document.getElementById("terminal-output");

  const commands = {
    help: () =>
      [
        "可用命令列表：",
        "  about     — 查看个人简介",
        "  skills    — 查看技术栈清单",
        "  projects  — 查看精选作品",
        "  theme     — 随机切换霓虹主题色",
        "  surprise  — 触发全屏粒子烟花脉冲",
        "  clear     — 清空终端输出"
      ].join("\n"),
    about: () =>
      "我是 NOVA，一名热爱创意编程、交互设计与 AI 应用的开发者，致力于用代码打造兼具美感与性能的数字体验。",
    skills: () =>
      "核心技能：HTML5 / CSS3 / JavaScript / TypeScript / React / Canvas 动效 / Node.js / Python",
    projects: () =>
      "1. Aether 声波可视化引擎  2. Pulse AI 灵感画板  3. HyperTerm 极简开发套件",
    theme: () => {
      const current = root.getAttribute("data-accent") || "cyber";
      const next = themes[(themes.indexOf(current) + 1) % themes.length];
      setTheme(next);
      return `已切换霓虹主题 -> ${next.toUpperCase()}`;
    },
    surprise: () => {
      for (let i = 0; i < 4; i++) {
        setTimeout(() => {
          spawnBurst(
            width * (0.2 + Math.random() * 0.6),
            height * (0.2 + Math.random() * 0.5),
            18
          );
        }, i * 180);
      }
      return "粒子脉冲已发射！抬头看看背景 ✨";
    }
  };

  function appendLine(text, className = "") {
    const div = document.createElement("div");
    div.className = `term-line ${className}`.trim();
    div.textContent = text;
    termOutput.appendChild(div);
    termOutput.scrollTop = termOutput.scrollHeight;
  }

  function runCommand(raw) {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;

    appendLine(`guest@nova:~$ ${cmd}`, "accent");

    if (cmd === "clear") {
      termOutput.innerHTML = "";
      appendLine("终端已清空。输入 help 查看可用命令。", "muted");
      return;
    }

    if (commands[cmd]) {
      appendLine(commands[cmd]());
    } else {
      appendLine(`未找到命令: "${cmd}"。输入 help 查看可用命令。`, "muted");
    }
  }

  termForm.addEventListener("submit", (e) => {
    e.preventDefault();
    runCommand(termInput.value);
    termInput.value = "";
  });

  termOutput.addEventListener("click", (e) => {
    const chip = e.target.closest(".cmd-chip");
    if (chip) {
      runCommand(chip.dataset.cmd);
      termInput.focus();
    }
  });

  /* -------------------------------------------------------
     7. 复制邮箱 & Toast 提示
     ------------------------------------------------------- */
  const toastEl = document.getElementById("toast");
  let toastTimer = null;

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2400);
  }

  const copyBtn = document.getElementById("copy-email-btn");
  copyBtn.addEventListener("click", async () => {
    const email = copyBtn.dataset.email;
    try {
      await navigator.clipboard.writeText(email);
      showToast(`已复制邮箱：${email}`);
    } catch {
      showToast(`请手动复制邮箱：${email}`);
    }
    const rect = copyBtn.getBoundingClientRect();
    spawnBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 16);
  });

  /* -------------------------------------------------------
     8. 滚动显现动画
     ------------------------------------------------------- */
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
})();
