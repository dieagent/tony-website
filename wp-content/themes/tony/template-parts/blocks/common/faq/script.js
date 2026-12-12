/**
 * Interactive FAQ accordion.
 *
 * @package tony
 */
( function () {
    function initFaqAccordion() {
        var triggers = document.querySelectorAll( '.faq__list-trigger' );

        triggers.forEach( function ( trigger ) {
            if ( trigger.getAttribute( 'data-faq-bound' ) === 'true' ) return;
            trigger.setAttribute( 'data-faq-bound', 'true' );

            var item = trigger.closest( '.faq__list-item' );
            if ( ! item ) return;

            var content = item.querySelector( '.faq__list-item-content' );
            if ( content && ! item.classList.contains( 'is-open' ) ) {
                content.style.height = '0px';
            }

            trigger.addEventListener( 'click', function ( e ) {
                e.preventDefault();
                e.stopPropagation();

                var currentItem = trigger.closest( '.faq__list-item' );
                if ( ! currentItem ) return;

                var currentContent = currentItem.querySelector( '.faq__list-item-content' );
                if ( ! currentContent ) return;

                var isOpen = currentItem.classList.contains( 'is-open' );

                var list = currentItem.closest( '.faq__list' );
                if ( list ) {
                    list.querySelectorAll( '.faq__list-item.is-open' ).forEach( function ( other ) {
                        if ( other !== currentItem ) {
                            other.classList.remove( 'is-open', 'w--open' );
                            var otherContent = other.querySelector( '.faq__list-item-content' );
                            if ( otherContent ) {
                                // Lock height to px before collapsing to 0 for CSS transition.
                                otherContent.style.height = otherContent.offsetHeight + 'px';
                                otherContent.offsetHeight;
                                otherContent.style.height = '0px';
                            }
                        }
                    } );
                }

                if ( isOpen ) {
                    currentItem.classList.remove( 'is-open', 'w--open' );
                    currentContent.style.height = currentContent.offsetHeight + 'px';
                    currentContent.offsetHeight;
                    currentContent.style.height = '0px';
                }
                else {
                    currentItem.classList.add( 'is-open', 'w--open' );
                    currentContent.style.transition = 'none';
                    currentContent.style.height     = 'auto';
                    var fullHeight                  = currentContent.offsetHeight;
                    currentContent.style.height     = '0px';
                    currentContent.offsetHeight;
                    currentContent.style.transition = '';
                    currentContent.style.height     = fullHeight + 'px';

                    setTimeout( function () {
                        if ( currentItem.classList.contains( 'is-open' ) ) {
                            currentContent.style.height = 'auto';
                        }
                    }, 360 );
                }
            } );
        } );
    }

    if ( document.readyState === 'loading' ) {
        document.addEventListener( 'DOMContentLoaded', initFaqAccordion );
    }
    else {
        initFaqAccordion();
    }

    // Re-run on window load for dynamically injected items.
    window.addEventListener( 'load', initFaqAccordion );
} )();
