/* ============================================
   Ask Me Chatbot - Frontend Logic
   - Strict Indian phone validation (10 digits, starts 6-9)
   - Courses / centers / qualifications fetched from get_options.php
   - DB row is CREATED right after the phone step, then UPDATED
     after each subsequent answer (course, center, qualification, city)
   ============================================ */

injectHTML();
injectStyles();
function injectHTML() {
    const wrapper = document.createElement("div");

    wrapper.id = "maac-chat-widget-wrapper";
    wrapper.innerHTML = `  <!-- ============================ -->
  <!--  Floating Chatbot Widget     -->
  <!-- ============================ -->

  <!-- Floating launcher button with "Ask Me" bubble -->
  <div id="chatbot-launcher" class="chatbot-launcher" aria-label="Open chatbot">
    <span class="ask-me-bubble">Ask Me</span>
    <button class="launcher-btn" id="launcher-btn" aria-label="Open chat">
      <!-- Robot SVG icon -->
      <svg xmlns="http://www.w3.org/2000/svg" width="1200" height="500" viewBox="0 0 1515 764" fill="none">
        <path d="M1323 380.85C1013.4 610.45 455 730.517 214.5 761.85C1012.5 783.45 1413.67 516.85 1514.5 380.85C1169.7 21.65 504.167 -18.8166 214.5 5.85005C807.3 80.65 1200.5 287.017 1323 380.85Z" fill="#D9D9D9"/>
        <path d="M798.766 380.56C602.765 526.188 249.255 602.342 97 622.215C602.195 635.915 856.165 466.82 920 380.56C701.715 152.732 280.381 127.065 97 142.71C472.288 190.154 721.214 321.045 798.766 380.56Z" fill="#D9D9D9"/>
        <path d="M365.805 380.771C263.637 456.594 79.365 496.244 0 506.591C263.34 513.725 395.725 425.683 429 380.771C315.216 262.15 95.59 248.786 0 256.932C195.624 281.634 325.38 349.784 365.805 380.771Z" fill="#D9D9D9"/>
        </svg>
    </button>
  </div>

  <!-- Chat window -->
  <section id="chat-window" class="chat-window" aria-hidden="true">
    <!-- Header -->
    <header class="chat-header">
      <div class="chat-header-info">
        <div class="avatar">🤖</div>
        <div>
          <div class="chat-title">MAAC Assistant</div>
          <div class="chat-status"><span class="dot"></span> Online</div>
        </div>
      </div>
      <div class="chat-actions">
        <button id="minimize-btn" class="icon-btn" aria-label="Minimize chat">—</button>
        <button id="close-btn" class="icon-btn" aria-label="Close chat">×</button>
      </div>
    </header>

    <!-- Messages -->
    <div class="chat-messages" id="chat-messages" aria-live="polite"></div>

    <!-- Input area (dynamic: text/select/tel) -->
    <form id="chat-form" class="chat-input" autocomplete="off">
      <input type="text" id="chat-input" placeholder="Type your message..." aria-label="Your message" />
      <button type="submit" id="send-btn" aria-label="Send">
        <svg viewBox="0 0 24 24" width="20" height="20"><path fill="#fff" d="M2 21l21-9L2 3v7l15 2-15 2z"/></svg>
      </button>
    </form>
  </section>`;
    document.body.appendChild(wrapper);
}

function injectStyles() {
    const style = document.createElement("style");

    style.innerHTML = `
        
            /* ============================================
            Floating Launcher Button
            ============================================ */

            #maac-chat-widget-wrapper{
            --primary: #e11d2a;       /* Red */
            --primary-dark: #b8131f;
            --primary-light: #ffe5e7;
            --white: #ffffff;
            --bg: #f5f6f8;
            --text: #1f2937;
            --muted: #6b7280;
            --bot-bubble: #ffffff;
            --user-bubble: #e11d2a;
            --shadow: 0 10px 30px rgba(0, 0, 0, 0.18);
            }
            .chatbot-launcher {
            position: fixed;
            bottom: 24px;
            right: 24px;
            z-index: 9998;
            display: flex;
            align-items: center;
            gap: 10px;
            }

            .ask-me-bubble {
            background: var(--white);
            color: var(--primary);
            padding: 8px 14px;
            border-radius: 20px;
            font-weight: 600;
            font-size: 14px;
            box-shadow: var(--shadow);
            animation: bubblePulse 2s ease-in-out infinite;
            white-space: nowrap;
            }

            @keyframes bubblePulse {
            0%, 100% { transform: translateY(0); }
            50%      { transform: translateY(-4px); }
            }

            .launcher-btn {
            width: 62px;
            height: 62px;
            border-radius: 50%;
            background: linear-gradient(135deg, var(--primary), var(--primary-dark));
            border: none;
            cursor: pointer;
            box-shadow: var(--shadow);
            display: flex;
            align-items: center;
            justify-content: center;
            transition: transform 0.2s ease;
            position: relative;
            }
            .launcher-btn::after {
            content: "";
            position: absolute;
            inset: -4px;
            border-radius: 50%;
            border: 2px solid var(--primary);
            opacity: 0.4;
            animation: ring 1.8s ease-out infinite;
            }
            @keyframes ring {
            0%   { transform: scale(0.9); opacity: 0.6; }
            100% { transform: scale(1.4); opacity: 0;   }
            }
            .launcher-btn:hover { transform: scale(1.08); }

            /* Hide launcher when chat is open */
            .chatbot-launcher.hidden { display: none; }

            /* ============================================
            Chat Window
            ============================================ */
            .chat-window {
            position: fixed;
            bottom: 24px;
            right: 24px;
            width: 370px;
            height: 560px;
            max-height: calc(100vh - 40px);
            background: var(--bg);
            border-radius: 16px;
            box-shadow: var(--shadow);
            display: none;
            flex-direction: column;
            overflow: hidden;
            z-index: 9999;
            animation: slideUp 0.3s ease;
            }
            .chat-window.open { display: flex; }
            .chat-window.minimized {
            height: 60px;
            }
            .chat-window.minimized .chat-messages,
            .chat-window.minimized .chat-input { display: none; }

            @keyframes slideUp {
            from { opacity: 0; transform: translateY(20px); }
            to   { opacity: 1; transform: translateY(0); }
            }

            /* Header */
            .chat-header {
            background: linear-gradient(135deg, var(--primary), var(--primary-dark));
            color: var(--white);
            padding: 12px 16px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            flex-shrink: 0;
            }
            .chat-header-info { display: flex; align-items: center; gap: 10px; }
            .avatar {
            width: 38px; height: 38px;
            border-radius: 50%;
            background: rgba(255,255,255,0.2);
            display: flex; align-items: center; justify-content: center;
            font-size: 20px;
            }
            .chat-title { font-weight: 600; font-size: 15px; }
            .chat-status { font-size: 12px; opacity: 0.9; display: flex; align-items: center; gap: 6px; }
            .dot {
            width: 8px; height: 8px;
            background: #4ade80;
            border-radius: 50%;
            display: inline-block;
            }
            .chat-actions { display: flex; gap: 4px; }
            .icon-btn {
            background: transparent;
            border: none;
            color: var(--white);
            font-size: 20px;
            width: 30px; height: 30px;
            cursor: pointer;
            border-radius: 6px;
            transition: background 0.15s;
            }
            .icon-btn:hover { background: rgba(255,255,255,0.18); }

            /* Messages area */
            .chat-messages {
            flex: 1;
            overflow-y: auto;
            padding: 16px;
            display: flex;
            flex-direction: column;
            gap: 10px;
            background:
                linear-gradient(rgba(225,29,42,0.02), rgba(225,29,42,0.02)),
                var(--bg);
            }
            .chat-messages::-webkit-scrollbar { width: 6px; }
            .chat-messages::-webkit-scrollbar-thumb { background: #d1d5db; border-radius: 3px; }

            /* Message bubbles */
            .msg {
            max-width: 78%;
            padding: 10px 14px;
            border-radius: 14px;
            font-size: 14px;
            line-height: 1.4;
            word-wrap: break-word;
            animation: msgIn 0.25s ease;
            }
            @keyframes msgIn {
            from { opacity: 0; transform: translateY(6px); }
            to   { opacity: 1; transform: translateY(0); }
            }
            .msg.bot {
            align-self: flex-start;
            background: var(--bot-bubble);
            color: var(--text);
            border-bottom-left-radius: 4px;
            box-shadow: 0 1px 2px rgba(0,0,0,0.06);
            }
            .msg.user {
            align-self: flex-end;
            background: var(--user-bubble);
            color: var(--white);
            border-bottom-right-radius: 4px;
            }

            /* Typing indicator */
            .typing {
            display: inline-flex;
            gap: 4px;
            align-items: center;
            }
            .typing span {
            width: 7px; height: 7px;
            background: var(--muted);
            border-radius: 50%;
            animation: typing 1.2s infinite ease-in-out;
            }
            .typing span:nth-child(2) { animation-delay: 0.15s; }
            .typing span:nth-child(3) { animation-delay: 0.3s; }
            @keyframes typing {
            0%, 60%, 100% { transform: translateY(0); opacity: 0.4; }
            30%           { transform: translateY(-5px); opacity: 1; }
            }

            /* Input area */
            .chat-input {
            display: flex;
            gap: 8px;
            padding: 10px;
            background: var(--white);
            border-top: 1px solid #e5e7eb;
            flex-shrink: 0;
            }
            .chat-input input, .chat-input select {
            flex: 1;
            padding: 10px 14px;
            border: 1px solid #e5e7eb;
            border-radius: 22px;
            font-size: 14px;
            outline: none;
            transition: border-color 0.15s;
            font-family: inherit;
            }
            .chat-input input:focus, .chat-input select:focus {
            border-color: var(--primary);
            }
            #send-btn {
            background: linear-gradient(135deg, var(--primary), var(--primary-dark));
            border: none;
            width: 42px; height: 42px;
            border-radius: 50%;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            flex-shrink: 0;
            transition: transform 0.15s;
            }
            #send-btn:hover { transform: scale(1.06); }
            #send-btn:disabled { opacity: 0.5; cursor: not-allowed; }

            /* ============================================
            Mobile Responsive
            ============================================ */
            @media (max-width: 480px) {
            .chat-window {
                width: 100%;
                height: 100%;
                max-height: 100%;
                bottom: 0;
                right: 0;
                border-radius: 0;
            }
            .chatbot-launcher { bottom: 16px; right: 16px; }
            .ask-me-bubble { display: none; }
            }
    `;
    document.head.appendChild(style);
}

// DOM references
const launcher = document.getElementById('chatbot-launcher');
const launcherBtn = document.getElementById('launcher-btn');
const chatWindow = document.getElementById('chat-window');
const minimizeBtn = document.getElementById('minimize-btn');
const closeBtn = document.getElementById('close-btn');
const messagesEl = document.getElementById('chat-messages');
const chatForm = document.getElementById('chat-form');

// Conversation state — `id` is set after the phone step
const state = {
    step: 0,
    id: null,
    data: { name: '', phone: '', course: '', center: '', qualification: '', city: '' },
    started: false,
};

// Options loaded from backend (fallbacks if fetch fails)
const options = {
    courses: ['VFX', '3D Animation', '3D Printing', 'Gaming and ID',
        'Digital Content Creation', 'Film Making', 'AVGC', 'GEN AI', 'Other'],
    centers: ['Mohali', 'CHD 17', 'CHD 34'],
    qualifications: ['10th', '12th', 'Diploma', 'Graduation', 'Post Graduation', 'Other'],
};

/* ---------- Fetch dropdown options from backend ---------- */
async function loadOptions() {
    try {
        const res = await fetch('get_options.php?type=all', { cache: 'no-store' });
        const json = await res.json();
        if (json.success) {
            if (Array.isArray(json.courses) && json.courses.length) options.courses = json.courses;
            if (Array.isArray(json.centers) && json.centers.length) options.centers = json.centers;
            if (Array.isArray(json.qualifications) && json.qualifications.length) options.qualifications = json.qualifications;
        }
    } catch (err) {
        console.warn('Using fallback options:', err);
    }
}
loadOptions();

/* ---------- Window controls ---------- */
launcherBtn.addEventListener('click', openChat);
closeBtn.addEventListener('click', closeChat);
minimizeBtn.addEventListener('click', () => chatWindow.classList.toggle('minimized'));

function openChat() {
    chatWindow.classList.add('open');
    chatWindow.classList.remove('minimized');
    launcher.classList.add('hidden');
    if (!state.started) {
        state.started = true;
        startConversation();
    }
}
function closeChat() {
    chatWindow.classList.remove('open');
    launcher.classList.remove('hidden');
}

/* ---------- Message helpers ---------- */
function addMessage(text, sender = 'bot') {
    const div = document.createElement('div');
    div.className = `msg ${sender}`;
    div.textContent = text;
    messagesEl.appendChild(div);
    scrollToBottom();
}
function showTyping() {
    const div = document.createElement('div');
    div.className = 'msg bot typing-msg';
    div.innerHTML = '<span class="typing"><span></span><span></span><span></span></span>';
    messagesEl.appendChild(div);
    scrollToBottom();
    return div;
}
function scrollToBottom() { messagesEl.scrollTop = messagesEl.scrollHeight; }

function botSay(text, delay = 900) {
    return new Promise(resolve => {
        const typing = showTyping();
        setTimeout(() => { typing.remove(); addMessage(text, 'bot'); resolve(); }, delay);
    });
}

/* ---------- Conversation flow ---------- */
async function startConversation() {
    await botSay('Hello 👋 Welcome to MAAC Chandigarh.');
    await botSay('May I know your name?', 700);
    state.step = 1;
    setInputMode('text', 'Enter your name');
}

function setInputMode(mode, placeholder = '', selectOptions = []) {
    const old = chatForm.querySelector('input, select');
    if (old) old.remove();

    let el;
    if (mode === 'select') {
        el = document.createElement('select');
        el.id = 'chat-input';
        el.innerHTML = `<option value="">-- ${placeholder || 'Select'} --</option>` +
            selectOptions.map(c => `<option value="${c}">${c}</option>`).join('');
    } else {
        el = document.createElement('input');
        el.id = 'chat-input';
        el.type = mode === 'tel' ? 'tel' : 'text';
        el.placeholder = placeholder;
        if (mode === 'tel') {
            el.inputMode = 'numeric';
            el.maxLength = 10;
            el.pattern = '[6-9][0-9]{9}';
        }
    }
    chatForm.insertBefore(el, chatForm.firstChild);
    el.focus();
}

/* ---------- Phone validation (Indian mobile) ---------- */
function validatePhone(raw) {
    const digits = (raw || '').replace(/\D/g, '').replace(/^(?:0|91)/, '');
    if (!/^[6-9]\d{9}$/.test(digits)) {
        return { ok: false, message: 'Please enter a valid 10-digit mobile number starting with 6, 7, 8 or 9.' };
    }
    return { ok: true, value: digits };
}

/* ---------- Backend helpers ---------- */
async function apiPost(payload) {
    const res = await fetch('save_inquiry.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
    });
    return res.json();
}

// Create inquiry row after phone is entered
async function createInquiry() {
    try {
        const json = await apiPost({
            action: 'create',
            name: state.data.name,
            phone: state.data.phone,
        });
        if (json.success && json.id) {
            state.id = json.id;
            return true;
        }
        await botSay('Sorry, could not save your details: ' + (json.message || 'unknown error'));
        return false;
    } catch (err) {
        console.error(err);
        await botSay('Network error while saving your details.');
        return false;
    }
}

// Update inquiry row with a single field (course/center/qualification/city)
async function updateInquiry(patch) {
    if (!state.id) return false;
    try {
        const json = await apiPost({ action: 'update', id: state.id, ...patch });
        if (!json.success) {
            await botSay('Could not save that answer: ' + (json.message || 'unknown error'));
            return false;
        }
        return true;
    } catch (err) {
        console.error(err);
        await botSay('Network error. Please try again.');
        return false;
    }
}

/* ---------- Form submission ---------- */
chatForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const input = chatForm.querySelector('input, select');
    const value = (input.value || '').trim();
    if (!value) return;

    addMessage(value, 'user');
    input.value = '';

    switch (state.step) {
        case 1: // name
            if (value.length < 2 || !/^[a-zA-Z\s.'-]{2,100}$/.test(value)) {
                await botSay('Please enter a valid name (letters only).');
                return;
            }
            state.data.name = value;
            await botSay(`Nice to meet you, ${value}!`, 700);
            await botSay('Please enter your 10-digit mobile number.', 700);
            state.step = 2;
            setInputMode('tel', '10-digit mobile number');
            break;

        case 2: { // phone — CREATE the DB row here
            const v = validatePhone(value);
            if (!v.ok) { await botSay(v.message); return; }
            state.data.phone = v.value;

            const created = await createInquiry();
            if (!created) return; // stay on this step

            await botSay('Which course are you interested in?', 700);
            state.step = 3;
            setInputMode('select', 'Select Course', options.courses);
            break;
        }

        case 3: // course — UPDATE row
            if (!options.courses.includes(value)) {
                await botSay('Please select a course from the list.');
                return;
            }
            state.data.course = value;
            await updateInquiry({ course: value });
            await botSay('Please choose your preferred center.', 700);
            state.step = 4;
            setInputMode('select', 'Select Center', options.centers);
            break;

        case 4: // center — UPDATE row
            if (!options.centers.includes(value)) {
                await botSay('Please select a center from the list.');
                return;
            }
            state.data.center = value;
            await updateInquiry({ center: value });
            await botSay('What is your latest academic qualification?', 700);
            state.step = 5;
            setInputMode('select', 'Select Qualification', options.qualifications);
            break;

        case 5: // qualification — UPDATE row
            if (!options.qualifications.includes(value)) {
                await botSay('Please select a qualification from the list.');
                return;
            }
            state.data.qualification = value;
            await updateInquiry({ qualification: value });
            await botSay('Which city are you from?', 700);
            state.step = 6;
            setInputMode('text', 'Your city');
            break;

        case 6: // city — final UPDATE
            if (value.length < 2) {
                await botSay('Please enter a valid city name.');
                return;
            }
            state.data.city = value;
            const ok = await updateInquiry({ city: value });
            state.step = 7;
            await finishConversation(ok);
            break;
    }
});

async function finishConversation(ok) {
    if (ok) {
        await botSay('Thank you. Our admission counselor will contact you shortly. ✅');
    } else {
        await botSay('Your details were saved partially. Our team will still reach out to you.');
    }
    const input = chatForm.querySelector('input, select');
    if (input) { input.disabled = true; input.placeholder = 'Conversation ended'; }
    const sendBtn = document.getElementById('send-btn');
    if (sendBtn) sendBtn.disabled = true;
}
