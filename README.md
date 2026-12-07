# 氣功導引 · Qigong Guide

Mobile-first PWA for practising qigong by following an animated flow of light that keeps time with your breath. Traditional Chinese by default, English in Settings.

Live: https://maxkyliu.github.io/qigong-daoyin/

- **小周天 (Microcosmic Orbit):** gold up 督脈 on the inhale, a swirl at 百會 on the hold, jade down 任脈 on the exhale.
- **開通八脈法 (Eight Extraordinary Meridians):** four stages on a front-view figure, with both arms and legs flowing at once, ending with all eight channels lit and an aura breathing from the 丹田.
- **六脈神劍 (Six Meridian Sword):** a knowledge page on the hand's six channels and their fingertip points, with a fingertip breathing exercise for each.

## Run

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # unit + component tests
npm run coverage   # coverage report
npm run build      # production build + service worker in dist/
```

## Try it on your phone

- Same Wi-Fi: `npm run dev -- --host`, then open the Network URL on the phone. Animation, sound and voice work.
- Wake lock (screen stays on) and "Add to Home Screen" install need HTTPS: use the live site.

## Deploy

Every push to `main` runs `.github/workflows/deploy.yml`: install, test, build, then publish `dist/` to GitHub Pages. The build uses relative paths, so it also works from any static host's sub-folder.

## Structure

| Path | What |
|---|---|
| `src/engine/` | Breath timeline (`buildTimeline`, `sampleTimeline`) and path geometry — pure, fully tested |
| `src/data/routines.ts`, `routines-bamai.ts`, `liumai.ts` | Routines as data: steps, acupoint sequence, colours, captions. Add routines here |
| `src/data/acupoints*.ts` | Acupoint names (zh/en), WHO codes, positions on the side, front and hand figures, functions |
| `src/data/sources.ts` | Reference list shown in the app |
| `src/components/FlowLayer.tsx` | Particles, travelled-path glow and ripples, updated per frame |
| `src/i18n/` | `zh-Hant.ts` (default) and `en.ts`; a test keeps the keys in sync |
| `src/lib/device.ts` | Sound cues, vibration, voice, wake lock |
