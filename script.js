(function () {
  "use strict";

  const isElementorEditor = !!(document.body && document.body.classList && document.body.classList.contains("elementor-editor-active"));
  const configuredSelectors = ".mefx-enabled, [data-mefx]";
  const editorSelectors = ".elementor-section, .e-con";
  const scanSelectors = isElementorEditor ? `${configuredSelectors}, ${editorSelectors}` : configuredSelectors;

  if (!isElementorEditor && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }

  const DEFAULT_CONFIG = {
    type: "stars",
    primaryColor: "#f992fd",
    secondaryColor: "#fcfeff",
    useThirdColor: false,
    thirdColor: "",
    speed: 1,
    density: 10
  };

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const random = (min, max) => Math.random() * (max - min) + min;
  const distance = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);

  const hexToRgb = (hex) => {
    const value = (hex || "").replace("#", "").trim();
    if (!/^[0-9a-fA-F]{6}$/.test(value)) {
      return { r: 249, g: 146, b: 253 };
    }
    return {
      r: parseInt(value.slice(0, 2), 16),
      g: parseInt(value.slice(2, 4), 16),
      b: parseInt(value.slice(4, 6), 16)
    };
  };

  const mixColors = (a, b, weight) => {
    const aw = clamp(weight, 0, 1);
    return {
      r: Math.round(a.r + (b.r - a.r) * aw),
      g: Math.round(a.g + (b.g - a.g) * aw),
      b: Math.round(a.b + (b.b - a.b) * aw)
    };
  };

  const toRgb = ({ r, g, b }) => `rgb(${r}, ${g}, ${b})`;
  const toRgba = ({ r, g, b }, alpha) => `rgba(${r}, ${g}, ${b}, ${clamp(alpha, 0, 1)})`;

  const parseConfig = (raw) => {
    if (!raw) {
      return { ...DEFAULT_CONFIG };
    }

    try {
      const user = JSON.parse(raw);
      const speed = clamp(parseFloat(user.speed) || 1, 0.2, 3);
      const density = clamp(parseInt(user.density, 10) || 10, 1, 100);
      const useThirdColor = user.useThirdColor === true || user.useThirdColor === "yes" || user.useThirdColor === 1 || user.useThirdColor === "1";
      const typeMap = {
        stars: "stars",
        comet_stars: "stars",
        galaxy_sparkles: "stars",
        trail: "trail",
        neon_trail: "trail",
        ember_trail: "trail",
        prism_trail: "trail",
        vapor_trail: "trail",
        ripple: "ripple",
        pulse_ripple: "ripple",
        echo_ripple: "ripple",
        shockwave: "ripple",
        sonar_wave: "ripple"
      };
      const type = typeMap[user.type] || "stars";

      return {
        type,
        primaryColor: user.primaryColor || DEFAULT_CONFIG.primaryColor,
        secondaryColor: user.secondaryColor || DEFAULT_CONFIG.secondaryColor,
        useThirdColor,
        thirdColor: user.thirdColor || "",
        speed,
        density
      };
    } catch (error) {
      return { ...DEFAULT_CONFIG };
    }
  };

  class MouseEffect {
    constructor(root, config) {
      this.root = root;
      this.config = config;
      this.primary = hexToRgb(config.primaryColor);
      this.secondary = hexToRgb(config.secondaryColor);
      this.tertiary = config.useThirdColor && config.thirdColor ? hexToRgb(config.thirdColor) : null;
      this.lastPoint = null;
      this.lastSpawnTime = 0;
      this.pendingEvent = null;
      this.rafId = 0;
      this.starIndex = 0;
      this.originalInlinePosition = this.root.style.position;
      this.forcedRelativePosition = false;

      this.layer = document.createElement("div");
      this.layer.className = "mefx-layer";
      this.root.appendChild(this.layer);

      if (window.getComputedStyle(this.root).position === "static") {
        this.root.style.position = "relative";
        this.forcedRelativePosition = true;
      }

      this.root.classList.add("mefx-active");

      this.onPointerMove = this.onPointerMove.bind(this);
      this.onPointerLeave = this.onPointerLeave.bind(this);
      this.processFrame = this.processFrame.bind(this);

      this.root.addEventListener("pointermove", this.onPointerMove, { passive: true });
      this.root.addEventListener("pointerleave", this.onPointerLeave, { passive: true });
    }

    updateConfig(config) {
      this.config = config;
      this.primary = hexToRgb(config.primaryColor);
      this.secondary = hexToRgb(config.secondaryColor);
      this.tertiary = config.useThirdColor && config.thirdColor ? hexToRgb(config.thirdColor) : null;
    }

    pickColor() {
      const palette = [this.primary, this.secondary];
      if (this.tertiary) {
        palette.push(this.tertiary);
      }

      const first = palette[Math.floor(Math.random() * palette.length)];
      const second = palette[Math.floor(Math.random() * palette.length)];
      return mixColors(first, second, Math.random());
    }

    destroy() {
      this.root.removeEventListener("pointermove", this.onPointerMove);
      this.root.removeEventListener("pointerleave", this.onPointerLeave);

      if (this.rafId) {
        window.cancelAnimationFrame(this.rafId);
        this.rafId = 0;
      }

      this.pendingEvent = null;
      this.lastPoint = null;

      if (this.layer && this.layer.parentNode) {
        this.layer.parentNode.removeChild(this.layer);
      }

      this.root.classList.remove("mefx-active");

      if (this.forcedRelativePosition) {
        this.root.style.position = this.originalInlinePosition;
      }
    }

    onPointerMove(event) {
      this.pendingEvent = event;
      if (!this.rafId) {
        this.rafId = window.requestAnimationFrame(this.processFrame);
      }
    }

    onPointerLeave() {
      this.lastPoint = null;
      this.pendingEvent = null;
    }

    processFrame(now) {
      this.rafId = 0;
      if (!this.pendingEvent) {
        return;
      }

      const rect = this.root.getBoundingClientRect();
      const point = {
        x: this.pendingEvent.clientX - rect.left,
        y: this.pendingEvent.clientY - rect.top
      };

      if (point.x < 0 || point.y < 0 || point.x > rect.width || point.y > rect.height) {
        return;
      }

      if (!this.lastPoint) {
        this.lastPoint = point;
      }

      const minInterval = 240 / (this.config.density * this.config.speed);
      const minDistance = 78 / this.config.density;
      const movedEnough = distance(this.lastPoint, point) >= minDistance;
      const waitedEnough = now - this.lastSpawnTime >= minInterval;

      if (movedEnough || waitedEnough) {
        this.spawn(point);
        this.lastSpawnTime = now;
      }

      if (this.config.type !== "ripple") {
        this.spawnTrail(this.lastPoint, point);
      }

      this.lastPoint = point;
    }

    spawn(point) {
      if (this.config.type === "ripple") {
        this.spawnRipple(point);
        return;
      }

      if (this.config.type === "trail") {
        this.spawnPulse(point);
        return;
      }

      this.spawnStar(point);
    }

    spawnStar(point) {
      const star = document.createElement("span");
      const color = this.pickColor();
      const duration = 1600 / this.config.speed;
      const size = random(8, 20) * (0.65 + this.config.density / 20);

      star.className = "mefx-star";
      star.textContent = "*";
      star.style.left = `${point.x}px`;
      star.style.top = `${point.y}px`;
      star.style.fontSize = `${size}px`;
      star.style.color = toRgb(color);
      star.style.textShadow = `0 0 18px ${toRgba(color, 0.55)}`;
      star.style.animationDuration = `${duration}ms`;
      star.style.animationName = `mefx-fall-${(this.starIndex++ % 3) + 1}`;

      this.appendTimed(star, duration);
    }

    spawnPulse(point) {
      const pulse = document.createElement("span");
      const color = this.pickColor();
      const duration = 420 / this.config.speed;
      const size = random(6, 14) * (0.6 + this.config.density / 16);

      pulse.className = "mefx-trail-dot";
      pulse.style.left = `${point.x}px`;
      pulse.style.top = `${point.y}px`;
      pulse.style.width = `${size}px`;
      pulse.style.height = `${size}px`;
      pulse.style.background = toRgba(color, 0.75);
      pulse.style.boxShadow = `0 0 ${Math.round(size * 1.2)}px ${toRgba(color, 0.45)}`;
      pulse.style.animationDuration = `${duration}ms`;

      this.appendTimed(pulse, duration);
    }

    spawnTrail(from, to) {
      const spacing = Math.max(1, 12 - this.config.density * 0.11);
      const maxSteps = clamp(8 + Math.floor(this.config.density / 3), 8, 40);
      const steps = clamp(Math.floor(distance(from, to) / spacing), 1, maxSteps);
      for (let i = 0; i < steps; i += 1) {
        const weight = i / steps;
        const point = {
          x: from.x + (to.x - from.x) * weight,
          y: from.y + (to.y - from.y) * weight
        };
        this.spawnGlowPoint(point);
      }
    }

    spawnGlowPoint(point) {
      const glow = document.createElement("span");
      const color = this.pickColor();
      const duration = 150 / this.config.speed;
      const size = random(2, 5) * (0.6 + this.config.density / 14);

      glow.className = "mefx-glow";
      glow.style.left = `${point.x}px`;
      glow.style.top = `${point.y}px`;
      glow.style.width = `${size}px`;
      glow.style.height = `${size}px`;
      glow.style.background = toRgba(color, 0.75);
      glow.style.boxShadow = `0 0 ${Math.round(size * 3)}px ${toRgba(color, 0.6)}`;
      glow.style.animationDuration = `${duration}ms`;

      this.appendTimed(glow, duration);
    }

    spawnRipple(point) {
      const ring = document.createElement("span");
      const color = this.pickColor();
      const duration = 900 / this.config.speed;
      const size = random(22, 38) * (0.75 + this.config.density / 20);

      ring.className = "mefx-ripple";
      ring.style.left = `${point.x}px`;
      ring.style.top = `${point.y}px`;
      ring.style.width = `${size}px`;
      ring.style.height = `${size}px`;
      ring.style.borderColor = toRgba(color, 0.7);
      ring.style.animationDuration = `${duration}ms`;

      this.appendTimed(ring, duration);
    }

    appendTimed(node, duration) {
      const maxNodes = clamp(220 + this.config.density * 5, 220, 720);
      if (this.layer.childElementCount > maxNodes) {
        this.layer.removeChild(this.layer.firstElementChild);
      }

      this.layer.appendChild(node);
      window.setTimeout(() => {
        if (node.parentNode) {
          node.parentNode.removeChild(node);
        }
      }, duration);
    }
  }

  const instances = new WeakMap();

  const getSettingsConfig = (area) => {
    const raw = area.getAttribute("data-settings");
    if (!raw) {
      return null;
    }

    try {
      const settings = JSON.parse(raw);
      if (!settings || settings.mouse_effect_enable !== "yes") {
        return null;
      }

      return parseConfig(JSON.stringify({
        type: settings.mouse_effect_type,
        primaryColor: settings.mouse_effect_primary_color,
        secondaryColor: settings.mouse_effect_secondary_color,
        useThirdColor: settings.mouse_effect_enable_third_color,
        thirdColor: settings.mouse_effect_third_color,
        speed: settings.mouse_effect_speed,
        density: settings.mouse_effect_density
      }));
    } catch (error) {
      return null;
    }
  };

  const getAreaConfig = (area) => {
    if (!area || area.nodeType !== 1) {
      return null;
    }

    const rawConfig = area.getAttribute("data-mefx");
    if (rawConfig) {
      return parseConfig(rawConfig);
    }

    return getSettingsConfig(area);
  };

  const isConfiguredArea = (area) => {
    return !!getAreaConfig(area);
  };

  const teardownArea = (area) => {
    const instance = instances.get(area);
    if (instance) {
      instance.destroy();
      instances.delete(area);
    }
  };

  const reconcileArea = (area) => {
    if (!area || area.nodeType !== 1) {
      return;
    }

    if (!isConfiguredArea(area)) {
      teardownArea(area);
      return;
    }

    const config = getAreaConfig(area);
    if (!config) {
      teardownArea(area);
      return;
    }
    const existing = instances.get(area);

    if (existing) {
      existing.updateConfig(config);
      return;
    }

    instances.set(area, new MouseEffect(area, config));
  };

  const reconcileTree = (node) => {
    if (!node || node.nodeType !== 1) {
      return;
    }

    if (node.matches && (node.matches(configuredSelectors) || (isElementorEditor && node.matches(editorSelectors)))) {
      reconcileArea(node);
    }

    if (node.querySelectorAll) {
      node.querySelectorAll(scanSelectors).forEach(reconcileArea);
    }
  };

  const teardownTree = (node) => {
    if (!node || node.nodeType !== 1) {
      return;
    }

    teardownArea(node);

    if (node.querySelectorAll) {
      node.querySelectorAll(scanSelectors).forEach(teardownArea);
    }
  };

  const init = () => {
    document.querySelectorAll(scanSelectors).forEach(reconcileArea);

    if (!window.MutationObserver) {
      return;
    }

    const observedAttributes = isElementorEditor
      ? ["data-mefx", "data-settings", "class"]
      : ["data-mefx"];

    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.type === "attributes") {
          if (!isElementorEditor && mutation.target && mutation.target.matches && !mutation.target.matches(configuredSelectors)) {
            return;
          }
          reconcileArea(mutation.target);
        }

        mutation.addedNodes.forEach((node) => {
          reconcileTree(node);
        });

        mutation.removedNodes.forEach((node) => {
          teardownTree(node);
        });
      });
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: observedAttributes
    });

    if (window.elementorFrontend && window.elementorFrontend.hooks && window.jQuery) {
      window.elementorFrontend.hooks.addAction("frontend/element_ready/section", ($scope) => {
        if ($scope && $scope[0]) {
          reconcileArea($scope[0]);
        }
      });
      window.elementorFrontend.hooks.addAction("frontend/element_ready/container", ($scope) => {
        if ($scope && $scope[0]) {
          reconcileArea($scope[0]);
        }
      });
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
