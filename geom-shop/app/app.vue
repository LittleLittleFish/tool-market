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
  --bg: #f4f1ea;
  --bg-soft: rgba(255, 255, 255, 0.55);
  --surface: rgba(255, 252, 247, 0.86);
  --surface-strong: #fffdf8;
  --surface-ink: #171717;
  --line: rgba(58, 48, 36, 0.12);
  --line-strong: rgba(58, 48, 36, 0.22);
  --text: #1b1712;
  --muted: #6d6256;
  --accent: #31574c;
  --accent-strong: #213f37;
  --accent-soft: #e2ebe5;
  --gold: #9f7c37;
  --danger: #a24431;
  --shadow-soft: 0 24px 60px rgba(33, 27, 21, 0.08);
  --shadow-panel: 0 20px 46px rgba(33, 27, 21, 0.1);
  --radius-xl: 28px;
  --radius-lg: 22px;
  --radius-md: 16px;
  --radius-sm: 12px;
}

html {
  font-family: "Avenir Next", "Segoe UI", sans-serif;
  color: var(--text);
  background:
    radial-gradient(circle at top left, rgba(222, 208, 177, 0.55), transparent 30%),
    radial-gradient(circle at top right, rgba(49, 87, 76, 0.14), transparent 24%),
    linear-gradient(180deg, #f8f5ef 0%, #f2eee7 45%, #f6f3ee 100%);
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
  opacity: 0.2;
  background-image:
    linear-gradient(rgba(70, 55, 39, 0.03) 1px, transparent 1px),
    linear-gradient(90deg, rgba(70, 55, 39, 0.03) 1px, transparent 1px);
  background-size: 24px 24px;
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
  background: rgba(255, 253, 249, 0.92);
  color: var(--text);
  padding: 0.8rem 0.95rem;
  box-sizing: border-box;
}
input:focus,
select:focus,
textarea:focus {
  outline: none;
  border-color: rgba(49, 87, 76, 0.55);
  box-shadow: 0 0 0 4px rgba(49, 87, 76, 0.08);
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
    linear-gradient(135deg, rgba(255, 252, 247, 0.95), rgba(247, 242, 234, 0.82)),
    rgba(255, 255, 255, 0.6);
  box-shadow: var(--shadow-soft);
}
.page-hero::after {
  content: "";
  position: absolute;
  inset: auto -10% -30% 45%;
  height: 18rem;
  background: radial-gradient(circle, rgba(49, 87, 76, 0.13), transparent 60%);
  pointer-events: none;
}
.page-kicker {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.35rem 0.75rem;
  border-radius: 999px;
  border: 1px solid rgba(49, 87, 76, 0.18);
  background: rgba(255, 255, 255, 0.58);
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
.pill {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.35rem 0.7rem;
  border-radius: 999px;
  border: 1px solid var(--line);
  background: rgba(255, 255, 255, 0.7);
  color: var(--muted);
  font-size: 0.82rem;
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
@media (max-width: 720px) {
  h1 {
    line-height: 1;
  }
}
</style>
