( function () {
    const nav = document.querySelector( '.blog-tabs' );

    if ( ! nav ) {
        return;
    }

    const list   = nav.querySelector( '.blog-tabs__list' );
    const active = list.querySelector( '.is-active' );

    const update = () => {
        const max = list.scrollWidth - list.clientWidth;

        nav.classList.toggle( 'is-start', list.scrollLeft <= 1 );
        nav.classList.toggle( 'is-end', list.scrollLeft >= max - 1 );
    };

    // The active category may sit past the visible edge after navigating from another tab.
    if ( active ) {
        list.scrollLeft = active.offsetLeft - ( list.clientWidth - active.offsetWidth ) / 2;
    }

    nav.querySelectorAll( '.blog-tabs__arrow' ).forEach( arrow => {
        const direction = arrow.classList.contains( 'blog-tabs__arrow_prev' ) ? -1 : 1;

        arrow.addEventListener( 'click', () => {
            list.scrollBy( { left: direction * list.clientWidth * 0.7, behavior: 'smooth' } );
        } );
    } );

    list.addEventListener( 'scroll', update, { passive: true } );
    window.addEventListener( 'resize', update );
    update();
} )();
