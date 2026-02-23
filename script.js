// Register the ScrollTrigger plugin with GSAP
gsap.registerPlugin(ScrollTrigger);

// --- Spotlight Mouse Tracker ---
const hero = document.querySelector('.hero-parallax');
if (hero) {
    hero.addEventListener('mousemove', (e) => {
        const rect = hero.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        hero.style.setProperty('--cursor-x', `${x}px`);
        hero.style.setProperty('--cursor-y', `${y}px`);
    });
}

// --- Massive Text Hero Parallax Animation ---
gsap.to(".massive-text, .massive-text-bg", {
    scrollTrigger: {
        trigger: ".hero-parallax",
        start: "top top", // Start animating when the top of the hero hits the top of the screen
        end: "bottom top", // End animating when the bottom of the hero hits the top of the screen
        scrub: true // Tie the animation directly to the scrollbar
    },
    opacity: 0,   // Fade out as you scroll down
    scale: 1.5,   // Scale up to feel like you are zooming "into" the text
    y: 100,       // Move down slightly for added parallax depth
    ease: "none"
});

// Grab all the sections we want to snap to
let panels = gsap.utils.toArray(".panel");

// 1. Create the Snap behavior on the entire window/container
ScrollTrigger.create({
    id: "snap-trigger", // Assign an ID so the auto-scroller can reference its exact boundaries
    trigger: ".container",
    start: "top top",
    end: "bottom bottom",
    // We snap whenever scrolling stops. The snap configuration calculates exactly where to stop.
    snap: {
        snapTo: 1 / panels.length, // There are 10 viewport sections, so 9 exact scroll steps
        duration: { min: 0.3, max: 0.8 }, // How quickly the snap happens
        delay: 0.1, // Wait 0.1s after scroll stops before snapping
        ease: "power2.inOut" // Smooth easing curve
    }
});

// 2. Add entrance animations for the text in each panel
panels.forEach((panel, i) => {
    // Select the glass card inside this specific panel
    const glassCard = panel.querySelector(".glass-card");

    if (glassCard) {
        gsap.from(glassCard, {
            scrollTrigger: {
                trigger: panel,
                start: "top center", // Animation starts when top of panel hits center of viewport
                toggleActions: "play reverse play reverse" // re-trigger animations when scrolling back up
            },
            y: 80,               // Slide up from 80px below
            opacity: 0,          // Fade in
            duration: 1.2,       // 1.2 seconds long
            ease: "expo.out"     // Premium fast-start, slow-end easing
        });
    }
});

// --- Search Command Palette Logic ---
const commandPaletteBtn = document.querySelector('.command-palette');
const searchOverlay = document.getElementById('searchOverlay');
const searchInput = document.getElementById('searchInput');

// Open modal function
function openSearch() {
    searchOverlay.classList.add('active');
    searchInput.focus();
    document.body.style.overflow = 'hidden'; // Prevent scrolling while open
}

// Close modal function
function closeSearch() {
    searchOverlay.classList.remove('active');
    document.body.style.overflow = ''; // Restore scrolling
}

// Click to open
commandPaletteBtn.addEventListener('click', openSearch);

// Close on clicking outside the modal
searchOverlay.addEventListener('click', (e) => {
    if (e.target === searchOverlay) {
        closeSearch();
    }
});

// Keyboard shortcuts (Cmd/Ctrl + K to open, Escape to close)
document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        openSearch();
    }
    if (e.key === 'Escape' && searchOverlay.classList.contains('active')) {
        closeSearch();
    }
});

// --- Premium Custom Cursor Logic ---
const cursorDot = document.querySelector('[data-cursor-dot]');
const cursorOutline = document.querySelector('[data-cursor-outline]');

window.addEventListener('mousemove', function (e) {
    const posX = e.clientX;
    const posY = e.clientY;

    // Dot follows instantly
    cursorDot.style.left = `${posX}px`;
    cursorDot.style.top = `${posY}px`;

    // Outline follows with a slight delay using GSAP for a fluid premium feel
    gsap.to(cursorOutline, {
        x: posX,
        y: posY,
        duration: 0.15,
        ease: "power2.out"
    });
});

// Cursor Hover Effects (Grow on interactive elements)
const interactables = document.querySelectorAll('a, button, .search-item, .command-palette');
interactables.forEach(el => {
    el.addEventListener('mouseenter', () => {
        cursorOutline.style.width = '60px';
        cursorOutline.style.height = '60px';
        cursorOutline.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
    });
    el.addEventListener('mouseleave', () => {
        cursorOutline.style.width = '40px';
        cursorOutline.style.height = '40px';
        cursorOutline.style.backgroundColor = 'rgba(255, 255, 255, 0.05)';
    });
});

// --- Smart Auto-Scroll Timer (Every 3 Seconds) ---
let autoScrollTimer;
const AUTO_SCROLL_DELAY = 3000; // 3 seconds

function startAutoScroll() {
    clearTimeout(autoScrollTimer);

    // Don't auto-scroll if the search menu is open
    if (searchOverlay.classList.contains('active')) return;

    autoScrollTimer = setTimeout(() => {
        // Use GSAP's snap logic to find the exact next panel to avoid stopping halfway
        const st = ScrollTrigger.getById("snap-trigger"); // We will add an ID to the ScrollTrigger
        if (st) {
            const currentProgress = st.progress;
            // The step size for each panel
            const snapStep = 1 / panels.length;

            // Calculate the current step to avoid float drift
            const currentStep = Math.round(currentProgress / snapStep);

            // Calculate the next snap point
            let nextProgress = (currentStep + 1) * snapStep;

            // If we've reached the bottom, loop back to the top
            if (currentStep >= panels.length || nextProgress > 1.01) {
                nextProgress = 0;
            }

            // Convert progress back to EXACT pixel scroll position based on GSAP's engine
            const targetY = st.start + (st.end - st.start) * nextProgress;

            window.scrollTo({
                top: targetY,
                behavior: 'smooth'
            });
        }
    }, AUTO_SCROLL_DELAY);
}

// Reset the timer whenever the user naturally scrolls, clicks, or moves the mouse aggressively
window.addEventListener('scroll', startAutoScroll);
window.addEventListener('mousedown', startAutoScroll);
window.addEventListener('keydown', startAutoScroll);

// Start the timer initially
startAutoScroll();
