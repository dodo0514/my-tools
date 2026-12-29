/**
 * my-tools 공통 유틸리티 (assets/common.js)
 * - 토스트 알림 (showToast)
 * - 클립보드 복사 + 자동 토스트 (copyText)
 * - localStorage 안전 저장/조회/삭제 헬퍼 (storage)
 * - 숫자/금액 포맷 헬퍼 (formatNumber, formatWon, formatCompactWon)
 * - 슬라이더 진행률 트랙 스타일 헬퍼 (paintRange)
 */
(function (global) {
  'use strict';

  const STORAGE_PREFIX = 'mytools:';

  /* ------------------------------------------------------------------------
   * 1. 토스트 알림 (Toast Notification)
   * ------------------------------------------------------------------------ */
  function getToastContainer() {
    let container = document.getElementById('mytools-toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'mytools-toast-container';
      container.className = 'toast-container';
      container.setAttribute('aria-live', 'polite');
      container.setAttribute('aria-atomic', 'true');
      document.body.appendChild(container);
    }
    return container;
  }

  function showToast(message, type, duration) {
    const toastType = type || 'info';
    const ms = typeof duration === 'number' ? duration : 2300;
    const container = getToastContainer();

    while (container.children.length >= 2) {
      container.removeChild(container.firstChild);
    }

    const toast = document.createElement('div');
    toast.className = 'toast toast-' + toastType;
    toast.setAttribute('role', 'status');
    toast.textContent = message;
    container.appendChild(toast);

    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        toast.classList.add('show');
      });
    });

    setTimeout(function () {
      toast.classList.remove('show');
      setTimeout(function () {
        if (toast.parentNode) {
          toast.parentNode.removeChild(toast);
        }
      }, 220);
    }, ms);
  }

  /* ------------------------------------------------------------------------
   * 2. 클립보드 복사 (Clipboard Copy + Toast)
   * ------------------------------------------------------------------------ */
  function fallbackCopy(text) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    textarea.setSelectionRange(0, text.length);

    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (e) {
      ok = false;
    }
    document.body.removeChild(textarea);
    return ok;
  }

  async function copyText(text, successMessage) {
    const okMsg = successMessage || '클립보드에 복사되었습니다.';
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        showToast(okMsg, 'success');
        return true;
      }
      if (fallbackCopy(text)) {
        showToast(okMsg, 'success');
        return true;
      }
      throw new Error('copy failed');
    } catch (err) {
      if (fallbackCopy(text)) {
        showToast(okMsg, 'success');
        return true;
      }
      showToast('복사에 실패했습니다. 브라우저 권한을 확인해 주세요.', 'error');
      return false;
    }
  }

  /* ------------------------------------------------------------------------
   * 3. localStorage 안전 저장 헬퍼
   * ------------------------------------------------------------------------ */
  const storage = {
    save: function (key, value) {
      try {
        localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
        return true;
      } catch (e) {
        return false;
      }
    },

    load: function (key, fallback) {
      const defaultVal = typeof fallback === 'undefined' ? null : fallback;
      try {
        const raw = localStorage.getItem(STORAGE_PREFIX + key);
        if (raw === null) return defaultVal;
        return JSON.parse(raw);
      } catch (e) {
        return defaultVal;
      }
    },

    remove: function (key) {
      try {
        localStorage.removeItem(STORAGE_PREFIX + key);
        return true;
      } catch (e) {
        return false;
      }
    }
  };

  /* ------------------------------------------------------------------------
   * 4. 숫자/원화 포맷 & 슬라이더 페인트 유틸리티
   * ------------------------------------------------------------------------ */
  function formatNumber(value, maxDigits) {
    const num = Number(value);
    if (!Number.isFinite(num)) return '0';
    return num.toLocaleString('ko-KR', {
      maximumFractionDigits: typeof maxDigits === 'number' ? maxDigits : 0
    });
  }

  function formatWon(value) {
    return formatNumber(Math.round(Number(value) || 0), 0) + '원';
  }

  /**
   * 차트 라벨용 간결한 만원 단위 포맷 (예: 452000 -> "45.2만원", 8500 -> "8,500원")
   */
  function formatCompactWon(value) {
    const abs = Math.abs(Math.round(Number(value) || 0));
    const sign = value < 0 ? '-' : '';
    if (abs >= 100000000) {
      return sign + (abs / 100000000).toFixed(1).replace(/\.0$/, '') + '억원';
    }
    if (abs >= 10000) {
      const man = abs / 10000;
      const str = man >= 100 ? Math.round(man).toLocaleString('ko-KR') : man.toFixed(1).replace(/\.0$/, '');
      return sign + str + '만원';
    }
    return sign + abs.toLocaleString('ko-KR') + '원';
  }

  /**
   * input[type="range"] 트랙에 진행 색상을 입힙니다.
   */
  function paintRange(el) {
    if (!el) return;
    const min = parseFloat(el.min) || 0;
    const max = parseFloat(el.max) || 100;
    const val = parseFloat(el.value) || 0;
    const clamped = Math.min(max, Math.max(min, val));
    const pct = max > min ? ((clamped - min) / (max - min)) * 100 : 0;
    el.style.background =
      'linear-gradient(to right, #111214 0%, #111214 ' +
      pct.toFixed(1) +
      '%, #d9d6ce ' +
      pct.toFixed(1) +
      '%, #d9d6ce 100%)';
  }

  global.MyTools = {
    showToast: showToast,
    copyText: copyText,
    storage: storage,
    formatNumber: formatNumber,
    formatWon: formatWon,
    formatCompactWon: formatCompactWon,
    paintRange: paintRange
  };
})(window);
