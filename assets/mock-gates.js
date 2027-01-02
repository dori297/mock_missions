/* 공통 모바일 게이트 스크립트 (모의 미션 30건 + decoy.html)
 * - 외부 요청/광고/추적/토큰 없음
 * - 기본값으로 앱 진입 버튼·앱 실행 유도 버튼에 실제 intent:// 링크를 연결한다(실사이트 모바일과 동일).
 * - ?no_intent=1 (또는 ?real_intent=0) 이면 실제 앱 실행 없이 모의 동작만 한다.
 * - ?real_intent=1 은 이전 버전 호환용(기본값과 동일하게 동작).
 * - ?state=closed | closed_after_copy | quota | already | wrong 로 상태 토글
 * - 정답 제출 성공 시 localStorage(mock_done_{platform}_{id}) 기록 → 재진입 시 "이미 참여" 화면
 * - ?reset=1 또는 화면의 초기화 버튼으로 상태 리셋
 */
(function () {
  "use strict";

  var SCRIPT_EL = document.currentScript || document.querySelector('script[src*="mock-gates.js"]');
  var REPO_BASE = (SCRIPT_EL && SCRIPT_EL.src) ? new URL("../", SCRIPT_EL.src).href : new URL("../", location.href).href;

  var DEFAULT_PLATFORM = {
    copyVerb: "키워드",
    skipLabel: "건너뛰기",
    goLabel: "미션 하러 가기",
    goMode: "modal",
    unlockOn: "go",
    tutorial: false,
    appTitle: "네이버 앱으로 이동할까요?",
    appOpen: "네이버 앱으로 이동",
    appCancel: "취소",
    appWeb: "웹에서 계속"
  };

  var PLATFORMS = {
    jsolcompany: {
      copyVerb: "검색어",
      skipLabel: "건너뛰고 시작",
      goLabel: "미션 하러 가기",
      goMode: "banner",
      unlockOn: "copy",
      tutorial: false,
      appTitle: "네이버 앱에서 열까요?",
      appOpen: "네이버 앱에서 보기",
      appCancel: "취소",
      appWeb: "웹에서 계속"
    },
    rewardmost: {
      copyVerb: "검색어",
      skipLabel: "건너뛰고 시작",
      goLabel: "미션 하러 가기",
      goMode: "modal",
      unlockOn: "go",
      tutorial: false,
      appTitle: "네이버 앱으로 이동할까요?",
      appOpen: "네이버 앱으로 이동",
      appCancel: "취소",
      appWeb: "웹에서 계속"
    },
    rewardspace: {
      copyVerb: "키워드",
      skipLabel: "건너뛰기",
      goLabel: "미션 하러 가기",
      goMode: "modal",
      unlockOn: "go",
      tutorial: false
    },
    rewardlab: {
      copyVerb: "키워드",
      skipLabel: "건너뛰기",
      goLabel: "미션 하러 가기",
      goMode: "modal",
      unlockOn: "go",
      tutorial: false
    },
    toktokquiz: {
      copyVerb: "키워드",
      skipLabel: "건너뛰기",
      goLabel: "미션 하러 가기",
      goMode: "modal",
      unlockOn: "go",
      tutorial: false
    },
    cashplanbv: {
      copyVerb: "키워드",
      skipLabel: "건너뛰기",
      goLabel: "미션 하러 가기",
      goMode: "modal",
      unlockOn: "go",
      tutorial: false
    },
    luckio: {
      copyVerb: "키워드",
      skipLabel: "건너뛰기",
      goLabel: "미션 하러 가기",
      goMode: "modal",
      unlockOn: "go",
      tutorial: false
    },
    quizclick: {
      copyVerb: "키워드",
      skipLabel: "건너뛰기",
      goLabel: "검색하러 가기",
      goMode: "modal",
      unlockOn: "go",
      tutorial: false
    },
    keywordquiz: {
      copyVerb: "키워드",
      skipLabel: "건너뛰기",
      goLabel: "검색하러 가기",
      goMode: "modal",
      unlockOn: "go",
      tutorial: false
    },
    crescendo: {
      copyVerb: "검색어",
      skipLabel: "건너뛰기",
      goLabel: "미션 시작하기",
      goMode: "modal",
      unlockOn: "go",
      tutorial: true,
      appTitle: "네이버 앱에서 열까요?",
      appOpen: "네이버 앱에서 열기",
      appCancel: "취소",
      appWeb: "웹에서 계속하기"
    }
  };

  var STATE_LABELS = {
    done: "성공(완료)",
    already: "이미 참여",
    closed: "선착순 마감",
    closed_after_copy: "복사 후 마감",
    quota: "참여 인원 초과/한도",
    wrong: "오답"
  };

  function platformConfig(platform) {
    var cfg = Object.assign({}, DEFAULT_PLATFORM);
    if (PLATFORMS[platform]) cfg = Object.assign(cfg, PLATFORMS[platform]);
    return cfg;
  }

  function queryParam(name) {
    try { return new URLSearchParams(location.search).get(name); }
    catch (e) { return null; }
  }

  function isRealIntent() {
    // ?no_intent=1 · ?real_intent=0 만 모의 동작. 기본은 실제 intent:// 발사.
    if (queryParam("no_intent") === "1") return false;
    if (queryParam("real_intent") === "0") return false;
    return true;
  }

  // 미션 유형에 따른 앱 실행 대상: 지도 계열은 네이버 지도 앱(com.nhn.android.nmap), 나머지는 네이버 앱 검색(com.nhn.android.search)
  function intentKindFor(platform, template) {
    var p = String(platform || "");
    var t = String(template || "");
    if (p === "jsolcompany" || p === "rewardspace") return "map";
    if (p === "crescendo") return t === "fr5" ? "search" : "map";
    if (/^(nplace|NEW_ALLDAY|NAVER_PLACE)/i.test(t)) return "map";
    if (/^(findRoad|findBusStop|sv4)$/i.test(t)) return "map";
    return "search";
  }

  function buildDecoyUrl(keyword, platform, missionId, opts) {
    opts = opts || {};
    var params = new URLSearchParams();
    params.set("q", keyword || "");
    params.set("keyword", keyword || "");
    params.set("platform", platform || "");
    params.set("mission", String(missionId == null ? "" : missionId));
    if (opts.intentType) params.set("it", opts.intentType);
    if (opts.noIntent) params.set("no_intent", "1");
    return new URL("decoy.html?" + params.toString(), REPO_BASE).href;
  }

  function buildIntentUrl(keyword, fallbackUrl, intentType) {
    var encKw = encodeURIComponent(keyword == null ? "" : String(keyword));
    var encFallback = encodeURIComponent(fallbackUrl || "");
    if (intentType === "map") {
      // 네이버 지도 앱: map.naver.com/p/search/<키워드> (+ query= 파라미터로 자동화·검색어 추출 호환)
      return "intent://map.naver.com/p/search/" + encKw + "?query=" + encKw +
        "#Intent;scheme=https;package=com.nhn.android.nmap;S.browser_fallback_url=" +
        encFallback + ";end";
    }
    // 네이버 앱 검색: search.naver.com/search.naver?query=<키워드>
    return "intent://search.naver.com/search.naver?query=" + encKw +
      "#Intent;scheme=https;package=com.nhn.android.search;S.browser_fallback_url=" +
      encFallback + ";end";
  }

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  /* ---------- 공용 토스트 ---------- */
  var toastEl = null;
  var toastTimer = null;
  function toast(message) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "toast";
      toastEl.setAttribute("role", "status");
      toastEl.setAttribute("aria-live", "polite");
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = message;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("show"); }, 2800);
  }

  function showInfoModal(title, message) {
    var modal = document.createElement("div");
    modal.className = "modal";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.innerHTML =
      '<div class="modal-box">' +
        '<button type="button" class="modal-x" aria-label="닫기">×</button>' +
        '<h3></h3><p></p>' +
        '<div class="modal-actions"><button type="button" class="btn primary">확인</button></div>' +
      '</div>';
    modal.querySelector("h3").textContent = title;
    modal.querySelector("p").textContent = message;
    function close() { if (modal.parentNode) modal.parentNode.removeChild(modal); }
    modal.querySelector(".modal-x").addEventListener("click", close);
    modal.querySelector(".modal-actions .btn").addEventListener("click", close);
    modal.addEventListener("click", function (ev) { if (ev.target === modal) close(); });
    document.body.appendChild(modal);
  }

  /* =========================================================
   * 플랫폼별 제출 후 / 상태 화면 (실제 완료 스냅샷 기반)
   * ========================================================= */

  // 모의 상태 표시줄 공통 마크업
  function stateBar(tagKind, extra) {
    var label = STATE_LABELS[tagKind] || tagKind;
    return (
      '<div class="mock-state-bar">' +
        '<span class="mock-state-tag">모의 상태: <b>' + esc(tagKind) + '</b> · ' + esc(label) +
          (extra ? ' · ' + esc(extra) : '') + '</span>' +
        '<span class="mock-state-actions">' +
          '<button type="button" class="mock-reset-btn" data-mock-reset="1">상태 초기화</button>' +
          '<a class="mock-list-link" href="../../">← 목록으로</a>' +
        '</span>' +
      '</div>'
    );
  }

  // jsolcompany: 인라인 전체 화면 (mp-status)
  function jsolIcon(cls) {
    if (cls === "good") {
      return '<svg class="mp-status-icon good" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22"></circle><path d="M14 25l7 7 14-15"></path></svg>';
    }
    if (cls === "bad") {
      return '<svg class="mp-status-icon bad" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22"></circle><path d="M17 17l14 14M31 17L17 31"></path></svg>';
    }
    if (cls === "warn") {
      return '<svg class="mp-status-icon warn" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22"></circle><path d="M24 14v13"></path><circle cx="24" cy="34" r="2.4" fill="currentColor" stroke="none"></circle></svg>';
    }
    return '<svg class="mp-status-icon info" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22"></circle><path d="M24 21v13"></path><circle cx="24" cy="14.5" r="2.4" fill="currentColor" stroke="none"></circle></svg>';
  }

  function jsolPage(kind, title, text) {
    return (
      '<main class="mp mp-center jsol-state">' +
        '<section class="mp-status">' +
          jsolIcon(kind === "done" ? "good" : kind === "already" ? "info" : kind === "closed" ? "warn" : "bad") +
          '<h1>' + esc(title) + '</h1>' +
          '<p>' + esc(text) + '</p>' +
          '<p class="mp-status-back">뒤로 가기나 화면 위 닫기(X)로 앱에 돌아가 주세요.</p>' +
        '</section>' +
        stateBar(kind) +
      '</main>'
    );
  }

  // rewardmost: 다크 전체 화면 + 모달
  function rmPage(kind, title, sub, withTrophy) {
    var trophy = withTrophy
      ? '<svg class="rm-trophy" xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"></path><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"></path><path d="M4 22h16"></path><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"></path><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 16 20.24 16 22"></path><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"></path></svg>'
      : '';
    return (
      '<main class="rm-page rm-kind-' + esc(kind) + '">' +
        '<div class="rm-anim" aria-hidden="true">' + (kind === "done" ? "🎉" : kind === "already" ? "✓" : "!") + '</div>' +
        '<div class="rm-title-row"><h2 class="rm-title">' + esc(title) + '</h2>' + trophy + '</div>' +
        '<p class="rm-sub">' + esc(sub) + '</p>' +
        '<button type="button" class="rm-btn" data-rm-close="1">' +
          '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>' +
          ' 창 닫기</button>' +
        stateBar(kind) +
      '</main>'
    );
  }

  // rewardspace: 카드 인라인
  function rsPage(kind, kicker, title, line1, line2, btnLabel, small) {
    var icon = kind === "done" ? "✓" : kind === "closed" || kind === "closed_after_copy" ? "!" : kind === "quota" ? "!" : "✓";
    var btnDisabled = (kind === "closed" || kind === "closed_after_copy") ? " disabled" : "";
    return (
      '<main class="rs-page rs-kind-' + esc(kind) + '">' +
        '<section class="rs-card">' +
          '<div class="rs-check" aria-hidden="true">' + icon + '</div>' +
          '<p class="rs-kicker">' + esc(kicker) + '</p>' +
          '<h1 class="rs-title">' + esc(title) + '</h1>' +
          '<p class="rs-text">' + esc(line1) + '</p>' +
          (line2 ? '<p class="rs-text rs-text-gap">' + esc(line2) + '</p>' : '') +
          '<button type="button" class="rs-btn"' + btnDisabled + ' data-rs-close="1">' + esc(btnLabel) + '</button>' +
          '<p class="rs-small">' + esc(small) + '</p>' +
        '</section>' +
        stateBar(kind) +
      '</main>'
    );
  }

  // 공통 모달 (플랫폼 클래스별 스타일)
  function simpleModal(platform, kind, opts) {
    var cls = "st-modal st-" + platform + "-modal st-kind-" + kind;
    return (
      '<div class="' + cls + '" role="dialog" aria-modal="true">' +
        '<div class="st-backdrop" data-st-close="1"></div>' +
        '<div class="st-box">' +
          (opts.x ? '<button type="button" class="st-x" aria-label="닫기" data-st-close="1">×</button>' : '') +
          (opts.art ? '<div class="st-art" aria-hidden="true">' + opts.art + '</div>' : '') +
          '<div class="st-title">' + (opts.titleHtml || esc(opts.title)) + '</div>' +
          '<div class="st-sub">' + (opts.subHtml || esc(opts.sub)) + '</div>' +
          '<div class="st-actions"><button type="button" class="st-btn" data-st-close="1">' + esc(opts.button || "확인") + '</button></div>' +
          '<div class="st-tag">모의 상태: ' + esc(kind) + (opts.tag ? ' · ' + esc(opts.tag) : '') + '</div>' +
        '</div>' +
      '</div>'
    );
  }

  // rewardlab 모달 (그라데이션 카드 + 상단 이미지 자리)
  function rlModal(kind, title, sub, button) {
    return (
      '<div class="rl-modal st-modal st-kind-' + kind + '" role="dialog" aria-modal="true">' +
        '<div class="st-backdrop" data-st-close="1"></div>' +
        '<div class="rl-box">' +
          '<div class="rl-art" aria-hidden="true">' + (kind === "done" ? "✓" : kind === "wrong" ? "✕" : "!") + '</div>' +
          '<button type="button" class="rl-x" aria-label="닫기" data-st-close="1">×</button>' +
          '<p class="rl-title">' + esc(title) + '</p>' +
          '<p class="rl-sub">' + esc(sub) + '</p>' +
          '<button type="button" class="rl-btn" data-st-close="1">' + esc(button) + '</button>' +
          '<div class="rl-tag">모의 상태: ' + esc(kind) + '</div>' +
        '</div>' +
      '</div>'
    );
  }

  // cashplanbv / luckio / toktokquiz / quizclick / keywordquiz 페이지형
  function fullPage(platform, kind, inner) {
    return '<main class="st-page st-' + platform + '-page st-kind-' + kind + '">' + inner + stateBar(kind) + '</main>';
  }

  function cbvPage(kind, title, text) {
    return fullPage("cashplanbv", kind,
      '<div class="cbv-coin" aria-hidden="true">' + (kind === "done" ? "₩" : "!") + '</div>' +
      '<h1 class="cbv-title">' + esc(title) + '</h1>' +
      '<p class="cbv-text">' + text + '</p>'
    );
  }

  function lkPage(kind, title, sub) {
    return fullPage("luckio", kind,
      '<div class="lk-check" aria-hidden="true">' + (kind === "done" ? "✓" : "!") + '</div>' +
      '<div class="lk-title">' + esc(title) + '</div>' +
      (sub ? '<div class="lk-sub">' + esc(sub) + '</div>' : '')
    );
  }

  function ttqPage(kind, title, text) {
    return fullPage("toktokquiz", kind,
      '<div class="ttq-box">' +
        '<div class="ttq-icon" aria-hidden="true">' + (kind === "done" ? "✓" : "!") + '</div>' +
        '<h1 class="ttq-title">' + esc(title) + '</h1>' +
        '<p class="ttq-text">' + esc(text) + '</p>' +
      '</div>'
    );
  }

  function simplePage(platform, kind, title, sub, extra) {
    return fullPage(platform, kind,
      '<div class="sp-box">' +
        '<h1 class="sp-title">' + esc(title) + '</h1>' +
        (sub ? '<p class="sp-text">' + esc(sub) + '</p>' : '') +
        (extra || '') +
      '</div>'
    );
  }

  /* =========================================================
   * 미션 페이지
   * ========================================================= */
  function initMission() {
    var dataEl = document.getElementById("mock-mission-data");
    if (!dataEl) return;
    var DATA = JSON.parse(dataEl.textContent);
    var platform = DATA.platform || "";
    var cfg = platformConfig(platform);
    var realIntent = isRealIntent();
    var intentKind = intentKindFor(platform, DATA.template);
    var decoyUrl = buildDecoyUrl(DATA.keyword, platform, DATA.id, { intentType: intentKind, noIntent: !realIntent });
    var intentUrl = buildIntentUrl(DATA.keyword, decoyUrl, intentKind);

    var missionView = document.getElementById("mission-view") || document.querySelector(".wrap[data-platform]");
    var doneView = document.getElementById("done-view");
    var inputEl = document.getElementById("answer-input");
    var resultEl = document.getElementById("result");
    var copyBtn = document.getElementById("copy-btn");
    var goBtn = document.getElementById("go-btn");
    var submitBtn = document.getElementById("submit-btn");
    var retryBtn = document.getElementById("retry-btn");
    var guideModal = document.getElementById("guide-modal");
    var skipBtn = document.getElementById("skip-btn");
    var guideCloseBtn = document.getElementById("guide-close-btn");
    var guideNextBtn = document.getElementById("guide-next-btn");
    var guideProgress = document.getElementById("guide-progress");
    var guideSteps = guideModal ? Array.prototype.slice.call(guideModal.querySelectorAll(".guide-step")) : [];
    var guideIdx = 0;

    var state = {
      tutorialDone: !guideModal,
      copied: false,
      unlocked: false,
      appModalOpen: false,
      closedAfterCopy: false
    };

    /* ---------- 상태(URL/localStorage) ---------- */
    var storageKey = "mock_done_" + platform + "_" + DATA.id;
    var stateParam = (queryParam("state") || "").toLowerCase();
    var allowedStates = { closed: 1, closed_after_copy: 1, quota: 1, already: 1, wrong: 1 };
    if (!allowedStates[stateParam]) stateParam = "";

    function readMarker() {
      try { return localStorage.getItem(storageKey); } catch (e) { return null; }
    }
    function writeMarker(value) {
      try { localStorage.setItem(storageKey, value || String(Date.now())); } catch (e) {}
    }
    function clearMarker() {
      try { localStorage.removeItem(storageKey); } catch (e) {}
    }
    function resetAndReload() {
      clearMarker();
      location.href = location.pathname;
    }

    // ?reset=1 → 기록 삭제 후 주소에서 reset만 제거
    if (queryParam("reset") === "1") {
      clearMarker();
      try {
        var u = new URL(location.href);
        u.searchParams.delete("reset");
        history.replaceState(null, "", u.pathname + (u.searchParams.toString() ? "?" + u.searchParams.toString() : "") + u.hash);
      } catch (e) {}
    }

    var wrongCount = 0;
    var stateRoot = null;

    function clearStateRoot() {
      if (stateRoot && stateRoot.parentNode) stateRoot.parentNode.removeChild(stateRoot);
      stateRoot = null;
    }
    function mountState(html, opts) {
      opts = opts || {};
      clearStateRoot();
      var wrap = document.createElement("div");
      wrap.id = "mock-state-root";
      wrap.innerHTML = html;
      document.body.appendChild(wrap);
      stateRoot = wrap;
      if (opts.hideMission !== false) {
        if (missionView) missionView.hidden = true;
        if (doneView) doneView.hidden = true;
        if (guideModal) guideModal.hidden = true;
      }
      bindStateActions(wrap);
      if (opts.scroll !== false) window.scrollTo(0, 0);
      return wrap;
    }
    function bindStateActions(root) {
      Array.prototype.slice.call(root.querySelectorAll("[data-mock-reset]")).forEach(function (el) {
        el.addEventListener("click", resetAndReload);
      });
      Array.prototype.slice.call(root.querySelectorAll("[data-st-close]")).forEach(function (el) {
        el.addEventListener("click", function () {
          var modal = el.closest ? el.closest(".st-modal") : null;
          if (modal && typeof modal.__onClose === "function") modal.__onClose();
        });
      });
      Array.prototype.slice.call(root.querySelectorAll("[data-rm-close], [data-rs-close]")).forEach(function (el) {
        el.addEventListener("click", function () {
          toast("모의 모드: 실제 앱처럼 창을 닫지 않습니다. (초기화 버튼으로 상태 리셋)");
        });
      });
      var kqHome = root.querySelector("[data-kq-home]");
      if (kqHome) kqHome.addEventListener("click", function () { toast("모의 모드: 홈으로 이동하지 않습니다."); });
      var cbvBtns = root.querySelectorAll("[data-cbv-alt]");
      Array.prototype.slice.call(cbvBtns).forEach(function (b) {
        b.addEventListener("click", function () { toast("모의 모드: 대체 미션으로 이동하지 않습니다."); });
      });
      var kqNew = root.querySelector("[data-kq-newmission]");
      if (kqNew) kqNew.addEventListener("click", function () { showAlready("", "two_wrong"); });
    }

    /* ---------- 플랫폼별 상태 화면 ---------- */

    function showDone() {
      if (platform === "jsolcompany") {
        mountState(jsolPage("done", "정답이에요!", "리워드 적립은 앱에서 확인해 주세요. 적립까지 시간이 조금 걸릴 수 있어요."));
      } else if (platform === "rewardmost") {
        mountState(rmPage("done", "미션 완료!", "축하합니다!", true));
      } else if (platform === "rewardspace") {
        mountState(rsPage("done", "참여 완료", "미션 참여가 완료되었습니다.",
          "정답 확인과 리워드 적립 요청이 정상적으로 처리되었습니다.",
          "이 화면을 닫고 이전 화면으로 돌아가 주세요.", "창 닫기", "창이 닫히지 않으면 닫기 버튼을 이용해 주세요."));
      } else if (platform === "crescendo") {
        // 제출 직후 모달 "정답 입니다! / 리워드가 적립되었습니다." → 닫기 → "미션 완료! 정답을 맞추셨습니다."
        var m = mountState(simpleModal("crescendo", "done", {
          title: "정답 입니다!",
          titleHtml: '<span class="cr-blue">정답 </span>입니다!',
          sub: "리워드가 적립되었습니다.",
          button: "닫기"
        }), { hideMission: false });
        m.querySelector(".st-modal").__onClose = function () {
          mountState(fullPage("crescendo", "done",
            '<div class="cr-done-box"><div class="cr-done-inline">미션 완료! 정답을 맞추셨습니다.</div></div>'));
        };
      } else if (platform === "cashplanbv") {
        mountState(cbvPage("done", "미션을 성공했습니다!", "앱으로 돌아가<br>다른 미션을 참여해보세요."));
      } else if (platform === "luckio") {
        mountState(lkPage("done", "캠페인 참여 완료!", ""));
      } else if (platform === "rewardlab") {
        var rm = mountState(rlModal("done", "정답입니다!", "포인트가 곧 지급 돼요", "확인"), { hideMission: false });
        rm.querySelector(".st-modal").__onClose = function () {
          mountState(fullPage("rewardlab", "done", '<div class="rl-done-page">참여가 완료되었습니다.</div>'));
        };
      } else if (platform === "toktokquiz") {
        mountState(ttqPage("done", "미션 성공!", "포인트가 지급되었어요!"));
      } else if (platform === "quizclick") {
        mountState(simplePage("quizclick", "done", "정답입니다!", "리워드가 지급되었어요."));
      } else if (platform === "keywordquiz") {
        mountState(simplePage("keywordquiz", "done", "미션 성공을 축하합니다!", ""));
      } else {
        mountState(jsolPage("done", "정답이에요!", "정답이 확인되었습니다."));
      }
    }

    function showAlready(tagExtra, reason) {
      var extra = tagExtra || (reason === "two_wrong" ? "오답 2회" : reason === "reentry" ? "재진입(로컬 완료 기록)" : "");
      if (platform === "jsolcompany") {
        mountState(jsolPage("already", "이미 참여한 미션이에요", "같은 미션은 한 번만 참여할 수 있어요. 적립 내역은 앱에서 확인해 주세요."));
      } else if (platform === "rewardmost") {
        mountState(rmPage("already", "이미 참여한 미션입니다", "오늘 이미 참여한 캠페인입니다. 내일 다시 참여해보세요!", false));
      } else if (platform === "rewardspace") {
        mountState(rsPage("already", "이미 참여", "이미 참여한 미션입니다.",
          "이 미션은 이미 참여가 완료되었습니다.", "다른 미션에 참여해 주세요.", "창 닫기", "창이 닫히지 않으면 닫기 버튼을 이용해 주세요."));
      } else if (platform === "crescendo") {
        mountState(fullPage("crescendo", "already", '<div class="cr-done-box"><p class="cr-403">이미 참여하셨거나 남은 미션이 없습니다.</p></div>'));
      } else if (platform === "cashplanbv") {
        mountState(cbvPage("already", "이미 참여한 미션입니다", "이미 시작한 미션이에요.<br>다른 미션을 참여해보세요."));
      } else if (platform === "luckio") {
        mountState(lkPage("already", "이미 참여한 캠페인입니다.", "다른 캠페인에 참여해 주세요."));
      } else if (platform === "rewardlab") {
        var rm = mountState(rlModal("already", "이미 참여한 미션이에요", "다른 미션으로 안내해드릴게요", "확인"));
        rm.querySelector(".st-modal").__onClose = function () {
          mountState(fullPage("rewardlab", "already", '<div class="rl-done-page">이미 참여한 미션입니다.</div>'));
        };
      } else if (platform === "toktokquiz") {
        mountState(ttqPage("already", "이미 참여한 미션입니다", "앱으로 돌아가 다른 미션에 참여해 주세요."));
      } else if (platform === "quizclick") {
        mountState(simplePage("quizclick", "already", "이미 참여한 미션입니다", "다른 미션에 참여해 주세요."));
      } else if (platform === "keywordquiz") {
        mountState(simplePage("keywordquiz", "already", "이미 참여했습니다", "다른 미션을 참여해보세요."));
      } else {
        mountState(jsolPage("already", "이미 참여한 미션입니다", "이미 참여가 완료되었습니다."));
      }
      if (stateRoot) {
        var tag = stateRoot.querySelector(".mock-state-tag");
        if (tag && extra) tag.textContent = tag.textContent + " · " + extra;
      }
    }

    function showQuota() {
      if (platform === "jsolcompany") {
        var jm = mountState(simpleModal("jsolcompany", "quota", { title: "참여 인원 초과", sub: "인원이 초과되었습니다!", button: "닫기" }), { hideMission: false });
        jm.querySelector(".st-modal").__onClose = function () { clearStateRoot(); };
      } else if (platform === "rewardmost") {
        var m = mountState(simpleModal("rewardmost", "quota", { title: "참여 제한", sub: "일일 한도 초과", button: "확인" }), { hideMission: false });
        m.querySelector(".st-modal").__onClose = function () { clearStateRoot(); };
      } else if (platform === "rewardspace") {
        mountState(rsPage("quota", "적립 요청 종료", "오늘 기기 리워드 한도를 모두 사용했습니다.",
          "이 요청은 실패로 확정되었으며 다시 제출할 필요가 없습니다.", "", "창 닫기", "창이 닫히지 않으면 닫기 버튼을 이용해 주세요."));
      } else if (platform === "crescendo") {
        var cm = mountState(simpleModal("crescendo", "quota", { title: "참여 인원 초과", sub: "인원이 초과되었습니다!", button: "닫기" }), { hideMission: false });
        cm.querySelector(".st-modal").__onClose = function () { clearStateRoot(); };
      } else if (platform === "cashplanbv") {
        var cbm = mountState(simpleModal("cashplanbv", "quota", { title: "참여 인원 초과", sub: "인원이 초과되었습니다!", button: "닫기" }), { hideMission: false });
        cbm.querySelector(".st-modal").__onClose = function () { clearStateRoot(); };
      } else if (platform === "luckio") {
        var lm = mountState(simpleModal("luckio", "quota", { title: "참여 인원 초과", sub: "인원이 초과되었습니다!", button: "확인" }), { hideMission: false });
        lm.querySelector(".st-modal").__onClose = function () { clearStateRoot(); };
      } else if (platform === "rewardlab") {
        var rlm = mountState(rlModal("quota", "참여 인원 초과", "인원이 초과되었습니다!", "확인"), { hideMission: false });
        rlm.querySelector(".st-modal").__onClose = function () { clearStateRoot(); };
      } else if (platform === "toktokquiz") {
        var tm = mountState(simpleModal("toktokquiz", "quota", { title: "참여 인원 초과", sub: "인원이 초과되었습니다!", button: "확인" }), { hideMission: false });
        tm.querySelector(".st-modal").__onClose = function () { clearStateRoot(); };
      } else if (platform === "quizclick") {
        mountState(simplePage("quizclick", "quota", "오늘 참여 가능한 미션이 모두 소진되었습니다.", "내일 다시 참여해 주세요."));
      } else if (platform === "keywordquiz") {
        var km = mountState(simpleModal("keywordquiz", "quota", { title: "미션 실패", sub: "해당 미션은 금일 선착순 마감되었습니다.", button: "확인" }), { hideMission: false });
        km.querySelector(".st-modal").__onClose = function () { clearStateRoot(); };
      } else {
        mountState(jsolPage("quota", "참여 인원 초과", "인원이 초과되었습니다!"));
      }
    }

    function showClosed(afterCopy) {
      if (platform === "jsolcompany") {
        mountState(jsolPage("closed", "오늘은 더 참여할 수 없어요", "하루에 참여할 수 있는 미션 수를 모두 채웠어요. 내일 다시 참여해 주세요."));
      } else if (platform === "rewardmost") {
        var m = mountState(simpleModal("rewardmost", "closed", {
          title: "오늘의 미션이 마감되었습니다",
          sub: "일일 참여 한도가 모두 소진되었습니다. 내일 다시 도전해보세요!",
          button: "확인"
        }));
        m.querySelector(".st-modal").__onClose = function () {};
      } else if (platform === "rewardspace") {
        mountState(rsPage("closed", "마감", "방금 마감된 미션입니다.",
          "다른 미션에 참여해 주세요.", "", "복사완료", "선착순 마감된 미션입니다. 다시 참여할 수 없습니다."));
      } else if (platform === "crescendo") {
        mountState(fullPage("crescendo", "closed",
          '<div class="cr-done-box"><p class="cr-403">이미 참여하셨거나 남은 미션이 없습니다.</p>' +
          '<p class="cr-403-sub">선착순으로 마감된 미션입니다.</p></div>'));
      } else if (platform === "cashplanbv") {
        var cbm = mountState(
          '<div class="st-modal st-cashplanbv-modal st-kind-closed cbv-closed-modal" role="dialog" aria-modal="true">' +
            '<div class="st-backdrop"></div>' +
            '<div class="st-box cbv-modal-box">' +
              '<h3 class="cbv-modal-title">아쉽게도 이 미션은 마감됐어요</h3>' +
              '<p class="cbv-modal-text">같은 유형의 대체 미션을 준비했어요.</p>' +
              '<div class="cbv-alt-list">' +
                '<div class="cbv-alt-card"><span class="cbv-alt-badge">마감</span>모의 대체 미션 1</div>' +
                '<div class="cbv-alt-card"><span class="cbv-alt-badge">마감</span>모의 대체 미션 2</div>' +
                '<div class="cbv-alt-card"><span class="cbv-alt-badge">마감</span>모의 대체 미션 3</div>' +
              '</div>' +
              '<div class="cbv-modal-actions">' +
                '<button type="button" class="cbv-btn primary" data-cbv-alt="1">이 미션으로 이동</button>' +
                '<button type="button" class="cbv-btn" data-cbv-alt="1">다른 미션 보러 가기</button>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div class="cbv-page cbv-page-dim">' + stateBar("closed") + '</div>'
        );
      } else if (platform === "luckio") {
        mountState(lkPage("closed", "캠페인이 종료되었어요.", "다른 캠페인에 참여해 주세요."));
      } else if (platform === "rewardlab") {
        var rlm = mountState(rlModal("closed", "미션이 마감되었어요", "선착순 마감된 미션입니다. 다른 미션에 참여해 주세요.", "확인"));
        rlm.querySelector(".st-modal").__onClose = function () {
          mountState(fullPage("rewardlab", "closed", '<div class="rl-done-page">마감된 미션입니다.</div>'));
        };
      } else if (platform === "toktokquiz") {
        mountState(ttqPage("closed", "미션이 종료되었습니다", "앱으로 돌아가 다른 미션에 참여해 주세요."));
      } else if (platform === "quizclick") {
        mountState(simplePage("quizclick", "closed", "종료된 미션입니다", "선착순 마감된 미션입니다."));
      } else if (platform === "keywordquiz") {
        mountState(simplePage("keywordquiz", "closed", "모든 미션을 완료했습니다!",
          "", '<button type="button" class="kq-home-btn" data-kq-home="1">홈으로 가기</button>'));
      } else {
        mountState(jsolPage("closed", "미션이 종료되었어요", "선착순 마감된 미션입니다."));
      }
      if (afterCopy && stateRoot) {
        var tag = stateRoot.querySelector(".mock-state-tag");
        if (tag) tag.textContent = tag.textContent + " · 복사 후 감지";
        var kind = stateRoot.querySelector(".st-kind-closed, .rs-kind-closed, .st-kind-closed_after_copy");
        if (kind) kind.classList.add("after-copy");
      }
    }

    // rewardspace 전용: 복사 버튼 클릭 후 마감 배너 (입력란 미생성·잠금 유지, 버튼 라벨은 원래대로 원복)
    function showClosedAfterCopyBanner() {
      if (platform === "rewardspace" && missionView) {
        state.closedAfterCopy = true;
        setGoEnabled(false);
        if (inputEl) inputEl.disabled = true;
        if (resultEl) { resultEl.className = "result"; resultEl.textContent = ""; }
        if (!document.getElementById("rs-closed-banner")) {
          var banner = document.createElement("div");
          banner.id = "rs-closed-banner";
          banner.className = "rs-closed-banner";
          banner.setAttribute("role", "alert");
          banner.innerHTML =
            '<strong>방금 마감된 미션입니다.</strong> 다른 미션에 참여해 주세요.' +
            '<div class="mock-state-bar mock-state-bar-inline">' +
              '<span class="mock-state-tag">모의 상태: <b>closed_after_copy</b> · 복사 후 마감</span>' +
              '<span class="mock-state-actions">' +
                '<button type="button" class="mock-reset-btn" data-mock-reset="1">상태 초기화</button>' +
                '<a class="mock-list-link" href="../../">← 목록으로</a>' +
              '</span>' +
            '</div>';
          missionView.insertBefore(banner, missionView.firstChild);
          bindStateActions(banner);
        }
        toast("키워드가 복사되었습니다.");
      } else {
        showClosed(true);
      }
    }

    function showWrongMessage(ans) {
      if (platform === "jsolcompany") {
        wrongCount += 1;
        var remain = Math.max(0, 5 - wrongCount);
        var m = mountState(simpleModal("jsolcompany", "wrong", {
          title: "정답이 아니에요",
          sub: "입력한 답이 정답과 달라요. 다시 확인해 주세요. (남은 기회 " + remain + "회 / 5회)",
          button: "확인",
          tag: "남은 기회 " + remain + "/5"
        }), { hideMission: false });
        m.querySelector(".st-modal").__onClose = function () { clearStateRoot(); focusInput(); };
      } else if (platform === "rewardmost") {
        var m2 = mountState(simpleModal("rewardmost", "wrong", { title: "아쉽네요!", sub: "정답이 일치하지 않습니다.", button: "다시 도전하기" }), { hideMission: false });
        m2.querySelector(".st-modal").__onClose = function () { clearStateRoot(); focusInput(); };
      } else if (platform === "rewardspace") {
        if (resultEl) {
          resultEl.className = "result err";
          resultEl.textContent = "오답입니다. 다시 확인해 주세요. (입력: " + ans + ")";
        }
        if (inputEl) { inputEl.value = ""; focusInput(); }
        toast("오답입니다. 다시 확인해 주세요.");
      } else if (platform === "crescendo") {
        var m3 = mountState(simpleModal("crescendo", "wrong", { title: "오답", sub: "다시 한 번 시도해보세요.", button: "닫기" }), { hideMission: false });
        m3.querySelector(".st-modal").__onClose = function () { clearStateRoot(); focusInput(); };
      } else if (platform === "cashplanbv") {
        var m4 = mountState(simpleModal("cashplanbv", "wrong", { title: "오답입니다", sub: "다시 확인해 주세요.", button: "다시 도전하기" }), { hideMission: false });
        m4.querySelector(".st-modal").__onClose = function () { clearStateRoot(); if (inputEl) inputEl.value = ""; focusInput(); };
      } else if (platform === "luckio") {
        if (resultEl) {
          resultEl.className = "result err";
          resultEl.textContent = "정답이 아니에요. 다시 확인해주세요.";
        }
        if (inputEl) { inputEl.value = ""; }
        focusInput();
      } else if (platform === "rewardlab") {
        var m5 = mountState(rlModal("wrong", "오답입니다!", "다시 미션을 풀어주세요!", "확인"), { hideMission: false });
        m5.querySelector(".st-modal").__onClose = function () { clearStateRoot(); if (inputEl) inputEl.value = ""; focusInput(); };
      } else if (platform === "toktokquiz") {
        var m6 = mountState(simpleModal("toktokquiz", "wrong", { title: "오답", sub: "다시 확인해 주세요.", button: "확인" }), { hideMission: false });
        m6.querySelector(".st-modal").__onClose = function () { clearStateRoot(); focusInput(); };
      } else if (platform === "quizclick") {
        var m7 = mountState(simpleModal("quizclick", "wrong", { title: "틀렸어요!", sub: "다시 시도해 주세요.", button: "다시 시도" }), { hideMission: false });
        m7.querySelector(".st-modal").__onClose = function () { clearStateRoot(); if (inputEl) inputEl.value = ""; focusInput(); };
      } else if (platform === "keywordquiz") {
        wrongCount += 1;
        if (resultEl) {
          var extra = wrongCount >= 2
            ? ' <button type="button" class="kq-newmission-btn" data-kq-newmission="1">미션 새로받기</button>'
            : '';
          resultEl.className = "result err";
          resultEl.innerHTML = '정답이 아닙니다' + extra;
        }
        var btn = resultEl ? resultEl.querySelector("[data-kq-newmission]") : null;
        if (btn) btn.addEventListener("click", function () { showAlready("", "two_wrong"); });
        if (inputEl) { inputEl.value = ""; }
        focusInput();
        toast("정답이 아닙니다");
      } else {
        if (resultEl) { resultEl.className = "result err"; resultEl.textContent = "오답입니다. 다시 확인해 주세요."; }
      }
    }

    /* ---------- 진입 버튼 활성/비활성 (button · a 공통) ---------- */
    var isGoAnchor = !!(goBtn && goBtn.tagName === "A");
    function setGoEnabled(enabled) {
      if (!goBtn) return;
      if (isGoAnchor) {
        goBtn.setAttribute("aria-disabled", enabled ? "false" : "true");
        if (enabled) goBtn.classList.remove("disabled"); else goBtn.classList.add("disabled");
        if (enabled && realIntent) goBtn.setAttribute("href", intentUrl);
        else goBtn.removeAttribute("href");
      } else {
        goBtn.disabled = !enabled;
      }
    }
    function isGoEnabled() {
      if (!goBtn) return false;
      return isGoAnchor ? goBtn.getAttribute("aria-disabled") !== "true" : !goBtn.disabled;
    }

    /* ---------- 문구/초기 상태 동기화 ---------- */
    if (copyBtn) copyBtn.textContent = cfg.copyVerb + " 복사하기";
    if (goBtn) goBtn.textContent = cfg.goLabel;
    if (skipBtn) skipBtn.textContent = cfg.skipLabel;
    if (inputEl) inputEl.disabled = true;
    setGoEnabled(false);

    /* ---- 안내 모달 / 튜토리얼 ---- */
    function showGuideStep(index) {
      guideIdx = index;
      guideSteps.forEach(function (stepEl, i) { stepEl.hidden = i !== index; });
      if (guideProgress) guideProgress.textContent = (index + 1) + " / " + guideSteps.length;
    }
    function closeGuide() {
      if (!guideModal) return;
      guideModal.hidden = true;
      state.tutorialDone = true;
    }
    if (guideModal) {
      if (guideSteps.length > 1) showGuideStep(0);
      if (skipBtn) skipBtn.addEventListener("click", closeGuide);
      if (guideCloseBtn) guideCloseBtn.addEventListener("click", closeGuide);
      if (guideNextBtn) {
        guideNextBtn.addEventListener("click", function () {
          if (guideIdx + 1 < guideSteps.length) showGuideStep(guideIdx + 1);
          else closeGuide();
        });
      }
    }

    /* ---- 입력란 활성화 ---- */
    function focusInput() {
      if (!inputEl || inputEl.disabled) return;
      try { inputEl.focus({ preventScroll: true }); }
      catch (e) { try { inputEl.focus(); } catch (e2) {} }
    }
    function unlockInput(message) {
      if (!inputEl) return;
      state.unlocked = true;
      inputEl.disabled = false;
      if (resultEl && message && !resultEl.textContent) {
        resultEl.className = "result";
        resultEl.textContent = message;
      }
    }

    /* ---- 앱 실행 유도 모달 ---- */
    var appModal = null;
    function buildAppModal() {
      appModal = document.createElement("div");
      appModal.id = "app-launch-modal";
      appModal.className = "modal";
      appModal.hidden = true;
      appModal.setAttribute("role", "dialog");
      appModal.setAttribute("aria-modal", "true");
      appModal.setAttribute("aria-labelledby", "app-launch-title");
      appModal.innerHTML =
        '<div class="modal-box app-modal">' +
          '<div class="app-modal-icon" aria-hidden="true">N</div>' +
          '<h3 id="app-launch-title"></h3>' +
          '<p id="app-launch-desc"></p>' +
          '<div id="app-open-slot"></div>' +
          '<div class="modal-actions">' +
            '<button id="app-cancel-btn" type="button" class="btn secondary"></button>' +
            '<button id="app-web-btn" type="button" class="btn outline"></button>' +
          '</div>' +
        '</div>';
      document.body.appendChild(appModal);

      appModal.querySelector("#app-launch-title").textContent = cfg.appTitle;
      appModal.querySelector("#app-launch-desc").textContent = realIntent
        ? (intentKind === "map"
            ? "버튼을 누르면 네이버 지도 앱으로 이동합니다. 앱이 없으면 모의 검색 결과 페이지로 대체됩니다."
            : "버튼을 누르면 네이버 앱으로 이동합니다. 앱이 없으면 모의 검색 결과 페이지로 대체됩니다.")
        : "모의 모드(?no_intent=1)에서는 실제 앱을 실행하지 않습니다.";
      var cancelBtn = appModal.querySelector("#app-cancel-btn");
      var webBtn = appModal.querySelector("#app-web-btn");
      cancelBtn.textContent = cfg.appCancel;
      webBtn.textContent = cfg.appWeb;
      cancelBtn.addEventListener("click", function () {
        closeAppModal();
        toast("앱 실행을 취소했습니다.");
      });
      webBtn.addEventListener("click", function () {
        closeAppModal();
        focusInput();
        toast("웹에서 계속합니다. 원래 미션 탭에서 정답을 입력하세요.");
      });

      var slot = appModal.querySelector("#app-open-slot");
      var openBtn;
      if (realIntent) {
        openBtn = document.createElement("a");
        openBtn.id = "app-open-btn";
        openBtn.className = "btn primary";
        openBtn.href = intentUrl;
        openBtn.setAttribute("rel", "noopener");
      } else {
        openBtn = document.createElement("button");
        openBtn.id = "app-open-btn";
        openBtn.type = "button";
        openBtn.className = "btn primary";
        openBtn.addEventListener("click", function () {
          closeAppModal();
          toast("모의 모드: 실제 앱을 실행하지 않습니다. (기본은 실제 intent 실행 · ?no_intent=1 모의 동작)");
        });
      }
      openBtn.textContent = cfg.appOpen;
      slot.appendChild(openBtn);
    }
    function openAppModal() {
      if (!appModal) buildAppModal();
      state.appModalOpen = true;
      appModal.hidden = false;
    }
    function closeAppModal() {
      if (!appModal) return;
      appModal.hidden = true;
      state.appModalOpen = false;
    }

    /* ---- jsolcompany 용 앱 유도 배너 ---- */
    var appBanner = null;
    function buildAppBanner() {
      appBanner = document.createElement("div");
      appBanner.id = "app-banner";
      appBanner.className = "app-banner";
      appBanner.hidden = true;
      appBanner.innerHTML =
        '<div class="app-banner-title">네이버 앱에서 검색 결과를 열까요?</div>' +
        '<div class="app-banner-actions">' +
          '<div class="app-banner-slot" id="app-banner-open-slot"></div>' +
          '<button id="app-banner-web-btn" type="button" class="btn outline"></button>' +
        '</div>';
      if (missionView) missionView.insertBefore(appBanner, missionView.firstChild);
      else document.body.insertBefore(appBanner, document.body.firstChild);

      var webBtn = appBanner.querySelector("#app-banner-web-btn");
      webBtn.textContent = cfg.appWeb;
      webBtn.addEventListener("click", function () {
        appBanner.hidden = true;
        focusInput();
        toast("웹에서 계속합니다. 원래 미션 탭에서 정답을 입력하세요.");
      });

      var slot = appBanner.querySelector("#app-banner-open-slot");
      var openBtn;
      if (realIntent) {
        openBtn = document.createElement("a");
        openBtn.id = "app-banner-open-btn";
        openBtn.className = "btn primary";
        openBtn.href = intentUrl;
        openBtn.setAttribute("rel", "noopener");
      } else {
        openBtn = document.createElement("button");
        openBtn.id = "app-banner-open-btn";
        openBtn.type = "button";
        openBtn.className = "btn primary";
        openBtn.addEventListener("click", function () {
          toast("모의 모드: 실제 앱을 실행하지 않습니다. (기본은 실제 intent 실행 · ?no_intent=1 모의 동작)");
        });
      }
      openBtn.textContent = cfg.appOpen;
      slot.appendChild(openBtn);
    }

    /* ---- 새 탭(decoy.html) ---- */
    function openDecoyTab() {
      var win = null;
      try { win = window.open(decoyUrl, "_blank"); } catch (e) { win = null; }
      if (win) {
        try { win.opener = null; } catch (e) {}
      } else {
        toast("새 탭이 차단되었어요. 팝업을 허용한 뒤 다시 눌러 주세요.");
      }
    }

    /* ---- 복사하기 ---- */
    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        var text = DATA.keyword == null ? "" : String(DATA.keyword);
        if (navigator.clipboard && navigator.clipboard.writeText) {
          try {
            var p = navigator.clipboard.writeText(text);
            if (p && typeof p.catch === "function") p.catch(function () {});
          } catch (e) { /* 클립보드 실패는 조용히 통과 */ }
        }
        // ?state=closed_after_copy : 복사 클릭 순간 잠깐 "복사완료" → 라벨 원복 + 마감 배너 (입력란 미활성)
        if (stateParam === "closed_after_copy") {
          if (copyBtn.__busy) return;
          copyBtn.__busy = true;
          var origLabel = cfg.copyVerb + " 복사하기";
          copyBtn.textContent = "복사완료";
          copyBtn.disabled = true;
          showClosedAfterCopyBanner();
          setTimeout(function () {
            copyBtn.textContent = origLabel;
            copyBtn.disabled = false;
            copyBtn.__busy = false;
          }, 1200);
          return;
        }
        state.copied = true;
        setGoEnabled(true);
        if (resultEl) {
          resultEl.className = "result";
          resultEl.textContent = cfg.copyVerb + "를 복사했습니다.";
        }
        if (cfg.unlockOn === "copy") {
          unlockInput("");
          focusInput();
        }
      });
    }

    /* ---- 미션 하러 가기 / 검색하러 가기 / 미션 시작하기 ---- */
    if (goBtn) {
      goBtn.addEventListener("click", function (ev) {
        if (!state.copied || !isGoEnabled()) {
          ev.preventDefault();
          return;
        }
        // default: <a href="intent://..."> 이면 브라우저가 그대로 앱 실행을 시도한다(모바일 실사이트와 동일).
        openDecoyTab();
        if (cfg.goMode === "banner") {
          if (!appBanner) buildAppBanner();
          appBanner.hidden = false;
        } else {
          unlockInput("입력란이 활성화되었습니다.");
          openAppModal();
        }
      });
    }

    /* ---- 정답 제출 ---- */
    function normalize(v) {
      var s = String(v == null ? "" : v).trim();
      try { s = decodeURIComponent(s).trim(); } catch (e) {}
      return s;
    }
    function isCorrect(ans) {
      var accepts = (Array.isArray(DATA.accept) && DATA.accept.length) ? DATA.accept : [DATA.answer];
      var na = normalize(ans);
      return accepts.some(function (a) { return String(a).trim() === ans || normalize(a) === na; });
    }
    if (submitBtn) {
      submitBtn.addEventListener("click", function () {
        if (!inputEl) return;
        if (inputEl.disabled) {
          if (resultEl) {
            resultEl.className = "result err";
            resultEl.textContent = "먼저 안내 단계(복사하기 → " + cfg.goLabel + ")를 완료해 주세요.";
          }
          return;
        }
        var ans = (inputEl.value || "").trim();
        if (!ans) {
          if (resultEl) { resultEl.className = "result err"; resultEl.textContent = "정답을 입력해 주세요."; }
          return;
        }
        // ?state=quota : 정오답 판정 전에 인원 초과/한도 응답
        if (stateParam === "quota") {
          showQuota();
          return;
        }
        // ?state=wrong : 어떤 값이든 오답 피드백
        if (stateParam === "wrong") {
          showWrongMessage(ans);
          return;
        }
        if (isCorrect(ans)) {
          writeMarker(JSON.stringify({ done: true, ts: Date.now(), platform: platform, id: DATA.id }));
          if (resultEl) { resultEl.className = "result ok"; resultEl.textContent = "정답이에요! (테스트 적립 완료)"; }
          showDone();
        } else {
          showWrongMessage(ans);
        }
      });
    }
    if (retryBtn) {
      retryBtn.addEventListener("click", function () {
        if (doneView) doneView.hidden = true;
        if (missionView) missionView.hidden = false;
        if (inputEl) { inputEl.value = ""; inputEl.disabled = !state.unlocked; }
        if (resultEl) { resultEl.className = "result"; resultEl.textContent = ""; }
        window.scrollTo(0, 0);
        if (state.unlocked) focusInput();
      });
    }

    /* ---- history / bfcache 복귀 시 상태 동기화 ---- */
    function syncUi() {
      if (guideModal && !stateRoot) guideModal.hidden = state.tutorialDone;
      setGoEnabled(state.copied);
      if (inputEl) inputEl.disabled = !state.unlocked;
      if (appModal) appModal.hidden = !state.appModalOpen;
    }
    window.addEventListener("pageshow", function (event) {
      if (!event.persisted) return;
      state.appModalOpen = false;
      if (appModal) appModal.hidden = true;
      if (appBanner) appBanner.hidden = true;
      syncUi();
    });

    /* ---------- 초기 상태 적용 ---------- */
    if (stateParam === "already") {
      showAlready();
    } else if (stateParam === "closed") {
      showClosed(false);
    } else if (stateParam === "closed_after_copy") {
      // 미션 화면 유지: 복사 버튼 클릭 시 마감 배너/화면
    } else if (stateParam === "quota" || stateParam === "wrong") {
      // 미션 화면 유지: 제출 시 해당 응답
    } else if (readMarker()) {
      // 정상 주소 재진입인데 이미 완료 기록이 있음 → "이미 참여" 화면
      showAlready("", "reentry");
    }
  }

  /* ---------- decoy.html : 모의 검색 결과 페이지 ---------- */
  function initDecoy() {
    var params = new URLSearchParams(location.search);
    var keyword = params.get("q") || params.get("keyword") || "";
    var platform = params.get("platform") || "";
    var missionId = params.get("mission") || "";
    // 기본은 미션 페이지와 같게 실제 intent:// 사용. ?no_intent=1 · ?real_intent=0 이면 모의 동작.
    var realIntent = params.get("no_intent") !== "1" && params.get("real_intent") !== "0";
    var intentKind = params.get("it") || intentKindFor(platform, "");

    var qEl = document.getElementById("decoy-q");
    var badgeEl = document.getElementById("decoy-mission-badge");
    var resultsEl = document.getElementById("decoy-results");
    var resultsTitle = document.getElementById("decoy-results-title");
    var bannerEl = document.getElementById("decoy-app-banner");
    var webBtn = document.getElementById("decoy-web-btn");
    var openSlot = document.getElementById("decoy-open-slot");
    var closeBtn = document.getElementById("decoy-close-btn");
    var closeHint = document.getElementById("decoy-close-hint");

    var displayQ = keyword || "(검색어 없음)";
    document.title = "모의 검색 결과 (테스트용) - " + displayQ;
    if (qEl) qEl.textContent = displayQ;
    if (badgeEl) {
      if (platform || missionId) {
        badgeEl.textContent = (platform || "mock") + (missionId ? " · #" + missionId : "");
        badgeEl.hidden = false;
      } else {
        badgeEl.hidden = true;
      }
    }

    var templates = [
      ["[모의] {q} 장소 정보", "테스트용 가짜 장소 결과입니다. 실제 업체·주소·평점과 무관합니다."],
      ["[모의] {q} 관련 상품", "테스트용 가짜 쇼핑 결과입니다. 실제 가격·판매처와 무관합니다."],
      ["[모의] {q} 주변 명소", "테스트용 가짜 주변 명소 결과입니다."],
      ["[모의] {q} 블로그 후기", "테스트용 가짜 후기 결과입니다."],
      ["[모의] {q} 지도", "테스트용 가짜 지도 결과입니다."],
      ["[모의] {q} 주변 주차장", "테스트용 가짜 주차장 결과입니다."]
    ];
    if (resultsEl) {
      templates.forEach(function (t, i) {
        var card = document.createElement("div");
        card.className = "result-card";
        card.setAttribute("role", "button");
        card.setAttribute("tabindex", "0");
        var h = document.createElement("h3");
        h.textContent = t[0].replace("{q}", displayQ);
        var url = document.createElement("div");
        url.className = "result-url";
        url.textContent = "모의 결과 " + (i + 1) + " · 외부 연결 없음";
        var p = document.createElement("p");
        p.textContent = t[1];
        card.appendChild(h);
        card.appendChild(url);
        card.appendChild(p);
        function onPick() { toast("테스트용 모의 검색 결과입니다. 실제 페이지로 이동하지 않습니다."); }
        card.addEventListener("click", onPick);
        card.addEventListener("keydown", function (ev) {
          if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); onPick(); }
        });
        resultsEl.appendChild(card);
      });
    }

    var cleanUrl = new URL(location.href);
    cleanUrl.searchParams.delete("real_intent");
    cleanUrl.searchParams.delete("no_intent");
    var intentUrl = buildIntentUrl(keyword, cleanUrl.href, intentKind);

    if (openSlot) {
      var openBtn;
      if (realIntent) {
        openBtn = document.createElement("a");
        openBtn.id = "decoy-open-btn";
        openBtn.className = "btn primary";
        openBtn.href = intentUrl;
        openBtn.setAttribute("rel", "noopener");
      } else {
        openBtn = document.createElement("button");
        openBtn.id = "decoy-open-btn";
        openBtn.type = "button";
        openBtn.className = "btn primary";
        openBtn.addEventListener("click", function () {
          showInfoModal("모의 모드", "실제 네이버 앱을 실행하지 않습니다. 기본값은 실제 intent://로 앱을 열고, ?no_intent=1 일 때만 이 모의 동작을 합니다.");
        });
      }
      openBtn.textContent = "네이버 앱에서 보기";
      openSlot.appendChild(openBtn);
    }

    if (webBtn) {
      webBtn.addEventListener("click", function () {
        if (bannerEl) bannerEl.hidden = true;
        if (resultsTitle) resultsTitle.textContent = "모의 검색 결과 (웹에서 계속)";
        toast("웹에서 계속합니다. 테스트용 모의 결과입니다.");
      });
    }

    if (closeBtn) {
      closeBtn.addEventListener("click", function () {
        try { window.close(); } catch (e) {}
        setTimeout(function () {
          if (!window.closed) {
            if (closeHint) closeHint.hidden = false;
            toast("브라우저가 자동 닫기를 막았어요. 탭을 직접 닫아 주세요.");
          }
        }, 300);
      });
    }
  }

  function boot() {
    if (document.getElementById("decoy-root")) initDecoy();
    else if (document.getElementById("mock-mission-data")) initMission();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
