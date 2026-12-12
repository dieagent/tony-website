/**
 * Tabs (.w-tabs): switches w--current / w--tab-active and cross-fades the
 * panes using the data-duration-in/out and data-easing set in Webflow.
 *
 * @package tony
 */
( function () {
    // Easing names from Webflow's animation library that CSS does not know.
    var EASINGS = {
        'ease-out-quad': 'cubic-bezier(0.25, 0.46, 0.45, 0.94)'
    };

    var KEY_STEPS = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 };

    function childrenWith( parent, className ) {
        return parent ? Array.prototype.filter.call( parent.children, function ( el ) {
            return el.classList.contains( className );
        } ) : [];
    }

    function initTabs( tabs, index ) {
        var menu     = childrenWith( tabs, 'w-tab-menu' )[ 0 ];
        var links    = childrenWith( menu, 'w-tab-link' );
        var panes    = childrenWith( childrenWith( tabs, 'w-tab-content' )[ 0 ], 'w-tab-pane' );
        var easing   = tabs.getAttribute( 'data-easing' ) || 'ease';
        var intro    = parseInt( tabs.getAttribute( 'data-duration-in' ), 10 ) || 0;
        var outro    = parseInt( tabs.getAttribute( 'data-duration-out' ), 10 ) || 0;
        var prefix   = 'w-tabs-' + index + '-data-w-';
        var current  = null;
        var fadeOuts = [];

        easing = EASINGS[ easing ] || easing;

        if ( ! menu || ! links.length ) return;

        menu.setAttribute( 'role', 'tablist' );

        links.forEach( function ( link, i ) {
            var pane = panes[ i ];

            link.setAttribute( 'tabindex', '-1' );

            if ( pane ) {
                link.id || ( link.id = prefix + 'tab-' + i );
                pane.id || ( pane.id = prefix + 'pane-' + i );
                link.href = '#' + pane.id;
                link.setAttribute( 'role', 'tab' );
                link.setAttribute( 'aria-controls', pane.id );
                link.setAttribute( 'aria-selected', 'false' );
                pane.setAttribute( 'role', 'tabpanel' );
                pane.setAttribute( 'aria-labelledby', link.id );
            }

            link.addEventListener( 'click', function ( e ) {
                e.preventDefault();
                select( link.getAttribute( 'data-w-tab' ) );
            } );

            link.addEventListener( 'keydown', function ( e ) {
                var target = e.key === 'Home' ? 0 : e.key === 'End' ? links.length - 1 : null;

                if ( e.key in KEY_STEPS ) {
                    target = ( links.indexOf( link ) + KEY_STEPS[ e.key ] + links.length ) % links.length;
                }

                if ( target !== null ) {
                    e.preventDefault();
                    select( links[ target ].getAttribute( 'data-w-tab' ) );
                }
            } );
        } );

        function showCurrent( animate ) {
            panes.forEach( function ( pane ) {
                var active = pane.getAttribute( 'data-w-tab' ) === current;
                var shown  = pane.classList.contains( 'w--tab-active' );

                pane.classList.toggle( 'w--tab-active', active );

                if ( animate && active && ! shown && intro ) {
                    pane.animate( { opacity: [ 0, 1 ] }, { duration: intro, easing: easing } );
                }
            } );
        }

        function select( tab, immediate ) {
            if ( ! tab || tab === current ) return;
            current = tab;

            links.forEach( function ( link ) {
                var active = link.getAttribute( 'data-w-tab' ) === tab;

                link.classList.toggle( 'w--current', active );
                link.setAttribute( 'aria-selected', active ? 'true' : 'false' );
                active ? link.removeAttribute( 'tabindex' ) : link.setAttribute( 'tabindex', '-1' );
                active && ! immediate && link.focus( { preventScroll: true } );
            } );

            fadeOuts.forEach( function ( animation ) {
                animation.cancel();
            } );
            fadeOuts = [];

            var leaving = panes.filter( function ( pane ) {
                return pane.classList.contains( 'w--tab-active' ) && pane.getAttribute( 'data-w-tab' ) !== tab;
            } );

            if ( immediate || ! outro || ! leaving.length ) {
                showCurrent( ! immediate );
                return;
            }

            fadeOuts = leaving.map( function ( pane ) {
                return pane.animate( { opacity: [ 1, 0 ] }, { duration: outro, easing: easing, fill: 'forwards' } );
            } );

            fadeOuts[ 0 ].onfinish = function () {
                fadeOuts.forEach( function ( animation ) {
                    animation.cancel();
                } );
                fadeOuts = [];
                showCurrent( true );
            };
        }

        var initial = links.filter( function ( link ) {
            return link.classList.contains( 'w--current' );
        } )[ 0 ];

        initial && select( initial.getAttribute( 'data-w-tab' ), true );
    }

    document.querySelectorAll( '.w-tabs' ).forEach( initTabs );
} )();
