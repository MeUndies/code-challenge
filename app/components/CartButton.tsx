"use client";

import { useEffect, useState } from "react";
import { Modal } from "./Modal";
import { CART_UPDATE_EVENT } from "../lib/cartEvents";
import { CartQueryData } from "../api/cart/route";

export function CartButton() {
    const [itemCount, setItemCount] = useState(0);
    const [cart, setCart] = useState<CartQueryData['cart'] | null>(null);
    const [open, setOpen] = useState(false);

    async function loadCart() {
        try {
            const res = await fetch("/api/cart");
            const {ok, cart} = await res.json();
            if (ok && cart) {
                setItemCount(cart?.totalQuantity || 0);
                setCart(cart);
            }
            console.log(cart);
        } catch (err) {
            console.error("Failed to load cart", err);
        }
    }

    useEffect(() => {
        loadCart();

        function handleUpdated() {
            loadCart();
        }

        window.addEventListener(CART_UPDATE_EVENT, handleUpdated);
        return () => window.removeEventListener(CART_UPDATE_EVENT, handleUpdated);
    }, []);

    return(
        <>
            <div className="flex cursor-pointer" onClick={() => setOpen(true)}>
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 0 0-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 0 0-16.536-1.84M7.5 14.25 5.106 5.272M6 20.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm12.75 0a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z" />
                </svg>

                <div className="flex ml-[-5px] mt-[-6px] justify-center bg-fuchsia-500 text-black font-bold rounded-full text-[12px] h-[15px] w-[15px]">
                    <div className="">{itemCount}</div>
                </div>
            </div>
            <Modal open={open} onClose={() => setOpen(false)} title="Cart">
                <div className="flex flex-col gap-3">
                    {cart?.lines.edges.map((item, index) => (
                        <div key={index} className="flex justify-between">
                            <div>
                                <div className="font-bold underline">{item.node.merchandise.product.title}</div>
                                <div className="font-light">{item.node.merchandise.title}</div>
                            </div>
                            <div>
                                <div className="text-pink-500">${item.node.cost.totalAmount.amount}</div>
                                <div className="flex justify-end text-[12px]">qty: {item.node.quantity}</div>
                            </div>
                        </div>
                    ))}
                </div>
                <div className="border-t border-slate-800 my-2" />
                <div className="flex justify-between">
                    <div>Subtotal</div>
                    <div>${cart?.cost?.subtotalAmount?.amount}</div>
                </div>
            </Modal>
        </>
    )
}