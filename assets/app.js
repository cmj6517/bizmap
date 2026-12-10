/* BIZLAB — 페이지 동작 (의존성 없음) */
(function () {
  'use strict';

  var reduceMotion = false;
  try {
    reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch (err) {}

  /* ---------- scroll driver : 진행 바 · 헤더 · 히어로 패럴랙스 ---------- */
  var header = document.querySelector('.header');
  var progressBar = document.querySelector('.progress span');
  var parallax = document.querySelector('[data-parallax]');
  var docEl = document.documentElement;
  var framePending = false;

  function paintScroll() {
    framePending = false;
    var y = window.pageYOffset || docEl.scrollTop || 0;
    var max = docEl.scrollHeight - window.innerHeight;

    if (header) header.classList.toggle('is-stuck', y > 8);
    if (progressBar) {
      var ratio = max > 0 ? y / max : 0;
      progressBar.style.transform = 'scaleX(' + Math.min(1, Math.max(0, ratio)).toFixed(4) + ')';
    }
    if (parallax && !reduceMotion) {
      var hero = parallax.parentElement;
      var rect = hero.getBoundingClientRect();
      if (rect.bottom > -240) {
        var shift = Math.min(y * 0.16, 140);
        parallax.style.transform = 'translate3d(0,' + shift.toFixed(1) + 'px,0)';
      }
    }
  }

  function requestScrollPaint() {
    if (framePending) return;
    framePending = true;
    window.requestAnimationFrame(paintScroll);
  }

  paintScroll();
  window.addEventListener('scroll', requestScrollPaint, { passive: true });
  window.addEventListener('resize', requestScrollPaint);

  /* ---------- 지표 숫자 카운트업 ---------- */
  function countUp(el) {
    if (el.dataset.counted === '1') return;
    el.dataset.counted = '1';

    var target = parseFloat(el.getAttribute('data-count'));
    var suffix = el.getAttribute('data-suffix') || '';
    if (!isFinite(target)) return;

    if (reduceMotion || target === 0) {
      el.textContent = target + suffix;
      return;
    }

    var duration = 1150;
    var startTime = null;

    var step = function (now) {
      if (startTime === null) startTime = now;
      var p = Math.min(1, (now - startTime) / duration);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (p < 1) window.requestAnimationFrame(step);
    };
    window.requestAnimationFrame(step);
  }

  var counters = [].slice.call(document.querySelectorAll('[data-count]'));
  if (counters.length) {
    if ('IntersectionObserver' in window) {
      var countObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          countUp(entry.target);
          countObserver.unobserve(entry.target);
        });
      }, { threshold: 0.4 });
      counters.forEach(function (el) { countObserver.observe(el); });
    } else {
      counters.forEach(countUp);
    }
  }

  /* ---------- 스크롤 리빌 ---------- */
  var revealGroups = [
    { sel: '.head', step: 0 },
    { sel: '.pain-row', step: 70, axis: 'x' },
    { sel: '.svc', step: 55 },
    { sel: '.svc-cta', step: 0 },
    { sel: '.step', step: 90 },
    { sel: '.case', step: 70 },
    { sel: '.principle', step: 80 },
    { sel: '.timeline li', step: 55 },
    { sel: '.docs', step: 0 },
    { sel: '.quote__in', step: 0 },
    { sel: '.apply-cta', step: 0 },
    { sel: '.apply-info', step: 0 },
    { sel: '.job', step: 70 },
    { sel: '.careers__note', step: 0 },
    { sel: '.cardnews__bar', step: 0 },
    { sel: '.cn-card', step: 60 },
    { sel: '.experts-note', step: 0 }
  ];

  if ('IntersectionObserver' in window && !reduceMotion) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        showReveal(entry.target);
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.1 });

    var pendingReveal = [];

    function showReveal(el) {
      if (!el || el.classList.contains('is-in')) return;
      el.classList.add('is-in');
      revealObserver.unobserve(el);
      var at = pendingReveal.indexOf(el);
      if (at > -1) pendingReveal.splice(at, 1);
    }

    revealGroups.forEach(function (group) {
      [].slice.call(document.querySelectorAll(group.sel)).forEach(function (el, i) {
        el.classList.add('reveal');
        if (group.axis === 'x') el.classList.add('reveal--x');
        if (group.step) el.style.setProperty('--rd', Math.min(i, 8) * group.step + 'ms');
        el.addEventListener('animationend', function (e) {
          if (e.target !== el) return;
          el.classList.remove('reveal', 'reveal--x', 'is-in');
          el.style.removeProperty('--rd');
        });
        pendingReveal.push(el);
        revealObserver.observe(el);
      });
    });

    /* 앵커로 건너뛰거나 빠르게 지나간 구간은 숨긴 채 두지 않는다 */
    var settleTimer = null;
    window.addEventListener('scroll', function () {
      if (settleTimer) window.clearTimeout(settleTimer);
      settleTimer = window.setTimeout(function () {
        pendingReveal.slice().forEach(function (el) {
          if (el.getBoundingClientRect().bottom < 80) showReveal(el);
        });
      }, 140);
    }, { passive: true });
  }

  /* ---------- 현재 섹션 내비 표시 ---------- */
  var navLinks = [].slice.call(document.querySelectorAll('.nav a[href^="#"]'));
  if (navLinks.length && 'IntersectionObserver' in window) {
    var linkMap = {};
    navLinks.forEach(function (a) { linkMap[a.getAttribute('href').slice(1)] = a; });
    var sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var link = linkMap[entry.target.id];
        if (!link) return;
        navLinks.forEach(function (a) { a.classList.remove('is-current'); });
        link.classList.add('is-current');
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
    Object.keys(linkMap).forEach(function (id) {
      var section = document.getElementById(id);
      if (section) sectionObserver.observe(section);
    });
  }

  /* ---------- 전문위원 카드뉴스 ---------- */
  var cardnews = document.querySelector('[data-cardnews]');
  if (cardnews) {
    var rail = cardnews.querySelector('[data-cn-rail]');
    var cards = [].slice.call(cardnews.querySelectorAll('[data-cn-card]'));
    var dotsWrap = cardnews.querySelector('[data-cn-dots]');
    var posEl = cardnews.querySelector('[data-cn-pos]');
    var prevBtn = cardnews.querySelector('[data-cn-prev]');
    var nextBtn = cardnews.querySelector('[data-cn-next]');
    var dots = [];
    var pages = 0;

    var pad = function (n) { return (n < 10 ? '0' : '') + n; };
    var maxScroll = function () { return Math.max(0, rail.scrollWidth - rail.clientWidth); };

    function metrics() {
      var styles = window.getComputedStyle(rail);
      var gap = parseFloat(styles.columnGap || styles.gap) || 0;
      var cardW = cards.length ? cards[0].getBoundingClientRect().width : 0;
      return { gap: gap, step: cardW + gap };
    }

    function activeIndex() {
      var step = metrics().step;
      if (!step) return 0;
      var max = maxScroll();
      var i = Math.round(rail.scrollLeft / step);
      if (rail.scrollLeft >= max - 2) i = Math.max(0, Math.round(max / step));
      return Math.min(Math.max(i, 0), Math.max(pages - 1, 0));
    }

    function scrollToPage(i) {
      var step = metrics().step;
      if (!step) return;
      var left = Math.min(Math.max(i, 0) * step, maxScroll());
      if (rail.scrollTo) rail.scrollTo({ left: left, behavior: reduceMotion ? 'auto' : 'smooth' });
      else rail.scrollLeft = left;
    }

    function sync() {
      var i = activeIndex();
      if (posEl) posEl.textContent = pad(i + 1) + ' / ' + pad(cards.length);
      dots.forEach(function (dot, k) {
        dot.classList.toggle('is-active', k === i);
        dot.setAttribute('aria-current', k === i ? 'true' : 'false');
      });
      if (prevBtn) prevBtn.disabled = rail.scrollLeft <= 2;
      if (nextBtn) nextBtn.disabled = rail.scrollLeft >= maxScroll() - 2;
    }

    function buildDots() {
      var step = metrics().step;
      var next = step ? Math.max(1, Math.round(maxScroll() / step) + 1) : 1;
      if (next === pages) { sync(); return; }
      pages = next;
      dotsWrap.innerHTML = '';
      dots = [];
      for (var k = 0; k < pages; k += 1) {
        (function (index) {
          var dot = document.createElement('button');
          dot.type = 'button';
          dot.className = 'cn-dot';
          dot.setAttribute('aria-label', (index + 1) + '번째 카드 보기');
          dot.addEventListener('click', function () { scrollToPage(index); });
          dotsWrap.appendChild(dot);
          dots.push(dot);
        })(k);
      }
      sync();
    }

    if (prevBtn) prevBtn.addEventListener('click', function () { scrollToPage(activeIndex() - 1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { scrollToPage(activeIndex() + 1); });

    rail.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        scrollToPage(activeIndex() + (e.key === 'ArrowRight' ? 1 : -1));
      }
    });

    /* 트랙패드/터치 스와이프는 브라우저 스냅에 맡기고, 표시만 따라갑니다 */
    var railTick = false;
    rail.addEventListener('scroll', function () {
      if (railTick) return;
      railTick = true;
      window.requestAnimationFrame(function () { railTick = false; sync(); });
    }, { passive: true });

    window.addEventListener('resize', function () {
      window.requestAnimationFrame(buildDots);
    });

    buildDots();
    window.addEventListener('load', buildDots);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(buildDots);
  }

  /* ---------- mobile nav ---------- */
  var burger = document.querySelector('.burger');
  var mnav = document.querySelector('.mobile-nav');
  if (burger && mnav) {
    burger.addEventListener('click', function () {
      var open = mnav.classList.toggle('is-open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    mnav.addEventListener('click', function (e) {
      if (e.target.closest('a')) {
        mnav.classList.remove('is-open');
        burger.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ---------- ticker: 무한 반복을 위해 트랙 복제 ---------- */
  var track = document.querySelector('.ticker__track');
  if (track && track.children.length === 1) {
    var clone = track.firstElementChild.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    track.appendChild(clone);
  }

  /* ---------- 30초 자가진단 ---------- */
  var FIELDS = [
    '기업 인증', '세무·가업승계', '재무구조', '자금 조달 준비', '지식재산',
    '인사·노무', '사업모델·공공조달', '홈페이지·마케팅', '해외 진출', '사옥 매입'
  ];

  var STATEMENTS = [
    { label: '연구·개발 인력은 있는데 기업부설연구소(전담부서)는 없다', hits: [
      ['기업 인증', '연구소·전담부서 인정 요건'],
      ['세무·가업승계', 'R&D 비용 세액공제 대상 여부']
    ] },
    { label: '벤처기업 확인을 받은 적이 없거나, 유효기간이 곧 끝난다', hits: [
      ['기업 인증', '벤처기업 확인 유형과 재확인 일정']
    ] },
    { label: '대표 가지급금이나 가수금이 결산 때마다 남는다', hits: [
      ['재무구조', '가지급금 정리 계획과 신용평가 영향']
    ] },
    { label: '핵심 기술이나 브랜드가 특허·상표로 등록돼 있지 않다', hits: [
      ['지식재산', '출원 우선순위와 보호 범위']
    ] },
    { label: '1년 안에 직원을 2명 이상 더 뽑을 계획이다', hits: [
      ['세무·가업승계', '고용 관련 세액공제 요건'],
      ['인사·노무', '근로계약·규정 정비와 고용 지원 제도']
    ] },
    { label: '1년 안에 운전자금이나 시설자금이 필요하다', hits: [
      ['재무구조', '재무제표·신용등급 사전 점검'],
      ['자금 조달 준비', '자금 종류별 준비 자료와 일정']
    ] },
    { label: '세액공제·감면 항목을 따로 점검받아 본 적이 없다', hits: [
      ['세무·가업승계', '놓친 공제·감면과 경정청구 가능성']
    ] },
    { label: '가족 지분 정리나 가업승계를 고민하고 있다', hits: [
      ['세무·가업승계', '지분·정관·퇴직금 구조와 승계 방식']
    ] }
  ];

  var checkList = document.getElementById('checkList');
  var resultCount = document.getElementById('resultCount');
  var resultEmpty = document.getElementById('resultEmpty');
  var resultList = document.getElementById('resultList');
  var resultLink = document.getElementById('resultLink');
  var resultMeter = document.getElementById('resultMeter');

  if (checkList && resultList) {
    var buttons = [];

    STATEMENTS.forEach(function (s) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'opt';
      b.setAttribute('aria-pressed', 'false');
      b.innerHTML = '<span class="opt__box" aria-hidden="true">' +
        '<svg viewBox="0 0 12 12" fill="none"><path d="M1 6.4l3.2 3.2L11 2.6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
        '</span><span class="opt__text"></span>';
      b.querySelector('.opt__text').textContent = s.label;
      b.addEventListener('click', function () {
        b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
        renderResults();
      });
      checkList.appendChild(b);
      buttons.push(b);
    });

    function renderResults() {
      var picked = [];
      buttons.forEach(function (b, i) { if (b.getAttribute('aria-pressed') === 'true') picked.push(i); });

      resultCount.textContent = '8개 중 ' + picked.length + '개 해당';
      resultCount.classList.remove('is-bump');
      void resultCount.offsetWidth;
      resultCount.classList.add('is-bump');
      if (resultMeter) resultMeter.style.width = (picked.length / STATEMENTS.length * 100) + '%';

      if (!picked.length) {
        resultEmpty.hidden = false;
        resultList.hidden = true;
        if (resultLink) resultLink.hidden = true;
        return;
      }

      /* 분야별로 이유를 모으고, 문장이 많이 걸린 분야 → 기본 분야 순서대로 정렬 */
      var map = {};
      picked.forEach(function (idx) {
        STATEMENTS[idx].hits.forEach(function (hit) {
          var name = hit[0];
          if (!map[name]) map[name] = { name: name, order: FIELDS.indexOf(name), reasons: [] };
          map[name].reasons.push(hit[1]);
        });
      });

      var rows = Object.keys(map).map(function (k) { return map[k]; });
      rows.sort(function (a, b) {
        if (b.reasons.length !== a.reasons.length) return b.reasons.length - a.reasons.length;
        return a.order - b.order;
      });

      resultList.innerHTML = rows.map(function (r, i) {
        return '<li style="animation-delay:' + (i * 55) + 'ms"><span class="result__no">' + (i + 1) + '</span><span>' +
          '<span class="result__f">' + r.name + '</span>' +
          '<span class="result__r">' + r.reasons.join(' · ') + '</span>' +
          '</span></li>';
      }).join('');

      resultEmpty.hidden = true;
      resultList.hidden = false;
      if (resultLink) resultLink.hidden = false;
    }

    renderResults();
  }

  /* ---------- FAQ 아코디언 ---------- */
  document.querySelectorAll('.acc__btn').forEach(function (btn) {
    var panel = document.getElementById(btn.getAttribute('aria-controls'));
    if (!panel) return;

    var onEnd = function () {
      if (btn.getAttribute('aria-expanded') === 'true') panel.style.height = 'auto';
      else panel.hidden = true;
      panel.removeEventListener('transitionend', onEnd);
    };

    if (btn.getAttribute('aria-expanded') === 'true') {
      panel.style.height = 'auto';
    } else {
      panel.hidden = true;
    }

    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', open ? 'false' : 'true');
      panel.removeEventListener('transitionend', onEnd);

      if (open) {
        panel.style.height = panel.scrollHeight + 'px';
        requestAnimationFrame(function () { panel.style.height = '0px'; });
        panel.addEventListener('transitionend', onEnd);
      } else {
        panel.hidden = false;
        panel.style.height = '0px';
        requestAnimationFrame(function () { panel.style.height = panel.scrollHeight + 'px'; });
        panel.addEventListener('transitionend', onEnd);
      }
    });
  });

  /* ---------- 폼 ---------- */
  function setError(field, msg) {
    var wrap = field.closest('.field');
    if (!wrap) return;
    var err = wrap.querySelector('.field__err');
    wrap.classList.toggle('has-error', !!msg);
    if (err) err.textContent = msg || '';
    field.setAttribute('aria-invalid', msg ? 'true' : 'false');
  }

  function validate(form) {
    var ok = true;
    var first = null;

    form.querySelectorAll('[required]').forEach(function (el) {
      var val = (el.value || '').trim();
      var msg = '';

      if (el.type === 'checkbox') {
        if (!el.checked) msg = '필수 동의 항목입니다.';
      } else if (!val || (el.tagName === 'SELECT' && val === '선택해 주세요')) {
        msg = '필수 입력 항목입니다.';
      } else if (el.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
        msg = '이메일 형식을 확인해 주세요.';
      } else if (el.name === 'phone' && !/^[0-9+\-\s()]{8,20}$/.test(val)) {
        msg = '연락처를 숫자로 다시 확인해 주세요.';
      }

      if (el.type === 'checkbox') {
        var cwrap = el.closest('.consent');
        if (cwrap) {
          cwrap.classList.toggle('has-error', !!msg);
          var cerr = cwrap.querySelector('.consent__err');
          if (cerr) cerr.textContent = msg || '';
        }
      } else {
        setError(el, msg);
      }

      if (msg) { ok = false; if (!first) first = el; }
    });

    if (first) {
      first.focus({ preventScroll: false });
      first.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    return ok;
  }

  function collect(form) {
    var data = [];
    form.querySelectorAll('input,select,textarea').forEach(function (el) {
      if (!el.name || el.type === 'submit') return;
      if (el.type === 'checkbox') {
        if (el.checked && el.dataset.label !== 'consent') data.push(el.dataset.label || el.value);
      } else if (el.value && el.value !== '선택해 주세요') {
        var label = el.closest('.field') ? el.closest('.field').querySelector('label') : null;
        data.push((label ? label.textContent.replace(/\s*\(.*?\)\s*/g, '').trim() : el.name) + ': ' + el.value);
      }
    });
    return data;
  }

  document.querySelectorAll('form[data-mailform]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validate(form)) return;

      var endpoint = form.getAttribute('data-endpoint');
      var done = form.parentElement.querySelector('.form-done');
      var subject = form.getAttribute('data-subject') || '홈페이지 문의';
      var lines = collect(form);
      var mailto = 'mailto:bizlab0525@gmail.com?subject=' + encodeURIComponent(subject) +
        '&body=' + encodeURIComponent(lines.join('\n'));

      var finish = function (text) {
        if (done) {
          var msg = done.querySelector('[data-done-msg]');
          if (msg && text) msg.textContent = text;
          form.hidden = true;
          done.hidden = false;
          done.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      };

      var mailLink = done ? done.querySelector('[data-mail-link]') : null;
      if (mailLink) mailLink.setAttribute('href', mailto);

      if (endpoint) {
        var btn = form.querySelector('[type="submit"]');
        if (btn) { btn.disabled = true; btn.dataset.label = btn.textContent; btn.textContent = '보내는 중…'; }
        fetch(endpoint, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
          .then(function (r) { if (!r.ok) throw new Error('failed'); return r; })
          .then(function () { finish('신청이 접수되었습니다. 담당 매니저가 영업일 기준 하루 안에 연락드립니다.'); })
          .catch(function () { finish(); })
          .finally(function () {
            if (btn) { btn.disabled = false; btn.textContent = btn.dataset.label || '보내기'; }
          });
      } else {
        finish();
      }
    });

    form.querySelectorAll('input,select,textarea').forEach(function (el) {
      el.addEventListener('input', function () {
        if (el.type === 'checkbox') {
          var cw = el.closest('.consent');
          if (cw && el.checked) {
            cw.classList.remove('has-error');
            var ce = cw.querySelector('.consent__err');
            if (ce) ce.textContent = '';
          }
          return;
        }
        setError(el, '');
      });
    });
  });
})();
