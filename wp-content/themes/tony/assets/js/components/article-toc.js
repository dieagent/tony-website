/**
 * Table of contents built from the article headings, with smooth scroll and
 * the active item highlighted. Legal pages keep the Webflow markup
 * (.article-about__nav), posts use a [data-toc] list inside a collapsible nav.
 *
 * @package tony
 */
( function () {
    const MOBILE = window.matchMedia( '(max-width: 991px)' );

    function variants() {
        const list = [];

        document.querySelectorAll( '[data-toc]' ).forEach( ( nav ) => {
            list.push( {
                nav,
                root: nav.closest( 'nav' ),
                content: document.querySelector( nav.dataset.toc ),
                headings: 'h2, h3',
                item: ( level ) => `post-toc__item post-toc__item_level_${level}`,
                link: 'post-toc__link',
                active: 'is-active',
            } );
        } );

        const legacy = document.querySelector( '.article-about__nav' );

        if ( legacy ) {
            list.push( {
                nav: legacy,
                content: document.querySelector( '.article-body__content' ),
                headings: 'h2, h3, h4, h5, h6',
                indent: true,
                link: 'article-about__nav-link',
                active: 'article-about__nav-link_active',
            } );
        }

        return list;
    }

    function build( toc ) {
        if ( ! toc.content ) return;

        const headers = Array.from( toc.content.querySelectorAll( toc.headings ) ).filter( ( h ) => h.textContent.trim() !== '' );
        const links   = [];

        toc.nav.innerHTML = '';

        headers.forEach( ( header, index ) => {
            header.id = header.id || `anchor-${index + 1}`;

            const level = parseInt( header.tagName.slice( 1 ), 10 );
            const item  = document.createElement( 'li' );
            const link  = document.createElement( 'a' );

            link.href        = `#${header.id}`;
            link.className   = toc.link;
            link.textContent = header.textContent.trim();

            if ( toc.item ) {
                item.className = toc.item( level );
            }

            if ( toc.indent ) {
                item.style.marginLeft = `${Math.max( 0, level - 1 )}rem`;
            }

            link.addEventListener( 'click', ( e ) => {
                e.preventDefault();
                toggle( toc, false );
                header.scrollIntoView( { behavior: 'smooth' } );
            } );

            item.appendChild( link );
            toc.nav.appendChild( item );
            links.push( link );
        } );

        if ( toc.root ) {
            toc.root.hidden = headers.length === 0;
            toc.root.querySelector( '[aria-expanded]' )?.addEventListener( 'click', () => toggle( toc ) );
        }

        let frame  = 0;
        let active = -1;

        const highlight = () => {
            frame = 0;

            const line  = window.innerHeight / 2.5;
            let current = -1;

            headers.forEach( ( header, index ) => {
                if ( header.getBoundingClientRect().top <= line ) current = index;
            } );

            if ( current === active ) return;

            active = current;
            links.forEach( ( link, index ) => link.classList.toggle( toc.active, index === current ) );
            reveal( toc.nav, links[ current ] );
        };

        window.addEventListener( 'scroll', () => {
            frame = frame || requestAnimationFrame( highlight );
        }, { passive: true } );

        highlight();
    }

    // Long lists scroll on their own; scrollIntoView would also move the page.
    function reveal( list, link ) {
        if ( ! link || list.scrollHeight <= list.clientHeight ) return;

        const top    = link.offsetTop - list.offsetTop;
        const bottom = top + link.offsetHeight;

        if ( top < list.scrollTop ) {
            list.scrollTo( { top, behavior: 'smooth' } );
        }
        else if ( bottom > list.scrollTop + list.clientHeight ) {
            list.scrollTo( { top: bottom - list.clientHeight, behavior: 'smooth' } );
        }
    }

    // The post list collapses only below 992px, where it sits above the article.
    function toggle( toc, open ) {
        if ( ! toc.root || ( open === false && ! MOBILE.matches ) ) return;

        const button = toc.root.querySelector( '[aria-expanded]' );
        const state  = open ?? button.getAttribute( 'aria-expanded' ) !== 'true';

        button.setAttribute( 'aria-expanded', String( state ) );
        toc.root.classList.toggle( 'is-open', state );
    }

    function init() {
        variants().forEach( build );
    }

    if ( document.readyState === 'loading' ) {
        document.addEventListener( 'DOMContentLoaded', init );
    }
    else {
        init();
    }
} )();
