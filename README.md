# MediaPipe + RNBO – barebones hand synth

Your index fingertip's height (from the webcam, via Google MediaPipe) controls a
parameter in an RNBO patch exported from Max. Everything runs in the browser.

```
webcam → MediaPipe (21 landmarks) → app.js (1 - y, smoothed) → RNBO [param pitch] → speakers
```

## Folder

```
my-hand-synth/
├── index.html          page, video element, Start button
├── app.js              MediaPipe + RNBO glue
├── README.md           this file
├── rnbo/
│   └── simple-synth.maxpat   ready-made RNBO sine synth with [param pitch]
└── export/
    └── PUT_PATCH_HERE.txt   replace with patch.export.json from RNBO
```

## 1. Export your RNBO patch

1. In Max, build your sound inside `[rnbo~]`.
2. Add `[param pitch @min 0 @max 1]` (or any range) and use it in the patch.
3. In the export sidebar choose **Web Export** and export into this `export/` folder.
4. Check that `export/patch.export.json` exists. Export samples as `.wav`, not `.aif`.

Using a different param name? Change `PARAM_ID` at the top of `app.js`.

## 2. Run it

Opening `index.html` directly will not work (WebAssembly, AudioWorklets and the
camera need a server).

```
cd my-hand-synth
npx http-server
```

Open the address it prints (e.g. http://127.0.0.1:8080), click **Start**, allow the camera.

## 3. Publish

Upload the folder to any static HTTPS host (GitHub Pages, Netlify, etc.).

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| No sound | Everything must start from the Start click (browser audio policy) |
| "No [param pitch] found" | Match `PARAM_ID` in app.js to your `[param]` name |
| patch.export.json 404 | Re-export into `export/` next to index.html |
| Patch fails to load | Use the same RNBO version in Max and in the script URL in index.html |
| Camera never opens | Use the local server address, not file:// |
| Jittery sound | Lower the 0.3 smoothing factor in app.js, or add `[slide]` in RNBO |

## Mapping more controls

Landmarks: 0 wrist, 4 thumb tip, 8 index tip, 12 middle tip, 20 pinky tip.
Add more `[param]` objects and set them from other landmarks, e.g. the
distance between 4 and 8 for a pinch control.

## References

- RNBO JS API reference – https://rnbo.cycling74.com/js
- createDevice() – https://rnbo.cycling74.com/js/ref/js/createDevice
- Getting and setting parameters – https://rnbo.cycling74.com/learn/getting-and-setting-parameters-js
- Getting the RNBO.js library – https://rnbo.cycling74.com/learn/getting-the-rnbojs-library
- Using the web page template – https://rnbo.cycling74.com/learn/using-the-web-page-template
- Official RNBO page template – https://github.com/Cycling74/rnbo.example.webpage
- Minimal RNBO + Vite – https://github.com/ahmetkizilay/vite-rnbo
- MediaPipe Hand Landmarker web guide – https://ai.google.dev/edge/mediapipe/solutions/vision/hand_landmarker/web_js
- Official MediaPipe CodePen – https://codepen.io/mediapipe-preview/pen/gOKBGPN
- Landmark numbering – https://github.com/google-ai-edge/mediapipe/blob/master/docs/solutions/hands.md
- @mediapipe/tasks-vision on npm – https://www.npmjs.com/package/@mediapipe/tasks-vision
- MediaPipe inside Max (jweb) – https://github.com/lysdexic-audio/jweb-hands-landmarker
