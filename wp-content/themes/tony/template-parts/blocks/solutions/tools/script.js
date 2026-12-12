/**
 * Scroll parallax for integrations section on Solutions pages.
 *
 * @package tony
 */

( () => {
    const initSolutionIntegrationsParallax = () => {
        const DESKTOP_QUERY = '(min-width: 768px) and (prefers-reduced-motion: no-preference)';
        const desktopMedia  = window.matchMedia( DESKTOP_QUERY );

        const settings = {
            animationStart: 0.03,
            animationEnd: 0.95,
            startPlaneViewportRatio: 0.15,
            maxStartPlaneOffset: 260,
            minStartPlaneOffset: 160,
        };

        const itemTimings = [
            {start: 0.02, end: 0.68}, // label
            {start: 0.0, end: 0.84},  // Google Analytics
            {start: 0.08, end: 0.92}, // Ahrefs
            {start: 0.02, end: 0.7},  // Google Sheets
            {start: 0.18, end: 0.96}, // Amplitude
            {start: 0.1, end: 0.78},  // Google Ads
            {start: 0.22, end: 1.0},  // Slack
            {start: 0.06, end: 0.88}, // Meta
            {start: 0.14, end: 0.74}, // TikTok
            {start: 0.24, end: 0.98}, // HubSpot
            {start: 0.12, end: 0.82}, // LinkedIn
            {start: 0.2, end: 0.9},   // Klaviyo
        ];

        const clamp = ( value, min = 0, max = 1 ) => Math.min( Math.max( value, min ), max );

        const easeOutCubic = ( progress ) => 1 - Math.pow( 1 - progress, 3 );

        const blocks = Array.from( document.querySelectorAll( '.solution-int__animate' ) );
        if ( ! blocks.length ) return;

        const states = blocks
            .map( ( block ) => {
                const section = block.closest( 'section' );
                if ( ! section ) return null;
                const label = block.querySelector( '.solution-int__animate-label' );
                const icons = Array.from( block.querySelectorAll( '.solution-int__animate-icon' ) );
                return {
                    block,
                    section,
                    items: [label, ...icons].filter( Boolean ),
                    offsets: [],
                };
            } )
            .filter( Boolean );

        let frameId   = 0;
        let isEnabled = false;

        const measureState = ( state ) => {
            state.items.forEach( ( item ) => {
                item.style.transform = 'none';
            } );

            const blockRect        = state.block.getBoundingClientRect();
            const startPlaneOffset = clamp(
                window.innerHeight * settings.startPlaneViewportRatio,
                settings.minStartPlaneOffset,
                settings.maxStartPlaneOffset
            );

            const startPlaneY = blockRect.height + startPlaneOffset;

            state.offsets = state.items.map( ( item ) => {
                const itemRect         = item.getBoundingClientRect();
                const itemFinalCenterY = itemRect.top - blockRect.top + itemRect.height / 2;
                return startPlaneY - itemFinalCenterY;
            } );
        };

        const getSectionProgress = ( section ) => {
            const rect           = section.getBoundingClientRect();
            const scrollDistance = Math.max( section.offsetHeight - window.innerHeight, 1 );
            return clamp( -rect.top / scrollDistance );
        };

        const updateState = ( state ) => {
            const sectionProgress   = getSectionProgress( state.section );
            const animationProgress = clamp(
                ( sectionProgress - settings.animationStart ) / ( settings.animationEnd - settings.animationStart )
            );

            state.items.forEach( ( item, index ) => {
                const timing        = itemTimings[ index ] || itemTimings[ index % itemTimings.length ];
                const itemProgress  = clamp( ( animationProgress - timing.start ) / ( timing.end - timing.start ) );
                const easedProgress = easeOutCubic( itemProgress );
                const initialOffset = state.offsets[ index ] || 0;
                const translateY    = initialOffset * ( 1 - easedProgress );

                item.style.transform = `translate3d(0, ${translateY.toFixed( 2 )}px, 0)`;

                const opacityProgress = clamp( itemProgress / 0.55 );
                item.style.opacity    = opacityProgress.toFixed( 3 );
            } );
        };

        const update = () => {
            if ( ! isEnabled ) return;
            states.forEach( updateState );
        };

        const requestUpdate = () => {
            if ( ! isEnabled || frameId ) return;
            frameId = window.requestAnimationFrame( () => {
                frameId = 0;
                update();
            } );
        };

        const measureAll = () => {
            if ( ! isEnabled ) return;
            states.forEach( measureState );
            update();
        };

        const enable = () => {
            if ( isEnabled ) return;
            isEnabled = true;

            states.forEach( ( state ) => {
                state.section.classList.add( 'solution-int-scroll-section' );
            } );

            window.requestAnimationFrame( () => {
                measureAll();
            } );

            window.addEventListener( 'scroll', requestUpdate, {passive: true} );
            window.addEventListener( 'resize', measureAll );
        };

        const disable = () => {
            isEnabled = false;
            if ( frameId ) {
                window.cancelAnimationFrame( frameId );
                frameId = 0;
            }

            states.forEach( ( state ) => {
                state.section.classList.remove( 'solution-int-scroll-section' );
                state.items.forEach( ( item ) => {
                    item.style.removeProperty( 'transform' );
                    item.style.removeProperty( 'opacity' );
                } );
                state.offsets = [];
            } );

            window.removeEventListener( 'scroll', requestUpdate );
            window.removeEventListener( 'resize', measureAll );
        };

        const handleMediaChange = ( event ) => {
            if ( event.matches ) {
                enable();
            }
            else {
                disable();
            }
        };

        if ( desktopMedia.matches ) {
            enable();
        }

        if ( typeof desktopMedia.addEventListener === 'function' ) {
            desktopMedia.addEventListener( 'change', handleMediaChange );
        }
        else if ( typeof desktopMedia.addListener === 'function' ) {
            desktopMedia.addListener( handleMediaChange );
        }

        if ( document.fonts && document.fonts.ready ) {
            document.fonts.ready.then( measureAll );
        }

        window.addEventListener( 'load', measureAll );
    };

    if ( document.readyState === 'loading' ) {
        document.addEventListener( 'DOMContentLoaded', initSolutionIntegrationsParallax );
    }
    else {
        initSolutionIntegrationsParallax();
    }
} )();
