/* No 0/O, 1/I/L or U, so a number read over the phone is not misheard. */
export const LETTERS = "23456789ABCDEFGHJKMNPQRSTVWXYZ";
/** What every order number looks like, such as 7KQM-4T2X. */
export const ORDER_NUMBER = new RegExp(`^[${LETTERS}]{4}-[${LETTERS}]{4}$`);
