( function () {
    const popup = document.querySelector( '[data-partner-popup]' );
    const form  = popup?.querySelector( '[data-partner-form]' );

    if ( ! form ) {
        return;
    }

    const success = popup.querySelector( '[data-partner-form-success]' );
    const alert   = form.querySelector( '[data-partner-form-error]' );
    const buttons = form.querySelectorAll( '[type="submit"]' );
    const fields  = [ ...form.querySelectorAll( '[aria-describedby]' ) ];
    const labels  = [ ...buttons ].map( ( button ) => button.textContent );
    const text    = JSON.parse( form.dataset.messages );

    // Same rule as the server: a bare domain is fine, the scheme is optional.
    const isWebsite = ( value ) => /^(https?:\/\/)?[^\s\/.]+(\.[^\s\/.]+)+(\/\S*)?$/i.test( value );

    function check( field ) {
        if ( field.type === 'checkbox' ) {
            return field.checked ? '' : text.consent;
        }

        const value = field.value.trim();

        if ( value === '' ) {
            return field.required ? text.required : '';
        }

        if ( field.type === 'email' && field.validity.typeMismatch ) {
            return text.email;
        }

        if ( field.name === 'website' && ! isWebsite( value ) ) {
            return text.website;
        }

        return '';
    }

    function showError( field, message ) {
        const error = document.getElementById( field.getAttribute( 'aria-describedby' ) );

        field.setAttribute( 'aria-invalid', message ? 'true' : 'false' );
        error.textContent = message;
        error.hidden      = ! message;
    }

    function validate() {
        const invalid = fields.filter( ( field ) => {
            const message = check( field );
            showError( field, message );

            return message !== '';
        } );

        invalid[ 0 ]?.focus();

        return invalid.length === 0;
    }

    function setSending( sending ) {
        form.toggleAttribute( 'aria-busy', sending );
        buttons.forEach( ( button, index ) => {
            button.disabled    = sending;
            button.textContent = sending ? text.sending : labels[ index ];
        } );
    }

    function showAlert( message ) {
        alert.textContent = message;
        alert.hidden      = ! message;
    }

    function reset() {
        form.reset();
        fields.forEach( ( field ) => showError( field, '' ) );
        showAlert( '' );
        form.hidden    = false;
        success.hidden = true;
    }

    // Errors show up once a field is left, and clear as soon as it is fixed.
    form.addEventListener( 'focusout', ( { target } ) => {
        if ( fields.includes( target ) && target.type !== 'checkbox' && ( target.value.trim() !== '' || target.hasAttribute( 'aria-invalid' ) ) ) {
            showError( target, check( target ) );
        }
    } );

    form.addEventListener( 'input', ( { target } ) => {
        if ( target.getAttribute( 'aria-invalid' ) === 'true' ) {
            showError( target, check( target ) );
        }
    } );

    form.addEventListener( 'submit', async ( event ) => {
        event.preventDefault();
        showAlert( '' );

        if ( form.hasAttribute( 'aria-busy' ) || ! validate() ) {
            return;
        }

        setSending( true );

        try {
            const response = await fetch( form.action, {
                method:  'POST',
                headers: { Accept: 'application/json' },
                body:    new FormData( form ),
                signal:  AbortSignal.timeout( 20000 ),
            } );
            const result   = await response.json().catch( () => ( {} ) );

            if ( ! response.ok ) {
                const errors = result.data?.fields ?? {};

                fields.forEach( ( field ) => errors[ field.name ] && showError( field, text[ errors[ field.name ] ] ?? text.invalid ) );
                fields.find( ( field ) => errors[ field.name ] )?.focus();
                showAlert( text[ result.code?.replace( /^tony_partner_form_/, '' ) ] ?? text.failed );

                return;
            }

            form.hidden    = true;
            success.hidden = false;
            success.focus();
        }
        catch {
            showAlert( text.offline );
        }
        finally {
            setSending( false );
        }
    } );

    document.addEventListener( 'click', ( event ) => {
        if ( ! event.target.closest( '[data-partner-popup-open]' ) ) {
            return;
        }

        popup.showModal();

        // No keyboard popping up over the intro on touch screens.
        ( matchMedia( '(pointer: fine)' ).matches ? fields[ 0 ] : popup ).focus();
    } );

    // The dialog covers the viewport, so a press on it outside the card is a press on the backdrop.
    // Tracking pointerdown keeps a text selection dragged out of a field from closing it.
    let pressedOutside = false;

    popup.addEventListener( 'pointerdown', ( event ) => {
        pressedOutside = event.target === popup;
    } );

    popup.addEventListener( 'click', ( event ) => {
        if ( event.target.closest( '[data-close-popup]' ) || ( pressedOutside && event.target === popup ) ) {
            popup.close();
        }
    } );

    popup.addEventListener( 'close', () => {
        if ( ! success.hidden ) {
            reset();
        }
    } );
} )();
