import React, { useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { createPortal } from 'react-dom';
import { Clock3 } from 'lucide-react';
import './styles.css';

const DAY_MS = 24 * 60 * 60 * 1000;

const priceCards = [
  {
    totalId: 'comp-mw3idunk9',
    monthlyId: 'comp-mw3idunk15',
    savingsId: 'comp-mw3idunl',
    lessonId: 'comp-mw3idunl21',
    badgeId: 'comp-mw3idunm13',
    total: 9297,
    monthly: 3099,
    savings: 600,
    lesson: 358,
    badge: 7,
  },
  {
    totalId: 'comp-mw3idunn32',
    monthlyId: 'comp-mw3iduno',
    savingsId: 'comp-mw3iduno12',
    lessonId: 'comp-mw3idunp5',
    badgeId: 'comp-mw3idunp26',
    total: 17994,
    monthly: 2999,
    savings: 1800,
    lesson: 346,
    badge: 10,
  },
  {
    totalId: 'comp-mw3idunt3',
    monthlyId: 'comp-mw3idunt9',
    savingsId: 'comp-mw3idunu',
    lessonId: 'comp-mw3idunu21',
    badgeId: 'comp-mw3idunv17',
    total: 33588,
    monthly: 2799,
    savings: 6000,
    lesson: 323,
    badge: 17,
  },
];

const formatPrice = value =>
  `${value.toLocaleString('uk-UA').replace(/[\u00a0\u202f]/g, ' ')}₴`;

function setRichText(document, id, value) {
  const node = document.getElementById(id)?.querySelector('span');
  if (node) node.textContent = value;
}

function setLeafText(document, id, value, matches) {
  const root = document.getElementById(id);
  if (!root) return;
  const node = [...root.querySelectorAll('span')].find(
    item => item.children.length === 0 && matches(item.textContent.trim()),
  );
  if (node) node.textContent = value;
}

function formatUah(value) {
  return `${value.toLocaleString('uk-UA', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} грн`;
}

function parseAmount(value) {
  const normalized = String(value ?? '')
    .replace(/[\u00a0\u202f\s]/g, '')
    .replace(',', '.')
    .replace(/[^\d.]/g, '');
  const pieces = normalized.split('.');
  const number = Number(`${pieces.shift() || '0'}.${pieces.join('')}`);
  return Number.isFinite(number) && number > 0 ? number : 0;
}

function setStrongText(document, id, value) {
  const node = document.getElementById(id)?.querySelector('strong');
  if (node) node.textContent = value;
}

function pluralPayments(value) {
  if (value % 10 === 1 && value % 100 !== 11) return 'платіж';
  if (value % 10 >= 2 && value % 10 <= 4 && (value % 100 < 10 || value % 100 >= 20)) return 'платежі';
  return 'платежів';
}

function CalculatorEnhancer({ frameDocument }) {
  useEffect(() => {
    if (!frameDocument) return undefined;

    const win = frameDocument.defaultView;
    const getInput = () => frameDocument.getElementById('input_comp-mw3idunz4');
    const getSlider = () => frameDocument.querySelector('#slider_comp-mw3iduod41[role="slider"]');
    const getSliderRoot = () => frameDocument.getElementById('slider_comp-mw3iduod41');
    const getSliderInner = () => getSliderRoot()?.querySelector('.Slider1827102434__inner');
    const getRange = () => frameDocument.getElementById('dl-payment-range');
    const getCustomSlider = () => frameDocument.getElementById('dl-payment-slider');
    const getBanks = () => [...frameDocument.querySelectorAll('#comp-mw3idunw button[aria-label]')];
    const sliderRoot = getSliderRoot();
    const slider = getSlider();
    if (!sliderRoot || !slider) return undefined;
    let minPayments = Number(getSlider()?.getAttribute('aria-valuemin')) || 2;
    let maxPayments = Number(getSlider()?.getAttribute('aria-valuemax')) || 12;
    let payments = Number(getSlider()?.getAttribute('aria-valuenow')) || minPayments;

    let range = getRange();
    if (!range) {
      range = frameDocument.createElement('input');
      range.id = 'dl-payment-range';
      range.className = 'dl-payment-range';
      range.type = 'range';
      sliderRoot.appendChild(range);
    }
    range.min = String(minPayments);
    range.max = String(maxPayments);
    range.step = '1';
    range.value = String(payments);
    range.setAttribute('aria-label', 'Кількість платежів');
    range.style.display = 'none';
    getSliderInner()?.setAttribute('aria-hidden', 'true');

    let customSlider = getCustomSlider();
    if (!customSlider) {
      customSlider = frameDocument.createElement('div');
      customSlider.id = 'dl-payment-slider';
      customSlider.className = 'dl-payment-slider';
      customSlider.setAttribute('role', 'slider');
      customSlider.setAttribute('tabindex', '0');
      customSlider.innerHTML = '<div class="dl-payment-track"><span class="dl-payment-fill"></span><span class="dl-payment-thumb"></span></div>';
      sliderRoot.appendChild(customSlider);
    }

    const calculatorStyle = frameDocument.getElementById('darwinland-calculator-enhancements') || frameDocument.createElement('style');
    calculatorStyle.id = 'darwinland-calculator-enhancements';
    calculatorStyle.textContent = `
      #slider_comp-mw3iduod41{position:relative!important;display:block!important}
      #slider_comp-mw3iduod41 .Slider1827102434__inner{display:none!important}
      #dl-payment-range{display:none!important}
      #dl-payment-slider{display:block!important;position:relative!important;z-index:999999!important;width:100%!important;height:36px!important;margin:7px 0 0!important;padding:10px 0!important;cursor:grab!important;touch-action:none!important;pointer-events:auto!important;user-select:none!important}
      #dl-payment-slider:active{cursor:grabbing!important}#dl-payment-track{position:relative!important;width:100%!important;height:10px!important;border-radius:99px!important;background:#d8d8d8!important;pointer-events:none!important}#dl-payment-fill{position:absolute!important;inset:0 auto 0 0!important;width:0!important;border-radius:99px!important;background:#51b6ee!important}#dl-payment-thumb{position:absolute!important;top:50%!important;left:0!important;width:28px!important;height:28px!important;border:1px solid #28252b!important;border-radius:50%!important;background:#51b6ee!important;box-shadow:0 2px 5px #25232b33!important;transform:translate(-50%,-50%)!important;pointer-events:none!important}#dl-payment-slider:focus-visible{outline:3px solid #d8ff75!important;outline-offset:4px!important;border-radius:99px!important}
    `;
    if (!calculatorStyle.parentNode) frameDocument.head.appendChild(calculatorStyle);

    const updateOutput = nextPayments => {
      const input = getInput();
      const slider = getSlider();
      const sliderRoot = getSliderRoot();
      minPayments = Number(slider?.getAttribute('aria-valuemin')) || minPayments;
      maxPayments = Number(slider?.getAttribute('aria-valuemax')) || maxPayments;
      payments = Math.min(maxPayments, Math.max(minPayments, Math.round(nextPayments)));
      const amount = parseAmount(input?.value);
      const monthly = amount ? amount / payments : 0;
      const remaining = amount ? amount - monthly : 0;
      const percent = ((payments - minPayments) / Math.max(1, maxPayments - minPayments)) * 100;

      slider?.setAttribute('aria-valuenow', String(payments));
      slider?.style.setProperty('--thumbPercent', `${percent}%`);
      sliderRoot?.querySelector('[data-testid="trackFill"]')?.style.setProperty('--trackFillPercent', `${percent}%`);
      const range = getRange();
      if (range) range.value = String(payments);
      if (customSlider) {
        customSlider.setAttribute('aria-valuemin', String(minPayments));
        customSlider.setAttribute('aria-valuemax', String(maxPayments));
        customSlider.setAttribute('aria-valuenow', String(payments));
        customSlider.setAttribute('aria-valuetext', `${payments} ${pluralPayments(payments)}`);
        customSlider.querySelector('.dl-payment-fill')?.style.setProperty('width', `${percent}%`);
        customSlider.querySelector('.dl-payment-thumb')?.style.setProperty('left', `${percent}%`);
      }
      setStrongText(frameDocument, 'comp-mw3iduod9', formatUah(monthly));
      setStrongText(frameDocument, 'comp-mw3iduog13', formatUah(monthly));
      setStrongText(frameDocument, 'comp-mw3iduog30', formatUah(remaining));
      const paymentHint = frameDocument.querySelector('#comp-mw3iduog30 p:last-child');
      if (paymentHint) paymentHint.textContent = `Ще ${Math.max(0, payments - 1)} ${pluralPayments(Math.max(0, payments - 1))}`;
      setStrongText(frameDocument, 'comp-mw3iduob9', String(payments));
    };

    const onInput = () => updateOutput(payments);
    const normalizeInput = () => {
      const input = getInput();
      const amount = parseAmount(input?.value);
      if (amount && input) input.value = amount.toLocaleString('uk-UA', { maximumFractionDigits: 2 });
      updateOutput(payments);
    };
    const onKeyDown = event => {
      if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
        event.preventDefault();
        updateOutput(payments + 1);
      } else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
        event.preventDefault();
        updateOutput(payments - 1);
      } else if (event.key === 'Home') {
        event.preventDefault();
        updateOutput(minPayments);
      } else if (event.key === 'End') {
        event.preventDefault();
        updateOutput(maxPayments);
      }
    };
    let dragging = false;
    const setPaymentsFromPointer = event => {
      const rect = customSlider.getBoundingClientRect();
      const ratio = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
      updateOutput(minPayments + ratio * (maxPayments - minPayments));
    };
    const onPointerDown = event => {
      event.preventDefault();
      event.stopPropagation();
      dragging = true;
      customSlider.setPointerCapture?.(event.pointerId);
      setPaymentsFromPointer(event);
    };
    const onPointerMove = event => {
      if (!dragging) return;
      event.preventDefault();
      setPaymentsFromPointer(event);
    };
    const onPointerUp = event => {
      dragging = false;
      customSlider.releasePointerCapture?.(event.pointerId);
    };
    const onDocumentInput = event => {
      if (event.target?.id === 'input_comp-mw3idunz4') onInput();
    };
    const onDocumentBlur = event => {
      if (event.target?.id === 'input_comp-mw3idunz4') normalizeInput();
    };
    const onDocumentClick = event => {
      const target = event.target instanceof win.Element ? event.target : null;
      const button = target?.closest('#comp-mw3idunw button[aria-label]');
      if (!button) return;
      const banks = getBanks();
      banks.forEach(bank => {
        bank.removeAttribute('data-dl-selected');
        bank.setAttribute('aria-pressed', 'false');
      });
      button.setAttribute('data-dl-selected', 'true');
      button.setAttribute('aria-pressed', 'true');
      updateOutput(payments);
    };

    frameDocument.addEventListener('input', onDocumentInput, true);
    frameDocument.addEventListener('change', onDocumentInput, true);
    frameDocument.addEventListener('blur', onDocumentBlur, true);
    frameDocument.addEventListener('click', onDocumentClick, true);
    customSlider.addEventListener('pointerdown', onPointerDown);
    customSlider.addEventListener('pointermove', onPointerMove);
    customSlider.addEventListener('pointerup', onPointerUp);
    customSlider.addEventListener('pointercancel', onPointerUp);
    customSlider.addEventListener('keydown', onKeyDown);
    getBanks()[0]?.setAttribute('data-dl-selected', 'true');
    getBanks()[0]?.setAttribute('aria-pressed', 'true');
    updateOutput(payments);
    const syncTimer = frameDocument.defaultView?.setInterval(() => updateOutput(payments), 250);

    return () => {
      frameDocument.removeEventListener('input', onDocumentInput, true);
      frameDocument.removeEventListener('change', onDocumentInput, true);
      frameDocument.removeEventListener('blur', onDocumentBlur, true);
      frameDocument.removeEventListener('click', onDocumentClick, true);
      customSlider.removeEventListener('pointerdown', onPointerDown);
      customSlider.removeEventListener('pointermove', onPointerMove);
      customSlider.removeEventListener('pointerup', onPointerUp);
      customSlider.removeEventListener('pointercancel', onPointerUp);
      customSlider.removeEventListener('keydown', onKeyDown);
      calculatorStyle.remove();
      if (syncTimer) frameDocument.defaultView?.clearInterval(syncTimer);
    };
  }, [frameDocument]);

  return null;
}

function StandaloneCalculatorEnhancer({ frameDocument }) {
  useEffect(() => {
    if (!frameDocument) return undefined;
    const section = frameDocument.getElementById('comp-mw3idunw');
    if (!section) return undefined;
    const originalMarkup = section.innerHTML;
    section.innerHTML = `
      <div class="dl-calc-shell">
        <h2>КАЛЬКУЛЯТОР РОЗТЕРМІНУВАННЯ</h2>
        <p class="dl-calc-subtitle">Почніть навчання зараз – сплачуйте частинами</p>
        <div class="dl-calc-card">
          <label class="dl-calc-label" for="dl-calc-amount">Сума, грн</label>
          <input id="dl-calc-amount" class="dl-calc-amount" type="text" inputmode="decimal" placeholder="Наприклад, 9 000" value="">
          <div class="dl-calc-bank-head"><strong>Банк</strong><span>Без комісії</span></div>
          <div class="dl-calc-banks" role="group" aria-label="Банк">
            <button type="button" class="dl-bank is-selected" data-bank="pumb">пумб</button>
            <button type="button" class="dl-bank" data-bank="mono">monobank<small>Universal Bank</small></button>
            <button type="button" class="dl-bank" data-bank="privat">ПриватБанк</button>
            <button type="button" class="dl-bank" data-bank="abank">абанк</button>
          </div>
          <div class="dl-calc-slider-head"><span>Кількість платежів</span><strong id="dl-calc-payments">2</strong></div>
          <div id="dl-calc-range" class="dl-calc-range" role="slider" tabindex="0" aria-label="Кількість платежів" aria-valuemin="2" aria-valuemax="12" aria-valuenow="2" aria-valuetext="2 платежі"><span class="dl-calc-range-fill"></span><span class="dl-calc-range-thumb"></span></div>
          <div class="dl-calc-rule"></div>
          <div class="dl-calc-results">
            <div class="dl-calc-result"><span>Сьогодні</span><strong id="dl-calc-today">0,00 грн</strong></div>
            <div class="dl-calc-result"><span>Залишок</span><strong id="dl-calc-balance">0,00 грн</strong><small id="dl-calc-hint">Ще 1 платіж</small></div>
            <div class="dl-calc-result dl-calc-result-monthly"><span>Щомісяця</span><strong id="dl-calc-monthly">0,00 грн</strong></div>
          </div>
        </div>
      </div>`;

    const style = frameDocument.createElement('style');
    style.id = 'darwinland-standalone-calculator';
    style.textContent = `
      #comp-mw3idunw{position:relative!important;left:auto!important;width:100%!important;max-width:1200px!important;height:auto!important;min-height:0!important;margin:0 auto!important;padding:0!important;overflow:visible!important}
      .dl-calc-shell{width:100%;padding:42px 28px;background:#ead7fa;border:2px solid #28252b;border-radius:28px;color:#28252b;font-family:Montserrat,Arial,sans-serif}
      .dl-calc-shell h2{margin:0;text-align:center;font-size:30px;line-height:1.15;font-weight:800}.dl-calc-subtitle{margin:10px 0 26px;text-align:center;font-size:17px}.dl-calc-card{max-width:1060px;margin:0 auto;padding:36px 42px 40px;background:#fff;border:2px solid #28252b;border-radius:24px}.dl-calc-label{display:block;margin-bottom:12px;font-size:18px}.dl-calc-amount{display:block;width:100%;height:62px;padding:0 18px;border:2px solid #28252b;border-radius:17px;background:#fafafa;color:#28252b;font:400 21px/1 Montserrat,Arial,sans-serif;outline:none;transition:box-shadow .2s ease,border-color .2s ease}.dl-calc-amount:focus{border-color:#4caeef;box-shadow:0 0 0 4px #4caeef33}.dl-calc-bank-head{display:flex;justify-content:space-between;align-items:center;margin:28px 0 12px;font-size:16px}.dl-calc-bank-head span{font-weight:400}.dl-calc-banks{display:grid;grid-template-columns:repeat(4,1fr);gap:14px}.dl-bank{min-height:58px;border:2px solid #d8dadd;border-radius:14px;background:#f8f8f8;color:#29262c;font:800 19px/1 Montserrat,Arial,sans-serif;cursor:pointer;transition:transform .2s ease,border-color .2s ease,background .2s ease,box-shadow .2s ease}.dl-bank:hover{transform:translateY(-2px);border-color:#8fc7ea;box-shadow:0 8px 16px #27232b15}.dl-bank.is-selected{background:#dff4ff;border-color:#29262c;box-shadow:0 4px 0 #29262c}.dl-bank small{display:block;font-size:7px;font-weight:500;margin-top:2px}.dl-calc-slider-head{display:flex;justify-content:space-between;align-items:center;margin-top:26px;font-size:18px}.dl-calc-slider-head strong{font-size:18px}.dl-calc-range{position:relative;z-index:2;width:100%;height:38px;margin:8px 0 0;padding:14px 0;cursor:grab;touch-action:none;user-select:none;outline:none}.dl-calc-range:active{cursor:grabbing}.dl-calc-range:focus-visible{outline:3px solid #c6f467;outline-offset:4px;border-radius:99px}.dl-calc-range::before{content:"";position:absolute;left:0;right:0;top:14px;height:10px;border-radius:99px;background:#d8d8d8}.dl-calc-range-fill{position:absolute;left:0;top:14px;width:0;height:10px;border-radius:99px;background:#51b6ee;pointer-events:none}.dl-calc-range-thumb{position:absolute;left:0;top:19px;width:28px;height:28px;border:1px solid #29262c;border-radius:50%;background:#51b6ee;box-shadow:0 2px 5px #25232b33;transform:translate(-50%,-50%);pointer-events:none}.dl-calc-rule{height:1px;background:#d7d7d7;margin-top:4px}.dl-calc-results{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-top:26px}.dl-calc-result{min-height:122px;padding:16px 18px;border:2px solid #29262c;border-radius:18px;display:flex;flex-direction:column;justify-content:center}.dl-calc-result span{font-size:16px}.dl-calc-result strong{margin-top:8px;font-size:26px;line-height:1.1}.dl-calc-result small{margin-top:5px;color:#62606a;font-size:13px}.dl-calc-result-monthly{background:#b9f20d}.dl-calc-result-monthly strong{font-size:28px}@media(max-width:780px){.dl-calc-shell{padding:28px 14px;border-radius:20px}.dl-calc-card{padding:24px 16px 26px;border-radius:18px}.dl-calc-shell h2{font-size:23px}.dl-calc-subtitle{font-size:14px}.dl-calc-banks{grid-template-columns:repeat(2,1fr);gap:10px}.dl-bank{min-height:52px;font-size:15px}.dl-calc-results{grid-template-columns:1fr;gap:10px}.dl-calc-result{min-height:92px}.dl-calc-result-monthly{order:-1}}
    `;
    frameDocument.head.appendChild(style);

    const amount = frameDocument.getElementById('dl-calc-amount');
    const range = frameDocument.getElementById('dl-calc-range');
    const paymentsNode = frameDocument.getElementById('dl-calc-payments');
    const todayNode = frameDocument.getElementById('dl-calc-today');
    const balanceNode = frameDocument.getElementById('dl-calc-balance');
    const monthlyNode = frameDocument.getElementById('dl-calc-monthly');
    const hintNode = frameDocument.getElementById('dl-calc-hint');
    const minPayments = 2;
    const maxPayments = 12;
    let payments = 2;
    let dragging = false;

    const updateRange = () => {
      const percent = ((payments - minPayments) / (maxPayments - minPayments)) * 100;
      range.setAttribute('aria-valuenow', String(payments));
      range.setAttribute('aria-valuetext', `${payments} ${pluralPayments(payments)}`);
      paymentsNode.textContent = String(payments);
      range.querySelector('.dl-calc-range-fill').style.width = `${percent}%`;
      range.querySelector('.dl-calc-range-thumb').style.left = `${percent}%`;
    };
    const recalculate = () => {
      const total = parseAmount(amount.value);
      const monthly = total ? total / payments : 0;
      const balance = total ? total - monthly : 0;
      monthlyNode.textContent = formatUah(monthly);
      todayNode.textContent = formatUah(monthly);
      balanceNode.textContent = formatUah(balance);
      hintNode.textContent = `Ще ${Math.max(0, payments - 1)} ${pluralPayments(Math.max(0, payments - 1))}`;
      updateRange();
    };
    const setPayments = value => {
      payments = Math.min(maxPayments, Math.max(minPayments, Math.round(value)));
      recalculate();
    };
    const setFromPointer = event => {
      const rect = range.getBoundingClientRect();
      const ratio = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
      setPayments(minPayments + ratio * (maxPayments - minPayments));
    };
    const onPointerDown = event => {
      event.preventDefault();
      dragging = true;
      range.setPointerCapture?.(event.pointerId);
      setFromPointer(event);
    };
    const onPointerMove = event => {
      if (dragging) { event.preventDefault(); setFromPointer(event); }
    };
    const onPointerUp = event => {
      dragging = false;
      range.releasePointerCapture?.(event.pointerId);
    };
    const onKeyDown = event => {
      if (event.key === 'ArrowRight' || event.key === 'ArrowUp') { event.preventDefault(); setPayments(payments + 1); }
      if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') { event.preventDefault(); setPayments(payments - 1); }
      if (event.key === 'Home') { event.preventDefault(); setPayments(minPayments); }
      if (event.key === 'End') { event.preventDefault(); setPayments(maxPayments); }
    };
    const onAmountInput = () => recalculate();
    const onAmountBlur = () => { const value = parseAmount(amount.value); if (value) amount.value = value.toLocaleString('uk-UA', { maximumFractionDigits: 2 }); recalculate(); };
    amount.addEventListener('input', onAmountInput);
    amount.addEventListener('blur', onAmountBlur);
    range.addEventListener('pointerdown', onPointerDown);
    range.addEventListener('pointermove', onPointerMove);
    range.addEventListener('pointerup', onPointerUp);
    range.addEventListener('pointercancel', onPointerUp);
    range.addEventListener('keydown', onKeyDown);
    const bankButtons = [...section.querySelectorAll('.dl-bank')];
    bankButtons.forEach(button => button.addEventListener('click', () => {
      bankButtons.forEach(item => item.classList.toggle('is-selected', item === button));
      recalculate();
    }));
    recalculate();

    return () => {
      amount.removeEventListener('input', onAmountInput);
      amount.removeEventListener('blur', onAmountBlur);
      range.removeEventListener('pointerdown', onPointerDown);
      range.removeEventListener('pointermove', onPointerMove);
      range.removeEventListener('pointerup', onPointerUp);
      range.removeEventListener('pointercancel', onPointerUp);
      range.removeEventListener('keydown', onKeyDown);
      bankButtons.forEach(button => button.replaceWith(button.cloneNode(true)));
      style.remove();
      section.innerHTML = originalMarkup;
    };
  }, [frameDocument]);

  return null;
}

function MotionEnhancer({ frameDocument }) {
  useEffect(() => {
    if (!frameDocument) return undefined;
    const win = frameDocument.defaultView;
    const style = frameDocument.createElement('style');
    style.id = 'darwinland-motion-enhancements';
    style.textContent = `
      html{scroll-behavior:smooth}
      .dl-motion-reveal,.dl-motion-reveal *{opacity:1!important}
      .dl-motion-reveal{transform:translate3d(0,32px,0)!important;transition:transform .72s cubic-bezier(.22,1,.36,1) var(--dl-delay,0ms)!important;will-change:transform}
      .dl-motion-reveal.dl-motion-visible{transform:none!important}
      .dl-motion-card{transition:transform .35s cubic-bezier(.22,1,.36,1),box-shadow .35s ease!important;will-change:transform}
      .dl-motion-card:hover{transform:translateY(-7px) scale(1.012)!important;box-shadow:0 16px 34px rgba(38,27,52,.12)!important}
      .dl-motion-image{transition:transform .55s cubic-bezier(.22,1,.36,1),filter .35s ease!important;transform-origin:center;will-change:transform}
      .dl-motion-image:hover{transform:scale(1.045)!important;filter:saturate(1.08) contrast(1.02)!important}
      button,.wixui-button,a{transition:transform .25s cubic-bezier(.22,1,.36,1),box-shadow .25s ease,background-color .25s ease,color .25s ease!important}
      button:hover,.wixui-button:hover,a:hover{transform:translateY(-2px)}
      #comp-mw3iduo637 button[data-dl-selected="true"],#comp-mw3iduo919 button[data-dl-selected="true"],#comp-mw3iduo936 button[data-dl-selected="true"],#comp-mw3iduoa11 button[data-dl-selected="true"]{box-shadow:0 0 0 3px rgba(182,239,23,.55),0 8px 20px rgba(32,32,32,.15)!important;transform:translateY(-2px)!important}
      @media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}.dl-motion-reveal{transform:none!important;transition:none!important}.dl-motion-card,.dl-motion-image,button,.wixui-button,a{transition:none!important}.dl-motion-card:hover,.dl-motion-image:hover,button:hover,.wixui-button:hover,a:hover{transform:none!important}}
    `;
    frameDocument.head.appendChild(style);

    const revealTargets = [...frameDocument.querySelectorAll('[data-block-level-container="ClassicSection"], .pro-gallery-container-comp-mw3iduoh13, .pro-gallery-container-comp-mxc0ry97, .pro-gallery-container-comp-mxc1l818, #comp-mw3idum3__item1, [id^="comp-mw3idum3__item-"], [id^="comp-mw4qnc821__item"], [id^="comp-mw4tfjry3__item"], [id^="comp-mx4j5rap__item"], #comp-mw3idun815, #comp-mxcalr3m, #comp-mw3idunj7, #comp-mw3idunm23, #comp-mw3idunq7')];
    const uniqueTargets = [...new Set(revealTargets)];
    uniqueTargets.forEach((element, index) => {
      element.classList.add('dl-motion-reveal');
      element.style.setProperty('--dl-delay', `${Math.min(index * 35, 280)}ms`);
    });

    const imageTargets = [...frameDocument.querySelectorAll('#comp-mw3idulf1 img, #comp-mw3idun72 img, #comp-mw3idunc img, #comp-mx96dghy img, .pro-gallery-container-comp-mw3iduoh13 img, .pro-gallery-container-comp-mxc0ry97 img, .pro-gallery-container-comp-mxc1l818 img')];
    imageTargets.forEach(image => image.classList.add('dl-motion-image'));
    const cardTargets = [...frameDocument.querySelectorAll('[id^="comp-mw3idum3__item"], [id^="comp-mw4qnc821__item"], [id^="comp-mw4tfjry3__item"], [id^="comp-mx4j5rap__item"], #comp-mw3idun815, #comp-mxcalr3m')];
    cardTargets.forEach(card => card.classList.add('dl-motion-card'));

    if (!win?.IntersectionObserver) {
      uniqueTargets.forEach(element => element.classList.add('dl-motion-visible'));
    } else {
      const observer = new win.IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('dl-motion-visible');
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.08, rootMargin: '0px 0px -55px 0px' });
      uniqueTargets.forEach(element => observer.observe(element));
      return () => {
        observer.disconnect();
        style.remove();
      };
    }

    return () => style.remove();
  }, [frameDocument]);

  return null;
}

function widgetMarkup(kind, assetBase) {
  const common = `
    <style>
      :root{font-family:Montserrat,Arial,sans-serif;color:#29262c;background:transparent}
      *{box-sizing:border-box}body{margin:0;padding:10px 0;background:transparent;color:#29262c}
      button{font:inherit;color:inherit} .widget-shell{max-width:960px;margin:auto;padding:0 8px}
      .widget-list{display:grid;gap:10px}.widget-item{border:1px solid #d9bdf2;border-radius:16px;background:#fbf6ff;overflow:hidden;transition:transform .28s ease,box-shadow .28s ease,background .28s ease}
      .widget-item:hover{transform:translateY(-2px);box-shadow:0 12px 24px #39224312}.widget-toggle{border:0;background:transparent;width:100%;display:flex;align-items:center;gap:14px;text-align:left;padding:13px 16px;font-weight:700;cursor:pointer}
      .widget-num{width:34px;height:34px;border-radius:50%;display:grid;place-items:center;background:#eadcf7;color:#5e3971;font-size:12px;flex:0 0 auto}.widget-sign{margin-left:auto;font-size:20px;line-height:1;transition:transform .25s ease}.widget-item.is-open .widget-sign{transform:rotate(45deg)}
      .widget-answer{display:grid;grid-template-rows:0fr;transition:grid-template-rows .35s ease}.widget-answer>div{overflow:hidden}.widget-item.is-open .widget-answer{grid-template-rows:1fr}.widget-answer p{margin:0;padding:0 18px 18px;line-height:1.55;color:#5b5660}.widget-answer img{width:180px;height:122px;object-fit:cover;border-radius:14px;display:block;margin:0 18px 18px auto;transition:transform .45s ease}.widget-answer img:hover{transform:scale(1.04)}
      .focus-layout{display:grid;grid-template-columns:minmax(220px,.85fr) minmax(280px,1.15fr);gap:24px;align-items:center}.focus-path{display:grid;gap:10px;position:relative}.focus-node{border:1px solid #dac3ef;border-radius:999px;background:#fff;padding:11px 14px;text-align:left;cursor:pointer;transition:transform .25s ease,background .25s ease,box-shadow .25s ease}.focus-node:hover,.focus-node.is-active{transform:translateX(8px);background:#e4ff95;box-shadow:0 10px 22px #9bb4472b}.focus-node small{font-weight:800;color:#5e3971;margin-right:8px}.focus-card{border:1px solid #e3d5ec;border-top:5px solid #d8ff75;border-radius:22px;background:#fff;padding:26px;box-shadow:0 14px 30px #39224310;min-height:210px;animation:cardIn .4s ease both}.focus-card h3{margin:12px 0 8px;font-size:28px}.focus-card p{margin:0;line-height:1.55;color:#5b5660}.focus-chip{display:inline-flex;border-radius:999px;background:#ddff82;padding:6px 11px;font-size:12px;font-weight:800}.focus-actions{display:flex;justify-content:space-between;gap:12px;margin-top:16px}.focus-actions button{border:1px solid #decaf0;border-radius:999px;background:#fbf8ff;padding:10px 18px;cursor:pointer}.focus-actions button:last-child{background:#ead7fb;font-weight:700}.program-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-bottom:18px}.program-stat{border:2px solid #28252a;border-radius:16px;background:#fff;padding:13px}.program-stat strong{display:block;font-size:28px}.program-stat span{color:#625d64;font-size:14px}.program-stat:last-child{background:#dcff80}.creative-list .widget-item{background:#fbf6ff}
      @keyframes cardIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}@media(max-width:680px){.focus-layout{grid-template-columns:1fr}.program-stats{grid-template-columns:repeat(2,1fr)}.widget-toggle{padding:12px}.widget-answer img{margin-left:18px;margin-right:auto}.focus-card h3{font-size:23px}}
    </style>
    <script>
      document.addEventListener('click', event => {
        const toggle = event.target.closest('[data-widget-toggle]');
        if (toggle) { const item = toggle.closest('.widget-item'); item.classList.toggle('is-open'); toggle.setAttribute('aria-expanded', item.classList.contains('is-open')); }
      });
    </script>`;
  if (kind === 'skills') {
    return `<!doctype html><html><head><meta charset="utf-8">${common}</head><body><div class="widget-shell"><div class="focus-layout"><div class="focus-path" id="focusPath"></div><article class="focus-card" id="focusCard"></article></div></div><script>
      const items=[['Цифрове малювання','Від ескізу до готової ілюстрації: діти малюють на планшеті, працюють із шарами й пензлями та пробують різні техніки.'],['Просторове мислення','Вчаться бачити форму, об’єм і перспективу, щоб впевнено будувати власні сцени.'],['Творча уява','Генерують ідеї, вигадують героїв і перетворюють спостереження на творчі сюжети.'],['Анімація малюнків','Оживляють персонажів через прості рухи, пози та короткі мініісторії.'],['Презентація робіт','Оформлюють результат, пояснюють задум і вчаться показувати роботу впевнено.'],['Розробка портфоліо','Збирають найкращі роботи в портфоліо та бачать власний прогрес.']]; let current=0;
      const path=document.querySelector('#focusPath'), card=document.querySelector('#focusCard'); function render(){path.innerHTML=items.map((item,i)=>'<button class="focus-node '+(i===current?'is-active':'')+'" data-focus="'+i+'"><small>0'+(i+1)+'</small>'+item[0]+'</button>').join('');const item=items[current];card.innerHTML='<span class="focus-chip">0'+(current+1)+' / 06 · Основний фокус</span><h3>'+item[0]+'</h3><p>'+item[1]+'</p><div class="focus-actions"><button id="prev" '+(current===0?'disabled':'')+'>← Назад</button><button id="next" '+(current===items.length-1?'disabled':'')+'>Далі →</button></div>';path.querySelectorAll('[data-focus]').forEach(b=>b.onclick=()=>{current=Number(b.dataset.focus);render()});card.querySelector('#prev').onclick=()=>{if(current>0){current--;render()}};card.querySelector('#next').onclick=()=>{if(current<items.length-1){current++;render()}}} render();
    </script></body></html>`;
  }
  if (kind === 'program') {
    return `<!doctype html><html><head><meta charset="utf-8">${common}</head><body><div class="widget-shell"><div class="program-stats"><div class="program-stat"><strong>60</strong><span>Хвилин уроку</span></div><div class="program-stat"><strong>104</strong><span>Уроки</span></div><div class="program-stat"><strong>50+</strong><span>Авторських робіт</span></div><div class="program-stat"><strong>Фінальна робота</strong><span>Власна надрукована картина</span></div></div><div class="widget-list">
      <div class="widget-item is-open"><button class="widget-toggle" data-widget-toggle aria-expanded="true"><span class="widget-num">01</span>Перші малюнки й анімації (1–3 місяці)<span class="widget-sign">+</span></button><div class="widget-answer"><div><p>Дитина освоїть базові інструменти Sketchbook, навчиться складати ескіз із простих форм і передавати настрій кольором. Створить власний фон для планшета, зробить першу мініанімацію, у якій персонаж кліпає, і почне збирати портфоліо в Canva.</p><img loading="lazy" src="${assetBase}3beac8_0cfd0a1d767340119afc7ba978b4b044~mv2.jpg" alt="Приклад роботи учня"></div></div></div>
      <div class="widget-item"><button class="widget-toggle" data-widget-toggle aria-expanded="false"><span class="widget-num">02</span>Персонажі, візерунки й колажі (4–6 місяці)<span class="widget-sign">+</span></button><div class="widget-answer"><div><p>Дитина створює власних персонажів, працює з патернами, колажами та вчиться поєднувати різні техніки в одній ілюстрації.</p></div></div></div>
      <div class="widget-item"><button class="widget-toggle" data-widget-toggle aria-expanded="false"><span class="widget-num">03</span>Власний комікс і герої в русі (7–9 місяці)<span class="widget-sign">+</span></button><div class="widget-answer"><div><p>Від задуму до мінікоміксу: сценарій, кадрування, емоції героїв, рух і послідовність подій.</p></div></div></div>
      <div class="widget-item"><button class="widget-toggle" data-widget-toggle aria-expanded="false"><span class="widget-num">04</span>Від власної ідеї до фінальної ілюстрації (10–12 місяців)<span class="widget-sign">+</span></button><div class="widget-answer"><div><p>Фінальний авторський проєкт, підготовка до друку, оформлення портфоліо та презентація власної роботи.</p></div></div></div>
      </div></div></body></html>`;
  }
  if (kind === 'creative') {
    return `<!doctype html><html><head><meta charset="utf-8">${common}</head><body><div class="widget-shell creative-list"><div class="widget-list"><div class="widget-item"><button class="widget-toggle" data-widget-toggle aria-expanded="false"><span class="widget-num">01</span>Впевненість у собі та навички спілкування<span class="widget-sign">+</span></button><div class="widget-answer"><div><p>Дитина вчиться пояснювати свої ідеї, приймати зворотний зв’язок і презентувати результат без страху.</p></div></div></div><div class="widget-item"><button class="widget-toggle" data-widget-toggle aria-expanded="false"><span class="widget-num">02</span>Креативне та критичне мислення<span class="widget-sign">+</span></button><div class="widget-answer"><div><p>Творчі задачі допомагають шукати кілька рішень, порівнювати підходи та доводити задум до завершення.</p></div></div></div><div class="widget-item"><button class="widget-toggle" data-widget-toggle aria-expanded="false"><span class="widget-num">03</span>Практичні навички для повсякденного життя<span class="widget-sign">+</span></button><div class="widget-answer"><div><p>Планування, послідовність дій, самостійність і звичка завершувати розпочаті проєкти.</p></div></div></div></div></div></body></html>`;
  }
  return `<!doctype html><html><head><meta charset="utf-8">${common}</head><body><div class="widget-shell"><div class="widget-list"><div class="widget-item"><button class="widget-toggle" data-widget-toggle aria-expanded="false"><span class="widget-num">01</span>Ви побачите, як змінюються її роботи<span class="widget-sign">+</span></button><div class="widget-answer"><div><p>Від простих форм і перших ескізів до продуманих персонажів, сцен, коміксів та власного портфоліо.</p></div></div></div><div class="widget-item"><button class="widget-toggle" data-widget-toggle aria-expanded="false"><span class="widget-num">02</span>Знатиме, з чого почати власний малюнок<span class="widget-sign">+</span></button><div class="widget-answer"><div><p>Дитина отримає зрозумілий алгоритм: ідея, референси, ескіз, колір, деталі та фінальна подача.</p></div></div></div><div class="widget-item"><button class="widget-toggle" data-widget-toggle aria-expanded="false"><span class="widget-num">03</span>Навчиться допрацьовувати те, що спершу не вийшло<span class="widget-sign">+</span></button><div class="widget-answer"><div><p>На заняттях дитина спокійно аналізує помилки, пробує інший підхід і бачить, як робота стає сильнішою.</p></div></div></div></div></div></body></html>`;
}

function SiteUXEnhancer({ frameDocument }) {
  useEffect(() => {
    if (!frameDocument) return undefined;
    const win = frameDocument.defaultView;
    if (!win) return undefined;
    const body = frameDocument.body;
    const page = frameDocument.documentElement;
    const existing = frameDocument.getElementById('darwinland-site-ux');
    existing?.remove();
    const style = frameDocument.createElement('style');
    style.id = 'darwinland-site-ux';
    style.textContent = `
      #WIX_ADS,.WIX_ADS{display:none!important}#SITE_HEADER{position:sticky!important;top:0!important;z-index:10000!important}#main_MF{padding-top:0!important}#SITE_HEADER,.wixui-section{scroll-margin-top:84px}
      .dl-scroll-progress{position:fixed;z-index:100000;inset:0 0 auto;height:4px;background:linear-gradient(90deg,#b8ef17,#cda4ff);transform-origin:left;transform:scaleX(0);pointer-events:none;box-shadow:0 1px 8px #b8ef1755}
      .dl-back-top{position:fixed;z-index:99999;right:22px;bottom:22px;width:46px;height:46px;border:1px solid #29262c;border-radius:50%;background:#e0ff83;color:#29262c;font-size:20px;font-weight:800;cursor:pointer;opacity:0;transform:translateY(14px);pointer-events:none;transition:opacity .3s ease,transform .3s ease,box-shadow .25s ease}.dl-back-top.is-visible{opacity:1;transform:none;pointer-events:auto}.dl-back-top:hover{box-shadow:0 10px 24px #3023352b;transform:translateY(-3px)}
      .dl-theme-toggle{position:absolute;right:18px;top:18px;z-index:30;border:1px solid #29262c;border-radius:999px;background:#fff;color:#29262c;width:38px;height:30px;display:grid;place-items:center;cursor:pointer;transition:transform .25s ease,background .25s ease,color .25s ease}.dl-theme-toggle:hover{transform:translateY(-2px) rotate(-5deg)}
      .dl-course-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:24px;width:100%;padding:8px 0 20px}.dl-course-card{border-radius:18px;overflow:hidden;background:#fff;transition:transform .35s ease,box-shadow .35s ease}.dl-course-card:hover{transform:translateY(-8px);box-shadow:0 18px 34px #3922431c}.dl-course-card img{display:block;width:100%;aspect-ratio:1.55;object-fit:cover;transition:transform .55s cubic-bezier(.22,1,.36,1),filter .35s ease}.dl-course-card:hover img{transform:scale(1.045);filter:saturate(1.08)}.dl-course-copy{padding:12px 5px 4px}.dl-course-copy h3{margin:0 0 7px;font-size:24px;line-height:1.12;font-weight:500}.dl-course-copy p{margin:0;color:#68636b;font-size:15px;line-height:1.35}.dl-course-card:nth-child(4){grid-column:1}.dl-course-card:nth-child(5){grid-column:2}
      [data-dl-nav].dl-nav-active{color:#24202b!important;background:#ddff82!important;border-radius:999px;box-shadow:0 5px 14px #b8ef1733}
      body.dl-dark,#site-root.dl-dark,#masterPage.dl-dark{background:#17151c!important;color:#f8f4fb!important}body.dl-dark .wixui-section{background:#17151c!important;color:#f8f4fb!important}body.dl-dark .wixui-rich-text__text,body.dl-dark .wixui-text-input__label,body.dl-dark p,body.dl-dark h1,body.dl-dark h2,body.dl-dark h3,body.dl-dark h4,body.dl-dark span{color:#f8f4fb!important}body.dl-dark [data-testid="colorUnderlay"]{background:#17151c!important}body.dl-dark .dl-theme-toggle{background:#302c38;color:#fff;border-color:#fff}.dl-dark .dl-motion-card{box-shadow:0 12px 30px #0005!important}
      @media(max-width:780px){
        html,body{width:100%!important;min-width:0!important;max-width:100%!important;overflow-x:hidden!important}
        body:not(.responsive) #site-root,#site-root,#SITE_CONTAINER,#masterPage,#PAGES_CONTAINER,#SITE_PAGES,#SITE_PAGES_TRANSITION_GROUP,#xm1j6,#Containerxm1j6,#Containerxm1j6inlineContent,#Containerxm1j6inlineContent-gridContainer{width:100%!important;min-width:0!important;max-width:100%!important;height:auto!important}
        #masterPage,#PAGES_CONTAINER,#SITE_PAGES,#SITE_PAGES_TRANSITION_GROUP,#xm1j6,#Containerxm1j6,#Containerxm1j6inlineContent,#Containerxm1j6inlineContent-gridContainer{display:block!important;overflow:visible!important}
        #SITE_HEADER_WRAPPER,#SITE_HEADER-placeholder,#SITE_HEADER{width:100%!important;min-width:0!important;max-width:100%!important;height:auto!important;min-height:62px!important}
        #SITE_HEADER{position:sticky!important;top:0!important;overflow:visible!important;background:#fff!important}
        #SITE_HEADERinlineContent,#SITE_HEADERinlineContent-gridContainer{width:100%!important;min-width:0!important;max-width:100%!important;height:auto!important;min-height:62px!important;box-sizing:border-box!important}
        #SITE_HEADERinlineContent-gridContainer{display:flex!important;flex-wrap:wrap!important;align-items:center!important;justify-content:center!important;gap:4px!important;padding:8px 54px 8px 12px!important;overflow:hidden!important}
        #SITE_HEADERinlineContent-gridContainer>*{position:static!important;inset:auto!important;transform:none!important;flex:0 1 auto!important;width:auto!important;min-width:0!important;max-width:100%!important;height:auto!important;min-height:0!important;margin:0!important}
        #SITE_HEADERinlineContent-gridContainer>section{width:100%!important;max-width:100%!important}
        #SITE_HEADERinlineContent-gridContainer>section>[data-testid="columns"]{display:flex!important;flex-direction:column!important;gap:4px!important;width:100%!important;min-width:0!important;max-width:100%!important;height:auto!important;min-height:0!important}
        #SITE_HEADERinlineContent-gridContainer>section>[data-testid="columns"]>*{position:static!important;inset:auto!important;transform:none!important;width:100%!important;min-width:0!important;max-width:100%!important;height:auto!important;min-height:0!important;margin:0!important}
        #SITE_HEADERinlineContent-gridContainer>section [data-testid="inline-content"],#SITE_HEADERinlineContent-gridContainer>section [data-testid="mesh-container-content"]{width:100%!important;min-width:0!important;max-width:100%!important;height:auto!important;min-height:0!important}
        #SITE_HEADER .wixui-horizontal-menu{width:100%!important;max-width:100%!important;overflow-x:auto!important;overflow-y:hidden!important;-webkit-overflow-scrolling:touch!important;scrollbar-width:none!important}
        #SITE_HEADER .wixui-horizontal-menu::-webkit-scrollbar{display:none!important}
        #SITE_HEADER .wixui-horizontal-menu__items{display:flex!important;flex-wrap:nowrap!important;justify-content:flex-start!important;gap:3px!important;width:max-content!important;max-width:none!important}
        #SITE_HEADER .wixui-horizontal-menu__item{flex:0 0 auto!important;font-size:10px!important;line-height:1.1!important;padding:5px 6px!important;white-space:nowrap!important}
        #Containerxm1j6inlineContent-gridContainer{display:flex!important;flex-direction:column!important;align-items:stretch!important;padding:0!important}
        #Containerxm1j6inlineContent-gridContainer>section{position:relative!important;display:block!important;left:auto!important;top:auto!important;right:auto!important;bottom:auto!important;transform:none!important;width:100%!important;min-width:0!important;max-width:100%!important;height:auto!important;min-height:0!important;margin:0!important;overflow:visible!important;box-sizing:border-box!important}
        #Containerxm1j6inlineContent-gridContainer>section>[data-testid="inline-content"],#Containerxm1j6inlineContent-gridContainer>section>[data-testid="inline-content"]>[data-testid="mesh-container-content"]{position:relative!important;display:flex!important;flex-direction:column!important;align-items:stretch!important;gap:18px!important;width:100%!important;min-width:0!important;max-width:100%!important;height:auto!important;min-height:0!important;padding:32px 16px!important;box-sizing:border-box!important;overflow:visible!important}
        #Containerxm1j6inlineContent-gridContainer>section>[data-testid="inline-content"]>[data-testid="mesh-container-content"]>*{position:static!important;inset:auto!important;left:auto!important;top:auto!important;right:auto!important;bottom:auto!important;display:block!important;flex:0 0 auto!important;grid-area:auto!important;transform:none!important;width:100%!important;min-width:0!important;max-width:100%!important;height:auto!important;min-height:0!important;margin:0!important;align-self:stretch!important;box-sizing:border-box!important}
        #Containerxm1j6inlineContent-gridContainer>section>[data-testid="inline-content"]>[data-testid="mesh-container-content"]>[data-hook="bgLayers"]{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;pointer-events:none!important;z-index:0!important}
        #Containerxm1j6inlineContent-gridContainer>section>[data-testid="inline-content"]>[data-testid="mesh-container-content"]>*:not([data-hook="bgLayers"]){position:relative!important;z-index:1!important}
        #Containerxm1j6inlineContent-gridContainer>section [data-testid="columns"]{display:flex!important;flex-direction:column!important;align-items:stretch!important;gap:16px!important;width:100%!important;min-width:0!important;max-width:100%!important;height:auto!important;min-height:0!important}
        #Containerxm1j6inlineContent-gridContainer>section [data-testid="columns"]>*{position:static!important;inset:auto!important;transform:none!important;flex:0 0 auto!important;width:100%!important;min-width:0!important;max-width:100%!important;height:auto!important;min-height:0!important;margin:0!important;box-sizing:border-box!important}
        #Containerxm1j6inlineContent-gridContainer>section img,#Containerxm1j6inlineContent-gridContainer>section svg,#Containerxm1j6inlineContent-gridContainer>section video{display:block!important;width:auto!important;max-width:100%!important;height:auto!important;max-height:none!important;object-fit:contain!important}
        #Containerxm1j6inlineContent-gridContainer>section h1,#Containerxm1j6inlineContent-gridContainer>section h2,#Containerxm1j6inlineContent-gridContainer>section h3,#Containerxm1j6inlineContent-gridContainer>section h4,#Containerxm1j6inlineContent-gridContainer>section p{max-width:100%!important;overflow-wrap:anywhere!important;word-break:normal!important}
        #Containerxm1j6inlineContent-gridContainer>section iframe{display:block!important;width:100%!important;min-width:0!important;max-width:100%!important;height:auto!important;min-height:420px!important;border:0!important}
        #Containerxm1j6inlineContent-gridContainer>section iframe[srcdoc]{min-height:420px!important}
        #comp-mw3idunw{width:100%!important;min-width:0!important;max-width:100%!important;height:auto!important;min-height:0!important}
        #comp-mw3idunw .dl-calc-shell{width:100%!important;max-width:none!important;box-sizing:border-box!important}
        #comp-mw3iduni{width:100%!important;min-width:0!important;max-width:100%!important;height:auto!important;min-height:0!important}
        #comp-mw3iduni .wixui-section,[id^="comp-mw3iduni"]{max-width:100%!important;min-width:0!important}
        .dl-course-grid{grid-template-columns:1fr!important;gap:20px!important;width:100%!important;max-width:100%!important}
        .dl-course-card,.dl-course-card:nth-child(4),.dl-course-card:nth-child(5){grid-column:auto!important;width:100%!important;max-width:100%!important}
        .dl-course-card img{width:100%!important;aspect-ratio:1.35!important;object-fit:cover!important}
        .dl-course-copy h3{font-size:22px!important;line-height:1.15!important}
        .dl-course-copy p{font-size:15px!important;line-height:1.4!important}
        .dl-theme-toggle{right:10px!important;top:14px!important;width:34px!important;height:28px!important}
        .dl-back-top{right:14px!important;bottom:14px!important;width:42px!important;height:42px!important}
        .dl-scroll-progress{height:3px!important}
      }
      @media(max-width:780px){
        /* The saved Wix markup uses data-mesh-id attributes, not matching DOM ids. */
        #SITE_HEADER{display:none!important}
        #SITE_HEADER_WRAPPER,#SITE_HEADER-placeholder{display:none!important;height:0!important;min-height:0!important}
        #comp-mx94kxom{position:fixed!important;top:0!important;left:0!important;right:0!important;width:100%!important;height:64px!important;min-height:64px!important;z-index:10000!important;background:#fff!important;box-shadow:0 2px 14px #29262c12!important}
        #comp-mx94kxom > [data-testid="inline-content"],#comp-mx94kxom > [data-testid="inline-content"] > [data-testid="mesh-container-content"]{width:100%!important;min-width:0!important;max-width:100%!important;height:auto!important;min-height:0!important;box-sizing:border-box!important}
        #comp-mx94kxom > [data-testid="inline-content"] > [data-testid="mesh-container-content"]{display:flex!important;flex-direction:column!important;align-items:stretch!important;gap:8px!important;padding:10px 16px!important;overflow:visible!important}
        #comp-mx94kxom > [data-testid="inline-content"] > [data-testid="mesh-container-content"]>*{position:static!important;inset:auto!important;transform:none!important;display:block!important;width:100%!important;min-width:0!important;max-width:100%!important;height:auto!important;min-height:0!important;margin:0!important;box-sizing:border-box!important}
        #comp-mx94kxom > [data-testid="inline-content"] > [data-testid="mesh-container-content"]{display:grid!important;grid-template-columns:108px minmax(0,1fr)!important;align-items:center!important;gap:10px!important;height:64px!important;min-height:64px!important;padding:8px 12px!important}
        #comp-mx94kxom > [data-testid="inline-content"] > [data-testid="mesh-container-content"]>*{width:100%!important;max-width:100%!important;height:auto!important;margin:0!important}
        #comp-mx94kxom img{display:block!important;width:auto!important;max-width:108px!important;height:auto!important;margin:0!important}
        #comp-mx94kxom #comp-mx94lqb4{min-width:0!important;overflow-x:auto!important;overflow-y:hidden!important;white-space:nowrap!important;scrollbar-width:none!important}
        #comp-mx94kxom #comp-mx94lqb4::-webkit-scrollbar{display:none!important}
        #comp-mx94kxom #comp-mx94lqb4 [data-testid="mesh-container-content"]{display:flex!important;flex-direction:row!important;align-items:center!important;gap:4px!important;width:max-content!important;min-width:max-content!important;max-width:none!important;height:48px!important;padding:0!important}
        #comp-mx94kxom #comp-mx94lqb4 [data-item-label="true"]{display:block!important;flex:0 0 auto!important;width:auto!important;min-width:0!important;padding:7px 8px!important;font-size:11px!important;line-height:1.1!important;white-space:nowrap!important}
        #pageBackground_xm1j6,#bgLayers_pageBackground_xm1j6,#bgMedia_pageBackground_xm1j6{width:100%!important;min-width:0!important;max-width:100%!important;right:0!important;overflow:hidden!important}
        #site-root{top:0!important;min-width:0!important;width:100%!important;max-width:100%!important}
        #xm1j6 > .wixui-page{position:absolute!important;left:0!important;top:0!important;transform:none!important;width:100%!important;min-width:0!important;max-width:100%!important;height:100%!important;overflow:hidden!important}
        #Containerxm1j6 > [data-testid="inline-content"],#Containerxm1j6 > [data-testid="inline-content"] > [data-testid="mesh-container-content"]{display:flex!important;flex-direction:column!important;align-items:stretch!important;width:100%!important;min-width:0!important;max-width:100%!important;height:auto!important;min-height:0!important;padding:0!important;overflow:visible!important}
        #Containerxm1j6 > [data-testid="inline-content"] > [data-testid="mesh-container-content"] > section,[data-block-level-container="ClassicSection"]{position:relative!important;display:block!important;inset:auto!important;transform:none!important;width:100%!important;min-width:0!important;max-width:100%!important;height:auto!important;min-height:0!important;margin:0!important;overflow:visible!important;box-sizing:border-box!important}
        #Containerxm1j6 > [data-testid="inline-content"] > [data-testid="mesh-container-content"] > section > [data-testid="inline-content"],#Containerxm1j6 > [data-testid="inline-content"] > [data-testid="mesh-container-content"] > section > [data-testid="inline-content"] > [data-testid="mesh-container-content"]{width:100%!important;min-width:0!important;max-width:100%!important;height:auto!important;min-height:0!important;box-sizing:border-box!important}
        #Containerxm1j6 > [data-testid="inline-content"] > [data-testid="mesh-container-content"] > section > [data-testid="inline-content"] > [data-testid="mesh-container-content"]{display:flex!important;flex-direction:column!important;align-items:stretch!important;gap:16px!important;padding:32px 16px!important;overflow:visible!important}
        #Containerxm1j6 > [data-testid="inline-content"] > [data-testid="mesh-container-content"] > section > [data-testid="inline-content"] > [data-testid="mesh-container-content"]>*:not([data-hook="bgLayers"]){position:static!important;inset:auto!important;transform:none!important;display:block!important;flex:0 0 auto!important;width:100%!important;min-width:0!important;max-width:100%!important;height:auto!important;min-height:0!important;margin:0!important;box-sizing:border-box!important;align-self:stretch!important}
        #Containerxm1j6 [data-hook="bgLayers"]{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;pointer-events:none!important;z-index:0!important}
        #Containerxm1j6 [data-testid="columns"]{display:flex!important;flex-direction:column!important;align-items:stretch!important;gap:16px!important;width:100%!important;min-width:0!important;max-width:100%!important;height:auto!important;min-height:0!important}
        #Containerxm1j6 [data-testid="columns"] > *{position:static!important;inset:auto!important;transform:none!important;flex:0 0 auto!important;width:100%!important;min-width:0!important;max-width:100%!important;height:auto!important;min-height:0!important;margin:0!important;box-sizing:border-box!important}
        #Containerxm1j6 > [data-testid="inline-content"] > [data-testid="mesh-container-content"] > section [data-testid="columns"]{display:flex!important;flex-direction:column!important;align-items:stretch!important;gap:16px!important;width:100%!important;min-width:0!important;max-width:100%!important;height:auto!important;min-height:0!important}
        #Containerxm1j6 > [data-testid="inline-content"] > [data-testid="mesh-container-content"] > section [data-testid="columns"]>*{position:static!important;inset:auto!important;transform:none!important;flex:0 0 auto!important;width:100%!important;min-width:0!important;max-width:100%!important;height:auto!important;min-height:0!important;margin:0!important;box-sizing:border-box!important}
        #Containerxm1j6 > [data-testid="inline-content"] > [data-testid="mesh-container-content"] > section [data-testid="columns"]>* > [data-testid="inline-content"] > [data-testid="mesh-container-content"]{display:flex!important;flex-direction:column!important;align-items:stretch!important;gap:14px!important;width:100%!important;min-width:0!important;max-width:100%!important;height:auto!important;min-height:0!important;padding:0!important;box-sizing:border-box!important}
        #Containerxm1j6 > [data-testid="inline-content"] > [data-testid="mesh-container-content"] > section [data-testid="columns"]>* > [data-testid="inline-content"] > [data-testid="mesh-container-content"]>*{position:static!important;inset:auto!important;transform:none!important;flex:0 0 auto!important;width:100%!important;min-width:0!important;max-width:100%!important;height:auto!important;min-height:0!important;margin:0!important;box-sizing:border-box!important}
        #Containerxm1j6 :has(> [data-testid="container-bg"]){position:relative!important;min-width:0!important;max-width:100%!important}
        #Containerxm1j6 [data-testid="container-bg"]{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;max-width:100%!important;pointer-events:none!important}
        #Containerxm1j6 .wixui-repeater__item{position:relative!important;left:auto!important;right:auto!important;margin:0!important;transform:none!important;width:100%!important;max-width:100%!important;min-width:0!important}
        #Containerxm1j6 .wixui-repeater__item>*:not([data-hook="bgLayers"]){position:static!important;width:100%!important;max-width:100%!important;min-width:0!important;height:auto!important;min-height:0!important}
        #Containerxm1j6 .wixui-repeater__item>[data-hook="bgLayers"]{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;max-width:100%!important}
        #Containerxm1j6 .wixui-repeater{width:100%!important;max-width:100%!important;min-width:0!important;overflow:hidden!important}
        #Containerxm1j6 .wixui-repeater ._FiCX,#Containerxm1j6 .wixui-repeater .TmK0x{width:calc(100% - 4px)!important;max-width:calc(100% - 4px)!important;min-width:0!important;overflow:hidden!important;box-sizing:border-box!important}
        #Containerxm1j6 h1,#Containerxm1j6 h2{font-size:clamp(30px,9vw,42px)!important;line-height:1.08!important;letter-spacing:-.02em!important}
        #Containerxm1j6 h3{font-size:clamp(22px,6.5vw,30px)!important;line-height:1.15!important}
        #Containerxm1j6 p,#Containerxm1j6 li{font-size:16px!important;line-height:1.45!important}
        #comp-mw3idulx2,#comp-mw3idulx12,#comp-mw3iduly{position:relative!important;height:48px!important;min-height:48px!important;flex:0 0 48px!important}
        #comp-mw3idulx2 [data-testid="container-bg"],#comp-mw3idulx12 [data-testid="container-bg"],#comp-mw3iduly [data-testid="container-bg"]{height:100%!important}
        #Containerxm1j6 img,#Containerxm1j6 svg,#Containerxm1j6 video{max-width:100%!important;height:auto!important;object-fit:contain!important}
        #Containerxm1j6 iframe{display:block!important;width:calc(100% - 32px)!important;min-width:0!important;max-width:calc(100% - 32px)!important;min-height:420px!important;height:auto!important;box-sizing:border-box!important}
        #Containerxm1j6 [style*="width:"]{max-width:100%!important}
        #Containerxm1j6 h1,#Containerxm1j6 h2,#Containerxm1j6 h3,#Containerxm1j6 h4,#Containerxm1j6 p{max-width:100%!important;overflow-wrap:anywhere!important}
        #Containerxm1j6 h1,#Containerxm1j6 h2,#Containerxm1j6 h3,#Containerxm1j6 h4{overflow-wrap:normal!important;word-break:normal!important}
        #comp-mw3idulf1,#comp-mx94kxom,#comp-mx7mwfpg,#comp-mw4rs5bw,#comp-mx4s1fsc,#comp-mxc2etfc,#comp-mw3idume6,#comp-mw3idun017,#comp-mw3iduoh4,#comp-mw3idun72,#comp-mw3idunc,#comp-mx96dghy,#comp-mw3idune24,#comp-mw3iduni,#comp-mw3idunw,#comp-mw3iduoi34,#comp-mw3iduok16{width:100%!important;min-width:0!important;max-width:100%!important;height:auto!important;min-height:0!important}
      }
    `;
    frameDocument.head.appendChild(style);

    const progress = frameDocument.createElement('div');
    progress.id = 'darwinland-scroll-progress';
    progress.className = 'dl-scroll-progress';
    body.appendChild(progress);
    const backTop = frameDocument.createElement('button');
    backTop.id = 'darwinland-back-top';
    backTop.className = 'dl-back-top';
    backTop.type = 'button';
    backTop.textContent = '↑';
    backTop.setAttribute('aria-label', 'Повернутися нагору');
    body.appendChild(backTop);

    const header = frameDocument.getElementById('comp-mx94kxom') || frameDocument.getElementById('SITE_HEADER');
    const siteHeader = frameDocument.getElementById('SITE_HEADER');
    const siteHeaderWrapper = frameDocument.getElementById('SITE_HEADER_WRAPPER');
    const siteHeaderPlaceholder = frameDocument.getElementById('SITE_HEADER-placeholder');
    const applyMobileHeader = () => {
      const mobile = win.innerWidth <= 780;
      [siteHeader, siteHeaderWrapper, siteHeaderPlaceholder].forEach(element => {
        if (!element) return;
        if (mobile) {
          element.style.setProperty('display', element === header ? 'block' : 'none', 'important');
        } else {
          element.style.removeProperty('display');
        }
      });
      if (mobile && header) {
        header.style.setProperty('position', 'fixed', 'important');
        header.style.setProperty('top', '0', 'important');
        header.style.setProperty('left', '0', 'important');
        header.style.setProperty('right', '0', 'important');
        header.style.setProperty('width', '100%', 'important');
        header.style.setProperty('height', '64px', 'important');
        header.style.setProperty('min-height', '64px', 'important');
        header.style.setProperty('z-index', '10000', 'important');
        page.style.scrollPaddingTop = '64px';
      } else if (header) {
        ['position', 'top', 'left', 'right', 'width', 'height', 'min-height', 'z-index'].forEach(property => header.style.removeProperty(property));
        page.style.removeProperty('scroll-padding-top');
      }
    };
    const repairMobileComponentAnchors = () => {
      const mobile = win.innerWidth <= 780;
      frameDocument.querySelectorAll('[data-testid="container-bg"]').forEach(background => {
        const parent = background.parentElement;
        if (!parent) return;
        if (mobile) {
          parent.style.setProperty('position', 'relative', 'important');
        } else {
          parent.style.removeProperty('position');
        }
      });
    };
    const applyMobileLayoutAdjustments = () => {
      const mobile = win.innerWidth <= 780;
      const headerGrid = header?.querySelector('[data-testid="mesh-container-content"]');
      const headerNav = frameDocument.getElementById('comp-mx94lqb4');
      const headerNavGrid = headerNav?.querySelector('[data-testid="mesh-container-content"]');
      const headerChildren = headerGrid ? [...headerGrid.children] : [];
      const firstSectionGrid = frameDocument.getElementById('comp-mw3idulf1')?.querySelector('[data-testid="mesh-container-content"]');
      if (mobile) {
        headerGrid?.style.setProperty('display', 'grid', 'important');
        headerGrid?.style.setProperty('grid-template-columns', '108px minmax(0, 1fr)', 'important');
        headerGrid?.style.setProperty('align-items', 'center', 'important');
        headerGrid?.style.setProperty('gap', '10px', 'important');
        headerGrid?.style.setProperty('height', '64px', 'important');
        headerGrid?.style.setProperty('min-height', '64px', 'important');
        headerGrid?.style.setProperty('padding', '8px 12px', 'important');
        headerGrid?.style.setProperty('box-sizing', 'border-box', 'important');
        headerChildren.forEach((element, index) => {
          element.style.setProperty('grid-column', String(index + 1), 'important');
          element.style.setProperty('width', '100%', 'important');
          element.style.setProperty('max-width', '100%', 'important');
        });
        headerNav?.style.setProperty('width', '100%', 'important');
        headerNav?.style.setProperty('min-width', '0', 'important');
        headerNav?.style.setProperty('overflow', 'hidden', 'important');
        headerNavGrid?.style.setProperty('display', 'flex', 'important');
        headerNavGrid?.style.setProperty('flex-direction', 'row', 'important');
        headerNavGrid?.style.setProperty('width', 'max-content', 'important');
        headerNavGrid?.style.setProperty('min-width', 'max-content', 'important');
        headerNavGrid?.style.setProperty('height', '48px', 'important');
        headerNavGrid?.style.setProperty('padding', '0', 'important');
        firstSectionGrid?.style.setProperty('padding-top', '96px', 'important');
      } else {
        [headerGrid, headerNav, headerNavGrid, firstSectionGrid, ...headerChildren].forEach(element => {
          ['display', 'grid-template-columns', 'align-items', 'gap', 'height', 'min-height', 'padding', 'box-sizing', 'width', 'min-width', 'max-width', 'overflow', 'flex-direction', 'padding-top', 'grid-column'].forEach(property => element?.style.removeProperty(property));
        });
      }
    };
    applyMobileHeader();
    repairMobileComponentAnchors();
    applyMobileLayoutAdjustments();
    win.addEventListener('resize', applyMobileHeader);
    win.addEventListener('resize', repairMobileComponentAnchors);
    win.addEventListener('resize', applyMobileLayoutAdjustments);
    const themeToggle = frameDocument.createElement('button');
    themeToggle.className = 'dl-theme-toggle';
    themeToggle.type = 'button';
    themeToggle.setAttribute('aria-label', 'Перемкнути світлу або темну тему');
    themeToggle.textContent = '☾';
    header?.appendChild(themeToggle);
    const themeKey = 'darwinland-theme';
    const applyTheme = theme => {
      body.classList.toggle('dl-dark', theme === 'dark');
      page.classList.toggle('dl-dark', theme === 'dark');
      themeToggle.textContent = theme === 'dark' ? '☀' : '☾';
      themeToggle.setAttribute('aria-pressed', String(theme === 'dark'));
    };
    let savedTheme = 'light';
    try { savedTheme = win.localStorage.getItem(themeKey) === 'dark' ? 'dark' : 'light'; } catch {}
    applyTheme(savedTheme);
    const onThemeClick = () => {
      const next = body.classList.contains('dl-dark') ? 'light' : 'dark';
      applyTheme(next);
      try { win.localStorage.setItem(themeKey, next); } catch {}
    };
    themeToggle.addEventListener('click', onThemeClick);

    const targetMap = new Map([
      ['Про курс', 'comp-mw3idulf1'],
      ['Програма навчання', 'comp-mw3idume6'],
      ['Тарифи', 'comp-mw3iduni'],
      ['Роботи учнів', 'comp-mw3iduoh4'],
    ]);
    const menuLinks = [...frameDocument.querySelectorAll('[data-item-label="true"]')]
      .filter(item => targetMap.has(item.textContent.trim()));
    const sectionEntries = [...targetMap.entries()].map(([label, id]) => ({ label, id, target: frameDocument.getElementById(id) })).filter(entry => entry.target);
    const onMenuClick = event => {
      const item = event.currentTarget;
      const target = frameDocument.getElementById(item.dataset.dlTarget);
      if (!target) return;
      event.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    menuLinks.forEach(item => {
      item.dataset.dlTarget = targetMap.get(item.textContent.trim());
      item.dataset.dlNav = 'true';
      item.setAttribute('role', 'link');
      item.addEventListener('click', onMenuClick);
    });
    const updateScrollUI = () => {
      const max = Math.max(1, page.scrollHeight - win.innerHeight);
      progress.style.transform = `scaleX(${Math.min(1, Math.max(0, win.scrollY / max))})`;
      backTop.classList.toggle('is-visible', win.scrollY > win.innerHeight * .75);
      let active = sectionEntries[0]?.label;
      for (const entry of sectionEntries) if (entry.target.getBoundingClientRect().top <= 130) active = entry.label;
      menuLinks.forEach(item => item.classList.toggle('dl-nav-active', item.textContent.trim() === active));
    };
    const onBackTop = () => win.scrollTo({ top: 0, behavior: 'smooth' });
    win.addEventListener('scroll', updateScrollUI, { passive: true });
    backTop.addEventListener('click', onBackTop);
    updateScrollUI();

    frameDocument.querySelectorAll('img').forEach(image => {
      image.loading = 'lazy';
      image.decoding = 'async';
    });
    const assetBase = new URL('Tablet%20Drawing%2001_1%20_%20Presentation_files/', win.location.href).href;
    const widgetMap = [
      ['43704a8f8bfb53912da94a71817069eb', 'faq'],
      ['d72e029402999a74e57ebfd974148718', 'skills'],
      ['8e8a66cc0f3afe37e950e281fef372d4', 'program'],
      ['b151ff28703db921d0b57b3681f32878', 'creative'],
    ];
    frameDocument.querySelectorAll('iframe[title="Embedded Content"]').forEach(embedded => {
      const source = embedded.getAttribute('src') || '';
      const match = widgetMap.find(([key]) => source.includes(key));
      if (!match) return;
      embedded.setAttribute('loading', 'lazy');
      embedded.srcdoc = widgetMarkup(match[1], assetBase);
      embedded.removeAttribute('src');
    });

    const courseGallery = frameDocument.querySelector('.pro-gallery-container-comp-mxc1l818');
    if (courseGallery) {
      const courses = [
        ['Графічний дизайн', 'Створюють логотип, постери й мерч для вигаданого бренду.', '3beac8_0fd3fd71f6734ecb9a32e7ba647e8dd6~mv2.png'],
        ['Малювання на планшеті для підлітків', 'Малюють ілюстрації, вивчають світло й композицію та збирають портфоліо.', '3beac8_d3a23234319d469c99343593c51d1acf~mv2.png'],
        ['AI-Аніматор', 'Оживляють персонажів за допомогою ШІ, озвучують сцени й монтують коротке відео.', '3beac8_4114755930064056a95fad1a1103ccbf~mv2.png'],
        ['3D-дизайнер', 'Моделюють персонажів, предмети й локації в Blender, налаштовують матеріали та світло.', '3beac8_d0f500d45c284c82871ddb8375cb6e2e~mv2.png'],
        ['Вебдизайнер', 'Проєктують екрани сайту для комп’ютера й телефона у Figma та збирають сайт у Wix.', '3beac8_8dfa757e12a24c1d99eace52c3b2377c~mv2.png'],
      ];
      courseGallery.innerHTML = `<div class="dl-course-grid">${courses.map(([title, description, image]) => `<article class="dl-course-card"><img loading="lazy" decoding="async" src="${assetBase}${image}" alt="${title}"><div class="dl-course-copy"><h3>${title}</h3><p>${description}</p></div></article>`).join('')}</div>`;
      courseGallery.style.height = 'auto';
      courseGallery.style.minHeight = '0';
    }

    return () => {
      win.removeEventListener('scroll', updateScrollUI);
      win.removeEventListener('resize', applyMobileHeader);
      win.removeEventListener('resize', repairMobileComponentAnchors);
      win.removeEventListener('resize', applyMobileLayoutAdjustments);
      backTop.removeEventListener('click', onBackTop);
      themeToggle.removeEventListener('click', onThemeClick);
      menuLinks.forEach(item => item.removeEventListener('click', onMenuClick));
      style.remove(); progress.remove(); backTop.remove(); themeToggle.remove();
    };
  }, [frameDocument]);

  return null;
}

function DiscountButton({ frameDocument, priceCardsData = priceCards }) {
  const [discounted, setDiscounted] = useState(false);
  const [deadline] = useState(() => Date.now() + DAY_MS);
  const [now, setNow] = useState(Date.now());
  const [top, setTop] = useState(64);
  const [left, setLeft] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (deadline && deadline <= now) setDiscounted(false);
  }, [deadline, now]);

  useLayoutEffect(() => {
    const section = frameDocument?.getElementById('comp-mw3iduni');
    const firstCard = frameDocument?.getElementById('comp-mw3idunj7');
    const win = frameDocument?.defaultView;
    if (!section || !firstCard || !win) return undefined;

    const updatePosition = () => {
      const sectionRect = section.getBoundingClientRect();
      const cardTop = firstCard.getBoundingClientRect().top;
      setTop(Math.max(48, cardTop - sectionRect.top - 48));
      setLeft(win.innerWidth / 2 - sectionRect.left);
    };

    updatePosition();
    win.addEventListener('resize', updatePosition);
    const observer = win.ResizeObserver ? new win.ResizeObserver(updatePosition) : null;
    observer?.observe(section);
    return () => {
      win.removeEventListener('resize', updatePosition);
      observer?.disconnect();
    };
  }, [frameDocument]);

  useEffect(() => {
    if (!frameDocument) return;
    for (const card of priceCardsData) {
      const total = discounted ? Math.round(card.total * 0.92) : card.total;
      const monthly = discounted ? Math.round(card.monthly * 0.92) : card.monthly;
      const savings = discounted ? card.savings + Math.round(card.total * 0.08) : card.savings;
      const lesson = discounted ? Math.round(card.lesson * 0.92) : card.lesson;
      const badge = discounted
        ? Math.round(100 * (1 - (1 - card.badge / 100) * 0.92))
        : card.badge;

      setRichText(frameDocument, card.totalId, formatPrice(total));
      setRichText(frameDocument, card.monthlyId, formatPrice(monthly));
      setLeafText(frameDocument, card.savingsId, formatPrice(savings), text => text.endsWith('₴'));
      setLeafText(frameDocument, card.lessonId, `≈${formatPrice(lesson)}`, text => text.startsWith('≈'));
      setLeafText(frameDocument, card.badgeId, `-${badge}%`, text => /^-\d+%$/.test(text));
    }
  }, [discounted, frameDocument, priceCardsData]);

  const remaining = Math.max(0, (deadline || 0) - now);
  const time = useMemo(() => [
    Math.floor(remaining / 3600000),
    Math.floor((remaining % 3600000) / 60000),
    Math.floor((remaining % 60000) / 1000),
  ].map(value => String(value).padStart(2, '0')).join(':'), [remaining]);

  const expired = Boolean(deadline && remaining === 0);
  const activate = () => {
    if (expired) return;
    setDiscounted(value => !value);
  };

  return <>
    <style>{`
      #comp-mw3iduni{position:relative}
      .dl-pricing-widget{position:absolute;z-index:99999;display:flex;justify-content:center;width:max-content;max-width:calc(100% - 24px);transform:translateX(-50%)}
      .dl-discount-trigger{min-height:38px;max-width:100%;padding:0 15px;border:1.5px solid #25232b;border-radius:999px;background:#d8f57b;color:#202028;box-shadow:0 4px 14px #28202d24;display:flex;align-items:center;justify-content:center;gap:9px;font:800 12px/1.1 Arial,sans-serif;white-space:nowrap;cursor:pointer;transition:transform .18s ease,box-shadow .18s ease,background .18s ease}
      .dl-discount-trigger:hover:not(:disabled){transform:translateY(-2px);box-shadow:0 7px 19px #28202d36}
      .dl-discount-trigger[aria-pressed="true"]{background:#e8d5ff}
      .dl-discount-trigger:disabled{opacity:.6;cursor:not-allowed}
      .dl-trigger-time{font-size:10px;font-weight:700;opacity:.75;font-variant-numeric:tabular-nums}
      @media(max-width:600px){.dl-discount-trigger{min-height:34px;padding:0 10px;gap:6px;font-size:10px}.dl-trigger-time{font-size:9px}}
    `}</style>
    <div className="dl-pricing-widget" style={{ top: `${top}px`, left: `${left}px` }}>
      <button
        className="dl-discount-trigger"
        aria-pressed={discounted}
        aria-label={expired ? 'Термін додаткової знижки завершився' : discounted ? 'Скасувати додаткову знижку 8 відсотків' : 'Застосувати додаткову знижку 8 відсотків'}
        disabled={expired}
        onClick={activate}
      >
        <span>{expired ? 'Знижка завершена' : discounted ? '−8% активна' : 'Застосувати −8%'}</span>
        <span className="dl-trigger-time"><Clock3 size={12} /> {remaining > 0 ? time : '00:00:00'}</span>
      </button>
    </div>
  </>;
}

function App() {
  const [frameDocument, setFrameDocument] = useState(null);
  const [pricingSection, setPricingSection] = useState(null);
  const [prices, setPrices] = useState(priceCards);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const pricesUrl = `${import.meta.env.BASE_URL}prices.json`;
    fetch(pricesUrl)
      .then(response => response.ok ? response.json() : Promise.reject(new Error('prices.json unavailable')))
      .then(data => {
        if (Array.isArray(data?.cards) && data.cards.length) setPrices(data.cards);
      })
      .catch(() => {});
  }, []);

  const handleFrameLoad = event => {
    const document = event.currentTarget.contentDocument;
    setFrameDocument(document);
    setPricingSection(document?.getElementById('comp-mw3iduni') ?? null);
    window.setTimeout(() => setLoading(false), 700);
  };

  return <div className="reference-shell">
    <iframe
      src={`${import.meta.env.BASE_URL}reference/index.html`}
      title="Оригінальна сторінка курсу DarwinLand"
      onLoad={handleFrameLoad}
    />
    {frameDocument && <StandaloneCalculatorEnhancer frameDocument={frameDocument} />}
    {frameDocument && <MotionEnhancer frameDocument={frameDocument} />}
    {frameDocument && <SiteUXEnhancer frameDocument={frameDocument} />}
    {frameDocument && pricingSection && createPortal(
      <DiscountButton frameDocument={frameDocument} priceCardsData={prices} />,
      pricingSection,
    )}
    {loading && <div className="dl-preloader" role="status" aria-live="polite"><span className="dl-preloader-mark">DL</span><span>DarwinLand</span><i /></div>}
  </div>;
}

createRoot(document.getElementById('root')).render(<App />);
