---
name: begeni-isareti
description: Add the channel's small animated "Beğenmeyi unutma" thumbs-up like prompt to a vertical Shorts video at second 10. Use for every new Shorts video before it is delivered, and whenever the user asks to add a like sign, like button, "like at" text or "beğeni işareti" to a video.
---

# Beğeni işareti

Every Shorts video gets this prompt once, at second 10, for 3.6 s: an outlined thumb slides in, is "pressed", turns yellow, fades out. It is silent.

## Add it

Finished mp4 (9:16):

    scripts/ekle.sh GIRIS.mp4 CIKIS.mp4 [saniye] [yatay] [dikey]

Audio is copied unchanged. The input is never overwritten.

Video still being made in Three.js: copy `scripts/begen.js` next to `main.js`, import it, and call `begen(g,t)` right after the subtitles are drawn. Do one or the other, never both.

## Position

At 1080x1920 the pill covers about x 110-830, y 1303-1427: under our subtitles (y≈1170), left of the Shorts like/comment buttons, above the title area. Third-party guides keep about 420 px free at the bottom; YouTube gives no official figure.

## Check

1. Before: look at frames from second 10 to 14. If a label or the main action is in that area, shift with `dikey`/`yatay`, or move the time by a second or two. Stay left of x=880 and above y=1500.
2. After: look at frames at +0.5, +1.2, +3 and +4 s: outlined, yellow, yellow, gone. Compare duration with the input.
3. A video that already has the prompt must not get a second one: check first.

## Change the look

Edit `scripts/begen.js` (text, colours, timing), then run `node scripts/uret.js FONT` with an Inter ExtraBold (800) font file to rebuild `begeni.mov`.
