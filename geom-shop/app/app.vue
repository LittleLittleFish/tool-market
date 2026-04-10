<template>
  <div class="app-root">
    <NuxtRouteAnnouncer />
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </div>
</template>

<style>
:root {
  --bg: #fff7f1;
  --bg-soft: rgba(255, 255, 255, 0.72);
  --surface: rgba(255, 255, 255, 0.84);
  --surface-strong: #fffdf8;
  --surface-ink: #231942;
  --line: rgba(72, 53, 118, 0.14);
  --line-strong: rgba(72, 53, 118, 0.24);
  --text: #251b3b;
  --muted: #6f628e;
  --accent: #6956c9;
  --accent-strong: #4d3db5;
  --accent-soft: #ece7ff;
  --mint: #dff7ef;
  --peach: #ffe6d8;
  --sun: #fff3b9;
  --danger: #c8574b;
  --shadow-soft: 0 28px 70px rgba(97, 75, 143, 0.12);
  --shadow-panel: 0 22px 50px rgba(89, 67, 135, 0.14);
  --radius-xl: 32px;
  --radius-lg: 24px;
  --radius-md: 18px;
  --radius-sm: 14px;
}

html {
  font-family: "Avenir Next", "PingFang SC", "Microsoft YaHei", sans-serif;
  color: var(--text);
  background:
    radial-gradient(circle at top left, rgba(255, 216, 191, 0.85), transparent 26%),
    radial-gradient(circle at 85% 12%, rgba(188, 230, 255, 0.8), transparent 22%),
    radial-gradient(circle at 50% 100%, rgba(221, 245, 215, 0.55), transparent 32%),
    linear-gradient(180deg, #fffaf6 0%, #fff5fb 48%, #f8fbff 100%);
}
body {
  margin: 0;
  min-height: 100vh;
  background: transparent;
}
body::before {
  content: "";
  position: fixed;
  inset: 0;
  pointer-events: none;
  opacity: 0.28;
  background-image:
    linear-gradient(rgba(109, 86, 201, 0.035) 1px, transparent 1px),
    linear-gradient(90deg, rgba(109, 86, 201, 0.035) 1px, transparent 1px);
  background-size: 28px 28px;
}
body::after {
  content: "";
  position: fixed;
  inset: auto 4vw 3vh auto;
  width: min(18rem, 28vw);
  aspect-ratio: 1;
  pointer-events: none;
  border-radius: 44% 56% 52% 48%;
  background: radial-gradient(circle at 30% 30%, rgba(255, 255, 255, 0.8), rgba(255, 195, 165, 0.42));
  filter: blur(6px);
  opacity: 0.7;
}
a {
  color: var(--accent);
}
button,
input,
select,
textarea {
  font: inherit;
}
button {
  transition: transform 160ms ease, box-shadow 160ms ease, border-color 160ms ease, background 160ms ease;
}
button:hover {
  transform: translateY(-1px);
}
input,
select,
textarea {
  border: 1px solid var(--line);
  border-radius: var(--radius-sm);
  background: rgba(255, 255, 255, 0.92);
  color: var(--text);
  padding: 0.8rem 0.95rem;
  box-sizing: border-box;
}
input:focus,
select:focus,
textarea:focus {
  outline: none;
  border-color: rgba(109, 86, 201, 0.52);
  box-shadow: 0 0 0 4px rgba(109, 86, 201, 0.1);
}
.app-root {
  min-height: 100vh;
}
h1,
h2,
h3,
.display-font {
  font-family: "Iowan Old Style", "Palatino Linotype", "Book Antiqua", Georgia, serif;
  letter-spacing: -0.03em;
}
h1 {
  font-size: clamp(2.4rem, 4vw, 4.7rem);
  line-height: 0.94;
  margin: 0;
}
h2 {
  font-size: clamp(1.35rem, 2.2vw, 2rem);
  line-height: 1;
}
p {
  line-height: 1.65;
}
.page-shell {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}
.page-hero {
  position: relative;
  overflow: hidden;
  padding: clamp(1.4rem, 3vw, 2.3rem);
  border: 1px solid var(--line);
  border-radius: var(--radius-xl);
  background:
    linear-gradient(145deg, rgba(255, 255, 255, 0.96), rgba(250, 242, 255, 0.78)),
    rgba(255, 255, 255, 0.6);
  box-shadow: var(--shadow-soft);
}
.page-hero::after {
  content: "";
  position: absolute;
  inset: auto -8% -24% 45%;
  height: 18rem;
  background: radial-gradient(circle, rgba(109, 86, 201, 0.16), transparent 60%);
  pointer-events: none;
}
.page-kicker {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.35rem 0.75rem;
  border-radius: 999px;
  border: 1px solid rgba(109, 86, 201, 0.16);
  background: rgba(255, 255, 255, 0.75);
  color: var(--accent);
  font-size: 0.78rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}
.page-intro {
  max-width: 44rem;
  margin: 0.9rem 0 0;
  color: var(--muted);
  font-size: 1.02rem;
}
.glass-card {
  border: 1px solid var(--line);
  border-radius: var(--radius-lg);
  background: var(--surface);
  box-shadow: var(--shadow-panel);
  backdrop-filter: blur(14px);
}
.soft-panel {
  border: 1px solid rgba(109, 86, 201, 0.12);
  border-radius: var(--radius-lg);
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.95), rgba(247, 243, 255, 0.88));
  box-shadow: var(--shadow-panel);
}
.pill {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.35rem 0.7rem;
  border-radius: 999px;
  border: 1px solid var(--line);
  background: rgba(255, 255, 255, 0.82);
  color: var(--muted);
  font-size: 0.82rem;
}
.cta-button,
.ghost-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 3.15rem;
  padding: 0 1.15rem;
  border-radius: 999px;
  border: 1px solid transparent;
  text-decoration: none;
  font-weight: 700;
  transition: transform 160ms ease, box-shadow 160ms ease, border-color 160ms ease, background 160ms ease;
}
.cta-button {
  background: linear-gradient(135deg, #6f5cf2, #4f8cff);
  color: #fff;
  box-shadow: 0 18px 36px rgba(90, 104, 240, 0.28);
}
.ghost-button {
  background: rgba(255, 255, 255, 0.84);
  border-color: rgba(109, 86, 201, 0.14);
  color: var(--accent-strong);
}
.cta-button:hover,
.ghost-button:hover {
  transform: translateY(-2px);
}
.metric-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(13rem, 1fr));
  gap: 1rem;
}
.metric-card {
  padding: 1.1rem 1.2rem;
}
.metric-label {
  margin: 0;
  color: var(--muted);
  font-size: 0.82rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}
.metric-value {
  margin: 0.35rem 0 0;
  font-family: "Iowan Old Style", "Palatino Linotype", Georgia, serif;
  font-size: clamp(1.8rem, 3vw, 2.8rem);
  line-height: 0.95;
}
.metric-note {
  margin: 0.5rem 0 0;
  color: var(--muted);
  font-size: 0.92rem;
}
.sticker {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.45rem 0.85rem;
  border-radius: 999px;
  background: var(--sun);
  color: #6d4f00;
  border: 1px solid rgba(189, 150, 0, 0.12);
  box-shadow: 0 10px 18px rgba(255, 214, 102, 0.24);
  font-size: 0.84rem;
  font-weight: 700;
}
@media (max-width: 720px) {
  h1 {
    line-height: 1;
  }
}
</style>
