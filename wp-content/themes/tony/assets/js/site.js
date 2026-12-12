/**
 * Small behaviours needed on every page.
 *
 * @package tony
 */

// Same-page anchor links scroll smoothly and stop below the fixed header; href="#" does nothing.
( function () {
    var reducedMotion = matchMedia( '(prefers-reduced-motion: reduce)' );

    document.addEventListener( 'click', function ( e ) {
        var link = e.defaultPrevented ? null : e.target.closest( 'a[href*="#"]' );

        if ( ! link || link.classList.contains( 'w-tab-link' ) ) return;

        if ( link.getAttribute( 'href' ) === '#' ) {
            e.preventDefault();
            return;
        }

        if ( link.host + link.pathname !== location.host + location.pathname || ! /^#[a-zA-Z0-9][\w:.-]*$/.test( link.hash ) ) return;

        var target = document.getElementById( link.hash.slice( 1 ) );

        if ( ! target ) return;

        var header = document.querySelector( 'header' );
        var offset = header && getComputedStyle( header ).position === 'fixed' ? header.offsetHeight : 0;

        e.preventDefault();
        location.hash === link.hash || history.pushState( { hash: link.hash }, '', link.hash );

        window.scrollTo( {
            top: target.getBoundingClientRect().top + window.scrollY - offset,
            behavior: reducedMotion.matches ? 'auto' : 'smooth'
        } );
    } );
} )();

// .fade-in-on-scroll sections rise into place the first time they scroll into view.
( function () {
    var items = document.querySelectorAll( '.fade-in-on-scroll' );

    if ( ! items.length || ! ( 'IntersectionObserver' in window ) || matchMedia( '(prefers-reduced-motion: reduce)' ).matches ) return;

    var HIDDEN  = { opacity: '0', transform: 'translate3d(0, 2rem, 0)' };
    var pending = new WeakSet();

    function reveal( el ) {
        el.style.opacity   = '';
        el.style.transform = '';
        el.animate( [ HIDDEN, { opacity: '1', transform: 'translate3d(0, 0, 0)' } ], 500 );
    }

    // Whatever is already on screen at load stays as painted, so the first view does not blink.
    var observer = new IntersectionObserver( function ( entries ) {
        entries.forEach( function ( entry ) {
            var el = entry.target;

            if ( pending.has( el ) ) {
                if ( entry.isIntersecting ) {
                    observer.unobserve( el );
                    reveal( el );
                }
            }
            else if ( entry.boundingClientRect.top < window.innerHeight ) {
                observer.unobserve( el );
            }
            else {
                pending.add( el );
                el.style.opacity   = HIDDEN.opacity;
                el.style.transform = HIDDEN.transform;
            }
        } );
    }, { rootMargin: '0px 0px -10% 0px' } );

    items.forEach( function ( el ) {
        observer.observe( el );
    } );
} )();

// External links open in a new tab.
document.addEventListener( 'DOMContentLoaded', function () {
    const links = document.querySelectorAll( 'a[href^="http"]:not([href*="' + window.location.hostname + '"])' );
    links.forEach( link => {
        link.setAttribute( 'target', '_blank' );

        let rel = link.getAttribute( 'rel' ) || '';
        if ( ! rel.includes( 'noopener' ) ) {
            rel += ( rel ? ' ' : '' ) + 'noopener';
            link.setAttribute( 'rel', rel.trim() );
        }
    } );
} );

// Telegram CTA links get the start parameter for the current page (or dub_id).
( function () {
    var DEFAULT_LANGUAGE      = 'en';
    var MAX_SITE_START_LENGTH = 64;

    var SUPPORTED_LANGUAGES = ['en', 'ru', 'es', 'tr', 'pt', 'pt-br'];

    var BUTTON_SELECTOR = '[data-tony-cta]:not([data-anchor-btn="true"]), ' + '[data-tony-utm="true"]:not([data-anchor-btn="true"])';

    // Bot links typed into post text carry no data attributes; an explicit start is the editor's choice and stays.
    var BARE_BOT_LINK = /^https?:\/\/(t|telegram)\.me\/tony\/?$/i;

    // Translations copy the EN page's hardcoded site_* start, which would credit the EN page.
    var SITE_BOT_LINK = /^https?:\/\/(t|telegram)\.me\/tony\/?\?start=site(_[^&#]*)?$/i;

    function getPathSegments() {
        return window.location.pathname
            .split( '/' )
            .filter( function ( segment ) {
                return segment !== '';
            } )
            .map( function ( segment ) {
                try {
                    return decodeURIComponent( segment );
                }
                catch ( error ) {
                    return segment;
                }
            } );
    }

    function sanitizeStartPart( value ) {
        return String( value )
            .toLowerCase()
            .replace( /[^a-z0-9_-]+/g, '-' )
            .replace( /-+/g, '-' )
            .replace( /^[-_]+|[-_]+$/g, '' );
    }

    function limitSiteStartParameter( value ) {
        var normalizedValue = value.replace( /[-_]+$/g, '' );

        if ( normalizedValue.length <= MAX_SITE_START_LENGTH ) {
            return normalizedValue;
        }

        var shortened     = normalizedValue.slice( 0, MAX_SITE_START_LENGTH );
        var nextCharacter = normalizedValue.charAt( MAX_SITE_START_LENGTH );

        var wordIsComplete = /[-_]/.test( nextCharacter );

        if ( ! wordIsComplete ) {
            var lastHyphenIndex     = shortened.lastIndexOf( '-' );
            var lastUnderscoreIndex = shortened.lastIndexOf( '_' );
            var lastSeparatorIndex  = Math.max( lastHyphenIndex, lastUnderscoreIndex );

            if ( lastSeparatorIndex > 0 ) {
                shortened = shortened.slice( 0, lastSeparatorIndex );
            }
        }

        return shortened.replace( /[-_]+$/g, '' );
    }

    function getPageData() {
        var segments = getPathSegments();
        var language = DEFAULT_LANGUAGE;

        if ( segments.length > 0 && SUPPORTED_LANGUAGES.indexOf( segments[ 0 ].toLowerCase() ) !== -1 ) {
            language = segments.shift().toLowerCase();
        }

        return {
            language: sanitizeStartPart( language ) || DEFAULT_LANGUAGE,
            segments: segments
                .map( function ( segment ) {
                    return sanitizeStartPart( segment );
                } )
                .filter( function ( segment ) {
                    return segment !== '';
                } ),
        };
    }

    function buildSiteStartParameter() {
        var pageData = getPageData();
        var parts    = [
            'site',
            pageData.language
        ];

        if ( pageData.segments.length === 0 ) {
            parts.push( 'main' );
        }
        else {
            parts = parts.concat( pageData.segments );
        }

        return limitSiteStartParameter( parts.join( '_' ) );
    }

    function buildTonyLink() {
        var searchParams = new URLSearchParams( window.location.search );
        var dubId        = searchParams.get( 'dub_id' );

        if ( dubId ) {
            return 'https://t.me/tony?start=' + encodeURIComponent( 'dub_' + dubId );
        }

        return 'https://t.me/tony?start=' + encodeURIComponent( buildSiteStartParameter() );
    }

    function applyTonyLinks() {
        var link       = buildTonyLink();
        var buttons    = document.querySelectorAll( BUTTON_SELECTOR );
        var translated = getPageData().language !== DEFAULT_LANGUAGE;

        buttons.forEach( function ( button ) {
            // A start link would open a private chat instead of the group picker.
            if ( /[?&]startgroup=/.test( button.getAttribute( 'href' ) || '' ) ) {
                return;
            }

            button.setAttribute( 'href', link );
        } );

        document.querySelectorAll( 'a[href*=".me/tony"]:not([data-anchor-btn="true"])' ).forEach( function ( anchor ) {
            var href = anchor.getAttribute( 'href' ).trim();

            if ( BARE_BOT_LINK.test( href ) || ( translated && SITE_BOT_LINK.test( href ) ) ) {
                anchor.setAttribute( 'href', link );
            }
        } );
    }

    if ( document.readyState === 'loading' ) {
        document.addEventListener( 'DOMContentLoaded', applyTonyLinks );
    }
    else {
        applyTonyLinks();
    }
} )();

// Footer "Show more" that expands the column in place instead of linking to a page.
( function () {
    var reducedMotion = matchMedia( '(prefers-reduced-motion: reduce)' );

    document.querySelectorAll( '[data-footer-expand]' ).forEach( function ( button ) {
        var list = document.getElementById( button.getAttribute( 'aria-controls' ) );

        if ( ! list ) return;

        var extra = list.querySelectorAll( 'li[hidden]' );
        var animation;

        function setHidden( hidden ) {
            extra.forEach( function ( item ) {
                item.hidden = hidden;
            } );
        }

        button.addEventListener( 'click', function () {
            var open = button.getAttribute( 'aria-expanded' ) !== 'true';
            var from = list.offsetHeight;

            button.setAttribute( 'aria-expanded', String( open ) );
            animation && animation.cancel();
            setHidden( ! open );

            if ( reducedMotion.matches ) return;

            var to = list.offsetHeight;

            // Collapsing items stay in place until the list has shrunk over them.
            setHidden( false );
            list.style.overflow = 'hidden';
            animation = list.animate( { height: [ from + 'px', to + 'px' ] }, { duration: 300, easing: 'ease-out' } );
            animation.onfinish = function () {
                setHidden( ! open );
                list.style.overflow = '';
            };
        } );
    } );
} )();
