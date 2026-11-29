/** Wiersze zachowują swoje miejsce. Nawet długa lista odsłania się w mniej niż sekundę. */
export function revealPanel(panel: HTMLElement, afterText = false) {
  const fields = panel.querySelectorAll<HTMLElement>(afterText ? '.src-note li' : [
    '.chat-step .n-grp > *', '.chat-step .draft', '.chat-step .step-desc', '.chat-step .n-note',
    '.chat-have > li', '.consent-rows > div', '.chat-rows > li', '.chat-stat > p', '.chat-stat > .chat-seg',
    '.voice-result .chat-text > *', '.src-note li', '.consent-note', '.chat-exit p',
  ].join(','));
  const interval = Math.min(95, 500 / Math.max(1, fields.length));
  const reveal = (el: HTMLElement, delay: number) => {
    if (el.contains(document.activeElement)) return;
    el.style.setProperty('--panel-delay', Math.round(delay) + 'ms');
    el.classList.add('panel-field-in');
  };
  fields.forEach((el, i) => reveal(el, 65 + i * interval));
  panel.querySelectorAll<HTMLElement>('.n-end, .step-links, .chat-acts, .chat-rate, .chat-questions, .hold, .chat-exit-act')
    .forEach(el => reveal(el, fields.length ? 260 + (fields.length - 1) * interval : 80));
}
