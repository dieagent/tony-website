document.addEventListener( 'DOMContentLoaded', function () {
    if ( typeof Swiper === 'undefined' ) return;

    document.querySelectorAll( '.light-slider' ).forEach( function ( slider ) {
        const cards = slider.querySelector( '.light-slider__cards' );
        const track = slider.querySelector( '.light-slider__track' );
        const slides = Array.from( slider.querySelectorAll( '.light-slider__slide' ) );
        const controls = slider.querySelector( '.light-slider__controls' );

        if ( ! cards || ! track || ! slides.length || ! controls ) return;

        const pagination = document.createElement( 'div' );
        pagination.className = 'light-slider__pagination';
        controls.appendChild( pagination );

        const bulletLabel = controls.dataset.bulletLabel || 'Go to slide %d';
        const touchLayout = window.matchMedia( '(max-width: 991px)' );
        const desktop = slider.dataset.sliderDesktop === 'true';
        let swiper;
        let activeIndex = 0;

        const updateMode = function () {
            if ( ( desktop || touchLayout.matches ) && ! swiper ) {
                cards.classList.add( 'swiper' );
                track.classList.add( 'swiper-wrapper' );
                slides.forEach( function ( slide ) {
                    slide.classList.add( 'swiper-slide' );
                } );
                track.scrollLeft = 0;

                const rem = parseFloat( getComputedStyle( document.documentElement ).fontSize );

                swiper = new Swiper( cards, {
                    initialSlide: activeIndex,
                    slidesPerView: 'auto',
                    spaceBetween: rem,
                    slidesOffsetBefore: rem,
                    slidesOffsetAfter: rem,
                    watchOverflow: true,
                    breakpoints: {
                        768: {
                            slidesOffsetBefore: rem * 2,
                            slidesOffsetAfter: rem * 2,
                        },
                        992: {
                            slidesOffsetBefore: function () {
                                return desktop ? Math.max( rem * 2, ( window.innerWidth - cards.parentElement.clientWidth ) / 2 ) : rem * 2;
                            },
                            slidesOffsetAfter: rem * 2,
                        },
                    },
                    speed: window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches ? 0 : 300,
                    navigation: {
                        prevEl: controls.querySelector( '.light-slider__nav-btn:not(.light-slider__nav-btn_next)' ),
                        nextEl: controls.querySelector( '.light-slider__nav-btn_next' ),
                        disabledClass: 'is-disabled',
                    },
                    pagination: {
                        el: pagination,
                        clickable: true,
                        bulletClass: 'light-slider__pagination-bullet',
                        bulletActiveClass: 'is-active',
                        renderBullet: function ( index, className ) {
                            return '<button type="button" class="' + className + '" aria-label="' + bulletLabel.replace( '%d', index + 1 ) + '"></button>';
                        },
                    },
                } );
            } else if ( ! desktop && ! touchLayout.matches && swiper ) {
                activeIndex = swiper.activeIndex;
                swiper.destroy( true, true );
                swiper = null;
                cards.classList.remove( 'swiper' );
                track.classList.remove( 'swiper-wrapper' );
                slides.forEach( function ( slide ) {
                    slide.classList.remove( 'swiper-slide' );
                } );
                pagination.replaceChildren();
            }
        };

        touchLayout.addEventListener( 'change', updateMode );
        updateMode();
    } );
} );
