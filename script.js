/**
 * Personal Website Javascript - Laeticia Bodmer
 * Implements Biophysics Canvas, pyProBound Toy Sandbox, and Theme Toggle.
 */

document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initBiophysicsCanvas();
    initSandbox();
    initScrollReveal();
});

/* ==========================================================================
   1. Theme Management (Light / Dark Mode)
   ========================================================================== */
function initTheme() {
    const toggleBtn = document.getElementById('theme-toggle');
    const themeIcon = document.getElementById('theme-icon');
    const themeText = document.getElementById('theme-text');
    
    // Check saved theme or system preference
    const savedTheme = localStorage.getItem('theme');
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const initialTheme = savedTheme || (systemPrefersDark ? 'dark' : 'light');
    
    setTheme(initialTheme);
    
    toggleBtn.addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        setTheme(newTheme);
    });
    
    function setTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
        
        if (theme === 'dark') {
            themeIcon.textContent = '○';
            themeIcon.style.color = 'var(--accent)';
            themeText.textContent = 'Light';
        } else {
            themeIcon.textContent = '●';
            themeIcon.style.color = 'var(--text-primary)';
            themeText.textContent = 'Dark';
        }
    }
}

/* ==========================================================================
   2. Biophysics Helical Canvas Simulation
   ========================================================================== */
function initBiophysicsCanvas() {
    const container = document.getElementById('hero-canvas-container');
    const canvas = document.getElementById('biophysics-canvas');
    if (!canvas || !container) return;
    
    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    
    // Resize handler
    function resize() {
        width = container.clientWidth;
        height = container.clientHeight;
        canvas.width = width * window.devicePixelRatio;
        canvas.height = height * window.devicePixelRatio;
        ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    }
    
    window.addEventListener('resize', resize);
    resize();
    
    // Simulation variables
    const particles = [];
    const particleCount = 22;
    
    // DNA Strand representation (horizontal line at center height)
    const dnaY = height / 2;
    const dnaBindingSites = [
        { x: 0.2, bound: null, cooldown: 0 },
        { x: 0.5, bound: null, cooldown: 0 },
        { x: 0.8, bound: null, cooldown: 0 }
    ];
    
    // Initialize protein particles
    for (let i = 0; i < particleCount; i++) {
        particles.push({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.8,
            vy: (Math.random() - 0.5) * 0.8,
            radius: 6 + Math.random() * 4,
            isBound: false,
            color: Math.random() > 0.4 ? 'var(--accent)' : 'var(--text-muted)',
            bindDuration: 0
        });
    }
    
    // Animation loop
    function animate() {
        // Clear canvas
        ctx.clearRect(0, 0, width, height);
        
        // Colors dynamically read from CSS variables
        const computedStyles = getComputedStyle(document.documentElement);
        const gridColor = computedStyles.getPropertyValue('--grid-line').trim();
        const textMutedColor = computedStyles.getPropertyValue('--text-muted').trim();
        const accentColor = computedStyles.getPropertyValue('--accent').trim();
        const lineAccent = accentColor + '40'; // Semi-transparent accent
        
        
        // 1. Draw Background grid watermark (Swiss Grid style)
        ctx.strokeStyle = gridColor;
        ctx.lineWidth = 1;
        for (let x = 0; x < width; x += 40) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, height);
            ctx.stroke();
        }
        for (let y = 0; y < height; y += 40) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(width, y);
            ctx.stroke();
        }
        
        // 2. Draw DNA double helix representation
        const t = Date.now() * 0.002;
        ctx.lineWidth = 1.5;
        
        // DNA Strand 1 (Sine wave)
        ctx.strokeStyle = lineAccent;
        ctx.beginPath();
        for (let x = 0; x < width; x += 5) {
            const y = height / 2 + Math.sin(x * 0.015 + t) * 25;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.stroke();
        
        // DNA Strand 2 (Cosine wave / opposite phase)
        ctx.strokeStyle = textMutedColor + '40'; // Low opacity
        ctx.beginPath();
        for (let x = 0; x < width; x += 5) {
            const y = height / 2 - Math.sin(x * 0.015 + t) * 25;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.stroke();
        
        // Connect strands with vertical bonds (like ladder steps)
        ctx.strokeStyle = gridColor;
        ctx.lineWidth = 1;
        for (let x = 15; x < width; x += 20) {
            const y1 = height / 2 + Math.sin(x * 0.015 + t) * 25;
            const y2 = height / 2 - Math.sin(x * 0.015 + t) * 25;
            ctx.beginPath();
            ctx.moveTo(x, y1);
            ctx.lineTo(x, y2);
            ctx.stroke();
        }
        
        // 3. Draw binding site landmarks
        dnaBindingSites.forEach(site => {
            const screenX = site.x * width;
            const screenY = height / 2 + Math.sin(screenX * 0.015 + t) * 25;
            
            // Draw a subtle target bracket/ring at the binding site
            ctx.strokeStyle = accentColor + '60';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(screenX, screenY, 14, 0, Math.PI * 2);
            ctx.stroke();
            
            // Cooldown ticks
            if (site.cooldown > 0) site.cooldown--;
        });
        
        // 4. Update and draw protein particles
        particles.forEach(p => {
            if (p.isBound) {
                // Keep locked to the binding site, with a tiny vibration
                p.bindDuration--;
                if (p.bindDuration <= 0) {
                    // Release particle
                    p.isBound = false;
                    p.vx = (Math.random() - 0.5) * 0.8;
                    p.vy = (Math.random() - 0.5) * 0.8;
                    // Reset site references
                    dnaBindingSites.forEach(site => {
                        if (site.bound === p) {
                            site.bound = null;
                            site.cooldown = 180; // 3 seconds cooldown
                        }
                    });
                } else {
                    // Vibrate around bound site
                    dnaBindingSites.forEach(site => {
                        if (site.bound === p) {
                            const screenX = site.x * width;
                            const screenY = height / 2 + Math.sin(screenX * 0.015 + t) * 25;
                            p.x = screenX + (Math.random() - 0.5) * 1.5;
                            p.y = screenY + (Math.random() - 0.5) * 1.5;
                        }
                    });
                }
            } else {
                // Free Brownian-like motion
                p.x += p.vx;
                p.y += p.vy;
                
                // Bounce off walls
                if (p.x < 0 || p.x > width) p.vx *= -1;
                if (p.y < 0 || p.y > height) p.vy *= -1;
                
                // Add minor random acceleration (Brownian motion)
                p.vx += (Math.random() - 0.5) * 0.05;
                p.vy += (Math.random() - 0.5) * 0.05;
                
                // Speed limit
                const speed = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
                if (speed > 1.2) {
                    p.vx = (p.vx / speed) * 1.2;
                    p.vy = (p.vy / speed) * 1.2;
                }
                
                // Check if close to an empty, active binding site
                dnaBindingSites.forEach(site => {
                    if (!site.bound && site.cooldown <= 0) {
                        const screenX = site.x * width;
                        const screenY = height / 2 + Math.sin(screenX * 0.015 + t) * 25;
                        const dx = p.x - screenX;
                        const dy = p.y - screenY;
                        const dist = Math.sqrt(dx * dx + dy * dy);
                        
                        // Attraction zone (within 35px)
                        if (dist < 35) {
                            p.vx += (screenX - p.x) * 0.08;
                            p.vy += (screenY - p.y) * 0.08;
                        }
                        
                        // Binding capture (within 8px)
                        if (dist < 8) {
                            p.isBound = true;
                            p.x = screenX;
                            p.y = screenY;
                            p.vx = 0;
                            p.vy = 0;
                            site.bound = p;
                            // Orange particles bind longer (simulating higher affinity)
                            p.bindDuration = p.color === 'var(--accent)' 
                                ? 150 + Math.random() * 100  // High affinity binding
                                : 50 + Math.random() * 50;   // Low affinity binding
                        }
                    }
                });
            }
            
            // Draw particle
            ctx.fillStyle = p.color === 'var(--accent)' ? accentColor : textMutedColor;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
            ctx.fill();
            
            // Draw a binding affinity ring if red and free
            if (p.color === 'var(--accent)' && !p.isBound) {
                ctx.strokeStyle = accentColor + '40';
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.radius + 4, 0, Math.PI * 2);
                ctx.stroke();
            }
        });
        
        requestAnimationFrame(animate);
    }
    
    animate();
}

/* ==========================================================================
   3. pyProBound Toy Binding Sandbox Model
   ========================================================================== */
function initSandbox() {
    const seqInput = document.getElementById('dna-seq-input');
    const randomBtn = document.getElementById('btn-random-seq');
    const muSlider = document.getElementById('slider-mu');
    const muDisplay = document.getElementById('slider-mu-val');
    const probDisplay = document.getElementById('binding-prob-val');
    const visualizer = document.getElementById('affinity-visualizer');
    
    if (!seqInput || !muSlider || !probDisplay || !visualizer) return;
    
    // Consensus Motif: GATAAG
    const consensus = ['G', 'A', 'T', 'A', 'A', 'G'];
    
    // Binding Energy Mismatch Penalties (in units of kBT)
    // Keys represent: position_nucleotide -> mismatch energy penalty
    const energyMatrix = {
        0: { G: 0.0, A: 1.5, C: 2.2, T: 2.5 },
        1: { A: 0.0, G: 1.2, C: 1.8, T: 1.8 },
        2: { T: 0.0, C: 1.5, G: 2.0, A: 2.0 },
        3: { A: 0.0, G: 1.5, T: 1.5, C: 1.8 },
        4: { A: 0.0, T: 1.2, G: 1.8, C: 2.0 },
        5: { G: 0.0, A: 1.5, C: 2.2, T: 2.5 }
    };
    
    // Sanitize user sequence input
    seqInput.addEventListener('input', (e) => {
        // Allow only A, C, G, T characters
        let value = e.target.value.toUpperCase().replace(/[^ACGT]/g, '');
        e.target.value = value;
        calculateThermodynamics();
    });
    
    // Random sequence generator
    randomBtn.addEventListener('click', () => {
        const bases = ['A', 'C', 'G', 'T'];
        let randSeq = '';
        // 70% chance to create a high-affinity sequence (closer to GATAAG)
        if (Math.random() < 0.6) {
            for (let i = 0; i < 6; i++) {
                randSeq += Math.random() < 0.7 ? consensus[i] : bases[Math.floor(Math.random() * 4)];
            }
        } else {
            for (let i = 0; i < 6; i++) {
                randSeq += bases[Math.floor(Math.random() * 4)];
            }
        }
        seqInput.value = randSeq;
        calculateThermodynamics();
    });
    
    // Slider listener
    muSlider.addEventListener('input', (e) => {
        const val = parseFloat(e.target.value);
        muDisplay.textContent = `${val >= 0 ? '+' : ''}${val.toFixed(1)} kBT`;
        calculateThermodynamics();
    });
    
    // Main biophysical calculator
    function calculateThermodynamics() {
        const seq = seqInput.value.toUpperCase();
        const mu = parseFloat(muSlider.value);
        
        // Pad sequence to length 6 if shorter
        const seqPadded = seq.padEnd(6, 'N');
        
        let totalDeltaG = 0;
        const penalties = [];
        
        for (let i = 0; i < 6; i++) {
            const letter = seqPadded[i];
            let penalty = 2.5; // Default penalty for empty/N letters
            
            if (energyMatrix[i] && energyMatrix[i][letter] !== undefined) {
                penalty = energyMatrix[i][letter];
            }
            
            totalDeltaG += penalty;
            penalties.push({ letter: letter === 'N' ? '-' : letter, penalty: penalty });
        }
        
        // Statistical Mechanics Partition Function:
        // P(bound) = 1 / (1 + exp(DeltaG - mu))
        const exponent = totalDeltaG - mu;
        const bindingProbability = 1 / (1 + Math.exp(exponent));
        
        // Render percentage
        const percentString = (bindingProbability * 100).toFixed(2) + '%';
        probDisplay.textContent = percentString;
        
        // Color coding result text based on binding strength
        if (bindingProbability > 0.75) {
            probDisplay.style.color = 'var(--accent)';
        } else if (bindingProbability > 0.25) {
            probDisplay.style.color = 'var(--text-primary)';
        } else {
            probDisplay.style.color = 'var(--text-muted)';
        }
        
        // Render Visualizer Bars
        visualizer.innerHTML = '';
        penalties.forEach((item, index) => {
            const wrapper = document.createElement('div');
            wrapper.className = 'nucleotide-bar-wrapper';
            
            const letterSpan = document.createElement('span');
            letterSpan.className = 'nucleotide-letter';
            letterSpan.textContent = item.letter;
            
            const bar = document.createElement('div');
            bar.className = 'nucleotide-bar';
            
            const fill = document.createElement('div');
            fill.className = 'nucleotide-fill';
            
            // Map penalty to heights: 0 penalty is 100% height (max binding), 2.5 penalty is 10% height (weak)
            const bindingStrengthPercent = Math.max(10, Math.round(((3.0 - item.penalty) / 3.0) * 100));
            fill.style.height = `${bindingStrengthPercent}%`;
            
            // Highlight matching letters in orange
            if (item.letter === consensus[index]) {
                fill.classList.add('strong-bind');
                letterSpan.style.color = 'var(--accent)';
            } else {
                letterSpan.style.color = 'var(--text-secondary)';
            }
            
            bar.appendChild(fill);
            wrapper.appendChild(bar);
            wrapper.appendChild(letterSpan);
            visualizer.appendChild(wrapper);
        });
    }
    
    // Initial calculation
    calculateThermodynamics();
}

/* ==========================================================================
   4. Scroll Reveal Animations (Intersection Observer)
   ========================================================================== */
function initScrollReveal() {
    const reveals = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('active');
                    observer.unobserve(entry.target); // Trigger once
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        });
        
        reveals.forEach(el => observer.observe(el));
    } else {
        // Fallback for older browsers
        reveals.forEach(el => el.classList.add('active'));
    }
}
