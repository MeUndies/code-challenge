"use client";

import { useState } from "react";
import { notifyCartUpdated } from "../lib/cartEvents";

type Props = {
    variantId: string | null;
};

export function AddToCartButton({ variantId }: Props) {
    const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
    const [errorMessge, setErrorMessage] = useState<string | null>(null);

    const disabled = !variantId || status === "loading";

    async function handleClick() {
        if (!variantId) return;
        setStatus("loading");
        setErrorMessage(null);

        try {
            const res = await fetch("/api/cart", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ variantId }),
            });

            const data = await res.json();

            if (!res.ok || !data.ok) {
                throw new Error(data.error || "Failed to add to cart");
            }

            notifyCartUpdated();
            setStatus("done");
            setTimeout(() => setStatus("idle"), 1500);
        } catch (e: any) {
            console.error(e);
            setErrorMessage(e.message ?? "Failed to add to cart");
            setStatus("error");
            setTimeout(() => setStatus("idle"), 2000);
        }
    }

    let label = "Add to cart";
    if (status === "loading") label = "Adding...";
    else if (status === "done") label = "Added!";
    else if (status === "error") label = "Try again";

    return(
        <div className="flex flex-col gap-1">
            <button type="button" onClick={handleClick} disabled={disabled} className={`w-full rounded-md border px-3 py-1.5 text-xs font-medium
                ${disabled
                    ? "cursor-not-allowed border-slate-700 bg-slate-800 text-slate-500"
                    : "border-purple-500 bg-purple-500 text-white hover:bg-purple-400 cursor-pointer"
                }`}
            >{label}</button>

            {status === "error" && errorMessge && (
                <p className="text-[10px] text-red-400">{errorMessge}</p>
            )}
        </div>
    );
}