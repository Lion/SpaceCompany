/*
 * Resources. `order` is the order they appear in the HUD once discovered.
 */
(function (SC) {
    'use strict';

    SC.data.resources = {
        metal:    { name: 'Metal',    color: '#b8c4d6' },
        wood:     { name: 'Wood',     color: '#c58b4a' },
        gem:      { name: 'Gems',     color: '#7ee0ff' },
        science:  { name: 'Science',  color: '#b69cff' },
        lunarite: { name: 'Lunarite', color: '#d9e6ff' }
    };

    SC.data.resourceOrder = ['metal', 'wood', 'gem', 'science', 'lunarite'];
}(SC));
