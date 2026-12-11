# Fitting room (try-on with instant layers): design

Date: 2026-12-09. Status: approved by Osama ("Approved, start").

## Intent

Inspired by a store video: each product card has a hanger button; pressing it
opens a "Fitting room" panel with a model wearing the piece, and further pieces
are worn on the same model. Osama wants the same for Vendora, for pieces that
are photographed on their own (not already worn by a model): a T-shirt stays on
when trousers are added, shoes are added on top, and so on.

## Approaches considered

- **AI try-on** (send model + garment to FASHN / IDM-VTON): photo-real like the
  video, but 5–15 s per item, paid, and needs an API key. Not chosen.
- **Instant layers** (chosen): an illustrated mannequin; the product photo is
  cut out of its backdrop and laid on its body zone. Instant and free; looks
  like a styled wardrobe, not a photo.

## Decisions

- **Mannequin:** drawn in SVG (faceless, soft 3D shading), one women's and one
  men's. Drawn, not an AI image, so every body zone is known exactly and no AI
  label is needed. The body follows the product's category (Women's / Men's
  Fashion).
- **Which products:** only pieces shot on their own, from a curated list by
  product id (the API has no garment-type field and a photo of a worn shirt
  can't be told apart reliably). Today: women's blouse, camel shirt, cardigan,
  2 socks, 5 shawls; men's Salah track top and 6 shoes. The Nike 3-sock pack is
  left out (three socks in one photo). Adding a product = one line.
- **Slots and layer order (bottom → top):** socks, shoes, top, outer, neck.
  A new piece replaces only the piece in its own slot.
- **Placement:** the cut-out (same backdrop removal as the bag effect) is
  trimmed to the garment and fitted into its slot's box. Shoes are side-view
  photos: one per foot, the second mirrored.
- **Panel:** floating at the top left on desktop; a bottom sheet on phones.
  Mannequin, a strip of the worn pieces (each removable), close button. New
  pieces settle on with a short fabric-like motion; none with reduced motion.
  The outfit is kept for the browser session (sessionStorage).
- **Switching body:** trying a men's piece while dressed in women's pieces (or
  the reverse) switches the mannequin, clears the outfit and says so in a toast.

## Limits, said up front

- With today's catalogue the women's model only gets tops, socks and shawls,
  and the men's model only a track top and shoes: there are no standalone
  trousers or slippers yet.
- A backdrop that can't be removed cleanly falls back to the photo itself.

## Left to the builder

Exact slot boxes, mannequin shapes, colours and motion timings.
