# Balloon Boy, no-voice cut: QA

Video: out/rbx_balloon_boy_novoice.mp4 (81.9 s, 1080x1920, captions + music + SFX, no voice). Contact sheet: out/qa_sheet.jpg (2 fps).

- Shot solver (camsolve.ts) checks all 77 shots at 3 moments each for: line of sight both ways, nearby objects covering the subject, the subject fully in frame and above the captions, a readable size, the face turned toward the camera, the camera not underground or inside a mesh, and the subject not culled. Result: 77/77 PASS.
- 2 fps visual sheet after the render: no black or broken frames and no camera inside objects.
- Pacing: 77 cuts in 81.9 s = 0.94 cuts/s. The reference DhQyY3YA5QG has 62 scene cuts in 85.6 s = 0.72/s (ffmpeg scene > 0.15), first cut at 0.9 s.
- Hook: frame 0 shows the hero with charm kids, the "IN THIS TOWN..." banner and a caption.
- Captions: 78 phrase units in 81.9 s = 0.95/s (2.86 words/s). The reference uses one word per caption; we use phrases so a silent cut stays readable.
- Weak spots (judged OK by eye, not blockers):
  - The Gary/bulldozer shots show Gary from behind.
  - "Dad looked away" is a back view, on purpose.
  - The "clouds split" beam shot reads weakly.
  - Crowd faces in the square are small.
