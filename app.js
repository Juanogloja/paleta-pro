'use strict';
const byId = id => document.getElementById(id);
const clamp = v => Math.max(0, Math.min(255, Math.round(v)));
const hex = color => '#' + color.map(v => clamp(v).toString(16).padStart(2,'0')).join('').toUpperCase();
const rgb = value => value.slice(1).match(/../g).map(v => parseInt(v,16));
const fix = input => {
  const value = input.trim().replace(/^#/,'');
  if (/^[a-f0-9]{3}$/i.test(value)) return '#' + value.split('').map(c => c.repeat(2)).join('').toUpperCase();
  return /^[a-f0-9]{6}$/i.test(value) ? '#' + value.toUpperCase() : null;
};
const lum = value => rgb(value).map(x => x / 255).map(x => x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4).reduce((total,x,i) => total + x * [0.2126,0.7152,0.0722][i],0);
const ratio = (a,b) => (Math.max(lum(a),lum(b)) + .05) / (Math.min(lum(a),lum(b)) + .05);
const mix = (a,b,p) => hex(rgb(a).map((v,i) => v * (1-p) + rgb(b)[i] * p));

const state = {fg:'#4C1D95',bg:'#FFF7E0'};
let swatches = [];
function sync(key) {
  byId(key+'-hex').value = state[key];
  byId(key+'-hex').removeAttribute('aria-invalid');
  byId(key+'-color').value = state[key].toLowerCase();
}
async function copy(value, title) {
  try { await navigator.clipboard.writeText(value); }
  catch {
    const t = document.createElement('textarea');
    t.value = value; t.style.position = 'fixed'; t.style.opacity = '0';
    document.body.append(t); t.select();
    let copied = false;
    try { copied = document.execCommand('copy'); } catch {}
    t.remove();
    if (!copied) { byId('copy-status').textContent = 'Copy this manually: ' + value; return; }
  }
  byId('copy-status').textContent = title + ' copied to the clipboard.';
}
function render() {
  const {fg,bg} = state;
  const preview = byId('preview');
  preview.style.color = fg; preview.style.backgroundColor = bg;
  const score = ratio(fg,bg);
  byId('ratio').textContent = score.toLocaleString('en',{minimumFractionDigits:2, maximumFractionDigits:2}) + ':1';
  const criteria = [['AA · body text',4.5],['AA · large text',3],['AAA · body text',7],['AAA · large text',4.5]];
  byId('metrics').replaceChildren(...criteria.map(([label, threshold]) => {
    const li = document.createElement('li');
    const pass = score >= threshold;
    li.dataset.pass = String(pass);
    li.textContent = label + ': ' + (pass ? 'Pass' : 'Fail');
    return li;
  }));
  swatches = [
    ['Light',mix(fg,'#FFFFFF',.77)],['Soft',mix(fg,'#FFFFFF',.42)],['Base',fg],
    ['Rich',mix(fg,'#000000',.27)],['Deep',mix(fg,'#000000',.55)]
  ];
  byId('swatches').replaceChildren(...swatches.map(([name,value]) => {
    const button = document.createElement('button'); button.type = 'button';
    button.className = 'palette-swatch'; button.style.backgroundColor = value;
    button.style.color = ratio(value,'#000000') >= ratio(value,'#FFFFFF') ? '#000000' : '#FFFFFF';
    const label = document.createElement('strong'); label.textContent = name;
    const code = document.createElement('code'); code.textContent = value;
    button.setAttribute('aria-label','Copy '+ name + ' ' + value);
    button.append(label,code);
    button.addEventListener('click',() => copy(value,value));
    return button;
  }));
}
for (const key of ['fg','bg']) {
  const input = byId(key+'-hex');
  input.addEventListener('input', () => {
    const value = fix(input.value);
    input.setAttribute('aria-invalid', String(!value));
    if (!value) { byId('input-status').textContent = 'Enter a valid hex code to update the contrast.'; return; }
    state[key] = value;
    byId(key+'-color').value = value.toLowerCase();
    byId('input-status').textContent = '';
    render();
  });
  input.addEventListener('change',() => {
    if (fix(input.value)) sync(key);
  });
  byId(key+'-color').addEventListener('input',event => {
    state[key] = event.target.value.toUpperCase(); sync(key); byId('input-status').textContent = ''; render();
  });
}
byId('swap').addEventListener('click',() => {
  [state.fg,state.bg] = [state.bg,state.fg]; sync('fg'); sync('bg'); byId('input-status').textContent = ''; render();
});
byId('copy-palette').addEventListener('click',() => copy(swatches.map(entry => entry[1]).join(', '),'Palette'));
const readable = document.createElement('button');
readable.type = 'button';
readable.id = 'readable-text';
readable.textContent = 'Use best black or white text';
byId('swap').after(readable);
readable.addEventListener('click', () => {
  const dark = ratio('#000000',state.bg);
  const light = ratio('#FFFFFF',state.bg);
  state.fg = dark >= light ? '#000000' : '#FFFFFF';
  sync('fg');
  render();
  byId('input-status').textContent = (dark >= light ? 'Black' : 'White') + ' text gives the stronger contrast on this background.';
});
render();
