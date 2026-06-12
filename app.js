/* ==========================================================================
   INTERACTIVE LOGIC - STUDIO 7 BARBEARIA
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

    // 1. CUSTOM CURSOR
    const cursor = document.querySelector('.custom-cursor');
    const cursorDot = document.querySelector('.custom-cursor-dot');
    
    if (cursor && cursorDot) {
        document.addEventListener('mousemove', (e) => {
            const posX = e.clientX;
            const posY = e.clientY;
            
            // Dot moves instantly
            cursorDot.style.left = `${posX}px`;
            cursorDot.style.top = `${posY}px`;
            
            // Circle moves with a tiny lag for smooth feel (handled via CSS transition on cursor)
            cursor.style.left = `${posX}px`;
            cursor.style.top = `${posY}px`;
        });

        // Expand cursor on hovering interactive elements
        const interactives = document.querySelectorAll('a, button, select, input, label, .service-card, .gallery-item, .filter-btn, .checkbox-container');
        interactives.forEach(el => {
            el.addEventListener('mouseenter', () => {
                document.body.classList.add('hovered');
            });
            el.addEventListener('mouseleave', () => {
                document.body.classList.remove('hovered');
            });
        });
    }

    // 2. MOBILE MENU TOGGLE
    const mobileToggle = document.getElementById('mobile-toggle');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');

    if (mobileToggle && navMenu) {
        mobileToggle.addEventListener('click', () => {
            mobileToggle.classList.toggle('active');
            navMenu.classList.toggle('active');
        });

        // Close menu on link click
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                mobileToggle.classList.remove('active');
                navMenu.classList.remove('active');
                
                // Set active link class
                navLinks.forEach(l => l.classList.remove('active'));
                link.classList.add('active');
            });
        });
    }

    // 3. NAVBAR SCROLL EFFECT
    const navbar = document.getElementById('navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // 4. 3D TILT EFFECT FOR SERVICES
    const tiltCards = document.querySelectorAll('[data-tilt]');
    tiltCards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left; // x position inside element
            const y = e.clientY - rect.top;  // y position inside element
            
            // Set variables for radial glow background
            card.style.setProperty('--x', `${x}px`);
            card.style.setProperty('--y', `${y}px`);
            
            // Calculate tilt angles based on mouse offset from center
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const tiltX = (centerY - y) / 10; // max 10 degrees tilt
            const tiltY = (x - centerX) / 10;
            
            card.style.transform = `perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale3d(1.02, 1.02, 1.02)`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
        });
    });

    // 5. INTERACTIVE COMBO BUILDER
    const checkboxes = document.querySelectorAll('.combo-checkbox');
    const selectedList = document.getElementById('combo-selected-list');
    const totalTimeText = document.getElementById('combo-total-time');
    const totalPriceText = document.getElementById('combo-total-price');
    const bookingBtn = document.getElementById('combo-booking-btn');

    function updateCombo() {
        let totalTime = 0;
        let totalPrice = 0;
        let selectedNames = [];

        checkboxes.forEach(cb => {
            if (cb.checked) {
                totalPrice += parseInt(cb.dataset.price);
                totalTime += parseInt(cb.dataset.time);
                selectedNames.push(cb.value);
            }
        });

        // Apply visual logic for combo discount
        // e.g. if Corte + Barba together are normally 45+45=90, we apply a simulated discount like the actual R$ 80 combo
        if (selectedNames.includes('Corte de Cabelo') && selectedNames.includes('Barba Completa')) {
            // normal discount
            let discount = 10; // R$ 10 discount for Corte + Barba combo
            totalPrice -= discount;
        }

        // Update Text
        if (selectedNames.length > 0) {
            selectedList.textContent = selectedNames.join(' + ');
            totalTimeText.textContent = `${totalTime} min`;
            totalPriceText.textContent = `R$ ${totalPrice.toFixed(2).replace('.', ',')}`;
            
            // Update WhatsApp pre-filled booking message
            const waMessage = encodeURIComponent(`Olá! Gostaria de agendar o combo personalizado: ${selectedNames.join(' + ')} (Tempo est.: ${totalTime}min | Valor est.: R$ ${totalPrice},00)`);
            bookingBtn.href = `https://wa.me/5541992350747?text=${waMessage}`;
            bookingBtn.innerHTML = `Agendar Combo no WhatsApp <i class="fa-brands fa-whatsapp"></i>`;
        } else {
            selectedList.textContent = 'Nenhum';
            totalTimeText.textContent = '0 min';
            totalPriceText.textContent = 'R$ 0,00';
            bookingBtn.href = 'https://studio7barbearia.booksy.com';
            bookingBtn.innerHTML = `Agendar no Booksy <i class="fa-solid fa-arrow-right"></i>`;
        }
    }

    checkboxes.forEach(cb => {
        cb.addEventListener('change', updateCombo);
    });

    // 6. REAL-TIME BUSINESS OPEN STATUS
    function updateOpenStatus() {
        const statusDot = document.getElementById('status-dot');
        const statusText = document.getElementById('status-text');
        
        if (!statusDot || !statusText) return;

        // Current time in Curitiba / Brazil (UTC-3)
        // We'll calculate it using the browser's date adjusted to Curitiba timezone
        const now = new Date();
        const curitibaTime = new Date(now.toLocaleString("en-US", {timeZone: "America/Sao_Paulo"}));
        
        const day = curitibaTime.getDay(); // 0 = Sunday, 1 = Monday, 2 = Tuesday, ...
        const hour = curitibaTime.getHours();
        const minutes = curitibaTime.getMinutes();
        const decimalTime = hour + minutes / 60;

        let isOpen = false;
        let scheduleMsg = '';

        if (day === 0 || day === 1) { // Sunday or Monday
            isOpen = false;
            scheduleMsg = 'Fechado · Abre terça às 09:00';
        } else if (day >= 2 && day <= 4) { // Tuesday to Thursday: 09:00 to 20:00
            if (decimalTime >= 9.0 && decimalTime < 20.0) {
                isOpen = true;
                scheduleMsg = 'Aberto Agora · Fecha às 20:00';
            } else {
                isOpen = false;
                scheduleMsg = `Fechado · Abre amanhã às 09:00`;
            }
        } else if (day === 5 || day === 6) { // Friday & Saturday: 09:00 to 21:00
            if (decimalTime >= 9.0 && decimalTime < 21.0) {
                isOpen = true;
                scheduleMsg = 'Aberto Agora · Fecha às 21:00';
            } else {
                isOpen = false;
                if (day === 6) {
                    scheduleMsg = 'Fechado · Abre terça às 09:00';
                } else {
                    scheduleMsg = 'Fechado · Abre amanhã às 09:00';
                }
            }
        }

        // Apply classes
        if (isOpen) {
            statusDot.className = 'status-indicator-dot open';
            statusText.innerHTML = `<span class="gold-text">${scheduleMsg}</span>`;
        } else {
            statusDot.className = 'status-indicator-dot closed';
            statusText.innerHTML = `<span class="text-muted">${scheduleMsg}</span>`;
        }
    }

    updateOpenStatus();
    // Update status every 30 seconds
    setInterval(updateOpenStatus, 30000);

    // 7. GALLERY CATEGORIES FILTER
    const filterButtons = document.querySelectorAll('.filter-btn');
    const galleryItems = document.querySelectorAll('.gallery-item');

    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            // Toggle active buttons
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const filter = btn.dataset.filter;

            galleryItems.forEach(item => {
                if (filter === 'all' || item.dataset.category === filter) {
                    item.style.display = 'block';
                    // Trigger reflow/reveal
                    setTimeout(() => {
                        item.classList.add('reveal-active');
                    }, 50);
                } else {
                    item.style.display = 'none';
                    item.classList.remove('reveal-active');
                }
            });
        });
    });

    // 8. TESTIMONIALS SLIDER
    const slides = document.querySelectorAll('.testimonial-slide');
    const dots = document.querySelectorAll('.dot');
    let currentSlide = 0;
    let slideInterval;

    function showSlide(index) {
        slides.forEach(slide => slide.classList.remove('active'));
        dots.forEach(dot => dot.classList.remove('active'));
        
        slides[index].classList.add('active');
        dots[index].classList.add('active');
        currentSlide = index;
    }

    function nextSlide() {
        let next = (currentSlide + 1) % slides.length;
        showSlide(next);
    }

    function startSlideShow() {
        slideInterval = setInterval(nextSlide, 6000); // changes every 6s
    }

    function resetSlideShow() {
        clearInterval(slideInterval);
        startSlideShow();
    }

    dots.forEach(dot => {
        dot.addEventListener('click', () => {
            const index = parseInt(dot.dataset.index);
            showSlide(index);
            resetSlideShow();
        });
    });

    if (slides.length > 0) {
        startSlideShow();
    }

    // 9. VIEWPORT SCROLL REVEALS
    const revealElements = document.querySelectorAll('.reveal-fade, .reveal-slide-up, .reveal-slide-left, .reveal-slide-right');
    
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('reveal-active');
                observer.unobserve(entry.target); // Reveal once
            }
        });
    }, {
        threshold: 0.12, // triggers when 12% is visible
        rootMargin: '0px 0px -40px 0px' // offset bottom triggers early for mobile comfort
    });

    revealElements.forEach(el => {
        revealObserver.observe(el);
    });

});
