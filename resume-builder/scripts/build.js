#!/usr/bin/env node
// build.js — 合并 profile.json + projects.json，渲染指定模板，输出自包含 dist/resume.html
// 用法: node build.js [--template 11fresh] [--profile <path>] [--projects <path>] [--out <path>]
const fs = require('fs');
const path = require('path');

const SKILL_DIR = path.resolve(__dirname, '..');
const arg = (name, def) => {
  const i = process.argv.indexOf('--' + name);
  return (i > -1 && process.argv[i + 1]) ? process.argv[i + 1] : def;
};
const readJSON = (p, fb) => { try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch (e) { return fb; } };

const template     = arg('template', '11fresh');
const profilePath  = arg('profile',  path.join(SKILL_DIR, 'profile.json'));
const projectsPath = arg('projects', path.join(SKILL_DIR, 'projects.json'));
const outPath      = arg('out',      path.join(SKILL_DIR, 'dist', 'resume.html'));

const profile = readJSON(profilePath, null);
if (!profile) {
  console.error('[错误] 读不到 profile.json: ' + profilePath + '\n请先复制 profile.example.json 为 profile.json 并填写。');
  process.exit(1);
}
const projRaw = readJSON(projectsPath, []);
const projects = Array.isArray(projRaw) ? projRaw : (projRaw.projects || []);
const data = Object.assign({}, profile, { projects });

// 头像：本地文件转 base64 内联，使 HTML 自包含（PDF / 分享不依赖外部图片）
// 依次在 输出目录 / profile 目录 / skill 根 / 当前目录 下查找头像文件
if (data.basics && data.basics.avatar && !/^(https?:|data:)/i.test(data.basics.avatar)) {
  const cands = [path.dirname(outPath), path.dirname(profilePath), SKILL_DIR, process.cwd()]
    .map(function (d) { return path.resolve(d, data.basics.avatar); });
  const avPath = cands.find(function (p) { return fs.existsSync(p); });
  try {
    if (!avPath) throw new Error('未找到，已查找: ' + cands.join(' | '));
    const buf = fs.readFileSync(avPath);
    const ext = path.extname(avPath).slice(1).toLowerCase();
    const mime = ext === 'png' ? 'image/png' : ext === 'svg' ? 'image/svg+xml' : ext === 'webp' ? 'image/webp' : 'image/jpeg';
    data.basics = Object.assign({}, data.basics, { avatar: 'data:' + mime + ';base64,' + buf.toString('base64') });
    console.log('[头像] 已内联: ' + avPath);
  } catch (e) {
    console.error('[警告] 头像读取失败，已忽略: ' + e.message);
    data.basics = Object.assign({}, data.basics, { avatar: '' });
  }
}

const tplDir = path.join(SKILL_DIR, 'templates', template);
if (!fs.existsSync(path.join(tplDir, 'template.js'))) {
  console.error('[错误] 模板不存在: ' + tplDir);
  process.exit(1);
}
const { render } = require(path.join(tplDir, 'template.js'));
const css = fs.readFileSync(path.join(tplDir, 'style.css'), 'utf8');

const t = data.theme || {};
const themeVars = ':root{' +
  (t.primary    ? `--primary:${t.primary};`   : '') +
  (t.textColor  ? `--text:${t.textColor};`     : '') +
  (t.fontSize   ? `--fs:${t.fontSize};`         : '') +
  (t.lineHeight ? `--lh:${t.lineHeight};`       : '') +
  '}';

const name = (data.basics && data.basics.name) || '简历';
const html = '<!DOCTYPE html><html lang="zh-CN"><head><meta charset="UTF-8">' +
  '<meta name="viewport" content="width=device-width,initial-scale=1">' +
  `<title>${name}</title>` +
  // themeVars 置于 css 之后以覆盖默认 :root
  `<style>${css}\n${themeVars}</style></head><body>${render(data)}</body></html>`;

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, html, 'utf8');
console.log('[完成] 已生成: ' + outPath + '  (模板: ' + template + ', 项目数: ' + projects.length + ')');
