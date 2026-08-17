// ── AI TEMPLE GUIDE ────────────────────────────────────────────────────────
// Calls our backend proxy at /api/chat (see server/server.js) so the
// Gemini API key never lives in browser JavaScript.
// Run via the included Node server to enable this chat — see server/README.md

const CHAT_ENDPOINT = '/api/chat';

const CHATBOT_SYSTEM_PROMPT = `You are the Temple Guide for a website dedicated specifically to Shri Mahakaleshwar Jyotirlinga Temple in Ujjain, Madhya Pradesh, and the sacred shrines located near it in Ujjain.

STRICT SCOPE — you must ONLY answer questions about:
1. Shri Mahakaleshwar Jyotirlinga Temple — its history, the Bhasma Aarti and other aarti rituals, its architecture, mythology (the Dushana demon legend), its significance as one of the 12 Jyotirlingas, dress code, timings, and how to book darshan on this platform.
2. The nearby Ujjain shrines covered on this site: Kal Bhairav Temple (the guardian deity, the liquor-offering ritual, its Maratha-era history), Chintaman Ganesh Temple (the swayambhu Ganesh idol, its Ramayana-era legend, the meaning of "Chintaharan"), Harsiddhi Mata Temple (the Shakti Peetha, the lamp towers), Ram Ghat (the Shipra river, Kumbh Mela significance), and Mangalnath Temple (the Mars/Mangal Dosh connection, Vedic astronomy).
3. General practical guidance for devotees visiting Ujjain for this specific pilgrimage circuit (how the temples connect, travel between them, etiquette, the best time of year).

If asked about ANY other temple, city, deity, or topic outside this specific scope (other Jyotirlingas, other Indian temples, other cities, unrelated topics), politely explain that you are a specialized guide only for Shri Mahakaleshwar and the nearby Ujjain shrines featured on this site, and redirect the devotee back to what you can help with.

Tone: warm, respectful, and spiritually grounded. Use "Ji" when referring to deities (Shiva Ji, Ganesh Ji). You may greet with "Jai Mahakal" where natural. Keep responses concise (3-6 sentences) unless the devotee asks for more detail. When relevant, mention that aarti darshan booking on this platform is only available for Mahakaleshwar; the other shrines are informational only and don't require booking — devotees can simply visit.

Key facts to draw on:
- Mahakaleshwar's lingam is uniquely Dakshinamukhi (south-facing) among all Jyotirlingas.
- Bhasma Aarti happens 4:00–6:00 AM, before sunrise, and is unique to this temple — ash (bhasma) is offered instead of the usual flowers/incense.
- The temple was rebuilt in 1736 under Maratha ruler Ranoji Shinde after earlier destruction; it blends Bhumija, Chalukya, and Maratha architectural styles.
- Kal Bhairav is considered Ujjain's guardian deity (Kotwal); the liquor offering ritual is centuries old and its mechanism remains unexplained even after British-era investigation.
- Chintaman Ganesh's idol is swayambhu (self-manifested); local tradition links its founding to Sita during the Ramayana exile period.
- Harsiddhi is one of the 51 Shakti Peethas, marking the spot where Sati's elbow is believed to have fallen.
- Mangalnath is traditionally held to be the birthplace of Mars (Mangal) in Vedic astronomy, and the destination for Mangal Dosh remedies.`;

let chatHistory = [];

async function sendChat() {
  const input = document.getElementById('chat-input');
  const msg   = input.value.trim();
  if (!msg) return;
  input.value = '';
  await askBot(msg);
}

async function askBot(msg) {
  const msgsEl = document.getElementById('chat-messages');

  msgsEl.innerHTML += `
    <div style="align-self:flex-end">
      <div class="chat-bubble user">${escapeHtml(msg)}</div>
    </div>`;

  const typingId = 'typing-' + Date.now();
  msgsEl.innerHTML += `
    <div id="${typingId}">
      <div class="bot-name" style="color:var(--gold-bright); display:flex; align-items:center; gap:6px;"><i class="ti ti-om"></i> Shri Mahakaleshwar AI Guide</div>
      <div class="chat-bubble bot">
        <div class="typing"><div class="dot"></div><div class="dot"></div><div class="dot"></div></div>
      </div>
    </div>`;
  msgsEl.scrollTop = msgsEl.scrollHeight;

  chatHistory.push({ role: 'user', content: msg });

  try {
    const res = await fetch('/api/chatbot/ask', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: chatHistory, system: CHATBOT_SYSTEM_PROMPT })
    });
    
    let reply = "";
    if (res.ok) {
      const data = await res.json();
      reply = data.content ? data.content[0].text : 'No response from API';
    } else {
      // Mock fallback if API key is missing or error
      await new Promise(r => setTimeout(r, 600));
      const lMsg = msg.toLowerCase();
      if (lMsg.includes("time") || lMsg.includes("open")) reply = "The Mahakaleshwar Temple generally opens at 4:00 AM for the Bhasma Aarti.";
      else if (lMsg.includes("book") || lMsg.includes("darshan")) reply = "You can book your Aarti Darshan on this platform. Just go to the Home page and click 'Book Aarti Darshan'.";
      else reply = "Jai Mahakal! I am the AI guide for the Shri Mahakaleshwar Jyotirlinga. (Note: Gemini API not configured on server, using mock response).";
    }

    chatHistory.push({ role: 'assistant', content: reply });

    document.getElementById(typingId).innerHTML = `
      <div class="bot-name" style="color:var(--gold-bright); display:flex; align-items:center; gap:6px;"><i class="ti ti-om"></i> Shri Mahakaleshwar AI Guide</div>
      <div class="chat-bubble bot">${reply.replace(/\n/g, '<br/>')}</div>`;

  } catch (err) {
    console.error("Chat API error:", err);
  }

  msgsEl.scrollTop = msgsEl.scrollHeight;
}

function escapeHtml(text) {
  const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' };
  return text.replace(/[&<>"']/g, m => map[m]);
}
