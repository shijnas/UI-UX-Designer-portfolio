document.addEventListener('DOMContentLoaded', () => {
  // Prevent recursive iframe loading (iframe inception)
  if (window.self !== window.top) {
    return;
  }
  // ==========================================================================
  // 1. Theme Toggle (Dark / Light Mode)
  // ==========================================================================
  const themeToggle = document.getElementById('themeToggle');
  const body = document.body;

  // Check saved theme or system preference
  const savedTheme = localStorage.getItem('theme');
  const prefersLight = window.matchMedia('(prefers-color-scheme: light)').matches;

  const isMobile = window.innerWidth <= 1024;

  const updateWallpapers = (isLight) => {
    const cinPhoneLock = document.getElementById('cin-phone-lock');
    const lockscreenWallpaper = document.getElementById('lockscreenWallpaper');

    const lightPic = isMobile ? 'assets/mobile/wallpaper-light-m.webp' : 'assets/wallpaper-light.jpg';
    const darkPic  = isMobile ? 'assets/mobile/wallpaper-m.webp'       : 'assets/wallpaper.jpg';
    const currentPic = isLight ? lightPic : darkPic;

    if (cinPhoneLock) {
      cinPhoneLock.src = currentPic;
    }
    if (lockscreenWallpaper) {
      lockscreenWallpaper.style.backgroundImage = `url('${currentPic}')`;
    }
  };

  if (savedTheme === 'light' || (!savedTheme && prefersLight)) {
    body.classList.add('light-theme');
    body.classList.remove('dark-theme');
    // Defer wallpaper decode to after load — inline HTML style covers initial render
    if (window.requestIdleCallback) {
      requestIdleCallback(() => updateWallpapers(true));
    } else {
      window.addEventListener('load', () => updateWallpapers(true), { once: true });
    }
  } else {
    body.classList.add('dark-theme');
    body.classList.remove('light-theme');
    if (window.requestIdleCallback) {
      requestIdleCallback(() => updateWallpapers(false));
    } else {
      window.addEventListener('load', () => updateWallpapers(false), { once: true });
    }
  }

  themeToggle.addEventListener('click', () => {
    if (body.classList.contains('dark-theme')) {
      body.classList.replace('dark-theme', 'light-theme');
      localStorage.setItem('theme', 'light');
      updateWallpapers(true);
    } else {
      body.classList.replace('light-theme', 'dark-theme');
      localStorage.setItem('theme', 'dark');
      updateWallpapers(false);
    }
  });

  // ==========================================================================
  // 2. Sticky Header & Scroll Top Button Visibility
  // ==========================================================================
  const header = document.getElementById('header');
  const scrollTopBtn = document.getElementById('scrollTopBtn');

  window.addEventListener('scroll', () => {
    const scrollPos = window.scrollY;

    // Header sticky styling
    if (scrollPos > 50) {
      header.classList.add('sticky');
    } else {
      header.classList.remove('sticky');
    }

    // Scroll to top button visibility
    if (scrollPos > 400) {
      scrollTopBtn.style.opacity = '1';
      scrollTopBtn.style.pointerEvents = 'auto';
      scrollTopBtn.style.transform = 'translateY(0)';
    } else {
      scrollTopBtn.style.opacity = '0';
      scrollTopBtn.style.pointerEvents = 'none';
      scrollTopBtn.style.transform = 'translateY(10px)';
    }
  });

  // ==========================================================================
  // 3. Mobile Menu Toggle
  // ==========================================================================
  const mobileToggle = document.getElementById('mobileToggle');
  const navMenu = document.getElementById('navMenu');
  const navLinks = document.querySelectorAll('.nav-link');

  mobileToggle.addEventListener('click', () => {
    navMenu.classList.toggle('mobile-active');
    // Change menu icon representation if toggle is active
    if (navMenu.classList.contains('mobile-active')) {
      mobileToggle.innerHTML = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`;
    } else {
      mobileToggle.innerHTML = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>`;
    }
  });

  // Close menu when links are clicked
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      navMenu.classList.remove('mobile-active');
      mobileToggle.innerHTML = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>`;
    });
  });

  // --- Liquid Glass Nav Highlight Slider ---
  const navHighlight = document.getElementById('navHighlight');
  let isMouseOverNav = false;
  
  function updateHighlight(targetEl) {
    if (!targetEl || !navHighlight) return;
    
    // Don't show highlight on mobile expanded nav lists where links stack vertically
    if (window.innerWidth <= 868 || navMenu.classList.contains('mobile-active')) {
      navHighlight.style.opacity = '0';
      return;
    }
    
    navHighlight.style.width = `${targetEl.offsetWidth}px`;
    navHighlight.style.height = `${targetEl.offsetHeight}px`;
    navHighlight.style.transform = `translate3d(${targetEl.offsetLeft}px, ${targetEl.offsetTop}px, 0)`;
    navHighlight.style.opacity = '1';
  }

  // Find active link initially and update
  const activeLink = document.querySelector('.nav-link.active');
  if (activeLink) {
    window.addEventListener('load', () => {
      updateHighlight(activeLink);
    });
    setTimeout(() => {
      updateHighlight(activeLink);
    }, 150);
  }

  navLinks.forEach(link => {
    link.addEventListener('mouseenter', () => {
      updateHighlight(link);
    });
    
    link.addEventListener('click', () => {
      navLinks.forEach(nl => nl.classList.remove('active'));
      link.classList.add('active');
      updateHighlight(link);
    });
  });

  if (navMenu) {
    navMenu.addEventListener('mouseenter', () => {
      isMouseOverNav = true;
    });
    navMenu.addEventListener('mouseleave', () => {
      isMouseOverNav = false;
      const currentActive = document.querySelector('.nav-link.active');
      if (currentActive) {
        updateHighlight(currentActive);
      } else {
        navHighlight.style.opacity = '0';
      }
    });
  }

  // Adjust highlight layout on resize
  window.addEventListener('resize', () => {
    const currentActive = document.querySelector('.nav-link.active');
    if (currentActive) {
      updateHighlight(currentActive);
    }
  });

  // ==========================================================================
  // 4. Scroll Reveal Animations (Intersection Observer)
  // ==========================================================================
  const revealElements = document.querySelectorAll('.scroll-reveal');

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        // If it's the skills section, animate skill bars
        if (entry.target.id === 'process') {
          const skillsSection = entry.target.querySelector('.skills-col');
          if (skillsSection) {
            skillsSection.classList.add('active');
          }
        }
        observer.unobserve(entry.target); // Reveal only once
      }
    });
  }, {
    threshold: 0.02, // Lower threshold so tall stacked grids on mobile trigger reveal instantly (2% of element height)
    rootMargin: '0px 0px -50px 0px'
  });

  revealElements.forEach(element => {
    revealObserver.observe(element);
  });

  // ==========================================================================
  // 5. Active Link Highlighting on Scroll (Scrollspy)
  //    Uses IntersectionObserver instead of scroll+offsetTop to avoid
  //    forced synchronous layouts on every scroll event.
  // ==========================================================================
  const sections = document.querySelectorAll('section[id], footer[id]');

  const scrollspyObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const id = entry.target.getAttribute('id');
      if (!id) return;
      let newlyActive = null;
      navLinks.forEach(link => {
        if (link.getAttribute('href') === `#${id}`) {
          link.classList.add('active');
          newlyActive = link;
        } else {
          link.classList.remove('active');
        }
      });
      if (newlyActive && !isMouseOverNav) updateHighlight(newlyActive);
    });
  }, {
    rootMargin: '-40% 0px -55% 0px', // Fires when section is in the middle 5% of viewport
    threshold: 0
  });

  sections.forEach(s => scrollspyObserver.observe(s));

  // Ensure Contact is highlighted when scrolled to the bottom of the page
  window.addEventListener('scroll', () => {
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 48) {
      let contactLink = null;
      navLinks.forEach(link => {
        if (link.getAttribute('href') === '#contact') {
          link.classList.add('active');
          contactLink = link;
        } else {
          link.classList.remove('active');
        }
      });
      if (contactLink && !isMouseOverNav) updateHighlight(contactLink);
    }
  }, { passive: true });

  // Initialize scroll-reveal active state for Hero section on load
  const heroElements = document.querySelectorAll('.hero-section .fade-in');
  heroElements.forEach((el, index) => {
    setTimeout(() => {
      el.style.opacity = '1';
      el.style.transform = 'translateY(0)';
      el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    }, 150 * index);
  });

  // ==========================================================================
  // 6. Interactive iPhone 15 Pro Controller
  // ==========================================================================
  const iphoneContainer = document.getElementById('iphoneContainer');
  const iphone3DWrapper = document.getElementById('iphone3DWrapper');
  const iphoneScreen = document.getElementById('iphoneScreen');
  const iphoneReflection = document.getElementById('iphoneReflection');
  const iphoneShadow = document.getElementById('iphoneShadow');
  const lockscreenWallpaper = document.getElementById('lockscreenWallpaper');
  const powerBtn = document.getElementById('iphonePowerBtn');

  // Clock elements
  const lockscreenTime = document.getElementById('lockscreenTime');
  const lockscreenDate = document.getElementById('lockscreenDate');
  const statusTime = document.getElementById('statusTime');
  const unlockedTime = document.getElementById('unlockedTime');

  // Slide to unlock elements
  const sliderThumb = document.getElementById('sliderThumb');
  const sliderContainer = document.getElementById('sliderContainer');
  const sliderBgGlow = document.querySelector('.slider-bg-glow');
  const sliderText = document.getElementById('sliderText');

  // Face ID elements
  const lockIcon = document.getElementById('lockIcon');
  const faceidScanner = document.getElementById('faceidScanner');
  const faceidCheckmark = document.getElementById('faceidCheckmark');

  // Dynamic Island elements
  const dynamicIsland = document.getElementById('dynamicIsland');
  const menuBtnResume = document.getElementById('menuBtnResume');
  const menuBtnContact = document.getElementById('menuBtnContact');
  const menuBtnLock = document.getElementById('menuBtnLock');

  // Start phone idle floating
  if (iphoneContainer) {
    iphoneContainer.classList.add('float-idle');
  }

  // --- 6a. Live iOS Clock & Date ---
  function updateIosTime() {
    const now = new Date();
    
    // Time (HH:MM)
    let hours = now.getHours();
    let minutes = now.getMinutes();
    hours = hours < 10 ? '0' + hours : hours;
    minutes = minutes < 10 ? '0' + minutes : minutes;
    const timeStr = `${hours}:${minutes}`;
    
    if (lockscreenTime) lockscreenTime.textContent = timeStr;
    if (statusTime) statusTime.textContent = timeStr;
    if (unlockedTime) unlockedTime.textContent = timeStr;

    // Date
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    
    const dayName = days[now.getDay()];
    const monthName = months[now.getMonth()];
    const dateNum = now.getDate();
    
    if (lockscreenDate) {
      lockscreenDate.textContent = `${dayName}, ${monthName} ${dateNum}`;
    }
  }
  updateIosTime();
  setInterval(updateIosTime, 60000); // Update every minute

  // --- 6b. 3D Interaction & Spring Animation (LERP) ---
  let targetRotateX = 0;
  let targetRotateY = 0;
  let currentRotateX = 0;
  let currentRotateY = 0;
  let isHovered = false;
  let animationFrameId = null;

  function update3DRotation() {
    // Spring LERP effect
    currentRotateX += (targetRotateX - currentRotateX) * 0.15;
    currentRotateY += (targetRotateY - currentRotateY) * 0.15;

    // Apply 3D transform to phone wrapper
    if (iphone3DWrapper) {
      iphone3DWrapper.style.transform = `rotateX(${currentRotateX}deg) rotateY(${currentRotateY}deg)`;
    }

    // Dynamic Reflection movement
    if (iphoneReflection) {
      const reflectX = 50 + (currentRotateY * 3);
      const reflectY = 50 - (currentRotateX * 3);
      iphoneReflection.style.background = `linear-gradient(${135 + currentRotateY * 2}deg, rgba(255, 255, 255, 0.12) 0%, rgba(255, 255, 255, 0) 50%, rgba(255, 255, 255, 0.05) 100%)`;
    }

    // Parallax wallpaper shift
    if (lockscreenWallpaper) {
      const px = currentRotateY * 0.8;
      const py = -currentRotateX * 0.8;
      lockscreenWallpaper.style.transform = `scale(1.1) translate(${px}px, ${py}px)`;
    }

    // Shift phone shadow in opposite direction of tilt
    if (iphoneShadow) {
      const sx = -currentRotateY * 1.5;
      const sy = currentRotateX * 1.5;
      iphoneShadow.style.transform = `translate3d(${sx}px, ${sy}px, -30px)`;
    }

    // Continue loop if hovered or still transitioning back to neutral
    const deltaX = Math.abs(targetRotateX - currentRotateX);
    const deltaY = Math.abs(targetRotateY - currentRotateY);
    
    if (isHovered || deltaX > 0.05 || deltaY > 0.05) {
      animationFrameId = requestAnimationFrame(update3DRotation);
    } else {
      // Loop finished, snap to exact target and re-enable idle floating
      currentRotateX = 0;
      currentRotateY = 0;
      if (iphone3DWrapper) iphone3DWrapper.style.transform = '';
      if (iphoneContainer) iphoneContainer.classList.add('float-idle');
      animationFrameId = null;
    }
  }

  if (iphoneContainer) {
    iphoneContainer.addEventListener('mousemove', (e) => {
      if (isDragging) return;
      if (sliderContainer?.contains(e.target)) {
        isHovered = false;
        targetRotateX = 0;
        targetRotateY = 0;
        return;
      }
      isHovered = true;
      iphoneContainer.classList.remove('float-idle');
      
      const rect = iphoneContainer.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      
      // Calculate rotation angles (max ±12 degrees)
      targetRotateY = ((x - centerX) / centerX) * 12;
      targetRotateX = -((y - centerY) / centerY) * 12;

      if (!animationFrameId) {
        animationFrameId = requestAnimationFrame(update3DRotation);
      }
    });

    iphoneContainer.addEventListener('mouseleave', () => {
      isHovered = false;
      targetRotateX = 0;
      targetRotateY = 0;
    });
  }

  // --- 6c. Slider: Slide to Open Portfolio (Pointer + Touch + Keyboard) ---
  let isDragging = false;
  let isUnlocking = false;
  let activePointerId = null;
  let startX = 0;
  let startedOnThumb = false;
  let maxDrag = 0;
  let currentDragX = 0;

  if (sliderThumb && sliderContainer) {
    const resetSlider = () => {
      currentDragX = 0;
      sliderThumb.setAttribute('aria-valuenow', '0');
      sliderThumb.style.transition = 'transform 0.3s cubic-bezier(0.25, 0.8, 0.25, 1)';
      sliderThumb.style.transform = 'translateX(0)';
      if (sliderBgGlow) {
        sliderBgGlow.style.transition = 'width 0.3s';
        sliderBgGlow.style.width = '0';
      }
      if (sliderText) {
        sliderText.style.transition = 'opacity 0.3s';
        sliderText.style.opacity = '1';
      }
    };

    const completeSliderUnlock = () => {
      const trackWidth = sliderContainer.clientWidth || 180;
      const thumbWidth = sliderThumb.clientWidth || 32;
      const targetX = Math.max(0, trackWidth - thumbWidth - 6);
      currentDragX = targetX;
      sliderThumb.setAttribute('aria-valuenow', '100');
      sliderThumb.style.transition = 'transform 0.2s cubic-bezier(0.16, 1, 0.3, 1)';
      sliderThumb.style.transform = `translateX(${targetX}px)`;
      if (sliderBgGlow) {
        sliderBgGlow.style.transition = 'width 0.2s';
        sliderBgGlow.style.width = '100%';
      }
      if (sliderText) {
        sliderText.style.transition = 'opacity 0.2s';
        sliderText.style.opacity = '0';
      }
      triggerFaceIDUnlock();
    };

    const startDrag = (e) => {
      if (!e.isPrimary || e.button !== 0 || isDragging) return;
      if (isUnlocking || (iphoneScreen && iphoneScreen.classList.contains('unlocked'))) return;
      isDragging = true;
      activePointerId = e.pointerId;
      startX = e.clientX;
      startedOnThumb = sliderThumb.contains(e.target);
      currentDragX = 0;

      // Keep the 3D phone steady while dragging so slider geometry never shifts
      isHovered = false;
      targetRotateX = 0;
      targetRotateY = 0;
      currentRotateX = 0;
      currentRotateY = 0;
      if (iphone3DWrapper) iphone3DWrapper.style.transform = '';
      if (iphoneContainer) iphoneContainer.classList.remove('float-idle');

      const trackRect = sliderContainer.getBoundingClientRect();
      const thumbRect = sliderThumb.getBoundingClientRect();
      maxDrag = Math.max(40, Math.round(trackRect.width - thumbRect.width - 6));
      sliderThumb.style.transition = 'none';
      if (sliderBgGlow) sliderBgGlow.style.transition = 'none';
      if (sliderContainer.setPointerCapture) {
        try { sliderContainer.setPointerCapture(e.pointerId); } catch {}
      }
      window.addEventListener('pointermove', doDrag, true);
      window.addEventListener('pointerup', endDrag, true);
      window.addEventListener('pointercancel', cancelDrag, true);
      e.preventDefault();
    };

    const cleanupDragListeners = () => {
      window.removeEventListener('pointermove', doDrag, true);
      window.removeEventListener('pointerup', endDrag, true);
      window.removeEventListener('pointercancel', cancelDrag, true);
      if (sliderContainer.hasPointerCapture?.(activePointerId)) {
        sliderContainer.releasePointerCapture(activePointerId);
      }
      activePointerId = null;
    };

    const doDrag = (e) => {
      if (!isDragging || (activePointerId !== null && e.pointerId !== activePointerId)) return;
      let deltaX = e.clientX - startX;
      if (deltaX < 0) deltaX = 0;
      if (deltaX > maxDrag) deltaX = maxDrag;
      currentDragX = deltaX;

      sliderThumb.style.transform = `translateX(${deltaX}px)`;
      const percent = maxDrag > 0 ? deltaX / maxDrag : 0;
      sliderThumb.setAttribute('aria-valuenow', String(Math.round(percent * 100)));
      if (sliderBgGlow) sliderBgGlow.style.width = `${percent * 100}%`;
      if (sliderText) sliderText.style.opacity = `${Math.max(0, 1 - percent * 1.4)}`;
    };

    const cancelDrag = (e) => {
      if (!isDragging || (activePointerId !== null && e.pointerId !== activePointerId)) return;
      isDragging = false;
      cleanupDragListeners();
      resetSlider();
    };

    const endDrag = (e) => {
      if (!isDragging || (activePointerId !== null && e.pointerId !== activePointerId)) return;
      isDragging = false;
      cleanupDragListeners();

      const releaseOffset = e.clientX - startX;
      if (releaseOffset >= maxDrag * 0.7) {
        completeSliderUnlock();
      } else if (Math.abs(releaseOffset) < 6 && currentDragX < 6 && startedOnThumb) {
        // Click/tap fallback on the arrow for visitors who cannot drag
        completeSliderUnlock();
      } else {
        resetSlider();
      }
    };

    sliderContainer.addEventListener('pointerdown', startDrag);
    sliderContainer.addEventListener('lostpointercapture', cancelDrag);
    sliderThumb.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ' || e.code === 'Space' || e.key === 'ArrowRight') {
        e.preventDefault();
        e.stopPropagation();
        if (iphoneScreen && !iphoneScreen.classList.contains('unlocked')) {
          completeSliderUnlock();
        }
      }
    });
    sliderThumb.addEventListener('keyup', (e) => {
      if (e.key === ' ' || e.code === 'Space') {
        e.preventDefault();
      }
    });
  }

  // --- 6d. Face ID & Screen Unlock Transition ---
  function triggerFaceIDUnlock() {
    if (isUnlocking || (iphoneScreen && iphoneScreen.classList.contains('unlocked'))) return;
    isUnlocking = true;
    if (lockIcon) lockIcon.style.display = 'none';
    if (faceidScanner) faceidScanner.style.display = 'flex';

    if (dynamicIsland) {
      dynamicIsland.style.width = '110px';
      setTimeout(() => {
        dynamicIsland.style.width = '';
      }, 750);
    }

    setTimeout(() => {
      if (faceidCheckmark) {
        faceidCheckmark.style.display = 'block';
        faceidCheckmark.style.transform = 'scale(1.1)';
        faceidCheckmark.style.transition = 'transform 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
      }

      const rings = document.querySelectorAll('.faceid-scanner .ring');
      rings.forEach(r => r.style.display = 'none');

      setTimeout(() => {
        if (iphoneScreen) iphoneScreen.classList.add('unlocked');
        isUnlocking = false;

        if (dynamicIsland) {
          dynamicIsland.style.transform = 'scale(1.05)';
          setTimeout(() => {
            dynamicIsland.style.transform = 'scale(1)';
          }, 250);
        }
      }, 260);

    }, 520);
  }

  // --- 6e. Lock Again Mechanisms (Power Button / Menu Lock) ---
  function lockIPhone() {
    if (!iphoneScreen || (!iphoneScreen.classList.contains('unlocked') && !iphoneScreen.classList.contains('blackout'))) return;

    isUnlocking = false;
    currentDragX = 0;
    iphoneScreen.classList.add('blackout');

    if (dynamicIsland) {
      dynamicIsland.classList.remove('expanded');
    }

    setTimeout(() => {
      iphoneScreen.classList.remove('unlocked');

      if (sliderThumb) {
        sliderThumb.style.transform = 'translateX(0)';
        sliderThumb.setAttribute('aria-valuenow', '0');
      }
      if (sliderBgGlow) sliderBgGlow.style.width = '0';
      if (sliderText) sliderText.style.opacity = '1';

      if (lockIcon) lockIcon.style.display = 'block';
      if (faceidScanner) faceidScanner.style.display = 'none';
      if (faceidCheckmark) faceidCheckmark.style.display = 'none';
      const rings = document.querySelectorAll('.faceid-scanner .ring');
      rings.forEach(r => r.style.display = 'block');

      setTimeout(() => {
        iphoneScreen.classList.remove('blackout');
      }, 150);
    }, 280);
  }

  if (powerBtn) {
    powerBtn.addEventListener('click', lockIPhone);
  }

  // Flashlight and Camera Shortcuts
  const btnFlashlight = document.querySelector('.btn-flashlight');
  if (btnFlashlight) {
    btnFlashlight.addEventListener('click', () => {
      btnFlashlight.classList.toggle('active');
    });
  }

  const btnCamera = document.querySelector('.btn-camera');
  if (btnCamera && iphoneScreen) {
    btnCamera.addEventListener('click', () => {
      // Simulate camera snapshot flash
      const flash = document.createElement('div');
      flash.style.position = 'absolute';
      flash.style.top = '0';
      flash.style.left = '0';
      flash.style.width = '100%';
      flash.style.height = '100%';
      flash.style.backgroundColor = '#ffffff';
      flash.style.zIndex = '99';
      flash.style.opacity = '1';
      flash.style.transition = 'opacity 0.3s ease';
      iphoneScreen.appendChild(flash);
      
      setTimeout(() => {
        flash.style.opacity = '0';
        setTimeout(() => {
          flash.remove();
        }, 300);
      }, 50);
    });
  }

  // --- 6f. Dynamic Island Expansion & Interactions ---
  if (dynamicIsland) {
    dynamicIsland.addEventListener('click', (e) => {
      if (e.target.closest('.dynamic-menu-item')) return;
      dynamicIsland.classList.toggle('expanded');
    });

    document.addEventListener('click', (e) => {
      if (!dynamicIsland.contains(e.target)) {
        dynamicIsland.classList.remove('expanded');
      }
    });
  }

  if (menuBtnLock) {
    menuBtnLock.addEventListener('click', lockIPhone);
  }

  if (menuBtnResume) {
    menuBtnResume.addEventListener('click', (e) => {
      dynamicIsland.classList.remove('expanded');
      if (!iphoneScreen.classList.contains('unlocked')) {
        e.preventDefault();
        triggerFaceIDUnlock();
      }
    });
  }

  if (menuBtnContact) {
    menuBtnContact.addEventListener('click', (e) => {
      dynamicIsland.classList.remove('expanded');
      if (!iphoneScreen.classList.contains('unlocked')) {
        triggerFaceIDUnlock();
      }
    });
  }

  // Back button in iOS app locks phone
  const iosBackArrow = document.querySelector('.ios-back-arrow');
  if (iosBackArrow) {
    iosBackArrow.addEventListener('click', lockIPhone);
  }

  // Resume Nav link in header scrolls to hero and unlocks phone
  const navLinkResume = document.getElementById('navLinkResume');
  if (navLinkResume) {
    navLinkResume.addEventListener('click', (e) => {
      const heroSec = document.getElementById('hero');
      if (heroSec) {
        e.preventDefault();
        heroSec.scrollIntoView({ behavior: 'smooth' });
      }
      
      if (!iphoneScreen.classList.contains('unlocked')) {
        setTimeout(() => {
          triggerFaceIDUnlock();
        }, 600);
      }
    });
  }

  // ==========================================================================
  // Custom Liquid Glass Cursor Logic (Arrow Pointer + Hand + Trail)
  // ==========================================================================
  const cursorArrow = document.getElementById('cursorArrow');
  const cursorTrail = document.getElementById('cursorTrail');
  const canUseCustomCursor =
    cursorArrow &&
    cursorTrail &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (canUseCustomCursor) {
    document.body.classList.add('custom-cursor-active');
    let mouseX = 0;
    let mouseY = 0;
    let trailX = 0;
    let trailY = 0;
    let isLoopActive = false;
    let isMoving = false;
    const interactiveSelector =
      'a, button, .clickable, [role="button"], [role="slider"], input, select, textarea, .contact-pill, .nav-link, .btn-contact-me, .social-icon-btn, .toolbar-btn, .scroll-top-btn, .slider-thumb, .tool-ring-card';

    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;

      if (!isMoving) {
        cursorArrow.style.opacity = '1';
        cursorTrail.style.opacity = '1';
        isMoving = true;
      }

      const isHover = cursorArrow.classList.contains('hover');
      const offsetX = isHover ? 12 : 4.5;
      const offsetY = isHover ? 1.5 : 3;
      cursorArrow.style.transform = `translate3d(${mouseX - offsetX}px, ${mouseY - offsetY}px, 0)`;

      if (!isLoopActive) {
        isLoopActive = true;
        animateCursor();
      }
    }, { passive: true });

    function animateCursor() {
      const lerpFactor = 0.15;
      const diffX = mouseX - trailX;
      const diffY = mouseY - trailY;

      const isHover = cursorArrow.classList.contains('hover');
      const offsetX = isHover ? 12 : 4.5;
      const offsetY = isHover ? 1.5 : 3;

      if (Math.abs(diffX) < 0.08 && Math.abs(diffY) < 0.08) {
        trailX = mouseX;
        trailY = mouseY;
        cursorTrail.style.transform = `translate3d(${trailX - offsetX}px, ${trailY - offsetY}px, 0)`;
        isLoopActive = false;
        return;
      }

      trailX += diffX * lerpFactor;
      trailY += diffY * lerpFactor;
      cursorTrail.style.transform = `translate3d(${trailX - offsetX}px, ${trailY - offsetY}px, 0)`;
      requestAnimationFrame(animateCursor);
    }

    // Delegated hover detection handles nested icons/spans cleanly without flashing
    document.addEventListener('mouseover', (e) => {
      const hit = e.target.closest(interactiveSelector);
      cursorArrow.classList.toggle('hover', Boolean(hit));
      cursorTrail.classList.toggle('hover', Boolean(hit));
    });

    document.addEventListener('mouseleave', () => {
      cursorArrow.style.opacity = '0';
      cursorTrail.style.opacity = '0';
    });

    document.addEventListener('mouseenter', () => {
      if (isMoving) {
        cursorArrow.style.opacity = '1';
        cursorTrail.style.opacity = '1';
      }
    });
  }

  // ==========================================================================
  // Testimonial Feedback Form and List Logic
  // ==========================================================================
  const starRatingSelector = document.getElementById('starRatingSelector');
  const feedbackRatingValue = document.getElementById('feedbackRatingValue');
  const feedbackForm = document.getElementById('feedbackForm');
  const feedbackList = document.getElementById('feedbackList');

  if (starRatingSelector && feedbackRatingValue && feedbackForm && feedbackList) {
    const stars = starRatingSelector.querySelectorAll('.star-select');
    let selectedRating = 5;

    // Handle Star Selection Click and Hover
    stars.forEach(star => {
      // Click event
      star.addEventListener('click', () => {
        selectedRating = parseInt(star.getAttribute('data-rating'));
        feedbackRatingValue.value = selectedRating;
        updateStars(selectedRating);
      });

      // Mouse enter hover preview
      star.addEventListener('mouseenter', () => {
        const hoverRating = parseInt(star.getAttribute('data-rating'));
        highlightStars(hoverRating);
      });
    });

    starRatingSelector.addEventListener('mouseleave', () => {
      updateStars(selectedRating);
    });

    function highlightStars(rating) {
      stars.forEach(star => {
        const starVal = parseInt(star.getAttribute('data-rating'));
        if (starVal <= rating) {
          star.classList.add('hovered');
        } else {
          star.classList.remove('hovered');
        }
      });
    }

    function updateStars(rating) {
      stars.forEach(star => {
        const starVal = parseInt(star.getAttribute('data-rating'));
        star.classList.remove('hovered');
        if (starVal <= rating) {
          star.classList.add('active');
        } else {
          star.classList.remove('active');
        }
      });
    }

    const feedbackStatus = document.getElementById('feedbackStatus');
    const submitFeedbackBtn = document.getElementById('submitFeedbackBtn');

    function setFeedbackStatus(msg, isError) {
      if (!feedbackStatus) return;
      feedbackStatus.textContent = msg;
      feedbackStatus.hidden = !msg;
      feedbackStatus.classList.toggle('is-error', Boolean(isError));
    }

    function escapeHtml(str) {
      const div = document.createElement('div');
      div.textContent = str;
      return div.innerHTML;
    }

    function renderReviews(approvedReviews) {
      feedbackList.innerHTML = '';
      if (!approvedReviews || approvedReviews.length === 0) {
        feedbackList.innerHTML = `
          <div class="feedback-empty-state">
            <h4>No approved reviews yet</h4>
            <p>Submitted feedback appears here after Shijnas reviews and approves it.</p>
          </div>
        `;
        return;
      }

      approvedReviews.forEach(review => {
        const rating = Math.min(5, Math.max(1, parseInt(review.rating, 10) || 5));
        const starStr = '★'.repeat(rating) + '☆'.repeat(5 - rating);
        const reviewItem = document.createElement('div');
        reviewItem.className = 'feedback-item';
        reviewItem.innerHTML = `
          <div class="feedback-item-rating">
            <span class="stars">${starStr}</span>
          </div>
          <p class="feedback-item-text">
            "${escapeHtml(review.comment || '')}"
          </p>
          <div class="feedback-item-client">
            <span class="client-name">${escapeHtml(review.name || '')}</span>
            ${review.role ? `<span class="client-role">${escapeHtml(review.role)}</span>` : ''}
          </div>
        `;
        feedbackList.appendChild(reviewItem);
      });
    }

    renderReviews([]);

    fetch('/api/feedback')
      .then(res => (res.ok ? res.json() : { reviews: [] }))
      .then(data => renderReviews(Array.isArray(data.reviews) ? data.reviews : []))
      .catch(() => renderReviews([]));

    feedbackForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const nameVal = document.getElementById('feedbackName').value.trim();
      const roleVal = document.getElementById('feedbackRole').value.trim();
      const commentVal = document.getElementById('feedbackComment').value.trim();
      const ratingVal = parseInt(feedbackRatingValue.value, 10) || 5;

      if (!nameVal || !commentVal) {
        setFeedbackStatus('Please enter your name and feedback comment.', true);
        return;
      }

      if (submitFeedbackBtn) submitFeedbackBtn.disabled = true;
      setFeedbackStatus('Submitting feedback...', false);

      try {
        const res = await fetch('/api/feedback', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: nameVal,
            role: roleVal,
            rating: ratingVal,
            comment: commentVal,
          }),
        });
        const payload = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(payload.error || 'Unable to submit feedback right now.');
        }

        feedbackForm.reset();
        selectedRating = 5;
        feedbackRatingValue.value = 5;
        updateStars(5);
        setFeedbackStatus(
          payload.message || 'Thank you! Your feedback has been submitted and will appear once approved.',
          false
        );
      } catch (err) {
        setFeedbackStatus(err.message || 'Unable to submit feedback right now.', true);
      } finally {
        if (submitFeedbackBtn) submitFeedbackBtn.disabled = false;
      }
    });

    // Cycling Hero Title (starts with Software Developer, static on reduced motion)
    const typedRole = document.getElementById('typedRole');
    if (typedRole) {
      const roles = [
        'Software Developer',
        'Full-Stack Web Developer',
        'Mobile App Developer',
        'UI/UX Designer'
      ];
      typedRole.textContent = roles[0];

      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!reducedMotion) {
        let roleIndex = 0;
        let charIndex = roles[0].length;
        let isDeleting = true;

        function typeEffect() {
          const currentRole = roles[roleIndex];
          let delay = 85;

          if (isDeleting) {
            charIndex = Math.max(0, charIndex - 1);
            typedRole.textContent = currentRole.substring(0, charIndex);
            delay = 42;
            if (charIndex === 0) {
              isDeleting = false;
              roleIndex = (roleIndex + 1) % roles.length;
              delay = 360;
            }
          } else {
            charIndex = Math.min(currentRole.length, charIndex + 1);
            typedRole.textContent = currentRole.substring(0, charIndex);
            delay = 78;
            if (charIndex === currentRole.length) {
              isDeleting = true;
              delay = 2400; // Hold completed title long enough to read
            }
          }

          setTimeout(typeEffect, delay);
        }

        setTimeout(typeEffect, 2400);
      }
    }

    // --- 6g. Dynamic 3-Phones Iframe Scaling System ---
    function scaleIframes() {
      const phones = document.querySelectorAll('.mock-phone');
      phones.forEach(phone => {
        const iframe = phone.querySelector('.phone-screen-iframe');
        if (!iframe) return;
        
        // Get actual dimensions of the mock-phone frame (excluding border)
        const borderW = parseFloat(window.getComputedStyle(phone).borderLeftWidth) || 6;
        const phoneW = phone.clientWidth - (borderW * 2);
        const phoneH = phone.clientHeight - (borderW * 2);
        
        // Base viewport size we want to render inside the iframe (standard mobile viewport)
        const baseW = 375;
        const baseH = 760;
        
        // Calculate required scale factor
        const scaleX = phoneW / baseW;
        const scaleY = phoneH / baseH;
        const scale = Math.min(scaleX, scaleY);
        
        // Apply styling to iframe
        iframe.style.width = baseW + 'px';
        iframe.style.height = baseH + 'px';
        iframe.style.transform = `scale(${scale.toFixed(4)})`;
        iframe.style.transformOrigin = 'top left';
        iframe.style.position = 'absolute';
        
        // Center the scaled iframe inside the phone screen
        const offsetLeft = (phoneW - baseW * scale) / 2;
        const offsetTop = (phoneH - baseH * scale) / 2;
        iframe.style.left = offsetLeft.toFixed(1) + 'px';
        iframe.style.top = offsetTop.toFixed(1) + 'px';
      });

      // Scale Mac Studio Display screen iframe to fit desktop layout edge-to-edge
      const macContainer = document.querySelector('.mac-screen-container');
      if (macContainer) {
        const iframe = macContainer.querySelector('.mac-screen-iframe');
        if (iframe) {
          const containerW = macContainer.clientWidth;
          const containerH = macContainer.clientHeight;
          if (containerW > 0 && containerH > 0) {
            // Render natively at widescreen desktop width (1280px) and match container aspect ratio
            const baseW = 1280;
            const baseH = Math.round(baseW * (containerH / containerW)) || 745;
            const scale = containerW / baseW;

            // Apply size and transform scale
            iframe.style.width = baseW + 'px';
            iframe.style.height = baseH + 'px';
            iframe.style.transform = `scale(${scale.toFixed(4)})`;
            iframe.style.transformOrigin = 'top left';
            iframe.style.position = 'absolute';
            iframe.style.left = '0';
            iframe.style.top = '0';
          }
        }
      }

      // Scale Travel Display screen iframe to fit desktop layout edge-to-edge
      const travelContainer = document.querySelector('.travel-screen-container');
      if (travelContainer) {
        const iframe = travelContainer.querySelector('.travel-screen-iframe');
        if (iframe) {
          const containerW = travelContainer.clientWidth;
          const containerH = travelContainer.clientHeight;
          if (containerW > 0 && containerH > 0) {
            // Render natively at widescreen desktop width (1280px) and match container aspect ratio
            const baseW = 1280;
            const baseH = Math.round(baseW * (containerH / containerW)) || 745;
            const scale = containerW / baseW;

            // Apply size and transform scale
            iframe.style.width = baseW + 'px';
            iframe.style.height = baseH + 'px';
            iframe.style.transform = `scale(${scale.toFixed(4)})`;
            iframe.style.transformOrigin = 'top left';
            iframe.style.position = 'absolute';
            iframe.style.left = '0';
            iframe.style.top = '0';
          }
        }
      }

      // Scale Health Display screen iframe to fit desktop layout edge-to-edge
      const healthContainer = document.querySelector('.health-screen-container');
      if (healthContainer) {
        const iframe = healthContainer.querySelector('.health-screen-iframe');
        if (iframe) {
          const containerW = healthContainer.clientWidth;
          const containerH = healthContainer.clientHeight;
          if (containerW > 0 && containerH > 0) {
            const baseW = 1280;
            const baseH = Math.round(baseW * (containerH / containerW)) || 745;
            const scale = containerW / baseW;

            iframe.style.width = baseW + 'px';
            iframe.style.height = baseH + 'px';
            iframe.style.transform = `scale(${scale.toFixed(4)})`;
            iframe.style.transformOrigin = 'top left';
            iframe.style.position = 'absolute';
            iframe.style.left = '0';
            iframe.style.top = '0';
          }
        }
      }

      // Scale EZIO Display screen iframe to fit desktop layout edge-to-edge
      const ezioContainer = document.querySelector('.ezio-screen-container');
      if (ezioContainer) {
        const iframe = ezioContainer.querySelector('.ezio-screen-iframe');
        if (iframe) {
          const containerW = ezioContainer.clientWidth;
          const containerH = ezioContainer.clientHeight;
          if (containerW > 0 && containerH > 0) {
            const baseW = 1280;
            const baseH = Math.round(baseW * (containerH / containerW)) || 745;
            const scale = containerW / baseW;

            iframe.style.width = baseW + 'px';
            iframe.style.height = baseH + 'px';
            iframe.style.transform = `scale(${scale.toFixed(4)})`;
            iframe.style.transformOrigin = 'top left';
            iframe.style.position = 'absolute';
            iframe.style.left = '0';
            iframe.style.top = '0';
          }
        }
      }

      // Scale Game Testing Display screen iframe to fit desktop layout edge-to-edge
      const gametestingContainer = document.querySelector('.gametesting-screen-container');
      if (gametestingContainer) {
        const iframe = gametestingContainer.querySelector('.gametesting-screen-iframe');
        if (iframe) {
          const containerW = gametestingContainer.clientWidth;
          const containerH = gametestingContainer.clientHeight;
          if (containerW > 0 && containerH > 0) {
            const baseW = 1280;
            const baseH = Math.round(baseW * (containerH / containerW)) || 745;
            const scale = containerW / baseW;

            iframe.style.width = baseW + 'px';
            iframe.style.height = baseH + 'px';
            iframe.style.transform = `scale(${scale.toFixed(4)})`;
            iframe.style.transformOrigin = 'top left';
            iframe.style.position = 'absolute';
            iframe.style.left = '0';
            iframe.style.top = '0';
          }
        }
      }
    }

    // Run scaling on load, resize, and orientation change (only for desktop/tablet viewports)
    let resizeTimeout;
    window.addEventListener('resize', () => {
      if (window.innerWidth > 768) {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(scaleIframes, 150);
      }
    });

    if (window.innerWidth > 768) {
      window.addEventListener('load', scaleIframes);
      scaleIframes();

      // Fallback trigger after short delays to ensure final dimensions are computed after dynamic contents load
      setTimeout(scaleIframes, 500);
      setTimeout(scaleIframes, 1500);
      setTimeout(scaleIframes, 3000);
    }

    window.scaleIframes = () => {
      if (window.innerWidth > 768) {
        scaleIframes();
      }
    }; // Expose globally to trigger on lazy load

    // ==========================================================================
    // GPU Optimization: Pause CSS animations when offscreen
    // ==========================================================================
    if ('IntersectionObserver' in window) {
      // 1. Observe Hero Section to pause floating widgets and background glows
      const heroSection = document.getElementById('hero');
      const glowBgs = document.querySelectorAll('.glow-bg');
      if (heroSection) {
        const heroObserver = new IntersectionObserver((entries) => {
          entries.forEach(entry => {
            if (entry.isIntersecting) {
              heroSection.classList.remove('pause-animations');
              glowBgs.forEach(el => el.classList.remove('pause-animations'));
            } else {
              heroSection.classList.add('pause-animations');
              glowBgs.forEach(el => el.classList.add('pause-animations'));
            }
          });
        }, { threshold: 0 });
        heroObserver.observe(heroSection);
      }

      // 2. Observe Game Testing Card to pause rotating fans and flickering neon
      const gameTestingInteractive = document.querySelector('.project-gametesting-interactive');
      if (gameTestingInteractive) {
        const gameTestingCard = gameTestingInteractive.closest('.project-card');
        if (gameTestingCard) {
          const gameTestingObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
              if (entry.isIntersecting) {
                gameTestingCard.classList.remove('pause-animations');
              } else {
                gameTestingCard.classList.add('pause-animations');
              }
            });
          }, { threshold: 0 });
          gameTestingObserver.observe(gameTestingCard);
        }
      }
    }
  }
});

// ============================================================================
// REPWake Case Study Modal (Valocrypt Showcase)
// ============================================================================
(() => {
  if (window.self !== window.top) return;

  function initRepwakeModal() {
    const modal = document.getElementById('repwakeModal');
    const openBtn = document.getElementById('openRepwakeModalBtn');
    const closeIcon = document.getElementById('closeRepwakeModalIcon');
    const closeBtn = document.getElementById('closeRepwakeModalBtn');
    let lastFocus = null;
    if (!modal) return;

    const open = () => {
      lastFocus = document.activeElement;
      document.body.classList.add('repwake-modal-open');
      modal.hidden = false;
      document.body.style.overflow = 'hidden';
      if (closeIcon) closeIcon.focus();
    };

    const close = () => {
      if (modal.hidden) return;
      modal.hidden = true;
      document.body.classList.remove('repwake-modal-open');
      document.body.style.overflow = '';
      if (window.location.hash === '#repwake') {
        history.replaceState(null, '', '#projects');
      }
      if (lastFocus && typeof lastFocus.focus === 'function') {
        lastFocus.focus();
      }
    };

    if (openBtn) openBtn.addEventListener('click', open);
    if (closeIcon) closeIcon.addEventListener('click', close);
    if (closeBtn) closeBtn.addEventListener('click', close);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) close();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !modal.hidden) close();
    });

    window.openRepwakeModal = open;
    window.closeRepwakeModal = close;

    document.addEventListener('click', (e) => {
      const link = e.target.closest('a[href="#repwake"]');
      if (!link) return;
      e.preventDefault();
      const ezioWin = document.getElementById('ezioChatWindow');
      const ezioTrig = document.getElementById('ezioChatTrigger');
      if (ezioWin) ezioWin.classList.remove('visible');
      if (ezioTrig) ezioTrig.classList.remove('open');
      const projectsEl = document.getElementById('projects');
      if (projectsEl) projectsEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      open();
    });

    if (window.location.hash === '#repwake') {
      open();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initRepwakeModal);
  } else {
    initRepwakeModal();
  }
})();

// ============================================================================
// Hero Project Count Sync & Clean URL Section Navigation
// ============================================================================
(() => {
  if (window.self !== window.top) return;

  function initNavigationAndStats() {
    const heroCountEl = document.getElementById('heroProjectCount');
    if (heroCountEl && Array.isArray(window.PORTFOLIO_PROJECTS)) {
      heroCountEl.textContent = String(window.PORTFOLIO_PROJECTS.length);
    }

    const sectionIds = new Set(['hero', 'projects', 'about', 'services', 'process', 'testimonials', 'contact']);
    document.addEventListener('click', (e) => {
      const anchor = e.target.closest('a[href^="#"]');
      if (!anchor) return;
      const hash = anchor.getAttribute('href');
      if (!hash || hash === '#' || hash === '#repwake') return;
      const id = hash.slice(1);
      if (!sectionIds.has(id)) return;
      const target = document.getElementById(id);
      if (!target) return;

      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      if (window.location.hash) {
        history.replaceState(null, '', window.location.pathname + window.location.search);
      }
    });

    window.addEventListener('hashchange', () => {
      const hash = window.location.hash;
      if (!hash || hash === '#repwake') return;
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'auto', block: 'start' });
        history.replaceState(null, '', window.location.pathname + window.location.search);
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initNavigationAndStats);
  } else {
    initNavigationAndStats();
  }
})();

// ============================================================================
// Tools I Use: Continuous 3D Circular Turntable Carousel
// ============================================================================
(() => {
  if (window.self !== window.top) return;

  function initToolsCarousel() {
    const carousel = document.getElementById('toolsCarousel');
    const ring = document.getElementById('toolsCarouselRing');
    const prevBtn = document.getElementById('toolsPrevBtn');
    const nextBtn = document.getElementById('toolsNextBtn');
    const toggleBtn = document.getElementById('toolsToggleBtn');
    const statusEl = document.getElementById('toolsCarouselStatus');
    if (!carousel || !ring) return;

    const cards = Array.from(ring.querySelectorAll('.tool-ring-card'));
    const count = cards.length;
    if (count === 0) return;

    const theta = 360 / count;
    const FULL_ROTATION_MS = 90000; // 90 seconds per full 360° turntable revolution
    const DEG_PER_MS = 360 / FULL_ROTATION_MS;
    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    let angleDeg = 0; // Continuous ring rotation angle (no jump/reset)
    let targetAngleDeg = null; // Used for smooth manual step glide
    let userPaused = false;
    let isVisibleInViewport = true;
    let rafId = null;
    let lastTs = null;
    let lastActiveIdx = -1;

    let touchStartX = 0;
    let touchStartY = 0;
    let pointerStartX = 0;
    let pointerDown = false;

    function getRadius() {
      if (window.innerWidth <= 640) return 310;
      if (window.innerWidth <= 1024) return 400;
      return 480;
    }

    function getActiveIndex(deg) {
      const rawStep = Math.round(deg / theta);
      return ((rawStep % count) + count) % count;
    }

    function updateToggleUI() {
      if (!toggleBtn) return;
      const pauseIcon = toggleBtn.querySelector('.icon-pause');
      const playIcon = toggleBtn.querySelector('.icon-play');
      const paused = userPaused || reducedMotionQuery.matches;
      toggleBtn.setAttribute('aria-pressed', String(paused));
      toggleBtn.setAttribute('aria-label', paused ? 'Play carousel rotation' : 'Pause carousel rotation');
      if (pauseIcon) pauseIcon.style.display = paused ? 'none' : 'block';
      if (playIcon) playIcon.style.display = paused ? 'block' : 'none';
    }

    function layoutRing() {
      const isReduced = reducedMotionQuery.matches;
      const active = getActiveIndex(angleDeg);
      const radius = getRadius();

      if (isReduced) {
        ring.style.transform = '';
        cards.forEach((card, i) => {
          card.style.transform = '';
          card.classList.toggle('is-active', i === active);
          card.classList.remove('is-neighbor', 'is-back');
          card.setAttribute('aria-current', i === active ? 'true' : 'false');
        });
      } else {
        ring.style.transform = `translateZ(-${radius}px) rotateY(${-angleDeg.toFixed(3)}deg)`;
        cards.forEach((card, i) => {
          card.style.transform = `rotateY(${i * theta}deg) translateZ(${radius}px)`;
          const dist = Math.min(
            (i - active + count) % count,
            (active - i + count) % count
          );
          card.classList.toggle('is-active', dist === 0);
          card.classList.toggle('is-neighbor', dist === 1 || dist === 2);
          card.classList.toggle('is-back', dist > 2);
          card.setAttribute('aria-current', dist === 0 ? 'true' : 'false');
        });
      }

      if (active !== lastActiveIdx) {
        lastActiveIdx = active;
        const activeCard = cards[active];
        const name = activeCard.dataset.toolName || '';
        const cat = activeCard.dataset.toolCategory || '';
        if (statusEl) {
          statusEl.textContent = `${active + 1} / ${count} · ${cat} — ${name}`;
        }
      }
    }

    function shouldAnimate() {
      return !reducedMotionQuery.matches && !document.hidden && isVisibleInViewport && (!userPaused || targetAngleDeg !== null);
    }

    function tick(now) {
      if (!shouldAnimate()) {
        rafId = null;
        lastTs = null;
        return;
      }
      if (lastTs === null) lastTs = now;
      const dt = Math.min(now - lastTs, 100);
      lastTs = now;

      if (targetAngleDeg !== null) {
        const diff = targetAngleDeg - angleDeg;
        if (Math.abs(diff) < 0.15) {
          angleDeg = targetAngleDeg;
          targetAngleDeg = null;
        } else {
          angleDeg += diff * Math.min(1, dt * 0.014);
        }
      } else if (!userPaused) {
        angleDeg += dt * DEG_PER_MS;
      }

      layoutRing();
      rafId = requestAnimationFrame(tick);
    }

    function ensureLoop() {
      if (rafId === null && shouldAnimate()) {
        lastTs = null;
        rafId = requestAnimationFrame(tick);
      }
    }

    function stopLoop() {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      lastTs = null;
    }

    function stepBy(deltaSteps) {
      const baseAngle = targetAngleDeg !== null ? targetAngleDeg : angleDeg;
      const nearestStep = Math.round(baseAngle / theta);
      const nextAngle = (nearestStep + deltaSteps) * theta;
      if (reducedMotionQuery.matches) {
        angleDeg = nextAngle;
        layoutRing();
        cards[getActiveIndex(angleDeg)].scrollIntoView({ behavior: 'auto', block: 'nearest', inline: 'center' });
      } else {
        targetAngleDeg = nextAngle;
        ensureLoop();
      }
    }

    if (prevBtn) prevBtn.addEventListener('click', () => stepBy(-1));
    if (nextBtn) nextBtn.addEventListener('click', () => stepBy(1));

    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        userPaused = !userPaused;
        updateToggleUI();
        if (userPaused && targetAngleDeg === null) {
          stopLoop();
        } else {
          ensureLoop();
        }
      });
    }

    cards.forEach((card, i) => {
      card.addEventListener('click', () => {
        const active = getActiveIndex(targetAngleDeg !== null ? targetAngleDeg : angleDeg);
        if (i === active) return;
        const forward = (i - active + count) % count;
        const backward = (active - i + count) % count;
        stepBy(forward <= backward ? forward : -backward);
      });
    });

    carousel.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepBy(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepBy(1);
      }
    });

    carousel.addEventListener('touchstart', (e) => {
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    }, { passive: true });

    carousel.addEventListener('touchend', (e) => {
      if (reducedMotionQuery.matches) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
        stepBy(dx < 0 ? 1 : -1);
      }
    }, { passive: true });

    carousel.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch') return;
      pointerDown = true;
      pointerStartX = e.clientX;
    });

    window.addEventListener('pointerup', (e) => {
      if (!pointerDown || e.pointerType === 'touch' || reducedMotionQuery.matches) {
        pointerDown = false;
        return;
      }
      pointerDown = false;
      const dx = e.clientX - pointerStartX;
      if (Math.abs(dx) > 40) {
        stepBy(dx < 0 ? 1 : -1);
      }
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stopLoop();
      else ensureLoop();
    });

    if (window.IntersectionObserver) {
      const io = new IntersectionObserver((entries) => {
        isVisibleInViewport = entries[0].isIntersecting;
        if (isVisibleInViewport) ensureLoop();
        else stopLoop();
      }, { threshold: 0.05 });
      io.observe(carousel);
    }

    window.addEventListener('resize', layoutRing, { passive: true });
    if (reducedMotionQuery.addEventListener) {
      reducedMotionQuery.addEventListener('change', () => {
        updateToggleUI();
        layoutRing();
        if (reducedMotionQuery.matches) stopLoop();
        else ensureLoop();
      });
    }

    updateToggleUI();
    layoutRing();
    ensureLoop();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initToolsCarousel);
  } else {
    initToolsCarousel();
  }
})();
