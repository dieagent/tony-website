( function () {
    const update = wrap => {
        const max = wrap.scrollWidth - wrap.clientWidth;

        wrap.classList.toggle( 'is-start', wrap.scrollLeft <= 1 );
        wrap.classList.toggle( 'is-end', wrap.scrollLeft >= max - 1 );
    };

    // The table is watched too: its width changes when fonts load without resizing the wrapper.
    const observer = new ResizeObserver( entries => {
        entries.forEach( entry => update( entry.target.closest( '.post-table' ) ) );
    } );

    document.querySelectorAll( '.post-table' ).forEach( wrap => {
        wrap.addEventListener( 'scroll', () => update( wrap ), { passive: true } );
        observer.observe( wrap );
        observer.observe( wrap.firstElementChild );
    } );
} )();
