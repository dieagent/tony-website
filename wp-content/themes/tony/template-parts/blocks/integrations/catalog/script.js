( function () {
    const directory = document.querySelector( '[data-integrations-directory]' );

    if ( ! directory ) {
        return;
    }

    let controller = null;
    let timer      = 0;

    // Columns taller than the viewport stick by their bottom edge, which CSS alone can't know.
    const columns      = new ResizeObserver( ( entries ) => entries.forEach( ( { target } ) => {
        target.style.setProperty( '--sticky-height', target.offsetHeight + 'px' );
    } ) );
    const watchColumns = () => {
        columns.disconnect();
        directory.querySelectorAll( '.integrations-catalog__categories, .integrations-catalog__results' ).forEach( ( column ) => columns.observe( column ) );
    };

    watchColumns();

    async function load( url, { push = true, scroll = false, search = false } = {} ) {
        controller?.abort();
        const current = controller = new AbortController();
        directory.classList.add( 'is-loading' );
        directory.classList.toggle( 'is-searching', search );

        try {
            const response = await fetch( url, { signal: current.signal } );
            const html     = await response.text();
            const fresh    = new DOMParser().parseFromString( html, 'text/html' ).querySelector( '[data-integrations-directory]' );

            if ( ! fresh ) {
                throw new Error( 'Directory not found' );
            }

            const input  = directory.querySelector( 'input[name="q"]' );
            const typing = input && document.activeElement === input;

            // On mobile the chips scroll sideways, so the new list must not jump back to the first one.
            const chipsLeft = directory.querySelector( '.integrations-catalog__categories-list' ).scrollLeft;

            // The search field keeps focus and caret while results are swapped around it.
            directory.querySelector( '.integrations-catalog__categories' ).replaceWith( fresh.querySelector( '.integrations-catalog__categories' ) );
            directory.querySelector( '.integrations-catalog__categories-list' ).scrollLeft = chipsLeft;
            directory.querySelector( '.integrations-catalog__results' ).replaceWith( fresh.querySelector( '.integrations-catalog__results' ) );
            watchColumns();

            if ( ! typing ) {
                directory.querySelector( '[data-directory-search]' ).replaceWith( fresh.querySelector( '[data-directory-search]' ) );
            }
            else {
                const hidden = fresh.querySelector( '[data-directory-search] input[name="category"]' );
                directory.querySelector( '[data-directory-search] input[name="category"]' )?.remove();

                if ( hidden ) {
                    input.before( hidden );
                }
            }

            history[ push ? 'pushState' : 'replaceState' ]( null, '', url );

            if ( scroll ) {
                directory.scrollIntoView( { behavior: 'smooth' } );
            }
        }
        catch ( error ) {
            if ( error.name !== 'AbortError' ) {
                window.location.href = url;
            }
        }
        finally {
            // An aborted request settles after its replacement has started and must not clear its state.
            if ( controller === current ) {
                directory.classList.remove( 'is-loading', 'is-searching' );
            }
        }
    }

    function searchUrl( form ) {
        const url = new URL( form.action );
        new FormData( form ).forEach( ( value, key ) => {
            if ( String( value ).trim() !== '' ) {
                url.searchParams.set( key, String( value ).trim() );
            }
        } );

        return url.toString();
    }

    directory.addEventListener( 'click', ( event ) => {
        const clear = event.target.closest( '[data-directory-clear]' );

        if ( clear ) {
            const input = clear.form.elements.q;
            input.value = '';
            input.focus();
            clearTimeout( timer );
            load( searchUrl( clear.form ), { push: false, search: true } );
            return;
        }

        const link = event.target.closest( 'a[data-directory-link]' );

        if ( ! link || event.metaKey || event.ctrlKey || event.shiftKey ) {
            return;
        }

        // A category picked from the sticky chips deep in the list should show the new list from its start.
        const scrolledPast = directory.getBoundingClientRect().top < 0;

        event.preventDefault();
        load( link.href, { scroll: !! link.closest( '.integrations-catalog__pagination' ) || scrolledPast } );
    } );

    directory.addEventListener( 'submit', ( event ) => {
        const form = event.target.closest( '[data-directory-search]' );

        if ( form ) {
            event.preventDefault();
            clearTimeout( timer );
            load( searchUrl( form ), { search: true } );
        }
    } );

    directory.addEventListener( 'input', ( event ) => {
        const form = event.target.closest( '[data-directory-search]' );

        if ( form ) {
            clearTimeout( timer );
            timer = setTimeout( () => load( searchUrl( form ), { push: false, search: true } ), 300 );
        }
    } );

    window.addEventListener( 'popstate', () => load( window.location.href, { push: false } ) );
} )();
