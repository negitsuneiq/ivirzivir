---
name: begeni-isareti
description: Add the channel's small animated prompts to a vertical Shorts video - "Abone ol" with a bell at second 8, then "Beğenmeyi unutma" with a thumbs-up at second 10. Use for every new Shorts video before it is delivered, and whenever the user asks to add a subscribe prompt, "abone ol" animation, like sign, like button, "like at" text or "beğeni işareti" to a video.
---

# Abone ve beğeni işareti

Every Shorts video gets both once, silent, in the same spot:

- Second 8, 2.1 s: "Abone ol" with a bell. It is "pressed", turns red, the bell rings, it fades out.
- Second 10, 3.6 s: "Beğenmeyi unutma" with an outlined thumb. It is "pressed", turns yellow, fades out.

## Add it

Finished mp4 (9:16):

    scripts/ekle.sh GIRIS.mp4 CIKIS.mp4 [saniye] [yatay] [dikey]

`saniye` is the like time (default 10); the subscribe prompt starts 2 s earlier. Audio is copied unchanged. The input is never overwritten.

Video still being made in Three.js: copy `scripts/begen.js` next to `main.js`, import it, and call `begen(g,t)` right after the subtitles are drawn. It draws both prompts. Do one or the other, never both.

## Position

At 1080x1920 the pill covers about x 110-830, y 1303-1427: under our subtitles (y≈1170), left of the Shorts like/comment buttons, above the title area. Third-party guides keep about 420 px free at the bottom; YouTube gives no official figure.

## Check

1. Before: look at frames from second 8 to 14. If a label or the main action is in that area, shift with `dikey`/`yatay`, or move the time by a second or two. Stay left of x=880 and above y=1500.
2. After: look at frames at 8.5, 9.3, 10.6, 12 and 14 s: dark bell, red bell, outlined thumb, yellow thumb, gone. Compare duration with the input.
3. A video that already has a prompt must not go through `ekle.sh` again: re-render it from its source instead.

## Change the look

Edit `scripts/begen.js` (text, colours, timing), then run `node scripts/uret.js FONT` with an Inter ExtraBold (800) font file to rebuild `begeni.mov`.
