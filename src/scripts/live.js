// A small engine that keeps the markup in step with the state.
//
// In the .html files, {{name}} is filled from vals(). The build writes the first values into the page and leaves a
// note in data-b saying what belongs where:
//   !click=name   call that function on that event      $color=...   one style property
//   @title=...    an attribute                          #=...        the text inside
const fill = (text, v) => {
  const one = text.match(/^\{\{(\w+)\}\}$/);
  return one ? v[one[1]] : text.replace(/\{\{(\w+)\}\}/g, (m, k) => v[k] ?? '');
};

export class Live {
  state = {};
  v = {};
  #slots = [];
  #after = [];
  #due = false;

  vals() {
    return {};
  }

  setState(change, done) {
    this.state = { ...this.state, ...(typeof change === 'function' ? change(this.state) : change) };
    if (done) this.#after.push(done);
    if (this.#due) return;
    this.#due = true;
    queueMicrotask(() => {
      this.#due = false;
      this.paint();
      this.#after.splice(0).forEach((f) => f());
    });
  }

  set(change) {
    return new Promise((done) => this.setState(change, done));
  }

  paint() {
    this.v = this.vals();
    for (const slot of this.#slots) {
      const now = fill(slot.text, this.v);
      if (now === slot.was) continue;
      slot.was = now;
      slot.put(now);
    }
  }

  // start looking after everything inside root (and root itself)
  attach(root) {
    for (const el of [root, ...root.querySelectorAll('[data-b]')]) {
      const note = el.getAttribute('data-b');
      if (!note) continue;
      el.removeAttribute('data-b');
      for (const part of note.split('|')) {
        const i = part.indexOf('='),
          kind = part[0],
          name = part.slice(1, i),
          text = part.slice(i + 1);
        if (kind === '!') {
          el.addEventListener(name, (e) => this.v[text]?.(e));
          continue;
        }
        const slot = { text, was: undefined };
        if (kind === '$') slot.put = (x) => (x == null ? el.style.removeProperty(name) : el.style.setProperty(name, x));
        else if (kind === '#') slot.put = (x) => (el.textContent = x ?? '');
        else if (name === 'value') slot.put = (x) => String(el.value) !== String(x) && (el.value = x);
        else if (name === 'disabled') slot.put = (x) => (el.disabled = !!x);
        else slot.put = (x) => (x == null ? el.removeAttribute(name) : el.setAttribute(name, x));
        this.#slots.push(slot);
      }
    }
  }
}
