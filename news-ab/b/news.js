'use strict';

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

// ---- Desktop dropdowns: one open at a time, close on outside click / Esc ----
const navGroups = [...document.querySelectorAll('.desktop-links .nav-group')];
const closeNavGroups = except => navGroups.forEach(group => { if (group !== except) group.open = false; });
navGroups.forEach(group => group.addEventListener('toggle', () => { if (group.open) closeNavGroups(group); }));
document.addEventListener('click', event => { if (!event.target.closest('.desktop-links')) closeNavGroups(); });
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  const openGroup = navGroups.find(group => group.open);
  if (!openGroup) return;
  openGroup.open = false;
  openGroup.querySelector('summary').focus();
});

// ---- Mobile menu & dialogs ----
const menu = document.querySelector('#mobile-menu');
const toggle = document.querySelector('.menu-toggle');
toggle?.addEventListener('click', () => {
  menu.showModal();
  toggle.setAttribute('aria-expanded', 'true');
});
menu?.addEventListener('close', () => toggle.setAttribute('aria-expanded', 'false'));
document.querySelectorAll('[data-close]').forEach(button => {
  button.addEventListener('click', () => button.closest('dialog').close());
});
document.querySelectorAll('dialog').forEach(dialog => {
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
});

// Nav items whose new pages are not ready yet
document.querySelectorAll('[data-pending]').forEach(control => {
  control.addEventListener('click', event => {
    event.preventDefault();
    closeNavGroups();
    menu?.open && menu.close();
    document.querySelector('#pending-dialog').showModal();
  });
});

// ---- Topic filter ----
const grid = document.querySelector('#news-results');
const status = document.querySelector('#filter-status');
const filters = [...document.querySelectorAll('.news-topics button')];
const total = grid.querySelectorAll('[data-topic]').length;
document.querySelectorAll('[data-total]').forEach(el => { el.textContent = total; });

const applyFilter = selected => {
  let count = 0;
  grid.classList.toggle('is-filtered', selected !== '全部');
  grid.querySelectorAll('[data-topic]').forEach(article => {
    const show = selected === '全部' || selected === article.dataset.topic;
    article.hidden = !show;
    if (show) count += 1;
  });
  if (status) status.innerHTML = `共 <b>${count}</b> 篇`;
};

filters.forEach(button => button.addEventListener('click', () => {
  filters.forEach(filter => filter.setAttribute('aria-pressed', String(filter === button)));
  const run = () => applyFilter(button.dataset.filter);
  if (document.startViewTransition && !reduceMotion.matches) document.startViewTransition(run);
  else run();
}));

// ---- Back to top ----
document.querySelector('.back-top')?.addEventListener('click', event => {
  event.preventDefault();
  window.scrollTo({ top: 0, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
});

// 比稿用：所有 href="#" 的連結不跳頁、也不捲回頂端
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href="#"]');
  if (a) e.preventDefault();
});
