const API_BASE = 'https://prstuvw.xyz';
const EMAIL_STORAGE_KEY = 'dv_user_email';

function formatUsd(val) {
  if (val == null) return '$0';
  return '$' + Math.round(val).toLocaleString();
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

document.addEventListener('DOMContentLoaded', () => {
  const domainInput = document.getElementById('domainInput');
  const evaluateBtn = document.getElementById('evaluateBtn');
  const loader = document.getElementById('loader');
  const errorBox = document.getElementById('errorBox');
  const resultBox = document.getElementById('resultBox');

  const resDomain = document.getElementById('resDomain');
  const resConfidence = document.getElementById('resConfidence');
  const resPrice = document.getElementById('resPrice');
  const resRange = document.getElementById('resRange');
  const resLiquidation = document.getElementById('resLiquidation');
  const resBin = document.getElementById('resBin');
  const resLease = document.getElementById('resLease');
  const resTrademark = document.getElementById('resTrademark');
  const fullReportBtn = document.getElementById('fullReportBtn');

  const emailGateCard = document.getElementById('emailGateCard');
  const emailCaptureForm = document.getElementById('emailCaptureForm');
  const leadEmailInput = document.getElementById('leadEmailInput');
  const leadSubmitBtn = document.getElementById('leadSubmitBtn');
  const emailError = document.getElementById('emailError');
  const skipEmailBtn = document.getElementById('skipEmailBtn');
  const proMetricsWrap = document.getElementById('proMetricsWrap');

  const syncedBar = document.getElementById('syncedBar');
  const syncedEmailDisplay = document.getElementById('syncedEmailDisplay');
  const changeEmailBtn = document.getElementById('changeEmailBtn');
  const emailReportBtn = document.getElementById('emailReportBtn');

  let sessionSkipped = false;
  let forceShowEmailEdit = false;
  let currentValuation = null;

  function getSavedEmail() {
    try {
      return localStorage.getItem(EMAIL_STORAGE_KEY) || '';
    } catch {
      return '';
    }
  }

  function saveEmailLocally(email) {
    try {
      localStorage.setItem(EMAIL_STORAGE_KEY, email);
    } catch {
      // ignore storage quota errors
    }
  }

  function syncAccessUi() {
    const saved = getSavedEmail();
    if (saved && !forceShowEmailEdit) {
      emailGateCard.classList.add('hidden');
      proMetricsWrap.classList.remove('locked-preview');
      syncedEmailDisplay.textContent = saved;
      syncedBar.classList.remove('hidden');
      emailReportBtn.disabled = false;
      emailReportBtn.textContent = '📩 Email Report';
    } else if (sessionSkipped && !forceShowEmailEdit) {
      emailGateCard.classList.add('hidden');
      proMetricsWrap.classList.remove('locked-preview');
      syncedBar.classList.add('hidden');
    } else {
      if (saved) leadEmailInput.value = saved;
      emailGateCard.classList.remove('hidden');
      if (!sessionSkipped && !saved) {
        proMetricsWrap.classList.add('locked-preview');
      } else {
        proMetricsWrap.classList.remove('locked-preview');
      }
      syncedBar.classList.add('hidden');
    }
  }

  async function submitLeadToBackend(email, sendReport, source = 'chrome-extension') {
    const r = currentValuation;
    const payload = {
      email,
      source,
      sendReport,
      domain: r?.domain || domainInput.value.trim().toLowerCase() || null,
      valuationMidUsd: r?.midUsd ?? null,
      lowUsd: r?.lowUsd ?? null,
      highUsd: r?.highUsd ?? null,
      floorUsd: r ? (r.channelPricing?.liquidationFloor || Math.round(r.midUsd * 0.25)) : null,
      binUsd: r ? (r.channelPricing?.recommendedBinPrice || r.midUsd) : null,
      leaseMonthlyUsd: r ? (r.channelPricing?.leaseToOwn?.months24?.monthlyUsd || Math.round((r.midUsd * 1.15) / 24)) : null,
      udrpRating: r?.trademark?.udrpRating || null,
    };

    const res = await fetch(`${API_BASE}/api/extension/lead`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || 'Could not save email right now.');
    }
    return data;
  }

  // Handle initial / update email submit
  emailCaptureForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const clean = leadEmailInput.value.trim().toLowerCase();
    emailError.classList.add('hidden');

    if (!isValidEmail(clean)) {
      emailError.textContent = 'Please enter a valid email address.';
      emailError.classList.remove('hidden');
      return;
    }

    leadSubmitBtn.disabled = true;
    leadSubmitBtn.textContent = 'Saving…';

    try {
      await submitLeadToBackend(clean, true, 'chrome-extension');
      saveEmailLocally(clean);
      forceShowEmailEdit = false;
      syncAccessUi();
      emailReportBtn.textContent = '✓ Report Sent!';
      emailReportBtn.disabled = true;
    } catch (err) {
      emailError.textContent = err.message || 'Unable to sync email. Check connection.';
      emailError.classList.remove('hidden');
    } finally {
      leadSubmitBtn.disabled = false;
      leadSubmitBtn.textContent = 'Unlock →';
    }
  });

  // Respectful Skip for one-time guest preview
  skipEmailBtn.addEventListener('click', () => {
    sessionSkipped = true;
    forceShowEmailEdit = false;
    syncAccessUi();
  });

  // Switch email for returning synced user
  changeEmailBtn.addEventListener('click', () => {
    forceShowEmailEdit = true;
    syncAccessUi();
    leadEmailInput.focus();
  });

  // 1-click "Email Report" for returning synced user
  emailReportBtn.addEventListener('click', async () => {
    const saved = getSavedEmail();
    if (!saved) {
      forceShowEmailEdit = true;
      syncAccessUi();
      return;
    }
    emailReportBtn.disabled = true;
    emailReportBtn.textContent = 'Sending…';
    try {
      await submitLeadToBackend(saved, true, 'chrome-extension');
      emailReportBtn.textContent = '✓ Sent to Inbox!';
    } catch {
      emailReportBtn.disabled = false;
      emailReportBtn.textContent = 'Retry Send';
    }
  });

  // Auto-detect domain from current active tab
  if (typeof chrome !== 'undefined' && chrome.tabs && chrome.tabs.query) {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs && tabs[0] && tabs[0].url) {
        try {
          const url = new URL(tabs[0].url);
          if (url.protocol.startsWith('http')) {
            const host = url.hostname.replace(/^www\./, '');
            domainInput.value = host;
            runAppraisal(host);
          }
        } catch {
          // ignore
        }
      }
    });
  }

  evaluateBtn.addEventListener('click', () => {
    const d = domainInput.value.trim().toLowerCase();
    if (d) runAppraisal(d);
  });

  domainInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const d = domainInput.value.trim().toLowerCase();
      if (d) runAppraisal(d);
    }
  });

  async function fetchValuationResult(domain) {
    // Primary fast endpoint with full UDRP scan & zero 5/day limit
    try {
      const res = await fetch(`${API_BASE}/api/valuate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ domain }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data && data.result) return data.result;
      }
    } catch {
      // fall through to /api/bulk fallback
    }

    const bulkRes = await fetch(`${API_BASE}/api/bulk`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ domains: [domain] }),
    });
    const bulkData = await bulkRes.json();
    if (!bulkRes.ok) {
      throw new Error(bulkData.error || 'Evaluation failed');
    }
    const item = bulkData.results && bulkData.results[0];
    if (!item || item.error || !item.result) {
      throw new Error(item?.error || 'Unable to appraise domain');
    }
    return item.result;
  }

  async function runAppraisal(domain) {
    errorBox.classList.add('hidden');
    resultBox.classList.add('hidden');
    loader.classList.remove('hidden');

    try {
      const r = await fetchValuationResult(domain);
      currentValuation = r;
      loader.classList.add('hidden');

      resDomain.textContent = r.domain;
      resConfidence.textContent = `${r.confidenceScore || 75}% CONFIDENCE`;
      resPrice.textContent = formatUsd(r.midUsd);
      resRange.textContent = `Range: ${formatUsd(r.lowUsd)} – ${formatUsd(r.highUsd)}`;

      resLiquidation.textContent = formatUsd(r.channelPricing?.liquidationFloor || Math.round(r.midUsd * 0.25));
      resBin.textContent = formatUsd(r.channelPricing?.recommendedBinPrice || r.midUsd);
      resLease.textContent = `${formatUsd(r.channelPricing?.leaseToOwn?.months24?.monthlyUsd || Math.round((r.midUsd * 1.15) / 24))}/mo`;

      const udrpRating = r.trademark?.udrpRating || 'Minimal Risk';
      resTrademark.textContent = udrpRating;
      if (r.trademark?.riskLevel === 'severe' || r.trademark?.riskLevel === 'elevated') {
        resTrademark.style.color = '#f87171';
      } else {
        resTrademark.style.color = '#6ee7b7';
      }

      fullReportBtn.href = `${API_BASE}/valuation/${encodeURIComponent(r.domain)}`;
      syncAccessUi();
      resultBox.classList.remove('hidden');

      // Quietly update telemetry for already-synced leads without sending extra emails
      const savedEmail = getSavedEmail();
      if (savedEmail) {
        submitLeadToBackend(savedEmail, false, 'extension-lookup').catch(() => {});
      }
    } catch (err) {
      loader.classList.add('hidden');
      errorBox.textContent = err.message || 'Connection error. Check network or server status.';
      errorBox.classList.remove('hidden');
    }
  }
});
