/* 공통 모바일 게이트 스크립트 (모의 미션 30건 + decoy.html)
 * - 외부 요청/광고/추적/토큰 없음
 * - ?real_intent=1 일 때만 앱 실행 유도 버튼에 실제 intent:// 링크를 연결한다.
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
      skipLabel: "건너뛰기",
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
      copyVerb: "검색어",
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

  function platformConfig(platform) {
    var cfg = Object.assign({}, DEFAULT_PLATFORM);
    if (PLATFORMS[platform]) cfg = Object.assign(cfg, PLATFORMS[platform]);
    return cfg;
  }

  function isRealIntent() {
    try { return new URLSearchParams(location.search).get("real_intent") === "1"; }
    catch (e) { return false; }
  }

  function buildDecoyUrl(keyword, platform, missionId, realIntent) {
    var params = new URLSearchParams();
    params.set("q", keyword || "");
    params.set("platform", platform || "");
    params.set("mission", String(missionId == null ? "" : missionId));
    if (realIntent) params.set("real_intent", "1");
    return new URL("decoy.html?" + params.toString(), REPO_BASE).href;
  }

  function buildIntentUrl(keyword, fallbackUrl) {
    return "intent://search.naver.com/search.naver?query=" + encodeURIComponent(keyword || "") +
      "#Intent;scheme=https;package=com.nhn.android.search;S.browser_fallback_url=" +
      encodeURIComponent(fallbackUrl) + ";end";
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

  /* ---------- 미션 페이지 ---------- */
  function initMission() {
    var dataEl = document.getElementById("mock-mission-data");
    if (!dataEl) return;
    var DATA = JSON.parse(dataEl.textContent);
    var platform = DATA.platform || "";
    var cfg = platformConfig(platform);
    var realIntent = isRealIntent();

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
      appModalOpen: false
    };

    /* 문구/초기 상태 동기화 */
    if (copyBtn) copyBtn.textContent = cfg.copyVerb + " 복사하기";
    if (goBtn) goBtn.textContent = cfg.goLabel;
    if (skipBtn) skipBtn.textContent = cfg.skipLabel;
    if (inputEl) inputEl.disabled = true;
    if (goBtn) goBtn.disabled = true;

    var decoyUrl = buildDecoyUrl(DATA.keyword, platform, DATA.id, realIntent);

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
          '<p id="app-launch-desc">모바일에서는 네이버 앱으로 이어서 볼 수 있어요. 테스트 모드에서는 실제 앱을 실행하지 않습니다.</p>' +
          '<div id="app-open-slot"></div>' +
          '<div class="modal-actions">' +
            '<button id="app-cancel-btn" type="button" class="btn secondary"></button>' +
            '<button id="app-web-btn" type="button" class="btn outline"></button>' +
          '</div>' +
        '</div>';
      document.body.appendChild(appModal);

      appModal.querySelector("#app-launch-title").textContent = cfg.appTitle;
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
        openBtn.href = buildIntentUrl(DATA.keyword, decoyUrl);
        openBtn.setAttribute("rel", "noopener");
      } else {
        openBtn = document.createElement("button");
        openBtn.id = "app-open-btn";
        openBtn.type = "button";
        openBtn.className = "btn primary";
        openBtn.addEventListener("click", function () {
          closeAppModal();
          toast("모의 모드: 실제 앱을 실행하지 않습니다. (?real_intent=1 옵션으로 실제 intent 테스트)");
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
        openBtn.href = buildIntentUrl(DATA.keyword, decoyUrl);
        openBtn.setAttribute("rel", "noopener");
      } else {
        openBtn = document.createElement("button");
        openBtn.id = "app-banner-open-btn";
        openBtn.type = "button";
        openBtn.className = "btn primary";
        openBtn.addEventListener("click", function () {
          toast("모의 모드: 실제 앱을 실행하지 않습니다. (?real_intent=1 옵션으로 실제 intent 테스트)");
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
        state.copied = true;
        if (goBtn) goBtn.disabled = false;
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
      goBtn.addEventListener("click", function () {
        if (!state.copied) return;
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
        if (isCorrect(ans)) {
          if (resultEl) { resultEl.className = "result ok"; resultEl.textContent = "정답이에요! (테스트 적립 완료)"; }
          if (doneView && missionView) {
            missionView.hidden = true;
            doneView.hidden = false;
            window.scrollTo(0, 0);
          }
        } else {
          if (resultEl) { resultEl.className = "result err"; resultEl.textContent = "오답입니다. (입력: " + ans + ")"; }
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
      if (guideModal) guideModal.hidden = state.tutorialDone;
      if (goBtn) goBtn.disabled = !state.copied;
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
  }

  /* ---------- decoy.html : 모의 검색 결과 페이지 ---------- */
  function initDecoy() {
    var params = new URLSearchParams(location.search);
    var keyword = params.get("q") || "";
    var platform = params.get("platform") || "";
    var missionId = params.get("mission") || "";
    var realIntent = params.get("real_intent") === "1";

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
    var intentUrl = buildIntentUrl(keyword, cleanUrl.href);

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
          showInfoModal("모의 모드", "실제 네이버 앱을 실행하지 않습니다. 주소 뒤에 ?real_intent=1 을 붙이면 이 버튼에 실제 intent:// 링크가 연결됩니다.");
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
