( () => {
    const initSolutionsChatCards = () => {
        const containers = document.querySelectorAll(
            '.solutions-chat-cards'
        );

        if ( ! containers.length ) return;

        const desktopMedia = window.matchMedia(
            '(min-width: 768px)'
        );

        const ANIMATION_DURATION = 760;

        containers.forEach( ( container ) => {
            const cards = Array.from(
                container.querySelectorAll(
                    ':scope > .solutions-chat-card, ' +
                    ':scope > .solutions-chat-card-slot > .solutions-chat-card'
                )
            );

            if ( ! cards.length ) {
                container.classList.add( 'is-chat-ready' );
                return;
            }

            let scrollFrame = null;

            const states = cards
                .map( ( card ) => {
                    const question = card.querySelector(
                        '.solutions-chat-card__top'
                    );

                    const answer = card.querySelector(
                        '.solutions-chat-card__bottom'
                    );

                    if ( ! question || ! answer ) return null;

                    const state = {
                        card,
                        question,
                        answer,

                        slot: null,

                        closedHeight: 0,
                        answerHeight: 0,

                        isAnswerVisible: false,
                        isAnimating: false,

                        resizeObserver: null,
                        animationTimer: null,
                        closeTimer: null
                    };

                    const parseNumber = ( value ) => {
                        const number = parseFloat( value );

                        return Number.isFinite( number )
                            ? number
                            : 0;
                    };

                    const getOuterHeight = ( element ) => {
                        const styles =
                                  window.getComputedStyle( element );

                        return (
                            element.getBoundingClientRect().height +
                            parseNumber( styles.marginTop ) +
                            parseNumber( styles.marginBottom )
                        );
                    };

                    const getCardVerticalExtras = () => {
                        const styles =
                                  window.getComputedStyle( card );

                        return (
                            parseNumber( styles.paddingTop ) +
                            parseNumber( styles.paddingBottom ) +
                            parseNumber( styles.borderTopWidth ) +
                            parseNumber( styles.borderBottomWidth )
                        );
                    };

                    const getCardMinimumHeight = () => {
                        const styles =
                                  window.getComputedStyle( card );

                        return parseNumber(
                            styles.minHeight
                        );
                    };

                    const setHeightImmediately = (
                        element,
                        height
                    ) => {
                        const previousTransition =
                                  element.style.transition;

                        element.style.transition = 'none';
                        element.style.height     = `${height}px`;

                        element.offsetHeight;

                        if ( previousTransition ) {
                            element.style.transition =
                                previousTransition;
                        }
                        else {
                            element.style.removeProperty(
                                'transition'
                            );
                        }
                    };

                    const setSlotHeight = ( height ) => {
                        if ( ! state.slot ) return;

                        state.slot.style.height =
                            `${height}px`;

                        state.slot.style.minHeight =
                            `${height}px`;

                        state.slot.style.maxHeight =
                            `${height}px`;
                    };

                    const stopAnimationTimer = () => {
                        if ( ! state.animationTimer ) return;

                        window.clearTimeout(
                            state.animationTimer
                        );

                        state.animationTimer = null;
                    };

                    const startAnimationTimer = () => {
                        stopAnimationTimer();

                        state.isAnimating = true;

                        state.animationTimer =
                            window.setTimeout( () => {
                                state.isAnimating    = false;
                                state.animationTimer = null;
                            }, ANIMATION_DURATION );
                    };

                    const measure = (
                        updateCurrentHeight = true
                    ) => {
                        if (
                            ! desktopMedia.matches ||
                            ! state.slot
                        ) {
                            return;
                        }

                        const extra =
                                  getCardVerticalExtras();

                        const minHeight =
                                  getCardMinimumHeight();

                        state.closedHeight = Math.ceil(
                            Math.max(
                                getOuterHeight( question ) +
                                extra,
                                minHeight
                            )
                        );

                        state.answerHeight = Math.ceil(
                            Math.max(
                                getOuterHeight( answer ) +
                                extra,
                                minHeight
                            )
                        );

                        setSlotHeight(
                            state.closedHeight
                        );

                        if (
                            ! updateCurrentHeight ||
                            state.isAnimating
                        ) {
                            return;
                        }

                        const currentHeight =
                                  state.isAnswerVisible
                                      ? state.answerHeight
                                      : state.closedHeight;

                        setHeightImmediately(
                            card,
                            currentHeight
                        );
                    };

                    const createSlot = () => {
                        if (
                            card.parentElement
                                ?.classList.contains(
                                'solutions-chat-card-slot'
                            )
                        ) {
                            state.slot =
                                card.parentElement;

                            return;
                        }

                        /*
                         * Measure preliminary collapsed height while container is hidden
                         * and the answer is removed from flow via CSS.
                         */

                        const preliminaryHeight =
                                  Math.ceil(
                                      Math.max(
                                          getOuterHeight( question ) +
                                          getCardVerticalExtras(),
                                          getCardMinimumHeight()
                                      )
                                  );

                        const slot =
                                  document.createElement( 'div' );

                        slot.className =
                            'solutions-chat-card-slot';

                        slot.style.height =
                            `${preliminaryHeight}px`;

                        slot.style.minHeight =
                            `${preliminaryHeight}px`;

                        slot.style.maxHeight =
                            `${preliminaryHeight}px`;

                        card.before( slot );
                        slot.appendChild( card );

                        state.slot = slot;

                        setHeightImmediately(
                            card,
                            preliminaryHeight
                        );
                    };

                    const removeSlot = () => {
                        if ( ! state.slot ) return;

                        stopAnimationTimer();

                        if ( state.closeTimer ) {
                            window.clearTimeout(
                                state.closeTimer
                            );

                            state.closeTimer = null;
                        }

                        state.isAnimating = false;

                        state.slot.before( card );
                        state.slot.remove();

                        state.slot = null;
                    };

                    const showAnswer = () => {
                        if ( ! desktopMedia.matches ) return;
                        if ( ! state.slot ) return;
                        if ( state.isAnswerVisible ) return;

                        if ( state.closeTimer ) {
                            window.clearTimeout(
                                state.closeTimer
                            );

                            state.closeTimer = null;
                        }

                        state.isAnimating = false;
                        measure( false );

                        state.isAnswerVisible = true;

                        state.slot.classList.add(
                            'is-open'
                        );

                        card.classList.add(
                            'is-answer'
                        );

                        startAnimationTimer();

                        card.style.height =
                            `${state.answerHeight}px`;
                    };

                    const showQuestion = () => {
                        if ( ! desktopMedia.matches ) return;
                        if ( ! state.slot ) return;
                        if ( ! state.isAnswerVisible ) return;

                        state.isAnswerVisible = false;

                        card.classList.remove(
                            'is-answer'
                        );

                        startAnimationTimer();

                        card.style.height =
                            `${state.closedHeight}px`;

                        state.closeTimer =
                            window.setTimeout( () => {
                                state.slot?.classList.remove(
                                    'is-open'
                                );

                                state.closeTimer = null;
                            }, ANIMATION_DURATION );
                    };

                    card.addEventListener(
                        'mouseenter',
                        showAnswer
                    );

                    card.addEventListener(
                        'mouseleave',
                        showQuestion
                    );

                    state.createSlot = createSlot;
                    state.removeSlot = removeSlot;
                    state.measure    = measure;

                    return state;
                } )
                .filter( Boolean );

            const updateActiveCard = () => {
                scrollFrame = null;

                if ( desktopMedia.matches ) return;

                const containerRect =
                          container.getBoundingClientRect();

                const containerCenter =
                          containerRect.left +
                          containerRect.width / 2;

                let activeCard       = cards[ 0 ];
                let smallestDistance = Infinity;

                cards.forEach( ( card ) => {
                    const cardRect =
                              card.getBoundingClientRect();

                    const cardCenter =
                              cardRect.left +
                              cardRect.width / 2;

                    const distance = Math.abs(
                        containerCenter - cardCenter
                    );

                    if ( distance < smallestDistance ) {
                        smallestDistance = distance;
                        activeCard       = card;
                    }
                } );

                cards.forEach( ( card ) => {
                    card.classList.toggle(
                        'is-active',
                        card === activeCard
                    );
                } );
            };

            const requestActiveCardUpdate = () => {
                if ( scrollFrame !== null ) return;

                scrollFrame = requestAnimationFrame(
                    updateActiveCard
                );
            };

            const setupResizeObservers = () => {
                if ( ! ( 'ResizeObserver' in window ) ) {
                    return;
                }

                states.forEach( ( state ) => {
                    state.resizeObserver
                        ?.disconnect();

                    state.resizeObserver =
                        new ResizeObserver( () => {
                            if (
                                ! desktopMedia.matches ||
                                state.isAnimating
                            ) {
                                return;
                            }

                            state.measure( true );
                        } );

                    state.resizeObserver.observe(
                        state.question
                    );

                    state.resizeObserver.observe(
                        state.answer
                    );
                } );
            };

            const initializeDesktop = () => {
                /* Keep cards hidden until DOM structure and measurements are prepared. */

                container.classList.remove(
                    'is-chat-ready'
                );

                cards.forEach( ( card ) => {
                    card.classList.remove(
                        'is-active'
                    );

                    card.classList.remove(
                        'is-answer'
                    );

                    card.style.removeProperty(
                        'height'
                    );

                    card.style.removeProperty(
                        'transition'
                    );
                } );

                states.forEach( ( state ) => {
                    state.isAnswerVisible = false;
                    state.isAnimating     = false;

                    state.createSlot();

                    state.slot.classList.remove(
                        'is-open'
                    );
                } );

                requestAnimationFrame( () => {
                    states.forEach( ( state ) => {
                        state.measure( true );
                    } );

                    setupResizeObservers();

                    /*
                     * Allow browser to apply slot markup, initial height, and collapsed state
                     * before revealing cards to prevent layout flash.
                     */
                    requestAnimationFrame( () => {
                        container.classList.add(
                            'is-chat-ready'
                        );
                    } );
                } );
            };

            const initializeMobile = () => {
                states.forEach( ( state ) => {
                    state.isAnswerVisible = false;
                    state.isAnimating     = false;

                    state.resizeObserver
                        ?.disconnect();

                    state.resizeObserver = null;

                    state.card.classList.remove(
                        'is-answer'
                    );

                    state.card.style.removeProperty(
                        'height'
                    );

                    state.card.style.removeProperty(
                        'transition'
                    );

                    state.removeSlot();
                } );

                container.classList.add(
                    'is-chat-ready'
                );

                requestAnimationFrame(
                    updateActiveCard
                );
            };

            const refreshDesktopMeasurements = () => {
                if ( ! desktopMedia.matches ) return;

                states.forEach( ( state ) => {
                    if ( state.isAnimating ) return;

                    state.measure( true );
                } );
            };

            const updateMode = () => {
                if ( desktopMedia.matches ) {
                    initializeDesktop();
                    return;
                }

                initializeMobile();
            };

            container.addEventListener(
                'scroll',
                requestActiveCardUpdate,
                {passive: true}
            );

            window.addEventListener(
                'resize',
                () => {
                    if ( desktopMedia.matches ) {
                        refreshDesktopMeasurements();
                        return;
                    }

                    requestActiveCardUpdate();
                },
                {passive: true}
            );

            desktopMedia.addEventListener(
                'change',
                updateMode
            );

            /* Re-measure on window load once images/fonts resolve without re-initializing markup. */
            window.addEventListener(
                'load',
                refreshDesktopMeasurements
            );

            if (
                document.fonts &&
                document.fonts.ready
            ) {
                document.fonts.ready.then(
                    refreshDesktopMeasurements
                );
            }

            updateMode();
        } );

        setTimeout( () => {
            containers.forEach( ( c ) => {
                if ( ! c.classList.contains( 'is-chat-ready' ) ) {
                    c.classList.add( 'is-chat-ready' );
                }
            } );
        }, 500 );
    };

    if (
        document.readyState === 'loading'
    ) {
        document.addEventListener(
            'DOMContentLoaded',
            initSolutionsChatCards,
            {once: true}
        );
    }
    else {
        initSolutionsChatCards();
    }
} )();

/* ========================================================= */

const initReminderCards = () => {
    const desktopMedia = window.matchMedia(
        '(min-width: 768px)'
    );

    /*
     * Viewport trigger line: 0.1 = 10% from viewport edge.
     * Lower value delays switching until section is scrolled higher.
     */
    const SWITCH_LINE = 0.1;

    const items = Array.from(
        document.querySelectorAll( '.reminder-cards' )
    )
        .map( ( cardsWrapper ) => {
            const section = cardsWrapper.closest( '.n-section' );

            const card = cardsWrapper.querySelector(
                '.reminder-card:not(.reminder-card_image)'
            );

            if ( ! section || ! card ) return null;

            const description = card.querySelector(
                '.tony-section__subtitle'
            );

            const list = card.querySelector(
                '.reminder-card__list'
            );

            if ( ! description || ! list ) return null;

            return {
                section,
                card,
                description,
                list,

                switcher: null,
                resizeObserver: null,

                isInitialized: false,
                isListVisible: false
            };
        } )
        .filter( Boolean );

    if ( ! items.length ) return;

    let scrollFrame = null;

    const getOuterHeight = ( element ) => {
        const styles = window.getComputedStyle( element );

        return (
            element.getBoundingClientRect().height +
            parseFloat( styles.marginTop || 0 ) +
            parseFloat( styles.marginBottom || 0 )
        );
    };

    const setSwitcherHeight = (
        item,
        element,
        animate = true
    ) => {
        if (
            ! desktopMedia.matches ||
            ! item.isInitialized ||
            ! item.switcher
        ) {
            return;
        }

        const targetHeight = Math.ceil(
            getOuterHeight( element )
        );

        if ( ! animate ) {
            item.switcher.style.transition = 'none';
            item.switcher.style.height     = `${targetHeight}px`;

            /* Force reflow so initial height change does not animate. */
            item.switcher.offsetHeight;

            item.switcher.style.removeProperty( 'transition' );

            return;
        }

        item.switcher.style.height = `${targetHeight}px`;
    };

    const showDescription = (
        item,
        animate = true
    ) => {
        if ( ! item.isInitialized ) return;
        if ( ! item.isListVisible && animate ) return;

        item.isListVisible = false;

        setSwitcherHeight(
            item,
            item.description,
            animate
        );

        item.card.classList.remove(
            'is-list-visible'
        );
    };

    const showList = (
        item,
        animate = true
    ) => {
        if ( ! item.isInitialized ) return;
        if ( item.isListVisible && animate ) return;

        item.isListVisible = true;

        setSwitcherHeight(
            item,
            item.list,
            animate
        );

        item.card.classList.add(
            'is-list-visible'
        );
    };

    /* Create switcher wrapper only on desktop. */
    const initializeDesktop = ( item ) => {
        if ( item.isInitialized ) return;

        const switcher = document.createElement( 'div' );

        switcher.className =
            'reminder-card__switcher';

        item.description.before( switcher );

        switcher.appendChild( item.description );
        switcher.appendChild( item.list );

        item.switcher      = switcher;
        item.isInitialized = true;
        item.isListVisible = false;

        item.card.classList.remove(
            'is-list-visible'
        );

        setSwitcherHeight(
            item,
            item.description,
            false
        );

        if ( 'ResizeObserver' in window ) {
            item.resizeObserver = new ResizeObserver( () => {
                if ( ! desktopMedia.matches ) return;

                setSwitcherHeight(
                    item,
                    item.isListVisible
                        ? item.list
                        : item.description,
                    false
                );
            } );

            item.resizeObserver.observe(
                item.description
            );

            item.resizeObserver.observe(
                item.list
            );
        }
    };

    /*
     * On mobile, restore original Webflow structure:
     * description followed by list without wrappers or inline styles.
     */
    const destroyDesktop = ( item ) => {
        if ( ! item.isInitialized ) return;

        if ( item.resizeObserver ) {
            item.resizeObserver.disconnect();
            item.resizeObserver = null;
        }

        item.card.classList.remove(
            'is-list-visible'
        );

        item.description.removeAttribute( 'style' );
        item.list.removeAttribute( 'style' );

        if ( item.switcher ) {
            item.switcher.before(
                item.description,
                item.list
            );

            item.switcher.remove();
        }

        item.switcher      = null;
        item.isInitialized = false;
        item.isListVisible = false;
    };

    const updateSections = () => {
        scrollFrame = null;

        if ( ! desktopMedia.matches ) return;

        const switchPosition =
                  window.innerHeight * SWITCH_LINE;

        items.forEach( ( item ) => {
            if ( ! item.isInitialized ) return;

            const sectionRect =
                      item.section.getBoundingClientRect();

            const shouldShowList =
                      sectionRect.top <= switchPosition;

            if ( shouldShowList ) {
                showList( item, true );
            }
            else {
                showDescription( item, true );
            }
        } );
    };

    const requestUpdate = () => {
        if ( ! desktopMedia.matches ) return;
        if ( scrollFrame !== null ) return;

        scrollFrame = requestAnimationFrame(
            updateSections
        );
    };

    const updateMode = () => {
        if ( desktopMedia.matches ) {
            items.forEach( initializeDesktop );

            requestAnimationFrame( () => {
                updateSections();
            } );

            return;
        }

        /* Fully tear down desktop switcher on mobile viewports. */
        items.forEach( destroyDesktop );

        if ( scrollFrame !== null ) {
            cancelAnimationFrame( scrollFrame );
            scrollFrame = null;
        }
    };

    window.addEventListener(
        'scroll',
        requestUpdate,
        {passive: true}
    );

    window.addEventListener(
        'resize',
        requestUpdate,
        {passive: true}
    );

    desktopMedia.addEventListener(
        'change',
        updateMode
    );

    window.addEventListener( 'load', () => {
        if ( ! desktopMedia.matches ) return;

        items.forEach( ( item ) => {
            if ( ! item.isInitialized ) return;

            setSwitcherHeight(
                item,
                item.isListVisible
                    ? item.list
                    : item.description,
                false
            );
        } );

        updateSections();
    } );

    if ( document.fonts && document.fonts.ready ) {
        document.fonts.ready.then( () => {
            if ( ! desktopMedia.matches ) return;

            items.forEach( ( item ) => {
                if ( ! item.isInitialized ) return;

                setSwitcherHeight(
                    item,
                    item.isListVisible
                        ? item.list
                        : item.description,
                    false
                );
            } );

            updateSections();
        } );
    }

    updateMode();
};

if ( document.readyState === 'loading' ) {
    document.addEventListener( 'DOMContentLoaded', initReminderCards, {once: true} );
}
else {
    initReminderCards();
}