const crypto = require('crypto');

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const ADMIN_PIN = process.env.ADMIN_PIN || '0419';

function json(res, status, data) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, x-admin-pin');
  res.end(JSON.stringify(data));
}

async function sbFetch(path, options = {}) {
  const url = `${SUPABASE_URL}/rest/v1/${path}`;
  const headers = {
    apikey: SUPABASE_KEY,
    Authorization: `Bearer ${SUPABASE_KEY}`,
    'Content-Type': 'application/json',
    Prefer: options.prefer || 'return=representation',
    ...(options.headers || {})
  };
  const r = await fetch(url, {
    method: options.method || 'GET',
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined
  });
  const text = await r.text();
  let parsed = null;
  try {
    parsed = text ? JSON.parse(text) : null;
  } catch {
    parsed = text;
  }
  if (!r.ok) {
    throw new Error(`Supabase ${r.status}: ${typeof parsed === 'string' ? parsed : JSON.stringify(parsed)}`);
  }
  return parsed;
}

async function translateToKorean(text, lang) {
  if (!text || lang === 'ko') return text;
  try {
    const sl = lang === 'ja' ? 'ja' : lang === 'en' ? 'en' : 'auto';
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sl}&tl=ko&dt=t&q=${encodeURIComponent(text)}`;
    const r = await fetch(url);
    if (!r.ok) return null;
    const data = await r.json();
    if (Array.isArray(data) && Array.isArray(data[0])) {
      return data[0].map((seg) => seg[0]).join('');
    }
  } catch {
    // fallback silently
  }
  return null;
}

function buildAutoDiagnosis(category, lang, channel) {
  const isJa = lang === 'ja';
  const isEn = lang === 'en';
  const map = {
    defect: {
      status: 'auto_checking',
      ko: '불량/파손 접수 완료 · 사진 1장을 카카오톡 채널로 보내주시면 확인 후 즉시 무상 교환 또는 전액 환불로 도와드려요.',
      en: 'Defect/Damage received · Please send 1 photo via KakaoTalk channel for an immediate free replacement or full refund.',
      ja: '不良・破損を受付しました。お写真を1枚カカオトークでお送りいただければ、確認後すぐ無償交換または全額返金いたします。'
    },
    exchange: {
      status: 'auto_checking',
      ko: '교환 접수 완료 · 미착용/택 유지 상태라면 왕복 수거·재발송이 자동 안내됩니다. 희망 사이즈/컬러를 선택해 주세요.',
      en: 'Exchange received · Unworn items with tags qualify for automatic pickup & reshipment. Choose your preferred size/color.',
      ja: '交換を受付しました。未着用・タグ付きの場合は回収および再発送をご案内いたします。'
    },
    return: {
      status: 'auto_checking',
      ko: '반품/환불 접수 완료 · 구매 채널(' + channel + ') 기준 수거 접수 또는 즉시 환불 절차가 자동 시작됩니다.',
      en: 'Return/Refund received · Return pickup or refund processing for ' + channel + ' has started automatically.',
      ja: '返品・返金を受付しました。ご購入チャネル（' + channel + '）基準で手続きを開始しました。'
    },
    shipping: {
      status: 'auto_checking',
      ko: '배송 조회 안내 · 평일 오후 2시 이전 주문은 당일 출고되며, 아래 버튼으로 바로 출고/송장 안내를 받으실 수 있어요.',
      en: 'Shipping check · Orders before 2 PM KST ship same business day. Use the buttons below for live tracking.',
      ja: '配送確認 · 平日14時までのご注文は当日発送となります。下のボタンから配送状況をご確認ください。'
    },
    size: {
      status: 'auto_checking',
      ko: '사이즈/착용감 안내 · 코쿠 심리스는 정사이즈 기준이며, 1회 사이즈 교환을 빠르게 도와드리고 있어요.',
      en: 'Size & Fit · COCU seamless runs true to size, and we offer fast 1-time size exchange.',
      ja: 'サイズ・着用感 · COCUシームレスは通常サイズ基準で、サイズ交換も迅速に対応しております。'
    },
    other: {
      status: 'received',
      ko: '문의 접수 완료 · 내용을 자동 분류했어요. 급하신 경우 아래 카카오톡 채널로 바로 연결하실 수 있어요.',
      en: 'Inquiry received · Automatically categorized. You can also connect via KakaoTalk below.',
      ja: 'お問い合わせを受付しました。お急ぎの場合は下のカカオトークよりすぐにご連絡いただけます。'
    }
  };
  const item = map[category] || map.other;
  return {
    status: item.status,
    solution: isJa ? item.ja : isEn ? item.en : item.ko,
    solution_ko: item.ko
  };
}

function makeTicketNo() {
  const now = new Date();
  const kst = new Date(now.getTime() + 9 * 3600 * 1000);
  const ymd = kst.toISOString().slice(0, 10).replace(/-/g, '');
  const rand = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `COCU-${ymd}-${rand}`;
}

module.exports = async (req, res) => {
  if (req.method === 'OPTIONS') {
    return json(res, 200, { ok: true });
  }

  if (!SUPABASE_URL || !SUPABASE_KEY) {
    return json(res, 500, { error: 'Server database configuration missing' });
  }

  try {
    if (req.method === 'GET') {
      const url = new URL(req.url, `http://${req.headers.host}`);
      const mode = url.searchParams.get('mode');
      const token = url.searchParams.get('token');
      const ticketNo = url.searchParams.get('ticket_no');
      const contact = url.searchParams.get('contact');

      if (mode === 'admin') {
        const pin = req.headers['x-admin-pin'] || url.searchParams.get('pin');
        if (pin !== ADMIN_PIN) {
          return json(res, 401, { error: 'Invalid admin PIN' });
        }
        const rows = await sbFetch('cs_tickets?select=*&order=created_at.desc&limit=100');
        return json(res, 200, { ok: true, tickets: rows });
      }

      if (token) {
        const rows = await sbFetch(`cs_tickets?access_token=eq.${encodeURIComponent(token)}&select=*&limit=1`);
        if (!rows || rows.length === 0) return json(res, 404, { error: 'Ticket not found' });
        return json(res, 200, { ok: true, ticket: rows[0] });
      }

      if (ticketNo && contact) {
        const cleanNo = ticketNo.trim().toUpperCase();
        const rows = await sbFetch(`cs_tickets?ticket_no=eq.${encodeURIComponent(cleanNo)}&select=*&limit=1`);
        if (!rows || rows.length === 0) return json(res, 404, { error: 'Ticket not found' });
        const row = rows[0];
        const savedContact = (row.payload?.contact || '').replace(/\D/g, '');
        const inputContact = contact.replace(/\D/g, '');
        if (savedContact && inputContact && savedContact !== inputContact && (row.payload?.contact || '').trim().toLowerCase() !== contact.trim().toLowerCase()) {
          return json(res, 403, { error: 'Contact does not match' });
        }
        return json(res, 200, { ok: true, ticket: row });
      }

      return json(res, 400, { error: 'Missing query parameters' });
    }

    if (req.method === 'POST') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
      const { channel, category, lang = 'ko', customer_name, contact, order_no = '', product_info = '', message_original } = body;

      if (!channel || !category || !customer_name || !contact || !message_original) {
        return json(res, 400, { error: 'Required fields missing' });
      }

      const ticket_no = makeTicketNo();
      const access_token = crypto.randomBytes(12).toString('hex');
      const translatedKo = await translateToKorean(message_original, lang);
      const diag = buildAutoDiagnosis(category, lang, channel);

      const row = {
        ticket_no,
        access_token,
        channel,
        category,
        status: diag.status,
        payload: {
          lang,
          customer_name: customer_name.trim(),
          contact: contact.trim(),
          order_no: order_no.trim(),
          product_info: product_info.trim(),
          message_original: message_original.trim(),
          message_ko: translatedKo || message_original.trim(),
          auto_solution: diag.solution,
          auto_solution_ko: diag.solution_ko,
          selected_action: null,
          admin_note: '',
          history: [
            { at: new Date().toISOString(), status: 'received', note: '접수 등록' },
            ...(diag.status !== 'received' ? [{ at: new Date().toISOString(), status: diag.status, note: '자동 진단 완료' }] : [])
          ]
        }
      };

      const inserted = await sbFetch('cs_tickets', { method: 'POST', body: row });
      return json(res, 201, { ok: true, ticket: inserted[0] || row });
    }

    if (req.method === 'PATCH') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
      const { token, ticket_no, action, status: nextStatus, admin_note } = body;
      const pin = req.headers['x-admin-pin'];

      let query = '';
      if (token) {
        query = `cs_tickets?access_token=eq.${encodeURIComponent(token)}&select=*&limit=1`;
      } else if (ticket_no && pin === ADMIN_PIN) {
        query = `cs_tickets?ticket_no=eq.${encodeURIComponent(ticket_no)}&select=*&limit=1`;
      } else {
        return json(res, 400, { error: 'Missing token or admin authorization' });
      }

      const existing = await sbFetch(query);
      if (!existing || existing.length === 0) return json(res, 404, { error: 'Ticket not found' });
      const current = existing[0];
      const payload = { ...(current.payload || {}) };
      const history = Array.isArray(payload.history) ? [...payload.history] : [];

      let finalStatus = current.status;
      if (action) {
        payload.selected_action = action;
        if (action === 'mark_resolved') {
          finalStatus = 'resolved';
          history.push({ at: new Date().toISOString(), status: 'resolved', note: '고객 자가 해결 완료' });
        } else if (action === 'request_exchange' || action === 'request_return' || action === 'request_agent') {
          finalStatus = 'action_needed';
          const labelMap = {
            request_exchange: '고객 교환 접수 선택',
            request_return: '고객 반품/환불 선택',
            request_agent: '카카오톡 상담원 연결 요청'
          };
          history.push({ at: new Date().toISOString(), status: 'action_needed', note: labelMap[action] || action });
        }
      }

      if (pin === ADMIN_PIN) {
        if (nextStatus) {
          finalStatus = nextStatus;
          history.push({ at: new Date().toISOString(), status: nextStatus, note: '관리자 상태 변경' });
        }
        if (typeof admin_note === 'string') {
          payload.admin_note = admin_note;
        }
      }

      payload.history = history;
      const patchTarget = token
        ? `cs_tickets?access_token=eq.${encodeURIComponent(token)}`
        : `cs_tickets?ticket_no=eq.${encodeURIComponent(ticket_no)}`;
      const updated = await sbFetch(patchTarget, {
        method: 'PATCH',
        body: { status: finalStatus, payload }
      });

      return json(res, 200, { ok: true, ticket: updated[0] || { ...current, status: finalStatus, payload } });
    }

    return json(res, 405, { error: 'Method not allowed' });
  } catch (err) {
    return json(res, 500, { error: err.message || 'Internal error' });
  }
};
