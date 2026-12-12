/**
 * Site header: dropdowns, mobile menu and scroll state.
 *
 * @package tony
 */

( function () {
    var header = document.querySelector( '.site-header' );

    if ( ! header ) return;

    var desktop  = window.matchMedia( '(min-width: 1200px)' );
    var mouse    = window.matchMedia( '(hover: hover)' );
    var burger   = header.querySelector( '.site-header__burger' );
    var nav      = header.querySelector( '.site-nav' );
    var dropdown = Array.prototype.slice.call( header.querySelectorAll( '.site-nav__item_dropdown' ) );

    function setItem( item, open ) {
        item.classList.toggle( 'is-open', open );
        item.querySelector( '.site-nav__top' ).setAttribute( 'aria-expanded', String( open ) );
    }

    function closeItems( except ) {
        dropdown.forEach( function ( item ) {
            item === except || setItem( item, false );
        } );
    }

    function hoverMode() {
        return desktop.matches && mouse.matches;
    }

    dropdown.forEach( function ( item ) {
        var toggle = item.querySelector( '.site-nav__top' );

        // With a mouse the dropdown follows the pointer; a mouse click would only close what hover opened.
        // Keyboard clicks (detail === 0) still toggle it.
        toggle.addEventListener( 'click', function ( e ) {
            if ( hoverMode() && e.detail > 0 ) return;

            var open = ! item.classList.contains( 'is-open' );

            // The language dropdown lives outside the mobile menu and would open over it.
            open && ! nav.contains( item ) && setMenu( false );
            closeItems( item );
            setItem( item, open );
        } );

        item.addEventListener( 'mouseenter', function () {
            if ( ! hoverMode() ) return;

            closeItems( item );
            setItem( item, true );
        } );

        item.addEventListener( 'mouseleave', function () {
            hoverMode() && setItem( item, false );
        } );

        item.addEventListener( 'focusout', function ( e ) {
            desktop.matches && ! item.contains( e.relatedTarget ) && setItem( item, false );
        } );
    } );

    function setMenu( open ) {
        header.classList.toggle( 'is-menu-open', open );

        if ( ! burger ) return;

        burger.setAttribute( 'aria-expanded', String( open ) );

        if ( ! burger.hasAttribute( 'data-label-open' ) ) {
            burger.setAttribute( 'data-label-open', burger.getAttribute( 'aria-label' ) );
        }

        burger.setAttribute( 'aria-label', burger.getAttribute( open ? 'data-label-close' : 'data-label-open' ) );
        closeItems();
    }

    burger && burger.addEventListener( 'click', function () {
        setMenu( ! header.classList.contains( 'is-menu-open' ) );
    } );

    document.addEventListener( 'click', function ( e ) {
        if ( header.contains( e.target ) ) return;

        closeItems();
        setMenu( false );
    } );

    document.addEventListener( 'keydown', function ( e ) {
        if ( e.key !== 'Escape' ) return;

        var open = header.querySelector( '.site-nav__item.is-open' );

        // Below desktop only the language dropdown sits outside the mobile menu, the rest close with the menu.
        if ( open && ( desktop.matches || ! nav.contains( open ) ) ) {
            setItem( open, false );
            open.querySelector( '.site-nav__top' ).focus();
        }
        else if ( header.classList.contains( 'is-menu-open' ) ) {
            setMenu( false );
            burger.focus();
        }
    } );

    desktop.addEventListener( 'change', function () {
        closeItems();
        setMenu( false );
    } );

    // Same-page anchors in the mobile menu scroll the page, the menu should not stay on top of it.
    nav.addEventListener( 'click', function ( e ) {
        var link = e.target.closest( 'a' );

        if ( link && link.hash && link.pathname === location.pathname ) {
            setMenu( false );
        }
    } );

    // White variant turns into base after the first scroll; with data-hide-on-scroll the mobile header
    // slides away while scrolling down.
    var hides   = header.hasAttribute( 'data-hide-on-scroll' );
    var lastY   = 0;
    var ticking = false;

    function update() {
        var y = window.pageYOffset || document.documentElement.scrollTop || 0;

        header.classList.toggle( 'is-scrolled', y > 20 );

        if ( hides && y !== lastY ) {
            header.classList.toggle( 'is-scrolled-away', y > lastY );
            lastY = y;
        }

        ticking = false;
    }

    window.addEventListener( 'scroll', function () {
        if ( ticking ) return;

        ticking = true;
        window.requestAnimationFrame( update );
    }, { passive: true } );

    update();
} )();
