export const CART_UPDATE_EVENT = "cart:updated";

export function notifyCartUpdated() {
    if (typeof window === "undefined") return;
    window.dispatchEvent(new Event(CART_UPDATE_EVENT));
}