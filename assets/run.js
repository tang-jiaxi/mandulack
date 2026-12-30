// Tiny page runtime: fills {{holes}}, repeats <sc-for>, wires on* handlers and refs.
(() => {
  const HOLE = /\{\{\s*([\w.]+)\s*\}\}/g, ONE = /^\{\{\s*([\w.]+)\s*\}\}$/;
  const get = (v, p) => p.split('.').reduce((o, k) => (o == null ? o : o[k]), v);
  const fill = (t, v) => t.replace(HOLE, (_, p) => { const x = get(v, p); return x == null ? '' : x; });
  window.DCLogic = class { constructor(p) { this.props = p || {}; } setState(n) { const s = typeof n === 'function' ? n(this.state) : n; this.state = Object.assign({}, this.state, s); if (!this._q) { this._q = true; queueMicrotask(() => { this._q = false; this._draw && this._draw(); }); } } };
  function bind(node, out) {
    if (node.nodeType === 3) { if (node.data.includes('{{')) { const t = node.data; let old; out.push((v) => { const x = fill(t, v); if (x !== old) node.data = old = x; }); } return; }
    if (node.nodeType !== 1) return;
    if (node.localName === 'sc-for') {
      const list = ONE.exec(node.getAttribute('list'))[1], as = node.getAttribute('as'), kids = [...node.childNodes], end = document.createComment('');
      node.replaceWith(end); const rows = [];
      out.push((v) => { const L = get(v, list) || []; while (rows.length > L.length) rows.pop().nodes.forEach((n) => n.remove());
        L.forEach((it, i) => { const sub = Object.assign({}, v, { [as]: it }); if (!rows[i]) { const f = document.createDocumentFragment(); kids.forEach((k) => f.append(k.cloneNode(true))); const b = []; [...f.childNodes].forEach((n) => bind(n, b)); b.forEach((u) => u(sub)); rows[i] = { nodes: [...f.childNodes], b }; end.before(f); } else rows[i].b.forEach((u) => u(sub)); }); });
      return;
    }
    if (node.localName === 'sc-if') { const c = ONE.exec(node.getAttribute('value') || node.getAttribute('test') || '')[1]; node.style.display = 'contents'; out.push((v) => { node.style.display = get(v, c) ? 'contents' : 'none'; }); }
    for (const a of [...node.attributes]) {
      const t = a.value, n = a.name; if (!t.includes('{{')) continue; const one = ONE.exec(t);
      if (n === 'ref') { node.removeAttribute(n); out.push((v) => { if (!node._ref) { node._ref = true; get(v, one[1])(node); } }); }
      else if (n.startsWith('on')) { node.removeAttribute(n); let h; node.addEventListener(n.slice(2), (e) => h && h(e)); out.push((v) => { h = get(v, one[1]); }); }
      else { let old; out.push((v) => { const x = fill(t, v); if (x === old) return; old = x; if (n === 'value' && 'value' in node) node.value = x; else node.setAttribute(n, x); }); }
    }
    [...node.childNodes].forEach((c) => bind(c, out));
  }
  addEventListener('DOMContentLoaded', () => {
    const root = document.querySelector('x-dc'), h = root.querySelector('helmet'); if (h) { document.head.append(...h.childNodes); h.remove(); }
    const C = new Function('DCLogic', document.querySelector('script[data-dc-script]').textContent + '\nreturn Component;')(window.DCLogic);
    const c = new C({}), b = []; [...root.childNodes].forEach((n) => bind(n, b));
    c._draw = () => { const v = c.renderVals(); b.forEach((u) => u(v)); }; c._draw(); root.style.visibility = 'visible'; if (c.componentDidMount) c.componentDidMount();
  });
})();
