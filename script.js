/* 윤빛종합관리 — script.js */
(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;

  if (root.classList.contains('no-js')) {
    root.classList.remove('no-js');
    root.classList.add('js');
  }

  /* ---------------- 모바일 메뉴 ---------------- */
  var toggle = doc.getElementById('navToggle');
  var nav = doc.getElementById('primary-nav');

  function setNav(open) {
    if (!toggle || !nav) return;
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
  }

  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      setNav(toggle.getAttribute('aria-expanded') !== 'true');
    });

    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setNav(false);
    });

    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setNav(false);
        toggle.focus();
      }
    });

    doc.addEventListener('click', function (e) {
      if (toggle.getAttribute('aria-expanded') !== 'true') return;
      if (nav.contains(e.target) || toggle.contains(e.target)) return;
      setNav(false);
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 880) setNav(false);
    });
  }

  /* ---------------- 세척 분야 탭 ---------------- */
  var tabs = Array.prototype.slice.call(doc.querySelectorAll('.tab'));
  var panels = Array.prototype.slice.call(doc.querySelectorAll('.service-panel'));

  function activateTab(tab, focus) {
    var targetId = tab.getAttribute('data-target');

    tabs.forEach(function (t) {
      var on = t === tab;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.setAttribute('tabindex', on ? '0' : '-1');
    });

    panels.forEach(function (p) {
      p.hidden = p.id !== targetId;
    });

    if (focus) tab.focus();
  }

  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () {
      activateTab(tab, false);
    });

    tab.addEventListener('keydown', function (e) {
      var next = null;
      if (e.key === 'ArrowRight') next = tabs[(i + 1) % tabs.length];
      else if (e.key === 'ArrowLeft') next = tabs[(i - 1 + tabs.length) % tabs.length];
      else if (e.key === 'Home') next = tabs[0];
      else if (e.key === 'End') next = tabs[tabs.length - 1];
      if (!next) return;
      e.preventDefault();
      activateTab(next, true);
    });
  });

  /* ---------------- 견적 문의: 문자 / 복사 / 전화 ---------------- */
  var form = doc.getElementById('quoteForm');
  var nameEl = doc.getElementById('qName');
  var phoneEl = doc.getElementById('qPhone');
  var areaEl = doc.getElementById('qArea');
  var typeEl = doc.getElementById('qType');
  var countEl = doc.getElementById('qCount');
  var memoEl = doc.getElementById('qMemo');
  var smsLink = doc.getElementById('smsSend');
  var copyBtn = doc.getElementById('copyBtn');
  var note = doc.getElementById('quoteNote');

  var SMS_NUMBER = 'sms:01052294229';
  var noteDefault = note ? note.textContent : '';

  function isIOS() {
    return (
      /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
    );
  }

  function val(el) {
    return el && el.value ? String(el.value).trim() : '';
  }

  function buildMessage() {
    var lines = ['[윤빛종합관리 견적 문의]'];

    if (val(nameEl)) lines.push('성함: ' + val(nameEl));
    if (val(phoneEl)) lines.push('연락처: ' + val(phoneEl));
    if (val(areaEl)) lines.push('지역: ' + val(areaEl));

    var type = val(typeEl);
    var count = val(countEl);
    if (type || count) {
      lines.push('기종: ' + type + (count ? ' / ' + count + '대' : ''));
    }
    if (val(memoEl)) lines.push('문의: ' + val(memoEl));

    return lines.join('\n');
  }

  function updateSmsLink() {
    if (!smsLink) return;
    var sep = isIOS() ? '&' : '?';
    smsLink.setAttribute('href', SMS_NUMBER + sep + 'body=' + encodeURIComponent(buildMessage()));
  }

  function showNote(text, kind) {
    if (!note) return;
    note.textContent = text;
    note.classList.toggle('is-error', kind === 'error');
    note.classList.toggle('is-copied', kind === 'copied');
  }

  function resetNoteLater() {
    window.setTimeout(function () {
      if (!note) return;
      note.textContent = noteDefault;
      note.classList.remove('is-error', 'is-copied');
    }, 3600);
  }

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
    });
  }

  [nameEl, phoneEl, areaEl, typeEl, countEl, memoEl].forEach(function (el) {
    if (!el) return;
    el.addEventListener('input', function () {
      if (el.getAttribute('aria-invalid') === 'true' && val(el)) {
        el.removeAttribute('aria-invalid');
      }
      updateSmsLink();
    });
    el.addEventListener('change', updateSmsLink);
  });

  if (smsLink) {
    updateSmsLink();

    smsLink.addEventListener('click', function (e) {
      var missing = null;

      if (!val(phoneEl)) missing = phoneEl;
      else if (!val(nameEl)) missing = nameEl;

      updateSmsLink();

      if (missing) {
        e.preventDefault();
        missing.setAttribute('aria-invalid', 'true');
        missing.focus();
        showNote(
          missing === phoneEl
            ? '연락처를 적어 주세요. 견적을 안내드릴 번호가 필요합니다.'
            : '성함을 적어 주세요. 담당자명을 함께 남겨 주시면 좋습니다.',
          'error'
        );
        resetNoteLater();
        return;
      }

      showNote('문자 앱이 열리면 보내기 버튼을 눌러 주세요. 앱이 열리지 않으면 ‘내용 복사’로 보내 주세요.');
    });
  }

  /* ---------------- 내용 복사 ---------------- */
  function legacyCopy(text) {
    var ta = doc.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    doc.body.appendChild(ta);
    ta.select();
    var ok = false;
    try {
      ok = doc.execCommand('copy');
    } catch (err) {
      ok = false;
    }
    doc.body.removeChild(ta);
    return ok;
  }

  function showCopied(ok) {
    if (!copyBtn) return;
    var original = '내용 복사';
    copyBtn.textContent = ok ? '복사했어요' : '복사 실패';
    showNote(
      ok
        ? '문의 내용을 복사했어요. 문자 앱(010-5229-4229)에 붙여넣어 보내 주세요.'
        : '복사가 되지 않으면 ‘문자로 견적 보내기’를 눌러 주세요.',
      ok ? 'copied' : 'error'
    );
    window.setTimeout(function () {
      copyBtn.textContent = original;
    }, 2400);
    resetNoteLater();
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var text = buildMessage();

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(
          function () { showCopied(true); },
          function () { showCopied(legacyCopy(text)); }
        );
      } else {
        showCopied(legacyCopy(text));
      }
    });
  }

  /* ---------------- 연도 ---------------- */
  var yearEl = doc.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
