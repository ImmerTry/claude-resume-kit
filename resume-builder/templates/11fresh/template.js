// 11fresh 模板：render(data) -> 简历 body HTML（单栏，主色 #790FAE）
// data = profile.json 各字段 + { projects: [...] }（projects 来自 resume-from-git）

const ICONS = {
  phone:    '<svg viewBox="0 0 24 24"><path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/></svg>',
  email:    '<svg viewBox="0 0 24 24"><path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4-8 5-8-5V6l8 5 8-5v2z"/></svg>',
  github:   '<svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12c0 4.42 2.87 8.17 6.84 9.5.5.09.66-.22.66-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.89 1.52 2.34 1.08 2.91.83.09-.65.35-1.08.63-1.33-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02.8-.22 1.65-.33 2.5-.34.85 0 1.7.12 2.5.34 1.91-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.69-4.57 4.94.36.31.68.92.68 1.85v2.74c0 .27.16.58.67.48C19.13 20.16 22 16.42 22 12c0-5.52-4.48-10-10-10z"/></svg>',
  link:     '<svg viewBox="0 0 24 24"><path d="M3.9 12c0-1.71 1.39-3.1 3.1-3.1h4V7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1zM8 13h8v-2H8v2zm9-6h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1s-1.39 3.1-3.1 3.1h-4V17h4c2.76 0 5-2.24 5-5s-2.24-5-5-5z"/></svg>',
  location: '<svg viewBox="0 0 24 24"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 0 1 0-5 2.5 2.5 0 0 1 0 5z"/></svg>'
};

const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;' }[c]));
// 转义后将 **粗体** 转为 <b>，供描述/要点使用
const md = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
const bullets = arr => (arr && arr.length) ? `<ul class="bullets">${arr.map(x => `<li>${md(x)}</li>`).join('')}</ul>` : '';
const section = (title, inner) => inner ? `<section class="sec"><h2 class="sec-t"><span class="ico"></span>${title}</h2>${inner}</section>` : '';

function header(b) {
  b = b || {};
  const line = (b.meta && b.meta.length) ? `<p class="ml">${esc(b.meta.join('  /  '))}</p>` : '';
  const stripProto = u => esc(String(u).replace(/^https?:\/\//, ''));
  const items = [];
  if (b.phone)    items.push(`<p>${ICONS.phone}${esc(b.phone)}</p>`);
  if (b.email)    items.push(`<p>${ICONS.email}${esc(b.email)}</p>`);
  if (b.github)   items.push(`<p>${ICONS.github}<a href="${esc(b.github)}" target="_blank">${stripProto(b.github)}</a></p>`);
  if (b.website)  items.push(`<p>${ICONS.link}<a href="${esc(b.website)}" target="_blank">${stripProto(b.website)}</a></p>`);
  if (b.location) items.push(`<p>${ICONS.location}${esc(b.location)}</p>`);
  const mid = Math.ceil(items.length / 2);
  const col1 = line + items.slice(0, mid).join('');
  const col2 = items.slice(mid).join('');
  const avatar = b.avatar ? `<img class="avatar" src="${esc(b.avatar)}" alt="">` : '';
  return `<header class="hd"><div class="hd-main">` +
    `<h1 class="name">${esc(b.name)}${b.title ? `<span class="title">· ${esc(b.title)}</span>` : ''}</h1>` +
    `<div class="meta"><div class="meta-col">${col1}</div>${col2 ? `<div class="meta-col">${col2}</div>` : ''}</div>` +
    `</div>${avatar}</header>`;
}

function itemHd(name, time, extra) {
  return `<div class="item-hd"><span class="item-name">${name}${extra || ''}</span>` +
    (time ? `<span class="item-time">${esc(time)}</span>` : '') + `</div>`;
}

const skills = arr => section('专业技能', (arr && arr.length)
  ? `<ul class="skills">${arr.map(x => `<li>${md(x)}</li>`).join('')}</ul>` : '');

const advantages = arr => section('个人优势', (arr && arr.length)
  ? `<ul class="skills">${arr.map(x => `<li>${md(x)}</li>`).join('')}</ul>` : '');

const openSource = arr => section('开源项目', (arr && arr.length) ? arr.map(o =>
  `<div class="item">${itemHd(esc(o.name), o.period)}${o.desc ? `<p class="item-desc">${md(o.desc)}</p>` : ''}</div>`).join('') : '');

const work = arr => section('工作经历', (arr && arr.length) ? arr.map(w =>
  `<div class="item">${itemHd(esc(w.company), w.period)}${bullets(w.bullets)}</div>`).join('') : '');

const projects = arr => section('项目经历', (arr && arr.length) ? arr.map(p => {
  const role = p.role ? `<span class="role">· ${esc(p.role)}</span>` : '';
  const bg = p.background ? `<p class="item-bg">${md(p.background)}</p>` : '';
  return `<div class="item">${itemHd(esc(p.name), p.period, role)}${bg}${bullets(p.bullets)}</div>`;
}).join('') : '');

const education = arr => section('教育背景', (arr && arr.length) ? arr.map(e => {
  const tags = (e.tags && e.tags.length) ? `<span class="tags">${e.tags.map(t => `<b>${esc(t)}</b>`).join('')}</span>` : '';
  return `<div class="item">${itemHd(esc(e.school), e.period, tags)}${e.detail ? `<p class="item-desc">${esc(e.detail)}</p>` : ''}</div>`;
}).join('') : '');

function render(data) {
  data = data || {};
  return `<div class="resume">` +
    header(data.basics) +
    advantages(data.advantages) +
    skills(data.skills) +
    openSource(data.openSource) +
    work(data.work) +
    projects(data.projects) +
    education(data.education) +
    `</div>`;
}

module.exports = { render };
