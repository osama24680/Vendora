// "Your order is packed" story, played once after a new order.
//
// A receipt prints out of a slot line by line (items, total, a PAID / CASH ON
// DELIVERY stamp), tears off and drops into an open Vendora box, the flaps
// fold shut, tape runs across, and the box is lifted away.
//
// Plain DOM + Web Animations like BagFly/bagFlight.ts: no React state, no
// dependency. Skip (button or Esc) ends it at once. Callers handle
// prefers-reduced-motion (it is not played at all then).

export interface IStoryOrder {
  id: number;
  items: { title: string; count: number; price: number }[];
  total: number;
  method: "cash" | "card";
  isPaid: boolean;
}

const ink = "#1e1611";
const accent = "#b97753";
const kraft = "#c89b6d";
const kraftDark = "#a97c52";
const paper = "#fffdf8";

const BOX_W = 240;
const BOX_H = 150;
const RECEIPT_W = 210;

function el(tag: string, style: Partial<CSSStyleDeclaration>, html = "") {
  const node = document.createElement(tag);
  Object.assign(node.style, style);
  node.innerHTML = html;
  return node;
}

const esc = (s: string) =>
  s.replace(/[&<>"]/g, (c) => `&${{ "&": "amp", "<": "lt", ">": "gt", '"': "quot" }[c]};`);

const money = (n: number) => `${n.toLocaleString("en-US")} EGP`;

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

let current: { stop: () => void } | null = null;

export function playOrderStory(order: IStoryOrder): Promise<void> {
  current?.stop();
  return new Promise((resolve) => {
    const before = document.activeElement as HTMLElement | null;
    const anims: Animation[] = [];
    let done = false;
    const run = (
      node: Element,
      frames: Keyframe[],
      opts: KeyframeAnimationOptions,
    ) => {
      const a = node.animate(frames, { fill: "forwards", ...opts });
      anims.push(a);
      return a.finished.catch(() => {});
    };

    // ---- stage ---------------------------------------------------------
    const overlay = el("div", {
      position: "fixed",
      inset: "0",
      zIndex: "100",
      display: "grid",
      placeItems: "center",
      background: "rgb(30 22 17 / 0.55)",
      backdropFilter: "blur(4px)",
      opacity: "0",
    });
    const stage = el("div", {
      position: "relative",
      width: `${BOX_W + 80}px`,
      height: "560px",
      maxHeight: "92vh",
      perspective: "700px",
    });
    overlay.append(stage);

    // the printer slot the receipt comes out of
    const slot = el("div", {
      position: "absolute",
      top: "0",
      left: "50%",
      width: `${RECEIPT_W + 30}px`,
      height: "16px",
      marginLeft: `${-(RECEIPT_W + 30) / 2}px`,
      borderRadius: "10px",
      background: ink,
      boxShadow: "0 6px 14px rgb(0 0 0 / .35)",
      zIndex: "3",
    });

    // ---- receipt -------------------------------------------------------
    const lines = order.items
      .slice(0, 4)
      .map(
        (i) => `<div data-line style="display:flex;gap:8px;justify-content:space-between">
          <span style="overflow:hidden;white-space:nowrap;text-overflow:ellipsis">${i.count}× ${esc(i.title)}</span>
          <span style="flex:none">${money(i.price * i.count)}</span></div>`,
      )
      .join("");
    const more =
      order.items.length > 4
        ? `<div data-line style="color:#786a5e">+ ${order.items.length - 4} more</div>`
        : "";
    const paid = order.method === "card" && order.isPaid;
    const receipt = el(
      "div",
      {
        position: "absolute",
        top: "8px",
        left: "50%",
        width: `${RECEIPT_W}px`,
        marginLeft: `${-RECEIPT_W / 2}px`,
        padding: "18px 16px 26px",
        background: paper,
        color: ink,
        font: "500 11px/1.55 ui-monospace, SFMono-Regular, Menlo, monospace",
        boxShadow: "0 10px 24px rgb(0 0 0 / .25)",
        // torn zigzag bottom edge
        clipPath:
          "polygon(0 0,100% 0,100% calc(100% - 6px),95% 100%,90% calc(100% - 6px),85% 100%,80% calc(100% - 6px),75% 100%,70% calc(100% - 6px),65% 100%,60% calc(100% - 6px),55% 100%,50% calc(100% - 6px),45% 100%,40% calc(100% - 6px),35% 100%,30% calc(100% - 6px),25% 100%,20% calc(100% - 6px),15% 100%,10% calc(100% - 6px),5% 100%,0 calc(100% - 6px))",
        transformOrigin: "50% 0",
        zIndex: "2",
      },
      `<div data-line style="text-align:center;font:700 15px/1 var(--font-heading, sans-serif);letter-spacing:.22em">VENDORA</div>
       <div data-line style="text-align:center;color:#786a5e;margin:4px 0 10px">Order #${order.id}</div>
       <div data-line style="border-top:1px dashed #d4c8bb;margin-bottom:6px"></div>
       ${lines}${more}
       <div data-line style="border-top:1px dashed #d4c8bb;margin:8px 0 6px"></div>
       <div data-line style="display:flex;justify-content:space-between;font-weight:700;font-size:13px">
         <span>TOTAL</span><span>${money(order.total)}</span></div>
       <div data-line style="text-align:center;color:#786a5e;margin-top:8px">Thank you ♥</div>
       <div data-stamp style="position:absolute;right:12px;bottom:34px;padding:3px 8px;border:2px solid ${paid ? "#2f7a4b" : accent};color:${paid ? "#2f7a4b" : accent};font:800 11px/1.2 var(--font-heading,sans-serif);letter-spacing:.12em;border-radius:4px;transform:rotate(-12deg);opacity:0">
         ${paid ? "PAID" : "CASH ON<br>DELIVERY"}</div>`,
    );

    // ---- box -----------------------------------------------------------
    const box = el("div", {
      position: "absolute",
      left: "50%",
      bottom: "40px",
      width: `${BOX_W}px`,
      height: `${BOX_H}px`,
      marginLeft: `${-BOX_W / 2}px`,
      transformStyle: "preserve-3d",
      opacity: "0",
      zIndex: "1",
    });
    // dark inside, seen above the front face
    const inside = el("div", {
      position: "absolute",
      left: "0",
      right: "0",
      top: "-22px",
      height: "26px",
      background: `linear-gradient(${kraftDark}, #6d4c2f)`,
      borderRadius: "3px 3px 0 0",
    });
    const front = el(
      "div",
      {
        position: "absolute",
        inset: "0",
        background: `linear-gradient(160deg, ${kraft}, ${kraftDark})`,
        borderRadius: "3px",
        boxShadow: "inset 0 -10px 18px rgb(0 0 0 / .12), 0 20px 30px -12px rgb(0 0 0 / .45)",
        display: "grid",
        placeItems: "center",
        color: "rgb(30 22 17 / .55)",
        font: "700 18px/1 var(--font-heading, sans-serif)",
        letterSpacing: ".3em",
        zIndex: "4",
      },
      "VENDORA",
    );
    // two flaps hinged on the box's top edge, standing open
    const flap = (side: "left" | "right") =>
      el("div", {
        position: "absolute",
        [side]: "0",
        bottom: "100%",
        width: "50%",
        height: "70px",
        background: `linear-gradient(${side === "left" ? "100deg" : "260deg"}, ${kraftDark}, ${kraft})`,
        transformOrigin: "50% 100%",
        transform: `rotateX(-25deg) rotateZ(${side === "left" ? -28 : 28}deg)`,
        borderRadius: "2px",
        zIndex: "5",
        backfaceVisibility: "visible",
      } as Partial<CSSStyleDeclaration>);
    const left = flap("left");
    const right = flap("right");
    // closed lid: a thin top face with the tape
    const lid = el("div", {
      position: "absolute",
      left: "0",
      right: "0",
      top: "-10px",
      height: "12px",
      background: kraft,
      borderRadius: "3px 3px 0 0",
      opacity: "0",
      zIndex: "5",
    });
    const tape = el("div", {
      position: "absolute",
      left: "50%",
      top: "-10px",
      width: "34px",
      marginLeft: "-17px",
      height: "60px",
      background: "rgb(236 214 170 / .92)",
      boxShadow: "inset 0 0 0 1px rgb(0 0 0 / .06)",
      transformOrigin: "50% 0",
      transform: "scaleY(0)",
      zIndex: "6",
    });
    box.append(inside, left, right, front, lid, tape);

    const status = el(
      "p",
      {
        position: "absolute",
        bottom: "0",
        left: "0",
        right: "0",
        textAlign: "center",
        color: "#fff",
        font: "600 15px/1.4 var(--font-heading, sans-serif)",
        opacity: "0",
      },
      "",
    );
    status.setAttribute("role", "status");

    const skip = el(
      "button",
      {
        position: "fixed",
        right: "20px",
        bottom: "20px",
        padding: "8px 16px",
        borderRadius: "999px",
        border: "1px solid rgb(255 255 255 / .4)",
        background: "rgb(255 255 255 / .12)",
        color: "#fff",
        font: "600 13px/1 var(--font-sans, sans-serif)",
        cursor: "pointer",
      },
      "Skip",
    );
    (skip as HTMLButtonElement).type = "button";

    // Hides whatever of the receipt is still above the slot, so it looks
    // like it is printed out of it; nothing is clipped below.
    const printer = el("div", {
      position: "absolute",
      inset: "8px 0 0",
      clipPath: "inset(0 -100vw -100vh -100vw)",
      zIndex: "2",
    });
    receipt.style.top = "0";
    receipt.style.transform = "translateY(-100%)"; // still inside the printer
    receipt
      .querySelectorAll<HTMLElement>("[data-line]")
      .forEach((r) => (r.style.opacity = "0"));
    printer.append(receipt);
    stage.append(box, printer, slot, status);
    overlay.append(skip);
    document.body.append(overlay);
    skip.focus();

    // ---- ending --------------------------------------------------------
    const stop = () => {
      if (done) return;
      done = true;
      anims.forEach((a) => a.cancel());
      overlay.remove();
      removeEventListener("keydown", onKey);
      if (current === handle) current = null;
      before?.focus?.();
      resolve();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") stop();
    };
    addEventListener("keydown", onKey);
    skip.addEventListener("click", stop);
    const handle = { stop };
    current = handle;

    // ---- timeline ------------------------------------------------------
    (async () => {
      await run(overlay, [{ opacity: 0 }, { opacity: 1 }], { duration: 250 });

      // 1. the receipt prints: it grows down out of the slot, line by line
      const rows = [...receipt.querySelectorAll<HTMLElement>("[data-line]")];
      run(receipt, [{ transform: "translateY(-100%)" }, { transform: "translateY(0)" }], {
        duration: 260 + rows.length * 110,
        easing: "steps(" + (rows.length + 4) + ", end)",
      });
      for (const r of rows) {
        if (done) return;
        run(r, [{ opacity: 0 }, { opacity: 1 }], { duration: 120 });
        await wait(110);
      }
      const stamp = receipt.querySelector<HTMLElement>("[data-stamp]")!;
      await run(
        stamp,
        [
          { opacity: 0, transform: "rotate(-12deg) scale(2.2)" },
          { opacity: 1, transform: "rotate(-12deg) scale(1)" },
        ],
        { duration: 260, easing: "cubic-bezier(.2,1.6,.4,1)" },
      );
      await wait(450);
      if (done) return;

      // 2. the open box rises; the receipt tears off and drops in
      run(box, [
        { opacity: 0, transform: "translateY(120px)" },
        { opacity: 1, transform: "translateY(0)" },
      ], { duration: 420, easing: "cubic-bezier(.2,.8,.2,1)" });
      run(slot, [{ opacity: 1 }, { opacity: 0 }], { duration: 300, delay: 200 });
      await wait(300);
      const r = receipt.getBoundingClientRect();
      const b = box.getBoundingClientRect();
      const dy = b.top + 10 - r.top;
      printer.style.zIndex = "0"; // behind the box: it disappears into it
      await run(
        receipt,
        [
          { transform: "translateY(0) rotate(0) scale(1)" },
          { transform: `translateY(${dy * 0.55}px) rotate(-4deg) scale(.8)`, offset: 0.6 },
          { transform: `translateY(${dy}px) rotate(2deg) scale(.6, .35)`, opacity: 1 },
        ],
        { duration: 620, easing: "cubic-bezier(.5,0,.6,1)" },
      );
      receipt.style.visibility = "hidden"; // now inside the box
      if (done) return;

      // 3. the flaps fold shut, tape runs across the lid
      await Promise.all([
        run(left, [
          { transform: "rotateX(-25deg) rotateZ(-28deg)" },
          { transform: "rotateX(-88deg) rotateZ(0deg)" },
        ], { duration: 360, easing: "ease-in" }),
        run(right, [
          { transform: "rotateX(-25deg) rotateZ(28deg)" },
          { transform: "rotateX(-88deg) rotateZ(0deg)" },
        ], { duration: 360, delay: 120, easing: "ease-in" }),
      ]);
      lid.style.opacity = "1";
      left.style.visibility = right.style.visibility = "hidden";
      inside.style.visibility = "hidden";
      await run(box, [
        { transform: "translateY(0) scale(1)" },
        { transform: "translateY(4px) scale(1.03, .97)" },
        { transform: "translateY(0) scale(1)" },
      ], { duration: 220 });
      await run(tape, [{ transform: "scaleY(0)" }, { transform: "scaleY(1)" }], {
        duration: 300,
        easing: "cubic-bezier(.3,.7,.3,1)",
      });
      if (done) return;

      // 4. it is on its way: the box is lifted off
      status.textContent = `Order #${order.id} is packed and on its way`;
      run(status, [{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], {
        duration: 300,
      });
      await wait(700);
      await run(box, [
        { transform: "translateY(0) rotate(0)" },
        { transform: "translateY(16px) rotate(0)", offset: 0.2 },
        { transform: `translateY(-${innerHeight}px) rotate(-8deg)` },
      ], { duration: 900, easing: "cubic-bezier(.5,0,.75,0)" });
      await wait(500);
      await run(overlay, [{ opacity: 1 }, { opacity: 0 }], { duration: 300 });
      stop();
    })();
  });
}
