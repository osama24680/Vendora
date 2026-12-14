"use client";
import { useEffect } from "react";
import type { IOrder } from "@/services/actions/order.actions";
import { playOrderStory } from "./packStory";

// Plays the receipt → box story for an order the user has just placed: on
// /allorders, after cash checkout and after Stripe sends them back. Only once
// per order, only for an order younger than 10 minutes, never for reduced
// motion. In development, /allorders?story=1 replays it for the newest order.

const KEY = "vendora:seen-orders";
const FRESH_MS = 10 * 60 * 1000;

const OrderStory = ({ order }: { order?: IOrder }) => {
  useEffect(() => {
    if (!order) return;
    const force =
      process.env.NODE_ENV !== "production" &&
      new URLSearchParams(location.search).has("story");

    let seen: number[] = [];
    try {
      seen = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    } catch {
      /* broken value: start again */
    }
    const fresh = Date.now() - Date.parse(order.createdAt) < FRESH_MS;
    if (!force && (!fresh || seen.includes(order.id))) return;

    // remember it first, so a reload mid-story doesn't replay it
    localStorage.setItem(KEY, JSON.stringify([...seen, order.id].slice(-20)));
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    playOrderStory({
      id: order.id,
      items: order.cartItems.map((i) => ({
        title: i.product.title,
        count: i.count,
        price: i.price,
      })),
      total: order.totalOrderPrice,
      method: order.paymentMethodType,
      isPaid: order.isPaid,
    });
  }, [order]);

  return null;
};

export default OrderStory;
