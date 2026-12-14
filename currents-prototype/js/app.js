(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var W = 393, H = 852;               // iPhone 16 screen in points
  var stage = $('#stage'), phone = $('#phone'), glass = $('#glass');
  var sb = $('#springboard'), lock = $('#lock'), notif = $('#notif'), app = $('#app');
  var screensEl = $('#screens'), navbar = $('#navbar'), toastEl = $('#toast'), finger = $('#finger');

  /* ---------------- app icon (animated in the notification) ---------------- */
  var ICON = '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><defs>' +
    '<linearGradient id="IDbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fe8c6"/><stop offset="1" stop-color="#5fd9ad"/></linearGradient>' +
    '<radialGradient id="IDp" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#ffd3ea"/><stop offset=".6" stop-color="#f6a9d1"/><stop offset="1" stop-color="#e88dbd"/></radialGradient></defs>' +
    '<rect width="120" height="120" fill="url(#IDbg)"/><g class="pill"><circle cx="60" cy="60" r="38" fill="url(#IDp)"/>' +
    '<path d="M60 23v74" stroke="#d47aa9" stroke-width="2.4" stroke-linecap="round" opacity=".85"/>' +
    '<ellipse cx="46" cy="40" rx="10" ry="6" fill="#fff" opacity=".35" transform="rotate(-30 46 40)"/></g></svg>';
  function icon(id) { return ICON.replace(/ID/g, id); }
  // To use your own animation instead: put it in assets/ (gif, mp4 or webm) and swap the line below, e.g.
  // $('#notifIcon').innerHTML = '<video src="assets/icon-animation.mp4" autoplay loop muted playsinline></video>';
  $('#notifIcon').innerHTML = icon('n');
  $('#notifIcon').classList.add('icon-anim');

  /* ---------------- fake iOS home screen ---------------- */
  var G = {
    clock:  '<circle cx="12" cy="12" r="9" fill="none" stroke="#fff" stroke-width="1.6"/><path d="M12 6.5V12l3.5 2" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round"/>',
    sun:    '<circle cx="12" cy="12" r="5" fill="#ffd54a"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8" stroke="#ffd54a" stroke-width="1.6" stroke-linecap="round"/>',
    notes:  '<rect x="4" y="3.5" width="16" height="17" rx="2.5" fill="#fff"/><path d="M7 9h10M7 12.5h10M7 16h6" stroke="#c9a227" stroke-width="1.4" stroke-linecap="round"/>',
    pin:    '<path d="M12 21s-6-6.2-6-10.5a6 6 0 1 1 12 0C18 14.8 12 21 12 21Z" fill="#fff"/><circle cx="12" cy="10.5" r="2.3" fill="#3aa768"/>',
    photo:  '<rect x="3.5" y="5" width="17" height="14" rx="2.5" fill="none" stroke="#e0567a" stroke-width="1.6"/><path d="M5 17l4.5-5 3.5 3.5 2.5-2.5L19 17" fill="none" stroke="#e0567a" stroke-width="1.6" stroke-linejoin="round"/><circle cx="15.5" cy="9" r="1.6" fill="#f2b33d"/>',
    camera: '<rect x="3" y="7" width="18" height="12" rx="3" fill="#2b2b2e"/><path d="M8.5 7l1.2-2h4.6l1.2 2" fill="#2b2b2e"/><circle cx="12" cy="13" r="3.6" fill="#55585e" stroke="#9aa0a8" stroke-width="1"/>',
    mail:   '<rect x="3" y="6" width="18" height="12.5" rx="2" fill="#fff"/><path d="M3.5 7l8.5 6.5L20.5 7" fill="none" stroke="#2f7cf6" stroke-width="1.6" stroke-linejoin="round"/>',
    note:   '<path d="M9 17.5V6.5l10-2v11" fill="none" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/><circle cx="7" cy="17.5" r="2.4" fill="#fff"/><circle cx="17" cy="15.5" r="2.4" fill="#fff"/>',
    cal:    '<text x="12" y="8.5" text-anchor="middle" font-size="5" font-weight="700" fill="#ff3b30" font-family="-apple-system,Helvetica,Arial">MON</text><text x="12" y="20" text-anchor="middle" font-size="12" font-weight="300" fill="#111" font-family="-apple-system,Helvetica,Arial">14</text>',
    gear:   '<circle cx="12" cy="12" r="7.5" fill="none" stroke="#e8e8ea" stroke-width="3" stroke-dasharray="2.6 2.1"/><circle cx="12" cy="12" r="4.2" fill="none" stroke="#e8e8ea" stroke-width="1.8"/>',
    book:   '<path d="M4 6c3-1.5 5.5-1.5 8 0v13c-2.5-1.5-5-1.5-8 0Zm8 0c2.5-1.5 5-1.5 8 0v13c-3-1.5-5.5-1.5-8 0Z" fill="#fff"/>',
    folder: '<path d="M3.5 7.5a2 2 0 0 1 2-2h4l2 2h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2Z" fill="#fff"/>',
    list:   '<circle cx="6" cy="7" r="1.6" fill="#ff9500"/><circle cx="6" cy="12" r="1.6" fill="#2f7cf6"/><circle cx="6" cy="17" r="1.6" fill="#ff3b30"/><path d="M10 7h9M10 12h9M10 17h9" stroke="#b9b9be" stroke-width="1.4" stroke-linecap="round"/>',
    calc:   '<rect x="5" y="3.5" width="14" height="17" rx="2.5" fill="#333"/><rect x="7" y="5.5" width="10" height="4" rx="1" fill="#8e8e93"/><g fill="#ff9f0a"><circle cx="8.5" cy="13" r="1.2"/><circle cx="12" cy="13" r="1.2"/><circle cx="15.5" cy="13" r="1.2"/><circle cx="8.5" cy="17" r="1.2"/><circle cx="12" cy="17" r="1.2"/><circle cx="15.5" cy="17" r="1.2"/></g>',
    phone:  '<path d="M7.4 3.8l2.3 3.6-1.6 2a11 11 0 0 0 6.4 6.4l2-1.6 3.6 2.3-1.2 2.9c-.4.8-1.2 1.2-2 1C9.8 19 5 14.2 3.6 7.1c-.2-.8.2-1.6 1-2Z" fill="#fff"/>',
    globe:  '<circle cx="12" cy="12" r="8.5" fill="none" stroke="#fff" stroke-width="1.6"/><path d="M3.5 12h17M12 3.5c-3 3-3 14 0 17M12 3.5c3 3 3 14 0 17" fill="none" stroke="#fff" stroke-width="1.3"/>',
    bubble: '<path d="M12 4.5c4.7 0 8.5 3 8.5 6.8s-3.8 6.8-8.5 6.8c-1 0-2-.1-2.9-.4L5 19.5l1.2-3.4c-1.7-1.2-2.7-3-2.7-4.8 0-3.8 3.8-6.8 8.5-6.8Z" fill="#fff"/>'
  };
  function mk(name, bg, glyph) { return { name: name, bg: bg, g: glyph }; }
  var apps = [
    mk('Clock', '#111', 'clock'), mk('Weather', 'linear-gradient(#4aa3f0,#2a6fd6)', 'sun'),
    mk('Notes', 'linear-gradient(#fff6c9,#ffe07a)', 'notes'), mk('Maps', 'linear-gradient(#6fd08c,#2f9d5a)', 'pin'),
    mk('Photos', '#fff', 'photo'), mk('Camera', 'linear-gradient(#d7d9de,#a9acb3)', 'camera'),
    mk('Mail', 'linear-gradient(#5aa9ff,#1f6ff0)', 'mail'), mk('Music', 'linear-gradient(#ff6b8a,#f2365a)', 'note'),
    mk('Calendar', '#fff', 'cal'), 'DOSIE', mk('Books', 'linear-gradient(#ffad4a,#ff7a1a)', 'book'), mk('Files', 'linear-gradient(#5aa9ff,#2f7cf6)', 'folder'),
    mk('Reminders', '#fff', 'list'), mk('Calculator', '#1c1c1e', 'calc'), mk('Settings', 'linear-gradient(#9a9ca3,#6c6e74)', 'gear'), mk('Podcasts', 'linear-gradient(#c36cf2,#8a2be2)', 'globe')
  ];
  var dock = [mk('Phone', 'linear-gradient(#6ee07f,#2fbf4a)', 'phone'), mk('Browser', 'linear-gradient(#5aa9ff,#1f6ff0)', 'globe'),
              mk('Messages', 'linear-gradient(#6ee07f,#2fbf4a)', 'bubble'), mk('Music', 'linear-gradient(#ff6b8a,#f2365a)', 'note')];
  function iconHTML(a) {
    if (a === 'DOSIE') return '<div class="ic dosie" id="dosieIcon" role="button" tabindex="0" aria-label="Open Dosie"><div class="sq">' + icon('h') + '</div><span>Dosie</span></div>';
    return '<div class="ic"><div class="sq" style="background:' + a.bg + '"><svg viewBox="0 0 24 24">' + G[a.g] + '</svg></div><span>' + a.name + '</span></div>';
  }
  $('#grid').innerHTML =
    '<div class="widget"><small>Dosie · Next dose</small><b>17:00</b><span>Sertraline · 25mg</span></div>' +
    apps.map(iconHTML).join('');
  $('#dock').innerHTML = dock.map(iconHTML).join('');

  /* ---------------- app screens ---------------- */
  // Hotspots are [x0, y0, x1, y1, action] in Figma points. action = screen id, 'toast:Text', or 'chip'.
  var NAV = ['home', 'profile', 'doctors', 'messages', 'day'];   // house, pill, stethoscope, chat, calendar
  function navSpots(y0, y1) {
    return [[21, y0, 91, y1, NAV[0]], [91, y0, 161, y1, NAV[1]], [161, y0, 232, y1, NAV[2]], [232, y0, 302, y1, NAV[3]], [302, y0, 372, y1, NAV[4]]];
  }
  var CALL = 'toast:Calling CVS 1248 Broadway…';
  var SCREENS = {
    'reminder': { h: 852, hs: [[62, 543, 215, 589, 'complete'], [130, 594, 335, 640, 'snoozed'], [324, 44, 366, 84, 'home'],
      [19, 692, 272, 772, 'messages'], [279, 703, 362, 730, 'messages'], [317, 733, 362, 760, CALL]] },
    'reminder-dark': { h: 852, hs: [[120, 552, 273, 598, 'complete'], [75, 604, 318, 650, 'snoozed'], [22, 720, 375, 814, 'messages']] },
    'complete': { h: 852, hs: [[113, 583, 281, 629, 'home'], [324, 44, 366, 84, 'home'],
      [20, 701, 272, 781, 'messages'], [280, 712, 363, 739, 'messages'], [318, 742, 363, 769, CALL]] },
    'snoozed': { h: 852, hs: [[25, 218, 79, 245, 'chip'], [93, 218, 150, 245, 'chip'], [164, 218, 221, 245, 'chip'], [235, 218, 292, 245, 'chip'], [306, 218, 367, 245, 'chip'],
      [123, 592, 276, 638, 'home'], [324, 44, 366, 84, 'home'], [18, 704, 270, 784, 'messages'], [278, 715, 361, 742, 'messages'], [316, 745, 361, 772, CALL]] },
    'home': { h: 1371, tab: 0, hs: [[40, 60, 353, 455, 'reminder'], [20, 445, 373, 565, 'day'],
      [20, 664, 373, 736, 'messages'], [20, 743, 373, 815, 'messages'], [20, 822, 373, 876, 'toast:Isibloom is ready at Whitney Chemists'],
      [35, 675, 81, 721, 'check:done'], [35, 754, 81, 800, 'check'], [33, 826, 79, 872, 'check'],
      [20, 986, 375, 1050, 'profile:1'], [20, 1056, 375, 1262, 'profile']] },
    // Medication profile: one page per medication, swipe sideways (or tap the dots) to change
    'profile': { h: 852, tab: 1, pages: ['profile.jpg', 'profile-sertraline.jpg'], dots: 4,
      hs: [[280, 66, 362, 108, 'pager'], [33, 697, 360, 720, 'doctors'], [33, 721, 360, 745, 'doctors']] },
    // Day overview sits 20pt lower than in Figma so the header clears the Dynamic Island
    'day': { h: 876, tab: 4, top: 20, bg: '#d199ba', hs: [] },
    'messages': { h: 852, hs: [[20, 207, 75, 242, 'chip'], [83, 207, 169, 242, 'chip'], [177, 207, 287, 242, 'chip'], [295, 207, 373, 242, 'chip'],
      [20, 318, 373, 414, 'chat'], [20, 424, 373, 520, 'toast:Opens the CVS thread'], [20, 530, 373, 626, 'toast:Opens the Whitney Chemists thread'],
      [20, 705, 373, 757, 'chat']], tab: 3 },
    'chat': { h: 852, hs: [], tab: 3 },   // built as a live chat below
    'doctors': { h: 852, hs: [[38, 273, 170, 312, 'chat'], [178, 273, 316, 312, "toast:Calling Dr. Park’s office…"],
      [20, 567, 373, 623, 'messages'], [20, 631, 373, 687, 'messages']], tab: 2 }
  };

  // each screen's top and bottom edge colours, so a bounce or a transition never shows another colour behind it
  var EDGES = {
    'reminder': ['#37e3ab', '#fffdee'], 'reminder-dark': ['#182a14', '#182a14'], 'complete': ['#37e3ab', '#fffdee'],
    'snoozed': ['#37e3ab', '#fffdee'], 'home': ['#37e3ab', '#d099b9'], 'profile': ['#7b3708', '#d19aba'],
    'day': ['#d19aba', '#fffdee'], 'messages': ['#fffdf0', '#37e3ab'], 'chat': ['#fffdf0', '#37e3ab'], 'doctors': ['#fffdf0', '#d19aba']
  };
  function edgeBg(id) { var e = EDGES[id]; return e ? 'linear-gradient(' + e[0] + ' 50%,' + e[1] + ' 50%)' : ''; }
  Object.keys(SCREENS).forEach(function (id) {
    var s = SCREENS[id];
    var sec = document.createElement('div');
    sec.className = 'scr'; sec.id = 's-' + id; sec.hidden = true;
    var top = s.top || 0;
    sec.style.background = edgeBg(id);
    var pages = s.pages || [id + '.jpg'];
    var html = pages.map(function (img, pi) {
      var art = '<div class="art" style="height:' + (s.h + top) + 'px"><img src="assets/screens/' + img + '" alt="" draggable="false" style="margin-top:' + top + 'px">';
      // breadcrumb dots: the dot for this page is the dark one
      if (pages.length > 1) {
        art += '<div class="crumbs" aria-label="Page ' + (pi + 1) + ' of ' + pages.length + '">';
        for (var di = 0; di < (s.dots || pages.length); di++) art += '<i' + (di === pi ? ' class="on"' : '') + '></i>';
        art += '</div>';
      }
      s.hs.forEach(function (h) {
        var a = h[4], attr = a === 'chip' ? 'data-chip' : a === 'pager' ? 'data-pager' : a.indexOf('check') === 0 ? 'data-check' :
          (a.indexOf('toast:') === 0 ? 'data-toast="' + a.slice(6) + '"' : 'data-go="' + a + '"');
        art += '<a class="hs' + (a === 'check:done' ? ' done' : '') + '" ' + attr + ' style="left:' + h[0] + 'px;top:' + (h[1] + top) + 'px;width:' + (h[2] - h[0]) + 'px;height:' + (h[3] - h[1]) + 'px">' +
          (a.indexOf('check') === 0 ? '<svg class="tick" viewBox="0 0 46 46"><circle cx="23" cy="23" r="19.5"/><path d="M14 23.5l6.5 6.5L33 16.5"/></svg>' : '') + '</a>';
      });
      return art + '</div>';
    }).join('');
    sec.innerHTML = pages.length > 1 ? '<div class="pager">' + html + '</div>' : html;
    screensEl.appendChild(sec);
  });
  /* ---------------- live chat with Dr. Park ----------------
     The screen is cut into three layers of chat.jpg: a fixed header (0–150), the conversation (150–697),
     which scrolls and gets new bubbles added under it, and the fixed input bar (697–852) with a real text field. */
  (function buildChat() {
    var sec = $('#s-chat'), src = 'assets/screens/chat.jpg';
    var crop = function (y) { return 'background-image:url(' + src + ');background-size:393px auto;background-position:0 -' + y + 'px'; };
    sec.classList.add('chat');
    sec.innerHTML =
      '<div class="chat-scroll" id="chatScroll"><div class="chat-art" style="' + crop(150) + '"></div><div class="chat-new" id="chatNew"></div></div>' +
      '<div class="chat-head" style="' + crop(0) + '"><a class="hs" data-go="messages" style="left:20px;top:20px;width:108px;height:35px"></a></div>' +
      '<form class="chat-foot" id="chatForm" style="' + crop(697) + '" autocomplete="off">' +
        '<span class="chat-cover"></span>' +
        '<input id="chatInput" type="text" placeholder="Write a message…" aria-label="Write a message to Dr. Park">' +
        '<button type="submit" class="chat-send" aria-label="Send"></button>' +
      '</form>';
  })();
  var chatScroll = $('#chatScroll'), chatNew = $('#chatNew'), chatInput = $('#chatInput');
  var REPLIES = [
    'Good idea. I’ll make sure we leave time for that.',
    'Thanks for letting me know. I’ve added it to your notes.',
    'Sounds good. See you at your appointment!',
    'Of course. Message me anytime if anything changes.'
  ], replyN = 0;
  function hhmm() { var d = new Date(); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
  function bubble(who, text, typing) {
    var row = document.createElement('div');
    row.className = 'msg ' + (who === 'me' ? 'me' : 'them');
    row.innerHTML = '<span class="who">' + (who === 'me' ? 'You' : 'Dr. Park') + ' · ' + hhmm() + '</span>' +
      '<p>' + (typing ? '<i class="dots"><b></b><b></b><b></b></i>' : '') + '</p>';
    if (!typing) row.querySelector('p').textContent = text;
    chatNew.appendChild(row);
    chatScroll.scrollTo({ top: chatScroll.scrollHeight, behavior: 'smooth' });
    return row;
  }
  function replyFor(text) {
    if (/refill|pharmacy|cvs/i.test(text)) return 'I’ve sent a refill request to CVS 1248 Broadway. It should be ready tomorrow.';
    if (/side ?effect|dizzy|rash|sick|nause/i.test(text)) return 'Thanks for telling me. Let’s talk it through. Can you call the office today?';
    return REPLIES[replyN++ % REPLIES.length];
  }
  $('#chatForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var text = chatInput.value.trim(); if (!text) return;
    chatInput.value = '';
    bubble('me', text);
    var answer = replyFor(text);
    setTimeout(function () {
      var t = bubble('them', '', true);
      setTimeout(function () {
        var p = t.querySelector('p'); p.textContent = answer; t.classList.add('arrived');
        chatScroll.scrollTo({ top: chatScroll.scrollHeight, behavior: 'smooth' });
      }, 1600 + Math.min(1400, answer.length * 18));
    }, 700);
  });

  // one nav bar for every app screen, always in the same place (css .navbar)
  var NAV_X = [36, 106, 177, 247, 317];   // icon centres inside the bar
  navbar.innerHTML = '<span class="nav-on" id="navOn"></span><img src="assets/nav-icons.svg" alt="">' +
    navSpots(0, 59).map(function (h) {
      return '<a class="hs" data-go="' + h[4] + '" style="left:' + (h[0] - 20) + 'px;width:' + (h[2] - h[0]) + 'px"></a>';
    }).join('');

  /* ---------------- navigation ---------------- */
  var cur = 'springboard';
  function mark(id) {
    $$('.index a').forEach(function (a) { a.classList.toggle('on', a.getAttribute('data-go') === id); });
    try { history.replaceState(null, '', '#' + id); } catch (e) {}
  }
  function showScreen(id) {
    var el = $('#s-' + id), prev = cur !== id && !app.hidden ? $('#s-' + cur) : null;
    $$('.scr', screensEl).forEach(function (s) {
      if (s === el) { s.hidden = false; s.classList.remove('leave'); }
      else if (s === prev && !s.hidden) { s.classList.remove('enter'); s.classList.add('leave'); }
      else { s.hidden = true; s.classList.remove('leave'); }
    });
    if (prev) setTimeout(function () { if (prev.classList.contains('leave')) { prev.hidden = true; prev.classList.remove('leave'); } }, 650);
    if (el) el.scrollTop = 0;
    if (EDGES[id]) app.style.background = edgeBg(id);
    var pg = el && $('.pager', el); if (pg) { pg.classList.add('drag'); pg.scrollLeft = 0; pg.classList.remove('drag'); }
    var tab = SCREENS[id] && SCREENS[id].tab;
    navbar.hidden = tab === undefined;
    if (tab !== undefined) $('#navOn').style.left = (NAV_X[tab] - 22) + 'px';
    var changed = cur !== id;
    cur = id; mark(id);
    if (changed && el) { el.classList.remove('enter'); void el.offsetWidth; el.classList.add('enter'); }
    if (changed && tab !== undefined) { var on = $('#navOn'); on.classList.remove('pop'); void on.offsetWidth; on.classList.add('pop'); }
    if (changed && id === 'complete') setTimeout(function () { burst(el, 196, 450); }, 350);
  }

  /* ---------------- micro-interactions ---------------- */
  // little celebration when a dose is marked as taken
  function burst(host, x, y) {
    var colours = ['#7fe6c4', '#f4b6d6', '#fffdef', '#d199ba', '#3fe0b0', '#ffd9ec', '#b8f0dc'];
    var wrap = document.createElement('div'); wrap.className = 'burst';
    wrap.style.left = x + 'px'; wrap.style.top = y + 'px';
    function piece(i, delay) {
      var b = document.createElement('i'), ang = Math.random() * Math.PI * 2, dist = 70 + Math.random() * 170;
      var sz = 5 + Math.random() * 8, shape = i % 4;
      b.style.background = colours[i % colours.length];
      b.style.width = b.style.height = sz + 'px';
      if (shape === 0) { b.style.width = sz * 2 + 'px'; b.style.borderRadius = sz + 'px'; }   // pill
      if (shape === 1) { b.style.width = sz * .5 + 'px'; b.style.height = sz * 1.8 + 'px'; b.style.borderRadius = '2px'; }   // ribbon
      b.style.setProperty('--tx', Math.cos(ang) * dist + 'px');
      b.style.setProperty('--ty', Math.sin(ang) * dist * .8 - 50 + 'px');      // fans out, a little upward
      b.style.setProperty('--fall', 140 + Math.random() * 160 + 'px');          // then drifts down
      b.style.setProperty('--r', (Math.random() * 540 - 270) + 'deg');
      b.style.animationDelay = delay + Math.random() * 180 + 'ms';
      b.style.animationDuration = 2.4 + Math.random() * .9 + 's';
      wrap.appendChild(b);
    }
    for (var i = 0; i < 48; i++) piece(i, 0);       // first burst
    for (var j = 0; j < 32; j++) piece(j, 380);     // a softer second puff
    (host.querySelector('.art') || host).appendChild(wrap);
    setTimeout(function () { wrap.remove(); }, 4000);
  }

  // pressed state for buttons that are part of the artwork: a copy of that bit of the screen sinks in
  var pressed = null;
  function pressStart(hs) {
    var art = hs.closest('.art'); if (!art) return;
    var img = $('img', art), r = hs.style;
    var c = document.createElement('div'); c.className = 'press';
    c.style.cssText = 'left:' + r.left + ';top:' + r.top + ';width:' + r.width + ';height:' + r.height +
      ';background-image:url(' + img.src + ');background-size:393px auto;background-position:-' + r.left + ' -' + (parseFloat(r.top) - img.offsetTop) + 'px';
    art.insertBefore(c, hs);
    void c.offsetWidth; c.classList.add('down');
    pressed = c;
  }
  function pressEnd() {
    if (!pressed) return;
    var c = pressed; pressed = null;
    c.classList.remove('down');
    setTimeout(function () { c.remove(); }, 600);
  }
  screensEl.addEventListener('pointerdown', function (e) {
    var hs = e.target.closest('.art .hs');
    if (hs && !hs.hasAttribute('data-check')) pressStart(hs);
  });
  window.addEventListener('pointerup', pressEnd);
  window.addEventListener('pointercancel', pressEnd);
  function radius() { return phone.classList.contains('full') ? 0 : 55; }
  function insetFor(r, rad) {
    return 'inset(' + r.top + 'px ' + (W - r.right) + 'px ' + (glassH() - r.bottom) + 'px ' + r.left + 'px round ' + rad + 'px)';
  }
  function localRect(el) {
    var g = glass.getBoundingClientRect(), r = el.getBoundingClientRect(), z = scale();
    return { left: (r.left - g.left) / z, top: (r.top - g.top) / z, right: (r.right - g.left) / z, bottom: (r.bottom - g.top) / z };
  }
  function openApp(id, fromEl) {
    showScreen(id);
    if (!app.hidden) return;
    app.hidden = false;
    var src = fromEl || $('#dosieIcon .sq');
    app.classList.add('opening');
    app.style.clipPath = insetFor(localRect(src), fromEl ? 26 : 14);
    void app.offsetWidth;
    app.classList.remove('opening');
    app.style.clipPath = 'inset(0px round ' + radius() + 'px)';
    sb.classList.add('behind'); lock.classList.add('behind');
    notif.classList.remove('press');
  }
  function closeApp() {
    clearIntro();
    lock.hidden = true;
    sb.classList.remove('behind');
    app.style.clipPath = insetFor(localRect($('#dosieIcon .sq')), 14);
    setTimeout(function () { app.hidden = true; }, 850);
    cur = 'springboard'; mark(cur);
  }
  function showLock(withNotif) {
    clearIntro();
    app.hidden = true; app.style.clipPath = '';
    lock.hidden = false; lock.classList.remove('behind', 'up');
    sb.classList.remove('behind');
    notif.classList.toggle('in', !!withNotif);
    cur = 'lock'; mark(cur);
  }
  function unlock() {
    clearIntro();
    lock.classList.add('up');
    setTimeout(function () { lock.hidden = true; lock.classList.remove('up'); }, 800);
    cur = 'springboard'; mark(cur);
  }
  function setPage(pg, i, smooth) {
    var n = pg.children.length; i = Math.max(0, Math.min(n - 1, i));
    pg.scrollTo({ left: i * W, behavior: smooth === false ? 'auto' : 'smooth' });
  }
  function go(id) {
    var page = 0;
    if (id.indexOf(':') > 0) { page = +id.split(':')[1]; id = id.split(':')[0]; }
    if (id === 'lock') { showLock(true); return; }
    if (id === 'springboard') {
      if (!app.hidden) closeApp(); else if (!lock.hidden) unlock(); else mark(id);
      return;
    }
    if (!SCREENS[id]) return;
    if (app.hidden) openApp(id);
    else showScreen(id);
    var pg = $('#s-' + id + ' .pager'); if (pg && page) setPage(pg, page, false);
  }

  /* ---------------- swiping between pages (touch, trackpad, or mouse drag) ---------------- */
  var drag = null, dragged = false;
  screensEl.addEventListener('pointerdown', function (e) {
    var pg = e.target.closest('.pager');
    if (!pg || e.pointerType === 'touch') return;      // touch swipes natively
    drag = { pg: pg, x: e.clientX, left: pg.scrollLeft }; dragged = false;
  });
  window.addEventListener('pointermove', function (e) {
    if (!drag) return;
    var dx = (e.clientX - drag.x) / scale();
    if (Math.abs(dx) > 6) { dragged = true; drag.pg.classList.add('drag'); pressEnd(); }
    if (dragged) drag.pg.scrollLeft = drag.left - dx;
  });
  window.addEventListener('pointerup', function (e) {
    if (!drag) return;
    var pg = drag.pg, dx = (e.clientX - drag.x) / scale(), i = Math.round(drag.left / W);
    if (dragged) {
      if (dx < -50) i++; else if (dx > 50) i--;
      pg.classList.remove('drag'); setPage(pg, i);
    }
    drag = null;
  });

  /* ---------------- intro: notification + fake tap ---------------- */
  var timers = [];
  function later(ms, fn) { timers.push(setTimeout(fn, ms)); }
  function clearIntro() { timers.forEach(clearTimeout); timers = []; finger.className = 'finger'; notif.classList.remove('press'); }
  function playIntro() {
    showLock(false);
    later(900, function () { notif.classList.add('in'); });
    later(3000, function () {
      finger.style.transition = 'none';
      finger.style.left = '300px'; finger.style.top = (glassH() - 140) + 'px';
      void finger.offsetWidth; finger.style.transition = '';
      finger.classList.add('show');
      later(60, function () {
        var r = localRect(notif);
        finger.style.left = ((r.left + r.right) / 2 + 20) + 'px';
        finger.style.top = (r.top + 34) + 'px';
      });
    });
    later(4250, function () { finger.classList.add('down'); notif.classList.add('press'); });
    later(4700, function () {
      finger.classList.remove('down', 'show');
      notif.classList.remove('press');
      openApp('reminder', notif);
    });
  }

  /* ---------------- toast ---------------- */
  var tt;
  function toast(msg) {
    toastEl.textContent = msg; toastEl.classList.add('on');
    clearTimeout(tt); tt = setTimeout(function () { toastEl.classList.remove('on'); }, 2400);
  }

  /* ---------------- events ---------------- */
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (t.closest('#replay')) { playIntro(); return; }
    var act = t.closest('[data-open]');
    if (act) { e.stopPropagation(); clearIntro(); openApp(act.getAttribute('data-open'), notif); return; }
    if (t.closest('#notif')) { clearIntro(); openApp('reminder', notif); return; }
    if (t.closest('#dosieIcon')) { clearIntro(); openApp('home'); return; }
    if (t.closest('#homeBar')) { closeApp(); return; }
    if (t.closest('#lockBar')) { unlock(); return; }
    if (dragged) { dragged = false; e.preventDefault(); return; }   // end of a drag, not a tap
    var ck = t.closest('[data-check]');
    if (ck) { ck.classList.toggle('done'); if (ck.classList.contains('done')) toast('Marked as done'); return; }
    var pgr = t.closest('[data-pager]');
    if (pgr) { var pg = pgr.closest('.pager'), i = Math.round(pg.scrollLeft / W); setPage(pg, i + 1 < pg.children.length ? i + 1 : 0); return; }
    var chip = t.closest('[data-chip]');
    if (chip) {
      var row = $$('[data-chip]', chip.parentNode).filter(function (c) { return Math.abs(c.offsetTop - chip.offsetTop) < 4; });
      row.forEach(function (c) { c.classList.toggle('sel', c === chip); });
      if (cur === 'snoozed') toast('Got it, we’ll remind you again');
      return;
    }
    var ts = t.closest('[data-toast]');
    if (ts) { toast(ts.getAttribute('data-toast')); return; }
    var g = t.closest('[data-go]');
    if (g) { e.preventDefault(); clearIntro(); go(g.getAttribute('data-go')); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.target && e.target.id === 'chatInput') return;
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('#notif,#dosieIcon')) { e.preventDefault(); e.target.click(); }
    if (e.key === 'r' && !e.metaKey && !e.ctrlKey) playIntro();
    if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && !app.hidden) {
      var pg = $('#s-' + cur + ' .pager');
      if (pg) setPage(pg, Math.round(pg.scrollLeft / W) + (e.key === 'ArrowRight' ? 1 : -1));
    }
    if (e.key === 'h' && !e.metaKey && !e.ctrlKey) document.body.classList.toggle('hints');
  });

  /* ---------------- sizing ---------------- */
  function scale() { return parseFloat(phone.style.zoom) || 1; }
  function glassH() { return glass.offsetHeight || H; }
  function fit() {
    // fill the screen only on phone-shaped viewports; otherwise show the framed phone, scaled to fit
    var mobile = window.innerWidth <= 560 && window.innerHeight / window.innerWidth >= 1.6;
    phone.classList.toggle('full', mobile);
    stage.classList.toggle('mob', mobile);
    var z;
    if (mobile) {
      z = window.innerWidth / W;
      glass.style.width = W + 'px';
      glass.style.height = (window.innerHeight / z) + 'px';
      phone.style.height = (window.innerHeight / z) + 'px';
    } else {
      var narrow = window.innerWidth < 780;
      stage.classList.toggle('narrow', narrow);
      z = Math.min(1, (window.innerHeight - 48) / 876, (window.innerWidth - 48) / 417);
      glass.style.height = H + 'px'; phone.style.height = '';
    }
    phone.style.zoom = z;
  }
  /* ---------------- cursor: the same touch circle as the demo finger ---------------- */
  var cur$ = null;
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    cur$ = document.createElement('div'); cur$.className = 'cursor'; document.body.appendChild(cur$);
    var size = function () { var d = 46 * scale(); cur$.style.width = cur$.style.height = d + 'px'; cur$.style.margin = (-d / 2) + 'px 0 0 ' + (-d / 2) + 'px'; };
    setTimeout(size); window.addEventListener('resize', function () { setTimeout(size); });   // after fit() sets the zoom
    window.addEventListener('pointermove', function (e) { cur$.style.left = e.clientX + 'px'; cur$.style.top = e.clientY + 'px'; cur$.classList.add('on'); });
    window.addEventListener('pointerdown', function () { cur$.classList.add('down'); });
    window.addEventListener('pointerup', function () { cur$.classList.remove('down'); });
    document.documentElement.addEventListener('mouseleave', function () { cur$.classList.remove('on'); });
  }

  window.addEventListener('resize', fit);
  fit();

  var start = (location.hash || '').slice(1);
  if (start === 'springboard') { lock.hidden = true; mark(start); }
  else if (SCREENS[start]) { lock.hidden = true; app.hidden = false; app.style.clipPath = 'inset(0px round ' + radius() + 'px)'; sb.classList.add('behind'); showScreen(start); }
  else playIntro();
})();
