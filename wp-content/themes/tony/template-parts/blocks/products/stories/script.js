document.addEventListener( 'DOMContentLoaded', function () {
    const reducedMotion = window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches;

    document.querySelectorAll( '[data-stories-slider]' ).forEach( function ( slider ) {
        const viewport = slider.querySelector( '.swiper' );
        const fills = Array.from( slider.querySelectorAll( '[data-stories-progress-fill]' ) );
        const count = slider.querySelector( '[data-stories-count]' );
        const prevButton = slider.querySelector( '[data-stories-prev]' );
        const nextButton = slider.querySelector( '[data-stories-next]' );
        const slidesCount = fills.length;

        if ( ! viewport || ! slidesCount ) return;

        function setFill( index, value ) {
            fills[ index ].style.transform = 'scaleX(' + value + ')';
        }

        new Swiper( viewport, {
            loop: slidesCount > 1,
            speed: reducedMotion ? 0 : 500,
            simulateTouch: false,
            autoplay: slidesCount > 1 && {
                delay: 7000,
                disableOnInteraction: false,
            },
            navigation: {
                prevEl: prevButton,
                nextEl: nextButton,
                disabledClass: 'is-disabled',
            },
            // Swiper overwrites button labels with its English defaults otherwise.
            a11y: {
                prevSlideMessage: prevButton.getAttribute( 'aria-label' ),
                nextSlideMessage: nextButton.getAttribute( 'aria-label' ),
            },
            on: {
                realIndexChange: function ( swiper ) {
                    fills.forEach( function ( fill, index ) {
                        setFill( index, index < swiper.realIndex ? 1 : 0 );
                    } );

                    count.textContent = swiper.realIndex + 1 + '/' + slidesCount;
                },
                autoplayTimeLeft: function ( swiper, timeLeft, progress ) {
                    setFill( swiper.realIndex, 1 - progress );
                },
            },
        } );
    } );
} );
