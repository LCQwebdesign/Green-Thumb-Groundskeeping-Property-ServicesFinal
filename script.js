let mobileMenuToggle
let mobileMenu
let servicesCarousel
let servicesCarouselPrev
let servicesCarouselNext
let autoScrollInterval
let currentCarouselIndex = 0
let galleryObserver
let transformationsCarousel
let transformationsTrack
let currentTransformIndex = 0
let transformationsAutoScroll

function toggleMobileMenu() {
  if (mobileMenu.classList.contains('hidden')) {
    mobileMenu.classList.remove('hidden')
    mobileMenu.style.maxHeight = mobileMenu.scrollHeight + 'px'
  } else {
    mobileMenu.classList.add('hidden')
    mobileMenu.style.maxHeight = '0px'
  }
}

function closeMobileMenu() {
  mobileMenu.classList.add('hidden')
  mobileMenu.style.maxHeight = '0px'
}

function getVisibleItems() {
  if (window.innerWidth >= 1024) return 4
  if (window.innerWidth >= 768) return 2
  return 1
}

function getCarouselItems() {
  if (!servicesCarousel) return []
  return Array.from(servicesCarousel.children)
}

function scrollCarousel(direction) {
  const items = getCarouselItems()
  if (items.length === 0) return

  const visibleItems = getVisibleItems()
  const maxIndex = Math.max(0, items.length - visibleItems)

  if (direction === 1) {
    currentCarouselIndex = currentCarouselIndex >= maxIndex ? 0 : currentCarouselIndex + 1
  } else {
    currentCarouselIndex = currentCarouselIndex <= 0 ? maxIndex : currentCarouselIndex - 1
  }

  const itemWidth = items[0].offsetWidth
  const offset = currentCarouselIndex * itemWidth
  servicesCarousel.style.transform = `translateX(-${offset}px)`
}

function startAutoScroll() {
  stopAutoScroll()
  autoScrollInterval = setInterval(() => {
    scrollCarousel(1)
  }, 4000)
}

function stopAutoScroll() {
  if (autoScrollInterval) {
    clearInterval(autoScrollInterval)
    autoScrollInterval = null
  }
}

function init() {
  // Mobile menu toggle
  mobileMenuToggle = document.querySelector('[data-landingsite-mobile-menu-toggle]')
  mobileMenu = document.querySelector('[data-landingsite-mobile-menu]')

  if (mobileMenuToggle && mobileMenu) {
    mobileMenuToggle.addEventListener('click', toggleMobileMenu)
    const mobileLinks = mobileMenu.querySelectorAll('a')
    mobileLinks.forEach((link) => {
      link.addEventListener('click', closeMobileMenu)
    })
  }

  // Services carousel
  servicesCarousel = document.querySelector('[data-services-carousel]')
  servicesCarouselPrev = document.querySelector('[data-services-carousel-prev]')
  servicesCarouselNext = document.querySelector('[data-services-carousel-next]')

  if (servicesCarousel) {
    if (servicesCarouselPrev) {
      servicesCarouselPrev.addEventListener('click', (e) => {
        e.preventDefault()
        e.stopPropagation()
        stopAutoScroll()
        scrollCarousel(-1)
        startAutoScroll()
      })
    }

    if (servicesCarouselNext) {
      servicesCarouselNext.addEventListener('click', (e) => {
        e.preventDefault()
        e.stopPropagation()
        stopAutoScroll()
        scrollCarousel(1)
        startAutoScroll()
      })
    }

    // Touch/swipe support
    let touchStartX = 0
    let touchEndX = 0

    servicesCarousel.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX
      stopAutoScroll()
    }, { passive: true })

    servicesCarousel.addEventListener('touchend', (e) => {
      touchEndX = e.changedTouches[0].screenX
      const swipeThreshold = 50
      if (touchStartX - touchEndX > swipeThreshold) {
        scrollCarousel(1)
      } else if (touchEndX - touchStartX > swipeThreshold) {
        scrollCarousel(-1)
      }
      startAutoScroll()
    }, { passive: true })

    const items = getCarouselItems()
    if (items.length > 0) {
      const itemWidth = items[0].offsetWidth
      servicesCarousel.style.transform = `translateX(0px)`
      servicesCarousel.style.transition = 'transform 0.5s ease-in-out'
    }

    startAutoScroll()
  }

  if (servicesCarousel) {
    servicesCarousel.addEventListener('mouseenter', stopAutoScroll)
    servicesCarousel.addEventListener('mouseleave', startAutoScroll)
  }

  // Gallery scroll reveal animation
  const galleryCards = document.querySelectorAll('.gallery-card')
  if (galleryCards.length > 0) {
    galleryObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry, index) => {
        if (entry.isIntersecting) {
          setTimeout(() => {
            entry.target.classList.remove('opacity-0', 'translate-y-8')
            entry.target.classList.add('opacity-100', 'translate-y-0')
          }, index * 100)
          galleryObserver.unobserve(entry.target)
        }
      })
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' })
    galleryCards.forEach((card) => galleryObserver.observe(card))
  }

  // Transformations Carousel
  transformationsCarousel = document.querySelector('[data-transformations-carousel]')
  transformationsTrack = document.querySelector('[data-carousel-track]')
  const prevBtn = document.querySelector('[data-carousel-prev]')
  const nextBtn = document.querySelector('[data-carousel-next]')
  const dots = document.querySelectorAll('[data-dot]')

  if (transformationsCarousel && transformationsTrack) {
    const items = transformationsTrack.querySelectorAll('[data-carousel-item]')

    function goToSlide(index) {
      if (index < 0) index = items.length - 1
      if (index >= items.length) index = 0
      currentTransformIndex = index
      const offset = index * 100
      transformationsTrack.style.transform = `translateX(-${offset}%)`
      dots.forEach((dot, i) => {
        if (i === index) {
          dot.classList.remove('bg-white/30')
          dot.classList.add('bg-white', 'w-6')
        } else {
          dot.classList.add('bg-white/30')
          dot.classList.remove('bg-white', 'w-6')
        }
      })
    }

    function startTransformAutoScroll() {
      stopTransformAutoScroll()
      transformationsAutoScroll = setInterval(() => {
        goToSlide(currentTransformIndex + 1)
      }, 5000)
    }

    function stopTransformAutoScroll() {
      if (transformationsAutoScroll) {
        clearInterval(transformationsAutoScroll)
        transformationsAutoScroll = null
      }
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', (e) => {
        e.preventDefault()
        stopTransformAutoScroll()
        goToSlide(currentTransformIndex - 1)
        startTransformAutoScroll()
      })
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', (e) => {
        e.preventDefault()
        stopTransformAutoScroll()
        goToSlide(currentTransformIndex + 1)
        startTransformAutoScroll()
      })
    }

    dots.forEach((dot) => {
      dot.addEventListener('click', (e) => {
        e.preventDefault()
        stopTransformAutoScroll()
        const index = parseInt(dot.dataset.index)
        goToSlide(index)
        startTransformAutoScroll()
      })
    })

    // Touch/swipe support
    let touchStartX = 0
    let touchEndX = 0

    transformationsCarousel.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX
      stopTransformAutoScroll()
    }, { passive: true })

    transformationsCarousel.addEventListener('touchend', (e) => {
      touchEndX = e.changedTouches[0].screenX
      const swipeThreshold = 50
      if (touchStartX - touchEndX > swipeThreshold) {
        goToSlide(currentTransformIndex + 1)
      } else if (touchEndX - touchStartX > swipeThreshold) {
        goToSlide(currentTransformIndex - 1)
      }
      startTransformAutoScroll()
    }, { passive: true })

    goToSlide(0)
    startTransformAutoScroll()
    transformationsCarousel.addEventListener('mouseenter', stopTransformAutoScroll)
    transformationsCarousel.addEventListener('mouseleave', startTransformAutoScroll)
  }
}

function teardown() {
  if (mobileMenuToggle) {
    mobileMenuToggle.removeEventListener('click', toggleMobileMenu)
  }
  stopAutoScroll()
  if (servicesCarousel) {
    servicesCarousel.removeEventListener('mouseenter', stopAutoScroll)
    servicesCarousel.removeEventListener('mouseleave', startAutoScroll)
  }
  if (galleryObserver) {
    galleryObserver.disconnect()
    galleryObserver = null
  }
  // Transformations carousel hover listeners are scoped inside init; no teardown needed on static GitHub Pages.
  if (transformationsAutoScroll) {
    clearInterval(transformationsAutoScroll)
    transformationsAutoScroll = null
  }
}

document.addEventListener('DOMContentLoaded', () => {
  init();

  const form = document.querySelector('[data-landingsite-contact-form]');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const button = form.querySelector('button[type="submit"]');
      if (button) {
        const originalText = button.textContent;
        button.textContent = 'Request Sent';
        button.disabled = true;
        setTimeout(() => {
          button.textContent = originalText;
          button.disabled = false;
          form.reset();
        }, 1800);
      }
    });
  }
});
