/**
 * Portfolio Landing Page Navigation Script
 * 
 * This script handles the slide navigation, GSAP animations, and interactive elements
 * for a one-page portfolio landing page with 8 sections that behave like presentation slides.
 * 
 * Features:
 * - Smooth slide transitions using GSAP
 * - Navigation buttons (Next/Previous)
 * - Slide indicators with click functionality
 * - Keyboard navigation (arrow keys)
 * - Touch/swipe navigation for mobile
 * - Section-specific animations
 * - Responsive behavior
 */

// ==========================================================================
// Global Variables and Configuration
// ==========================================================================

let currentSlide = 0;
const totalSlides = 8;
let isAnimating = false;
let touchStartX = 0;
let touchEndX = 0;

// GSAP timeline for smooth animations
const tl = gsap.timeline();

// DOM Elements
const slides = document.querySelectorAll('.slide');
const nextBtn = document.getElementById('nextBtn');
const prevBtn = document.getElementById('prevBtn');
const indicators = document.querySelectorAll('.indicator');

// ==========================================================================
// Initialization
// ==========================================================================

document.addEventListener('DOMContentLoaded', function() {
    initializeSlideshow();
    setupEventListeners();
    setupKeyboardNavigation();
    setupTouchNavigation();
    animateCurrentSlide();
    updateNavigation();
});

/**
 * Initialize the slideshow by setting up GSAP and initial slide states
 */
function initializeSlideshow() {
    // Register GSAP plugins if available
    if (typeof gsap !== 'undefined') {
        // Set initial states for all slides except the first one
        slides.forEach((slide, index) => {
            if (index !== currentSlide) {
                gsap.set(slide, {
                    opacity: 0,
                    x: '100%'
                });
            } else {
                gsap.set(slide, {
                    opacity: 1,
                    x: '0%'
                });
            }
        });
        
        // Set initial animation states for slide content
        initializeAnimationElements();
    }
    
    console.log('Slideshow initialized successfully');
}

/**
 * Set up initial states for animation elements within slides
 */
function initializeAnimationElements() {
    slides.forEach(slide => {
        const fadeElements = slide.querySelectorAll('.fade-in, h1, h2, h3, p, .cta-button');
        const slideLeftElements = slide.querySelectorAll('.slide-in-left, .about-text, .contact-info');
        const slideRightElements = slide.querySelectorAll('.slide-in-right, .about-image, .contact-form');
        const scaleElements = slide.querySelectorAll('.scale-in, .feature-card, .service-item, .pricing-card');
        
        // Set initial states
        gsap.set(fadeElements, { opacity: 0, y: 30 });
        gsap.set(slideLeftElements, { opacity: 0, x: -50 });
        gsap.set(slideRightElements, { opacity: 0, x: 50 });
        gsap.set(scaleElements, { opacity: 0, scale: 0.8 });
    });
}

// ==========================================================================
// Event Listeners Setup
// ==========================================================================

/**
 * Set up all event listeners for navigation
 */
function setupEventListeners() {
    // Navigation buttons
    nextBtn.addEventListener('click', () => {
        if (!isAnimating && currentSlide < totalSlides - 1) {
            navigateToSlide(currentSlide + 1);
        }
    });
    
    prevBtn.addEventListener('click', () => {
        if (!isAnimating && currentSlide > 0) {
            navigateToSlide(currentSlide - 1);
        }
    });
    
    // Slide indicators
    indicators.forEach((indicator, index) => {
        indicator.addEventListener('click', () => {
            if (!isAnimating && index !== currentSlide) {
                navigateToSlide(index);
            }
        });
    });
    
    // Form submission (prevent default and show success message)
    const contactForm = document.querySelector('.contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', handleFormSubmission);
    }
    
    // Testimonial rotation (auto-rotate every 5 seconds when on testimonials slide)
    setInterval(rotateTestimonials, 5000);
    
    console.log('Event listeners set up successfully');
}

/**
 * Set up keyboard navigation (arrow keys and ESC)
 */
function setupKeyboardNavigation() {
    document.addEventListener('keydown', (e) => {
        if (isAnimating) return;
        
        switch(e.key) {
            case 'ArrowRight':
            case ' ': // Spacebar
                e.preventDefault();
                if (currentSlide < totalSlides - 1) {
                    navigateToSlide(currentSlide + 1);
                }
                break;
                
            case 'ArrowLeft':
                e.preventDefault();
                if (currentSlide > 0) {
                    navigateToSlide(currentSlide - 1);
                }
                break;
                
            case 'Home':
                e.preventDefault();
                navigateToSlide(0);
                break;
                
            case 'End':
                e.preventDefault();
                navigateToSlide(totalSlides - 1);
                break;
                
            case 'Escape':
                // Could be used to show/hide a menu or return to home
                break;
        }
    });
    
    console.log('Keyboard navigation set up successfully');
}

/**
 * Set up touch/swipe navigation for mobile devices
 */
function setupTouchNavigation() {
    const slideContainer = document.querySelector('.slide-container');
    
    slideContainer.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });
    
    slideContainer.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        handleSwipe();
    }, { passive: true });
    
    console.log('Touch navigation set up successfully');
}

/**
 * Handle swipe gestures
 */
function handleSwipe() {
    const swipeThreshold = 50; // Minimum distance for a swipe
    const swipeDistance = touchEndX - touchStartX;
    
    if (Math.abs(swipeDistance) > swipeThreshold && !isAnimating) {
        if (swipeDistance > 0 && currentSlide > 0) {
            // Swipe right - go to previous slide
            navigateToSlide(currentSlide - 1);
        } else if (swipeDistance < 0 && currentSlide < totalSlides - 1) {
            // Swipe left - go to next slide
            navigateToSlide(currentSlide + 1);
        }
    }
}

// ==========================================================================
// Navigation Functions
// ==========================================================================

/**
 * Navigate to a specific slide with smooth animation
 * @param {number} slideIndex - The index of the slide to navigate to
 */
function navigateToSlide(slideIndex) {
    if (isAnimating || slideIndex === currentSlide || slideIndex < 0 || slideIndex >= totalSlides) {
        return;
    }
    
    isAnimating = true;
    const previousSlide = currentSlide;
    currentSlide = slideIndex;
    
    // Animate slide transition
    animateSlideTransition(previousSlide, currentSlide)
        .then(() => {
            updateNavigation();
            animateCurrentSlide();
            isAnimating = false;
        });
    
    console.log(`Navigated from slide ${previousSlide} to slide ${currentSlide}`);
}

/**
 * Animate the transition between slides using GSAP
 * @param {number} fromSlide - Index of the slide to transition from
 * @param {number} toSlide - Index of the slide to transition to
 * @returns {Promise} - Promise that resolves when animation is complete
 */
function animateSlideTransition(fromSlide, toSlide) {
    return new Promise((resolve) => {
        const currentSlideEl = slides[fromSlide];
        const nextSlideEl = slides[toSlide];
        const direction = toSlide > fromSlide ? 1 : -1;
        
        // Create timeline for transition
        const transitionTl = gsap.timeline({
            onComplete: resolve
        });
        
        // Set initial position for incoming slide
        gsap.set(nextSlideEl, {
            opacity: 0,
            x: direction > 0 ? '100%' : '-100%'
        });
        
        // Animate both slides
        transitionTl
            .to(currentSlideEl, {
                duration: 0.8,
                opacity: 0,
                x: direction > 0 ? '-100%' : '100%',
                ease: "power2.inOut"
            }, 0)
            .to(nextSlideEl, {
                duration: 0.8,
                opacity: 1,
                x: '0%',
                ease: "power2.inOut"
            }, 0.1)
            .call(() => {
                // Update classes
                slides.forEach(slide => slide.classList.remove('active'));
                nextSlideEl.classList.add('active');
            }, null, 0.4);
    });
}

/**
 * Animate elements within the current slide
 */
function animateCurrentSlide() {
    const slide = slides[currentSlide];
    const slideId = slide.id;
    
    // Reset all animations for the current slide
    const fadeElements = slide.querySelectorAll('h1, h2, h3, p, .cta-button');
    const slideLeftElements = slide.querySelectorAll('.about-text, .contact-info');
    const slideRightElements = slide.querySelectorAll('.about-image, .contact-form');
    const scaleElements = slide.querySelectorAll('.feature-card, .service-item, .pricing-card');
    
    // Create animation timeline for current slide
    const slideAnimationTl = gsap.timeline();
    
    // Animate based on slide type
    switch(slideId) {
        case 'hero':
            animateHeroSlide(slideAnimationTl, slide);
            break;
        case 'about':
            animateAboutSlide(slideAnimationTl, slide);
            break;
        case 'features':
            animateFeaturesSlide(slideAnimationTl, slide);
            break;
        case 'services':
            animateServicesSlide(slideAnimationTl, slide);
            break;
        case 'testimonials':
            animateTestimonialsSlide(slideAnimationTl, slide);
            break;
        case 'gallery':
            animateGallerySlide(slideAnimationTl, slide);
            break;
        case 'pricing':
            animatePricingSlide(slideAnimationTl, slide);
            break;
        case 'contact':
            animateContactSlide(slideAnimationTl, slide);
            break;
        default:
            // Default animation
            slideAnimationTl
                .fromTo(fadeElements, 
                    { opacity: 0, y: 30 },
                    { duration: 0.6, opacity: 1, y: 0, stagger: 0.1, ease: "power2.out" }
                );
    }
}

// ==========================================================================
// Slide-Specific Animations
// ==========================================================================

/**
 * Animate hero slide elements
 */
function animateHeroSlide(tl, slide) {
    const title = slide.querySelector('.hero-title');
    const subtitle = slide.querySelector('.hero-subtitle');
    const cta = slide.querySelector('.cta-button');
    const shapes = slide.querySelectorAll('.shape');
    
    tl
        .fromTo(title, 
            { opacity: 0, y: 50, scale: 0.8 },
            { duration: 0.8, opacity: 1, y: 0, scale: 1, ease: "power2.out" }
        )
        .fromTo(subtitle,
            { opacity: 0, y: 30 },
            { duration: 0.6, opacity: 1, y: 0, ease: "power2.out" },
            "-=0.3"
        )
        .fromTo(cta,
            { opacity: 0, y: 30, scale: 0.8 },
            { duration: 0.6, opacity: 1, y: 0, scale: 1, ease: "back.out(1.7)" },
            "-=0.2"
        )
        .fromTo(shapes,
            { opacity: 0, scale: 0, rotation: -180 },
            { duration: 1, opacity: 1, scale: 1, rotation: 0, stagger: 0.2, ease: "power2.out" },
            "-=0.8"
        );
}

/**
 * Animate about slide elements
 */
function animateAboutSlide(tl, slide) {
    const heading = slide.querySelector('h2');
    const textContent = slide.querySelector('.about-text');
    const image = slide.querySelector('.about-image');
    const stats = slide.querySelectorAll('.stat');
    
    tl
        .fromTo(heading,
            { opacity: 0, y: 30 },
            { duration: 0.6, opacity: 1, y: 0, ease: "power2.out" }
        )
        .fromTo(textContent,
            { opacity: 0, x: -50 },
            { duration: 0.8, opacity: 1, x: 0, ease: "power2.out" },
            "-=0.3"
        )
        .fromTo(image,
            { opacity: 0, x: 50, scale: 0.8 },
            { duration: 0.8, opacity: 1, x: 0, scale: 1, ease: "power2.out" },
            "-=0.6"
        )
        .fromTo(stats,
            { opacity: 0, y: 30 },
            { duration: 0.6, opacity: 1, y: 0, stagger: 0.1, ease: "power2.out" },
            "-=0.4"
        );
}

/**
 * Animate features slide elements
 */
function animateFeaturesSlide(tl, slide) {
    const heading = slide.querySelector('h2');
    const cards = slide.querySelectorAll('.feature-card');
    
    tl
        .fromTo(heading,
            { opacity: 0, y: 30 },
            { duration: 0.6, opacity: 1, y: 0, ease: "power2.out" }
        )
        .fromTo(cards,
            { opacity: 0, y: 50, scale: 0.8 },
            { duration: 0.8, opacity: 1, y: 0, scale: 1, stagger: 0.15, ease: "back.out(1.7)" },
            "-=0.3"
        );
}

/**
 * Animate services slide elements
 */
function animateServicesSlide(tl, slide) {
    const heading = slide.querySelector('h2');
    const services = slide.querySelectorAll('.service-item');
    
    tl
        .fromTo(heading,
            { opacity: 0, y: 30 },
            { duration: 0.6, opacity: 1, y: 0, ease: "power2.out" }
        )
        .fromTo(services,
            { opacity: 0, y: 50, rotation: -5 },
            { duration: 0.8, opacity: 1, y: 0, rotation: 0, stagger: 0.2, ease: "power2.out" },
            "-=0.3"
        );
}

/**
 * Animate testimonials slide elements
 */
function animateTestimonialsSlide(tl, slide) {
    const heading = slide.querySelector('h2');
    const testimonial = slide.querySelector('.testimonial.active-testimonial');
    
    tl
        .fromTo(heading,
            { opacity: 0, y: 30 },
            { duration: 0.6, opacity: 1, y: 0, ease: "power2.out" }
        )
        .fromTo(testimonial,
            { opacity: 0, scale: 0.8 },
            { duration: 0.8, opacity: 1, scale: 1, ease: "power2.out" },
            "-=0.3"
        );
}

/**
 * Animate gallery slide elements
 */
function animateGallerySlide(tl, slide) {
    const heading = slide.querySelector('h2');
    const galleryItems = slide.querySelectorAll('.gallery-item');
    
    tl
        .fromTo(heading,
            { opacity: 0, y: 30 },
            { duration: 0.6, opacity: 1, y: 0, ease: "power2.out" }
        )
        .fromTo(galleryItems,
            { opacity: 0, scale: 0.5, rotation: 10 },
            { duration: 0.8, opacity: 1, scale: 1, rotation: 0, stagger: 0.1, ease: "power2.out" },
            "-=0.3"
        );
}

/**
 * Animate pricing slide elements
 */
function animatePricingSlide(tl, slide) {
    const heading = slide.querySelector('h2');
    const pricingCards = slide.querySelectorAll('.pricing-card');
    
    tl
        .fromTo(heading,
            { opacity: 0, y: 30 },
            { duration: 0.6, opacity: 1, y: 0, ease: "power2.out" }
        )
        .fromTo(pricingCards,
            { opacity: 0, y: 50, scale: 0.9 },
            { duration: 0.8, opacity: 1, y: 0, scale: 1, stagger: 0.15, ease: "back.out(1.7)" },
            "-=0.3"
        );
}

/**
 * Animate contact slide elements
 */
function animateContactSlide(tl, slide) {
    const heading = slide.querySelector('h2');
    const contactInfo = slide.querySelector('.contact-info');
    const contactForm = slide.querySelector('.contact-form');
    
    tl
        .fromTo(heading,
            { opacity: 0, y: 30 },
            { duration: 0.6, opacity: 1, y: 0, ease: "power2.out" }
        )
        .fromTo(contactInfo,
            { opacity: 0, x: -50 },
            { duration: 0.8, opacity: 1, x: 0, ease: "power2.out" },
            "-=0.3"
        )
        .fromTo(contactForm,
            { opacity: 0, x: 50 },
            { duration: 0.8, opacity: 1, x: 0, ease: "power2.out" },
            "-=0.6"
        );
}

// ==========================================================================
// UI State Management
// ==========================================================================

/**
 * Update navigation button states and slide indicators
 */
function updateNavigation() {
    // Update navigation buttons
    prevBtn.disabled = currentSlide === 0;
    nextBtn.disabled = currentSlide === totalSlides - 1;
    
    // Update slide indicators
    indicators.forEach((indicator, index) => {
        indicator.classList.toggle('active', index === currentSlide);
    });
    
    // Update button styles based on disabled state
    prevBtn.style.opacity = currentSlide === 0 ? '0.3' : '1';
    nextBtn.style.opacity = currentSlide === totalSlides - 1 ? '0.3' : '1';
}

// ==========================================================================
// Interactive Features
// ==========================================================================

/**
 * Handle contact form submission
 */
function handleFormSubmission(e) {
    e.preventDefault();
    
    const form = e.target;
    const formData = new FormData(form);
    const submitButton = form.querySelector('.submit-button');
    
    // Show loading state
    const originalText = submitButton.textContent;
    submitButton.textContent = 'Sending...';
    submitButton.disabled = true;
    
    // Simulate form submission (replace with actual form handling)
    setTimeout(() => {
        // Reset form
        form.reset();
        
        // Show success message
        submitButton.textContent = 'Message Sent!';
        submitButton.style.background = 'linear-gradient(45deg, #00b894, #00a085)';
        
        // Reset button after 3 seconds
        setTimeout(() => {
            submitButton.textContent = originalText;
            submitButton.disabled = false;
            submitButton.style.background = '';
        }, 3000);
        
    }, 1500);
    
    console.log('Form submitted:', Object.fromEntries(formData));
}

/**
 * Rotate testimonials automatically
 */
function rotateTestimonials() {
    // Only rotate if we're on the testimonials slide
    if (currentSlide !== 4) return;
    
    const testimonials = document.querySelectorAll('.testimonial');
    const currentActive = document.querySelector('.testimonial.active-testimonial');
    const currentIndex = Array.from(testimonials).indexOf(currentActive);
    const nextIndex = (currentIndex + 1) % testimonials.length;
    
    // Animate transition between testimonials
    gsap.to(currentActive, {
        duration: 0.5,
        opacity: 0,
        scale: 0.9,
        ease: "power2.inOut",
        onComplete: () => {
            currentActive.classList.remove('active-testimonial');
            currentActive.style.display = 'none';
            
            const nextTestimonial = testimonials[nextIndex];
            nextTestimonial.style.display = 'block';
            nextTestimonial.classList.add('active-testimonial');
            
            gsap.fromTo(nextTestimonial, 
                { opacity: 0, scale: 0.9 },
                { duration: 0.5, opacity: 1, scale: 1, ease: "power2.out" }
            );
        }
    });
}

// ==========================================================================
// Utility Functions
// ==========================================================================

/**
 * Add smooth hover effects to interactive elements
 */
function initializeHoverEffects() {
    // Feature cards hover effect
    const featureCards = document.querySelectorAll('.feature-card');
    featureCards.forEach(card => {
        card.addEventListener('mouseenter', () => {
            gsap.to(card, { duration: 0.3, y: -10, scale: 1.05, ease: "power2.out" });
        });
        
        card.addEventListener('mouseleave', () => {
            gsap.to(card, { duration: 0.3, y: 0, scale: 1, ease: "power2.out" });
        });
    });
    
    // Pricing cards hover effect
    const pricingCards = document.querySelectorAll('.pricing-card:not(.featured)');
    pricingCards.forEach(card => {
        card.addEventListener('mouseenter', () => {
            gsap.to(card, { duration: 0.3, y: -10, scale: 1.02, ease: "power2.out" });
        });
        
        card.addEventListener('mouseleave', () => {
            gsap.to(card, { duration: 0.3, y: 0, scale: 1, ease: "power2.out" });
        });
    });
    
    // Gallery items hover effect
    const galleryItems = document.querySelectorAll('.gallery-item');
    galleryItems.forEach(item => {
        item.addEventListener('mouseenter', () => {
            gsap.to(item, { duration: 0.3, y: -10, scale: 1.05, ease: "power2.out" });
        });
        
        item.addEventListener('mouseleave', () => {
            gsap.to(item, { duration: 0.3, y: 0, scale: 1, ease: "power2.out" });
        });
    });
}

/**
 * Initialize all hover effects when DOM is loaded
 */
document.addEventListener('DOMContentLoaded', initializeHoverEffects);

// ==========================================================================
// Performance Optimization
// ==========================================================================

/**
 * Preload next slide content for smoother transitions
 */
function preloadNextSlide() {
    if (currentSlide < totalSlides - 1) {
        const nextSlide = slides[currentSlide + 1];
        // Preload any images or heavy content in the next slide
        const images = nextSlide.querySelectorAll('img[data-src]');
        images.forEach(img => {
            if (img.dataset.src && !img.src) {
                img.src = img.dataset.src;
            }
        });
    }
}

/**
 * Debounce function for performance optimization
 */
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// ==========================================================================
// Accessibility Features
// ==========================================================================

/**
 * Add ARIA labels and keyboard navigation hints
 */
function setupAccessibility() {
    // Add ARIA labels to navigation
    nextBtn.setAttribute('aria-label', 'Next slide');
    prevBtn.setAttribute('aria-label', 'Previous slide');
    
    // Add slide indicators labels
    indicators.forEach((indicator, index) => {
        indicator.setAttribute('aria-label', `Go to slide ${index + 1}`);
        indicator.setAttribute('role', 'button');
        indicator.setAttribute('tabindex', '0');
        
        // Add keyboard support for indicators
        indicator.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                navigateToSlide(index);
            }
        });
    });
    
    // Add slide numbers for screen readers
    slides.forEach((slide, index) => {
        slide.setAttribute('aria-label', `Slide ${index + 1} of ${totalSlides}`);
        slide.setAttribute('role', 'tabpanel');
    });
}

// Initialize accessibility features
document.addEventListener('DOMContentLoaded', setupAccessibility);

// ==========================================================================
// Error Handling and Fallbacks
// ==========================================================================

/**
 * Fallback navigation for when GSAP is not available
 */
function fallbackNavigation(slideIndex) {
    slides.forEach((slide, index) => {
        slide.style.display = index === slideIndex ? 'flex' : 'none';
        slide.classList.toggle('active', index === slideIndex);
    });
    updateNavigation();
}

/**
 * Check if GSAP is loaded and provide fallback
 */
if (typeof gsap === 'undefined') {
    console.warn('GSAP not loaded, using fallback navigation');
    
    // Override navigateToSlide with fallback
    const originalNavigateToSlide = navigateToSlide;
    navigateToSlide = function(slideIndex) {
        if (slideIndex === currentSlide || slideIndex < 0 || slideIndex >= totalSlides) {
            return;
        }
        currentSlide = slideIndex;
        fallbackNavigation(slideIndex);
    };
}

// ==========================================================================
// Export functions for external use (if needed)
// ==========================================================================

window.portfolioNavigation = {
    navigateToSlide,
    getCurrentSlide: () => currentSlide,
    getTotalSlides: () => totalSlides,
    isAnimating: () => isAnimating
};

console.log('Portfolio navigation script loaded successfully');