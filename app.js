/**
 * ForestWatch - AI & Remote Sensing Interactive Platform
 * Interactive Script: Map, NDVI Calculator, Comparison Slider, Alerts, Telemetry, & Light/Dark Theme
 */

document.addEventListener('DOMContentLoaded', () => {
  initThemeToggle();
  initHeroCanvas();
  initHeaderScroll();
  initMobileMenu();
  initIndiaMap();
  initWorkflow();
  initNdviCalculator();
  initLiveDashboard();
  initComparisonSlider();
  initAlertDemo();
});

/* ==========================================================================
   0. Light / Dark Theme Management
   ========================================================================== */
function initThemeToggle() {
  const toggleBtn = document.getElementById('themeToggleBtn');
  const toggleText = document.getElementById('themeToggleText');
  if (!toggleBtn) return;

  // Determine initial theme
  const savedTheme = localStorage.getItem('forestwatch_theme');
  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  const currentTheme = savedTheme || (prefersDark ? 'dark' : 'light');

  applyTheme(currentTheme);

  toggleBtn.addEventListener('click', () => {
    const active = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    const nextTheme = active === 'dark' ? 'light' : 'dark';
    applyTheme(nextTheme);
  });

  function applyTheme(theme) {
    if (theme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
      if (toggleText) toggleText.textContent = 'Light Mode';
      toggleBtn.setAttribute('title', 'Switch to Light Theme');
      localStorage.setItem('forestwatch_theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
      if (toggleText) toggleText.textContent = 'Dark Mode';
      toggleBtn.setAttribute('title', 'Switch to Dark Theme');
      localStorage.setItem('forestwatch_theme', 'light');
    }
  }
}

/* ==========================================================================
   1. Hero Radar & Satellite Orbit Animation (Theme-Aware Canvas)
   ========================================================================== */
function initHeroCanvas() {
  const canvas = document.getElementById('heroCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let width, height, centerX, centerY;
  let sweepAngle = 0;
  let satellites = [
    { radius: 180, speed: 0.008, angle: 0, label: 'Sentinel-2A (MSI)' },
    { radius: 280, speed: 0.005, angle: 2.1, label: 'Sentinel-2B (MSI)' },
    { radius: 380, speed: 0.003, angle: 4.3, label: 'Landsat-9 (OLI)' }
  ];

  let forestPings = [
    { x: -120, y: 80, label: 'Western Ghats', ndvi: '0.82', alpha: 0.8 },
    { x: 160, y: -90, label: 'Northeast Canopy', ndvi: '0.79', alpha: 0.7 },
    { x: -20, y: -40, label: 'Central Highlands', ndvi: '0.66', alpha: 0.9 },
    { x: 130, y: 20, label: 'Sundarbans Delta', ndvi: '0.74', alpha: 0.85 },
    { x: -50, y: -180, label: 'Himalayan Belt', ndvi: '0.71', alpha: 0.6 }
  ];

  function resize() {
    width = canvas.width = canvas.parentElement.offsetWidth;
    height = canvas.height = canvas.parentElement.offsetHeight;
    centerX = width / 2;
    centerY = height / 2;
  }

  window.addEventListener('resize', resize);
  resize();

  function animate() {
    ctx.clearRect(0, 0, width, height);
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';

    // Subtle coordinate grid
    ctx.strokeStyle = isDark ? 'rgba(52, 211, 153, 0.08)' : 'rgba(201, 216, 203, 0.28)';
    ctx.lineWidth = 1;
    const gridSize = 60;
    for (let x = 0; x < width; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y < height; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Range rings
    [100, 200, 300, 400].forEach((r) => {
      ctx.beginPath();
      ctx.arc(centerX, centerY, r, 0, Math.PI * 2);
      ctx.strokeStyle = isDark ? 'rgba(52, 211, 153, 0.12)' : 'rgba(36, 92, 75, 0.08)';
      ctx.stroke();
    });

    // Radar sweep beam
    sweepAngle += 0.015;
    const sweepEnd = sweepAngle;
    const sweepStart = sweepAngle - 0.5;

    const grad = ctx.createRadialGradient(centerX, centerY, 10, centerX, centerY, 420);
    if (isDark) {
      grad.addColorStop(0, 'rgba(52, 211, 153, 0.2)');
      grad.addColorStop(1, 'rgba(52, 211, 153, 0)');
    } else {
      grad.addColorStop(0, 'rgba(36, 92, 75, 0.16)');
      grad.addColorStop(1, 'rgba(36, 92, 75, 0)');
    }

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.arc(centerX, centerY, 420, sweepStart, sweepEnd);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.restore();

    // Forest Pings
    forestPings.forEach((pt) => {
      const px = centerX + pt.x;
      const py = centerY + pt.y;

      ctx.beginPath();
      ctx.arc(px, py, 4, 0, Math.PI * 2);
      ctx.fillStyle = '#10b981';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(px, py, 12, 0, Math.PI * 2);
      ctx.strokeStyle = isDark ? 'rgba(52, 211, 153, 0.4)' : 'rgba(16, 185, 129, 0.25)';
      ctx.stroke();

      ctx.font = '10px "SF Mono", monospace';
      ctx.fillStyle = isDark ? '#a7f3d0' : '#245c4b';
      ctx.fillText(`${pt.label} [NDVI ${pt.ndvi}]`, px + 8, py - 4);
    });

    // Satellites
    satellites.forEach((sat) => {
      sat.angle += sat.speed;
      const sx = centerX + Math.cos(sat.angle) * sat.radius;
      const sy = centerY + Math.sin(sat.angle) * sat.radius * 0.6;

      // Orbit trail
      ctx.beginPath();
      ctx.ellipse(centerX, centerY, sat.radius, sat.radius * 0.6, 0, 0, Math.PI * 2);
      ctx.strokeStyle = isDark ? 'rgba(52, 211, 153, 0.12)' : 'rgba(36, 92, 75, 0.05)';
      ctx.stroke();

      // Satellite icon
      ctx.fillStyle = isDark ? '#34d399' : '#18352d';
      ctx.beginPath();
      ctx.rect(sx - 4, sy - 4, 8, 8);
      ctx.fill();

      // Solar panels
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(sx - 10, sy - 2, 5, 4);
      ctx.fillRect(sx + 5, sy - 2, 5, 4);

      ctx.font = '9px "SF Mono", monospace';
      ctx.fillStyle = isDark ? '#94a3b8' : '#566c62';
      ctx.fillText(sat.label, sx + 8, sy + 12);
    });

    requestAnimationFrame(animate);
  }

  animate();
}

/* ==========================================================================
   Header & Mobile Navigation
   ========================================================================== */
function initHeaderScroll() {
  const header = document.querySelector('.site-header');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });
}

function initMobileMenu() {
  const toggle = document.querySelector('.mobile-toggle');
  const navLinks = document.querySelector('.nav-links');
  if (toggle && navLinks) {
    toggle.addEventListener('click', () => {
      navLinks.classList.toggle('active');
    });
  }
}

/* ==========================================================================
   2. Interactive India Forest Map (Rec #2)
   ========================================================================== */
const REGION_DATA = {
  'western-ghats': {
    title: 'Western Ghats Bio-Corridor',
    biome: 'Tropical Wet Evergreen & Montane Shola',
    threatLevel: 'threat-high',
    threatText: 'High Risk Alert',
    forestCover: '68.4%',
    ndviVal: '0.82',
    alertsCount: '184 Active',
    afforestation: '+14,200 ha',
    narrative: 'A global UNESCO biodiversity hotspot spanning 160,000 km² across Karnataka, Kerala, Tamil Nadu, and Maharashtra. Characterized by dense multi-tiered canopy harboring 30% of all Indian plant and animal species.',
    drivers: 'Linear infrastructure expansion, hydroelectric catchment fragmentation, and invasive plant encroachment.',
    overpass: 'Sentinel-2B: Cloud cover 3.1% (Yesterday 10:42 AM IST)'
  },
  'northeast': {
    title: 'Northeast India Rainforests',
    biome: 'Subtropical Wet Hill & Semi-Evergreen',
    threatLevel: 'threat-high',
    threatText: 'High Priority',
    forestCover: '76.8%',
    ndviVal: '0.85',
    alertsCount: '241 Active',
    afforestation: '+22,800 ha',
    narrative: 'India’s most carbon-dense forest zone covering Arunachal Pradesh, Assam, and Meghalaya. Dense wet canopy delivers vital carbon sequestration and hydrological balance to the Brahmaputra river basin.',
    drivers: 'Shifting cultivation transition cycles, selective timber extraction, and erratic monsoonal flash landslides.',
    overpass: 'Sentinel-2A: Cloud cover 8.4% (2 days ago)'
  },
  'central': {
    title: 'Central Highlands & Corridors',
    biome: 'Tropical Moist & Dry Deciduous',
    threatLevel: 'threat-moderate',
    threatText: 'Moderate Risk',
    forestCover: '31.2%',
    ndviVal: '0.65',
    alertsCount: '112 Active',
    afforestation: '+18,600 ha',
    narrative: 'Crucial contiguous wildlife corridors linking Kanha, Bandhavgarh, and Pench tiger landscapes in Madhya Pradesh and Chhattisgarh. Strong seasonal phenological variations between monsoon flush and dry season.',
    drivers: 'Open-cast mining buffer encroachments, dry-season forest ground fires, and grazing pressure.',
    overpass: 'Landsat-9: Cloud cover 1.0% (Today 09:15 AM IST)'
  },
  'sundarbans': {
    title: 'Sundarbans Mangrove Delta',
    biome: 'Tidal Halophytic Mangrove Estuary',
    threatLevel: 'threat-moderate',
    threatText: 'Vulnerable Zone',
    forestCover: '42.6%',
    ndviVal: '0.74',
    alertsCount: '48 Active',
    afforestation: '+9,450 ha',
    narrative: 'The world’s largest contiguous mangrove ecosystem situated along the Bay of Bengal delta. Serves as a vital coastal bio-shield against severe super-cyclones and high saline storm surges.',
    drivers: 'Salinity gradient intrusion, sea-level rise shoreline erosion, and aquaculture pond conversions.',
    overpass: 'Sentinel-2B: Cloud cover 5.8% (3 days ago)'
  },
  'himalayan': {
    title: 'Himalayan Foothills & Alpine',
    biome: 'Subalpine Coniferous & Temperate Broadleaf',
    threatLevel: 'threat-low',
    threatText: 'Stable / Monitored',
    forestCover: '54.1%',
    ndviVal: '0.71',
    alertsCount: '63 Active',
    afforestation: '+11,300 ha',
    narrative: 'Stretches across Uttarakhand, Himachal Pradesh, and Jammu & Kashmir. Dominated by Oak-Rhododendron and Deodar stands that stabilize critical mountain slopes and Himalayan watersheds.',
    drivers: 'Road widening slope instability, erratic pine-needle seasonal fires, and glacial retreat impact.',
    overpass: 'Sentinel-2A: Cloud cover 2.2% (Today 11:30 AM IST)'
  },
  'eastern-ghats': {
    title: 'Eastern Ghats & Similipal',
    biome: 'Tropical Moist Deciduous & Sal Forests',
    threatLevel: 'threat-moderate',
    threatText: 'Moderate Risk',
    forestCover: '39.8%',
    ndviVal: '0.67',
    alertsCount: '89 Active',
    afforestation: '+8,100 ha',
    narrative: 'Discontinuous range extending from Odisha through Andhra Pradesh. Similipal Biosphere Reserve harbors pristine dense Sal canopy, perennial streams, and vital elephant migration trails.',
    drivers: 'Forest fringe bauxite quarrying, unseasonal forest floor leaf fires, and biomass collection.',
    overpass: 'Sentinel-2B: Cloud cover 4.0% (Yesterday 10:15 AM IST)'
  },
  'andaman': {
    title: 'Andaman & Nicobar Islands',
    biome: 'Island Tropical Wet Evergreen & Coral Buffer',
    threatLevel: 'threat-low',
    threatText: 'High Protection',
    forestCover: '81.7%',
    ndviVal: '0.88',
    alertsCount: '19 Active',
    afforestation: '+3,400 ha',
    narrative: 'Archipelago harboring exceptional endemism and dense tropical virgin canopies bounded by rich marine ecosystems and coral fringe reefs.',
    drivers: 'Coastal tourism development and post-tsunami tidal regime shifts.',
    overpass: 'Sentinel-2A: Cloud cover 7.0% (4 days ago)'
  }
};

function initIndiaMap() {
  const regions = document.querySelectorAll('.map-region, .map-pin');
  const titleEl = document.getElementById('regTitle');
  const biomeEl = document.getElementById('regBiome');
  const threatBadgeEl = document.getElementById('regThreatBadge');
  const coverEl = document.getElementById('regCover');
  const ndviEl = document.getElementById('regNdvi');
  const alertsEl = document.getElementById('regAlerts');
  const afforestEl = document.getElementById('regAfforest');
  const narrativeEl = document.getElementById('regNarrative');
  const driversEl = document.getElementById('regDrivers');
  const overpassEl = document.getElementById('regOverpass');

  function selectRegion(regionKey) {
    const data = REGION_DATA[regionKey];
    if (!data) return;

    // Update active SVG classes
    document.querySelectorAll('.map-region').forEach((el) => {
      el.classList.toggle('active', el.dataset.region === regionKey);
    });

    // Update Detail Card
    titleEl.textContent = data.title;
    biomeEl.textContent = data.biome;

    threatBadgeEl.className = `threat-badge ${data.threatLevel}`;
    threatBadgeEl.textContent = data.threatText;

    coverEl.textContent = data.forestCover;
    ndviEl.textContent = data.ndviVal;
    alertsEl.textContent = data.alertsCount;
    afforestEl.textContent = data.afforestation;

    narrativeEl.textContent = data.narrative;
    driversEl.textContent = data.drivers;
    overpassEl.textContent = data.overpass;
  }

  regions.forEach((el) => {
    el.addEventListener('click', () => {
      const key = el.dataset.region;
      if (key) selectRegion(key);
    });
  });

  const btnInspect = document.getElementById('btnInspectRegionAlerts');
  if (btnInspect) {
    btnInspect.addEventListener('click', () => {
      const alertSection = document.getElementById('alerts');
      if (alertSection) {
        alertSection.scrollIntoView({ behavior: 'smooth' });
      }
    });
  }
}

/* ==========================================================================
   3. Animated "How It Works" Section (Rec #3)
   ========================================================================== */
const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Collect: Multi-Satellite Constellation Ingestion',
    desc: 'Continuously acquires 10-meter multispectral optical and radar data from ESA Sentinel-2 (MSI), NASA/USGS Landsat-9, and ISRO Bhuvan geospatial layers. Automated QA60 cloud and cirrus masking ensures only pristine ground reflectance passes through.',
    pills: ['Sentinel-2 MSI (10m)', 'Landsat-9 OLI', 'ISRO Bhuvan', 'QA60 Cloud Filter'],
    hudSensor: 'SENSOR: Sentinel-2B MSI | BANDS: B02, B03, B04, B08, B11, B12',
    hudTitle: 'Top-of-Atmosphere (TOA) Radiance Calibration',
    hudDesc: 'Atmospheric correction converted to Bottom-of-Atmosphere (BOA) surface reflectance (Level-2A standard).',
    hudFooter: '● Satellite ingest pipeline latency: < 3.2 hours post-overpass'
  },
  {
    step: '02',
    title: 'Read: Multi-Spectral Vegetation Analysis',
    desc: 'Extracts bio-physical vegetation indices across every 10x10m pixel. Computes Normalized Difference Vegetation Index (NDVI), Enhanced Vegetation Index (EVI) to resolve high-biomass canopy saturation, and Normalized Burn Ratio (NBR) to identify ground fires.',
    pills: ['NDVI Calculation', 'EVI (Atmosphere-Resistant)', 'NBR Burn Scars', 'SWIR Moisture Tracking'],
    hudSensor: 'MATH: NDVI = (NIR - Red) / (NIR + Red) | EVI = 2.5 * ((NIR-R)/(NIR+6R-7.5B+1))',
    hudTitle: 'Multi-Temporal Baseline Comparison',
    hudDesc: 'Compares current reflectance against a 3-year rolling median baseline to isolate genuine loss from seasonal deciduous shedding.',
    hudFooter: '● Temporal baseline: 36 cloud-free composites analyzed'
  },
  {
    step: '03',
    title: 'Classify: Deep Learning Semantic Segmentation',
    desc: 'A customized dual-stream U-Net deep learning architecture with temporal self-attention analyzes spatial patterns. The AI classifies forest into Dense Forest, Moderate Forest, Degraded Scrub, Clearings, Water, and Infrastructure.',
    pills: ['U-Net v2 Architecture', 'Spatial-Temporal Attention', 'Canopy Loss Detector', '94.8% F1-Score'],
    hudSensor: 'MODEL: ResNet50-UNet Backbone | WEIGHTS: Indian Biomes FSI Dataset',
    hudTitle: 'Selective Logging & Road Incision Isolation',
    hudDesc: 'Identifies micro-fragmentation as small as 0.1 hectare, distinguishing illegal felling from natural canopy gaps.',
    hudFooter: '● Inference Speed: 42 seconds per 100 km² tile'
  },
  {
    step: '04',
    title: 'Review: Georeferenced Alert & Ground Dispatch',
    desc: 'Generates automated GIS polygons, computes confidence scores, and dispatches real-time alerts to Forest Range Officers (FRO) and local conservation patrol teams via dashboard telemetry and offline field apps.',
    pills: ['GeoJSON Polygons', 'Priority Alert Dispatch', 'FRO Ground Verification', 'Closed-Loop Feedback'],
    hudSensor: 'OUTPUT: GeoPackage / WFS / REST API | INTEGRATION: Forest Dept GIS',
    hudTitle: 'High-Priority Dispatch Telemetry',
    hudDesc: 'Alert includes exact GPS bounding coordinates, percentage canopy drop, estimated timber loss, and satellite proof chips.',
    hudFooter: '● Ground patrol confirmation rate: 92.4%'
  }
];

function initWorkflow() {
  const buttons = document.querySelectorAll('.step-nav-btn');
  const stageEl = document.querySelector('.workflow-stage');
  if (!stageEl || buttons.length === 0) return;

  function renderStep(idx) {
    const data = WORKFLOW_STEPS[idx];
    buttons.forEach((b, i) => b.classList.toggle('active', i === idx));

    const contentHtml = `
      <div class="stage-content">
        <span class="step-num">STAGE ${data.step} — INTERACTIVE PIPELINE</span>
        <h3>${data.title}</h3>
        <p>${data.desc}</p>
        <div class="stage-pills">
          ${data.pills.map(p => `<span class="spec-pill">${p}</span>`).join('')}
        </div>
      </div>
      <div class="stage-visual">
        <div class="stage-visual-hud">
          <span>${data.hudSensor}</span>
          <span>STATUS: ONLINE</span>
        </div>
        <div class="stage-visual-body">
          <div class="stage-visual-title">${data.hudTitle}</div>
          <div class="stage-visual-desc">${data.hudDesc}</div>
        </div>
        <div class="stage-visual-footer">${data.hudFooter}</div>
      </div>
    `;

    stageEl.innerHTML = contentHtml;
  }

  buttons.forEach((btn, index) => {
    btn.addEventListener('click', () => renderStep(index));
  });

  renderStep(0);
}

/* ==========================================================================
   4. NDVI Interactive Calculator (Rec #4)
   ========================================================================== */
function initNdviCalculator() {
  const nirSlider = document.getElementById('nirSlider');
  const redSlider = document.getElementById('redSlider');
  const nirValText = document.getElementById('nirValText');
  const redValText = document.getElementById('redValText');
  const ndviScoreEl = document.getElementById('ndviScore');
  const statusBadgeEl = document.getElementById('ndviStatusBadge');
  const gaugeNeedleEl = document.getElementById('gaugeNeedle');
  const explEl = document.getElementById('ndviExplText');
  const presetBtns = document.querySelectorAll('.preset-btn');

  if (!nirSlider || !redSlider) return;

  function updateNDVI() {
    const nir = parseFloat(nirSlider.value);
    const red = parseFloat(redSlider.value);

    nirValText.textContent = nir.toFixed(2);
    redValText.textContent = red.toFixed(2);

    const sum = nir + red;
    let ndvi = 0;
    if (sum !== 0) {
      ndvi = (nir - red) / sum;
    }

    ndvi = Math.max(-1.0, Math.min(1.0, ndvi));
    const formatted = (ndvi >= 0 ? '+' : '') + ndvi.toFixed(2);
    ndviScoreEl.textContent = formatted;

    const percent = ((ndvi + 1) / 2) * 100;
    gaugeNeedleEl.style.left = `${percent}%`;

    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';

    if (ndvi >= 0.50) {
      statusBadgeEl.style.backgroundColor = isDark ? 'rgba(16, 185, 129, 0.25)' : '#d1fae5';
      statusBadgeEl.style.color = isDark ? '#34d399' : '#065f46';
      statusBadgeEl.innerHTML = '🌿 Healthy / Dense Forest Canopy';
      explEl.innerHTML = '<strong>Strong Vegetation Signature:</strong> High near-infrared reflection from dense cellular mesophyll tissue and low red reflectance due to high chlorophyll absorption. Typical of healthy tropical evergreen or mature deciduous canopy.';
    } else if (ndvi >= 0.20) {
      statusBadgeEl.style.backgroundColor = isDark ? 'rgba(245, 158, 11, 0.25)' : '#fef3c7';
      statusBadgeEl.style.color = isDark ? '#fbbf24' : '#92400e';
      statusBadgeEl.innerHTML = '🌾 Moderate / Sparse Vegetation';
      explEl.innerHTML = '<strong>Moderate Signature:</strong> Moderate chlorophyll absorption indicating grasslands, senescent seasonal crops, open scrub, or canopy suffering from drought stress or thinning.';
    } else if (ndvi >= 0.0) {
      statusBadgeEl.style.backgroundColor = isDark ? 'rgba(239, 68, 68, 0.25)' : '#fee2e2';
      statusBadgeEl.style.color = isDark ? '#f87171' : '#991b1b';
      statusBadgeEl.innerHTML = '🏜️ Low Vegetation / Bare Land';
      explEl.innerHTML = '<strong>Non-Vegetated Signature:</strong> Reflectance across Red and NIR is nearly equivalent. Indicates barren ground, recent clear-cutting, paved roads, or rocky outcrops.';
    } else {
      statusBadgeEl.style.backgroundColor = isDark ? 'rgba(2, 132, 199, 0.25)' : '#e0f2fe';
      statusBadgeEl.style.color = isDark ? '#38bdf8' : '#075985';
      statusBadgeEl.innerHTML = '💧 Water Body / Wetland';
      explEl.innerHTML = '<strong>Negative Signature:</strong> Clear water strongly absorbs near-infrared wavelengths while reflecting slightly more visible light, producing negative values.';
    }
  }

  nirSlider.addEventListener('input', updateNDVI);
  redSlider.addEventListener('input', updateNDVI);

  presetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const nir = btn.dataset.nir;
      const red = btn.dataset.red;
      if (nir && red) {
        nirSlider.value = nir;
        redSlider.value = red;
        updateNDVI();
      }
    });
  });

  updateNDVI();
}

/* ==========================================================================
   5. Live Dashboard Section (Rec #5)
   ========================================================================== */
function initLiveDashboard() {
  const statNumbers = document.querySelectorAll('.stat-number');
  let animated = false;

  function countUp(el) {
    const target = parseFloat(el.dataset.target);
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    const duration = 2000;
    const startTime = performance.now();

    function update(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 4);
      const currentVal = target * ease;

      if (decimals > 0) {
        el.textContent = currentVal.toFixed(decimals);
      } else {
        el.textContent = Math.floor(currentVal).toLocaleString();
      }

      if (progress < 1) {
        requestAnimationFrame(update);
      } else {
        if (decimals > 0) {
          el.textContent = target.toFixed(decimals);
        } else {
          el.textContent = target.toLocaleString();
        }
      }
    }

    requestAnimationFrame(update);
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && !animated) {
          animated = true;
          statNumbers.forEach((el) => countUp(el));
        }
      });
    },
    { threshold: 0.3 }
  );

  const dashboardSection = document.getElementById('dashboard');
  if (dashboardSection) {
    observer.observe(dashboardSection);
  }

  const tickerEl = document.getElementById('telemetryTicker');
  if (tickerEl) {
    const messages = [
      'Sentinel-2B Overpass: Tile 43QDF (Western Ghats) — Radiometric Calibration Complete.',
      'Landsat-9 OLI: Path 144 / Row 048 (Central Highlands) — 0 cloud anomalies detected.',
      'ISRO Bhuvan Sync: Forest Survey of India 2026 ground-truth layer updated.',
      'AI Segmentation Worker #4: Analyzed 240,000 ha in Assam — 3 alert polygons dispatched.',
      'Sentinel-2A MSI: Coastal Zone Tile 45RXP (Sundarbans Delta) — Low tide overpass indexed.'
    ];
    let msgIdx = 0;
    setInterval(() => {
      msgIdx = (msgIdx + 1) % messages.length;
      tickerEl.style.opacity = 0;
      setTimeout(() => {
        tickerEl.textContent = messages[msgIdx];
        tickerEl.style.opacity = 1;
      }, 300);
    }, 4500);
  }
}

/* ==========================================================================
   6. Before and After Forest Slider (Rec #6)
   ========================================================================== */
function initComparisonSlider() {
  const container = document.querySelector('.comparison-container');
  const handle = document.querySelector('.comparison-handle');
  const afterWrap = document.querySelector('.comparison-image-after-wrap');
  const afterImg = document.querySelector('.comparison-image-after');
  const caseButtons = document.querySelectorAll('.case-btn');

  const beforeImg = document.querySelector('.comparison-image-before');
  const badgeBefore = document.querySelector('.badge-before');
  const badgeAfter = document.querySelector('.badge-after');
  const statCanopyLoss = document.getElementById('statCanopyLoss');
  const statNdviDrop = document.getElementById('statNdviDrop');
  const statSensorType = document.getElementById('statSensorType');

  if (!container || !handle || !afterWrap) return;

  let isDragging = false;

  function updateSlider(clientX) {
    const rect = container.getBoundingClientRect();
    let offsetX = clientX - rect.left;
    if (offsetX < 0) offsetX = 0;
    if (offsetX > rect.width) offsetX = rect.width;

    const percentage = (offsetX / rect.width) * 100;
    handle.style.left = `${percentage}%`;
    afterWrap.style.width = `${percentage}%`;
  }

  function syncWidth() {
    if (afterImg) {
      afterImg.style.width = `${container.offsetWidth}px`;
    }
  }

  window.addEventListener('resize', syncWidth);
  syncWidth();

  handle.addEventListener('mousedown', (e) => {
    isDragging = true;
    e.preventDefault();
  });

  window.addEventListener('mouseup', () => {
    isDragging = false;
  });

  window.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    updateSlider(e.clientX);
  });

  handle.addEventListener('touchstart', (e) => {
    isDragging = true;
  });

  window.addEventListener('touchend', () => {
    isDragging = false;
  });

  window.addEventListener('touchmove', (e) => {
    if (!isDragging || !e.touches[0]) return;
    updateSlider(e.touches[0].clientX);
  });

  const CASES = {
    deforest: {
      beforeBg: "url('assets/western_before.jpg') center/cover no-repeat",
      afterBg: "url('assets/western_after.jpg') center/cover no-repeat",
      badgeBefore: 'Jan 2024: Pristine Dense Canopy',
      badgeAfter: 'Mar 2026: Encroachment & Loss',
      badgeClass: 'badge-after',
      canopyLoss: '-42.8% Loss',
      ndviDrop: '0.84 → 0.41',
      sensor: 'Sentinel-2 MSI (10m)'
    },
    afforest: {
      beforeBg: "url('assets/sundarbans_before.jpg') center/cover no-repeat",
      afterBg: "url('assets/sundarbans_after.jpg') center/cover no-repeat",
      badgeBefore: 'Oct 2022: Degraded Mudflat',
      badgeAfter: 'Feb 2026: Restored Mangroves',
      badgeClass: 'badge-restored',
      canopyLoss: '+56.4% Net Gain',
      ndviDrop: '0.14 → 0.62',
      sensor: 'Landsat-9 & Sentinel-2'
    }
  };

  caseButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const caseKey = btn.dataset.case;
      const data = CASES[caseKey];
      if (!data) return;

      caseButtons.forEach((b) => b.classList.toggle('active', b === btn));

      beforeImg.style.background = data.beforeBg;
      afterImg.style.background = data.afterBg;
      badgeBefore.textContent = data.badgeBefore;
      badgeAfter.textContent = data.badgeAfter;
      badgeAfter.className = `comparison-badge ${data.badgeClass}`;

      statCanopyLoss.textContent = data.canopyLoss;
      statNdviDrop.textContent = data.ndviDrop;
      statSensorType.textContent = data.sensor;
    });
  });
}

/* ==========================================================================
   7. AI Alert Demo & Simulation (Rec #7)
   ========================================================================== */
const INITIAL_ALERTS = [
  {
    id: 'FW-IND-2026-0894',
    location: 'Western Ghats (Kudremukh Buffer, KA)',
    coords: '13.2162° N, 75.2541° E',
    time: 'Today, 08:35 AM IST',
    drop: '-43.2%',
    severity: 'severity-critical',
    severityClass: 'text-danger',
    confidence: '96.4%',
    area: '14.8 hectares',
    cause: 'Linear road incision & unauthorized canopy timber felling',
    bands: 'SWIR-1 / Red-Edge B05 Anomaly',
    status: 'High Priority FRO Dispatch'
  },
  {
    id: 'FW-IND-2026-0893',
    location: 'Similipal Biosphere Reserve (Odisha)',
    coords: '21.8654° N, 86.3812° E',
    time: 'Yesterday, 04:12 PM IST',
    drop: '-31.7%',
    severity: 'severity-critical',
    severityClass: 'text-danger',
    confidence: '92.1%',
    area: '8.4 hectares',
    cause: 'Canopy thinning along fringe stream catchment',
    bands: 'NDVI drop from 0.79 to 0.47',
    status: 'Dispatched to Divisional Forest Officer'
  },
  {
    id: 'FW-IND-2026-0892',
    location: 'Kaziranga Peripheral Buffer (Assam)',
    coords: '26.6542° N, 93.3512° E',
    time: '2 days ago',
    drop: '-22.5%',
    severity: 'severity-warning',
    severityClass: 'text-warning',
    confidence: '88.7%',
    area: '5.2 hectares',
    cause: 'Wetland marsh clearing & temporary silt deposition',
    bands: 'NDWI & NDVI combined index',
    status: 'Pending Field Verification'
  },
  {
    id: 'FW-IND-2026-0891',
    location: 'Aravalli Biodiversity Belt (Haryana)',
    coords: '28.3241° N, 77.0125° E',
    time: '3 days ago',
    drop: '+28.4% (Gain)',
    severity: 'severity-positive',
    severityClass: 'text-success',
    confidence: '95.2%',
    area: '26.0 hectares',
    cause: 'CAMPA compensatory native plantation sapling survival',
    bands: 'NIR B08 Significant Absorption Rise',
    status: 'Verified Afforestation Success'
  }
];

function initAlertDemo() {
  const alertsListEl = document.getElementById('alertsList');
  const btnSimulate = document.getElementById('btnSimulateOverpass');
  const filterBtns = document.querySelectorAll('.alert-filter-btn');

  const modalOverlay = document.getElementById('analysisModal');
  const modalCloseBtn = document.getElementById('modalCloseBtn');
  const modalCloseSecondary = document.getElementById('modalCloseSecondary');
  const modalAlertId = document.getElementById('modalAlertId');
  const modalLocation = document.getElementById('modalLocation');
  const modalCoords = document.getElementById('modalCoords');
  const modalArea = document.getElementById('modalArea');
  const modalConfidence = document.getElementById('modalConfidence');
  const modalCause = document.getElementById('modalCause');
  const modalBands = document.getElementById('modalBands');
  const modalStatus = document.getElementById('modalStatus');

  let currentAlerts = [...INITIAL_ALERTS];
  let activeFilter = 'all';

  function renderAlerts() {
    if (!alertsListEl) return;

    let filtered = currentAlerts;
    if (activeFilter === 'critical') {
      filtered = currentAlerts.filter(a => a.severity === 'severity-critical');
    } else if (activeFilter === 'warning') {
      filtered = currentAlerts.filter(a => a.severity === 'severity-warning');
    } else if (activeFilter === 'positive') {
      filtered = currentAlerts.filter(a => a.severity === 'severity-positive');
    }

    alertsListEl.innerHTML = filtered
      .map(
        (a) => `
      <div class="alert-item ${a.isNew ? 'newly-detected' : ''}" data-id="${a.id}">
        <div class="alert-severity-indicator ${a.severity}"></div>
        <div class="alert-meta">
          <span class="alert-id">${a.id}</span>
          <div class="alert-location">${a.location}</div>
          <span class="alert-time">${a.time}</span>
        </div>
        <div class="alert-stat-block">
          <span class="alert-stat-title">Canopy Change</span>
          <span class="alert-stat-num ${a.severityClass}">${a.drop}</span>
        </div>
        <div class="alert-stat-block">
          <span class="alert-stat-title">AI Confidence</span>
          <span class="alert-stat-num">${a.confidence}</span>
        </div>
        <div>
          <button class="btn-view-analysis" data-id="${a.id}">
            View Analysis →
          </button>
        </div>
      </div>
    `
      )
      .join('');

    document.querySelectorAll('.btn-view-analysis').forEach((btn) => {
      btn.addEventListener('click', () => {
        const alertId = btn.dataset.id;
        const alertData = currentAlerts.find(a => a.id === alertId);
        if (alertData) openAnalysisModal(alertData);
      });
    });
  }

  function openAnalysisModal(data) {
    if (!modalOverlay) return;
    modalAlertId.textContent = data.id;
    modalLocation.textContent = data.location;
    modalCoords.textContent = data.coords;
    modalArea.textContent = data.area;
    modalConfidence.textContent = data.confidence;
    modalCause.textContent = data.cause;
    modalBands.textContent = data.bands;
    modalStatus.textContent = data.status;

    modalOverlay.classList.add('active');
  }

  function closeModal() {
    if (modalOverlay) {
      modalOverlay.classList.remove('active');
    }
  }

  if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeModal);
  if (modalCloseSecondary) modalCloseSecondary.addEventListener('click', closeModal);
  if (modalOverlay) {
    modalOverlay.addEventListener('click', (e) => {
      if (e.target === modalOverlay) closeModal();
    });
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      activeFilter = btn.dataset.filter;
      renderAlerts();
    });
  });

  if (btnSimulate) {
    btnSimulate.addEventListener('click', () => {
      btnSimulate.disabled = true;
      btnSimulate.innerHTML = '🛰️ Scanning Sentinel-2 Overpass...';

      setTimeout(() => {
        const randomNum = Math.floor(1000 + Math.random() * 9000);
        const newAlert = {
          id: `FW-IND-2026-${randomNum}`,
          location: 'Bhadra Wildlife Sanctuary (Karnataka)',
          coords: '13.6842° N, 75.6210° E',
          time: 'Just now (Live Overpass)',
          drop: '-38.6%',
          severity: 'severity-critical',
          severityClass: 'text-danger',
          confidence: '95.8%',
          area: '11.2 hectares',
          cause: 'Sudden canopy gap isolated by U-Net multispectral model',
          bands: 'B08 NIR drop & B11 SWIR reflectance spike',
          status: 'Automated Dispatch Triggered',
          isNew: true
        };

        currentAlerts.unshift(newAlert);
        renderAlerts();

        btnSimulate.disabled = false;
        btnSimulate.innerHTML = '✨ New Alert Isolated! Simulate Another';

        setTimeout(() => {
          btnSimulate.innerHTML = '🛰️ Simulate Satellite Overpass';
        }, 3500);
      }, 1500);
    });
  }

  renderAlerts();
}