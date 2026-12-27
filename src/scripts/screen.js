// The two kinds of small screen that get an arrangement of their own. The styles use them as (--phone) and (--low):
// an upright phone shows the middle of a room, so its things are moved there; on a phone lying on its side a room is made to fit the height.
export const PHONE = '(max-width: 767px) and (min-height: 501px), (max-width: 767px) and (orientation: portrait)';
export const LOW = '(max-width: 999px) and (max-height: 500px) and (orientation: landscape)';
export const phone = () => matchMedia(PHONE).matches;
