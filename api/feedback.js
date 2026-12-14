const fs = require('fs');
const path = require('path');

function readApprovedFromFile() {
  try {
    const filePath = path.join(process.cwd(), 'data', 'approved-reviews.json');
    const raw = fs.readFileSync(filePath, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

module.exports = async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  if (req.method === 'GET') {
    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;

    if (supabaseUrl && supabaseKey) {
      try {
        const r = await fetch(
          `${supabaseUrl.replace(/\/$/, '')}/rest/v1/portfolio_feedback?approved=eq.true&order=created_at.desc`,
          {
            headers: {
              apikey: supabaseKey,
              Authorization: `Bearer ${supabaseKey}`,
            },
          }
        );
        if (r.ok) {
          const rows = await r.json();
          return res.status(200).json({ reviews: Array.isArray(rows) ? rows : [] });
        }
      } catch (err) {
        console.error('Supabase GET feedback error:', err);
      }
    }

    return res.status(200).json({ reviews: readApprovedFromFile() });
  }

  if (req.method === 'POST') {
    let body = req.body;
    if (typeof body === 'string') {
      try {
        body = JSON.parse(body);
      } catch {
        return res.status(400).json({ error: 'Invalid JSON payload.' });
      }
    }

    const name = String(body?.name || '').trim().slice(0, 100);
    const role = String(body?.role || '').trim().slice(0, 120);
    const comment = String(body?.comment || '').trim().slice(0, 1000);
    const ratingNum = Number(body?.rating);
    const rating = Number.isInteger(ratingNum) && ratingNum >= 1 && ratingNum <= 5 ? ratingNum : 5;

    if (!name || !comment) {
      return res.status(400).json({ error: 'Name and comment are required.' });
    }

    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (supabaseUrl && supabaseKey) {
      try {
        const dbRes = await fetch(`${supabaseUrl.replace(/\/$/, '')}/rest/v1/portfolio_feedback`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            apikey: supabaseKey,
            Authorization: `Bearer ${supabaseKey}`,
            Prefer: 'return=minimal',
          },
          body: JSON.stringify({
            name,
            role,
            rating,
            comment,
            approved: false,
          }),
        });
        if (dbRes.ok) {
          return res.status(201).json({
            ok: true,
            message: 'Thank you! Your feedback has been submitted and will appear once approved.',
          });
        }
      } catch (err) {
        console.error('Supabase POST feedback error:', err);
      }
    }

    // Fallback backend delivery via FormSubmit so submissions reach Shijnas for approval
    try {
      const mailRes = await fetch('https://formsubmit.co/ajax/yshijnas@gmail.com', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Referer: 'https://shijnas.vercel.app/',
        },
        body: JSON.stringify({
          _subject: `Portfolio Feedback (Pending Approval) from ${name}`,
          name,
          role: role || 'Not specified',
          rating: `${rating} / 5`,
          comment,
          status: 'Pending approval before public display',
        }),
      });

      if (mailRes.ok) {
        return res.status(201).json({
          ok: true,
          message: 'Thank you! Your feedback has been submitted and will appear once approved.',
        });
      }
      return res.status(502).json({ error: 'Unable to deliver feedback right now. Please try again later.' });
    } catch (err) {
      console.error('Feedback delivery error:', err);
      return res.status(502).json({ error: 'Unable to deliver feedback right now. Please try again later.' });
    }
  }

  res.setHeader('Allow', 'GET, POST');
  return res.status(405).json({ error: 'Method not allowed.' });
};
