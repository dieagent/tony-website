// Block styles arrive asynchronously, Swiper would measure slides before their width is set.
window.addEventListener( 'load', function () {
    const mobile = window.matchMedia( '(max-width: 767px)' );
    const reducedMotion = window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches;

    document.querySelectorAll( '[data-blog-slider]' ).forEach( function ( slider ) {
        const track = slider.querySelector( '.blog-listing-cards' );
        const slides = Array.from( track.children );
        let swiper = null;

        const setClasses = function ( enabled ) {
            slider.classList.toggle( 'swiper', enabled );
            track.classList.toggle( 'swiper-wrapper', enabled );
            slides.forEach( function ( slide ) {
                slide.classList.toggle( 'swiper-slide', enabled );
            } );
        };

        const updateMode = function () {
            if ( mobile.matches && ! swiper ) {
                setClasses( true );
                track.scrollLeft = 0;

                swiper = new Swiper( slider, {
                    slidesPerView: 'auto',
                    spaceBetween: parseFloat( getComputedStyle( document.documentElement ).fontSize ),
                    watchOverflow: true,
                    speed: reducedMotion ? 0 : 300,
                } );
            } else if ( ! mobile.matches && swiper ) {
                swiper.destroy( true, true );
                swiper = null;
                setClasses( false );
            }
        };

        mobile.addEventListener( 'change', updateMode );
        updateMode();
    } );
} );
