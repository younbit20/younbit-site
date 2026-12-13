/* 윤빛종합관리 — script.js */
(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;

  // JS 사용 가능 표시 (애니메이션은 JS가 있을 때만 적용)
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
      if (window.innerWidth > 1024) setNav(false);
    });
  }

  /* ---------------- 스크롤 등장 효과 ---------------- */
  var reveals = Array.prototype.slice.call(doc.querySelectorAll('.reveal'));

  if (reveals.length) {
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('in');
            io.unobserve(entry.target);
          });
        },
        { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }
      );
      reveals.forEach(function (el) {
        io.observe(el);
      });
    } else {
      reveals.forEach(function (el) {
        el.classList.add('in');
      });
    }
  }

  /* ---------------- 빠른 견적 문자 ---------------- */
  var typeEl = doc.getElementById('qType');
  var countEl = doc.getElementById('qCount');
  var areaEl = doc.getElementById('qArea');
  var phoneEl = doc.getElementById('qPhone');
  var memoEl = doc.getElementById('qMemo');
  var smsLink = doc.getElementById('smsSend');
  var copyBtn = doc.getElementById('copyBtn');
  var note = doc.getElementById('copyNote');

  var SMS_NUMBER = 'sms:010-5229-4229';
  var noteDefault = note ? note.textContent : '';

  function isIOS() {
    return (
      /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
    );
  }

  function buildMessage() {
    var lines = ['[윤빛종합관리 견적 문의]'];

    if (typeEl && typeEl.value) {
      var count = countEl && countEl.value ? countEl.value : '1';
      lines.push('기종: ' + typeEl.value + ' / ' + count + '대');
    }
    if (areaEl && areaEl.value.trim()) {
      lines.push('지역: ' + areaEl.value.trim());
    }
    if (phoneEl && phoneEl.value.trim()) {
      lines.push('연락처: ' + phoneEl.value.trim());
    }
    if (memoEl && memoEl.value.trim()) {
      lines.push('문의: ' + memoEl.value.trim());
    }

    return lines.join('\n');
  }

  function updateSmsLink() {
    if (!smsLink) return;
    var text = buildMessage();
    var sep = isIOS() ? '&' : '?';
    smsLink.setAttribute('href', SMS_NUMBER + sep + 'body=' + encodeURIComponent(text));
  }

  if (smsLink) {
    updateSmsLink();
    [typeEl, countEl, areaEl, phoneEl, memoEl].forEach(function (el) {
      if (!el) return;
      el.addEventListener('input', updateSmsLink);
      el.addEventListener('change', updateSmsLink);
    });

    // 문자 앱이 열린 뒤 입력값이 그대로 남도록 href를 한 번 더 갱신
    smsLink.addEventListener('click', updateSmsLink);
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
    if (note) {
      note.textContent = ok
        ? '문의 내용을 복사했어요. 문자 앱에 붙여넣어 보내 주세요.'
        : '복사가 되지 않으면 문자로 보내기를 눌러 주세요.';
      note.classList.toggle('is-copied', ok);
    }
    window.setTimeout(function () {
      copyBtn.textContent = original;
      if (note) {
        note.textContent = noteDefault;
        note.classList.remove('is-copied');
      }
    }, 3200);
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var text = buildMessage();

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(
          function () {
            showCopied(true);
          },
          function () {
            showCopied(legacyCopy(text));
          }
        );
      } else {
        showCopied(legacyCopy(text));
      }
    });
  }

  /* ---------------- 연도 표시 ---------------- */
  var yearEl = doc.getElementById('year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
