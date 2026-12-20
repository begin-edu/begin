// tracking.js — include after your Supabase client is created (named `supabase` here)
// Change this to your cookie-consent storage key
const CONSENT_KEY = 'begin_cookie_consent';   // value 'accepted' is set by your cookie banner in shared.js

function getSessionId() {
  let id = sessionStorage.getItem('begin_sid');
  if (!id) {
    id = crypto.randomUUID();
    sessionStorage.setItem('begin_sid', id);
  }
  return id;
}

function hasConsent() {
  try { return localStorage.getItem(CONSENT_KEY) === 'accepted'; }
  catch { return false; }
}

// Usage: track('apply_click', { opportunity_id: opp.id })
function track(eventType, { opportunity_id = null, metadata = {} } = {}) {
  if (!hasConsent()) return;                 // no tracking before consent
  supabase.from('events')
    .insert({
      session_id: getSessionId(),
      event_type: eventType,
      opportunity_id: opportunity_id ? String(opportunity_id) : null,
      metadata
    })
    .then(({ error }) => { if (error) console.warn('track failed', error.message); });
}

// ===== Examples =====
// Opportunity page:   track('opportunity_view', { opportunity_id: opp.id });
// Apply button:       track('apply_click',      { opportunity_id: opp.id });
// Save button:        track('save',             { opportunity_id: opp.id });
// Field filter:       track('filter',           { metadata: { field: fieldName } });
// Advisor question:   track('advisor_question', { metadata: { question: q.slice(0, 300) } });
// Any page load:      track('page_view',        { metadata: { path: location.pathname } });