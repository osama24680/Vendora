# Hero subject particles: design

Date: 2026-12-09. Status: approved by Osama ("Approved, start").

## Intent

When the mouse is over the main subject of a hero slide (the person, the
headphones, the laptop), only that subject breaks into particles; the
backdrop stays still. Leaving the subject gathers it back together.

## Approaches considered

- Particles around the cursor anywhere on the photo, or the whole photo
  turning to dust: rejected. Osama wants the subject alone.
- Runtime segmentation in the browser: too heavy for every visitor.
- **Chosen:** one mask per slide, made once offline with an open-source
  background-removal model (`@imgly/background-removal-node`, run from the
  scratchpad, never added to package.json). Masks live next to the photos
  as small images.

## Decisions

- Trigger: pointer over the subject, read from the mask at the cursor
  (real mouse only; nothing on touch or with reduced motion).
- Particles: a canvas over the photo with the same object-cover crop and
  push-in; one particle per few pixels of the subject, coloured from the
  photo. They are pushed away from the cursor and drift a little; when the
  pointer leaves the subject they spring home and the canvas hides.
- The subject's own pixels are covered while it is scattered by a backdrop
  fill: the photo blurred with the subject masked out, so no ghost shows
  through the gaps. Works because every backdrop is close to a plain colour.
- On slide change the particles rebuild from the new photo and mask.

## Limits

Frizzy hair edges come out softer than the photo in the mask; visible only
while gathering back.

## Left to the builder

Particle density, forces, timings, blur radius.
