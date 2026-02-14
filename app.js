(function () {
  'use strict';

  const STORAGE_VOTES = 'bharatchain_votes';
  const STORAGE_BLOCKS = 'bharatchain_blocks';
  const STORAGE_USER = 'bharatchain_user';
  const VOTES_PER_BLOCK = 5;
  const CONSTITUENCY = 'Mumbai North';

  const BAR_COLORS = ['#3b82f6', '#FF9933', '#22c55e', '#a78bfa'];
  const CANDIDATES = [
    { id: '1', name: 'Rajesh Kumar', partyName: 'Indian National Congress', partySymbol: '✋', manifesto: 'Focus on education, healthcare, and rural development. Committed to transparency and accountability.' },
    { id: '2', name: 'Priya Sharma', partyName: 'Bharatiya Janata Party', partySymbol: '🪷', manifesto: 'Development, infrastructure, and digital India. Strong on national security and growth.' },
    { id: '3', name: 'Amit Patel', partyName: 'Aam Aadmi Party', partySymbol: '🧹', manifesto: 'Education, health, clean governance. People-first policies and anti-corruption.' },
    { id: '4', name: 'Sunita Reddy', partyName: 'Independent', partySymbol: '⚖', manifesto: 'Grassroots development and women empowerment. Transparent and accessible leadership.' },
  ];

  function getVotes() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_VOTES) || '[]');
    } catch (_) {
      return [];
    }
  }

  function setVotes(votes) {
    localStorage.setItem(STORAGE_VOTES, JSON.stringify(votes));
  }

  function getBlocks() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_BLOCKS) || '[]');
    } catch (_) {
      return [];
    }
  }

  function setBlocks(blocks) {
    localStorage.setItem(STORAGE_BLOCKS, JSON.stringify(blocks));
  }

  function seedDemoVotes() {
    var existing = getVotes();
    if (existing.length >= 100) return;
    var counts = [28000, 42000, 32000, 18000];
    var totalDemo = counts[0] + counts[1] + counts[2] + counts[3];
    var baseTime = Date.now() - 7 * 24 * 60 * 60 * 1000;
    var votes = [];
    var newVotes = [];
    var blockNum = 0;
    var blocks = [];
    var prevHash = '0'.repeat(16);
    var cIdx = 0;
    var countInCandidate = 0;
    for (var i = 0; i < totalDemo; i++) {
      while (countInCandidate >= counts[cIdx]) { cIdx++; countInCandidate = 0; }
      if (cIdx >= 4) cIdx = 0;
      countInCandidate++;
      var candidateId = CANDIDATES[cIdx].id;
      var txId = 'demo-' + simpleHash(i + 'seed') + '-' + i;
      var vote = {
        transactionId: txId,
        aadhaarHash: 'demo-' + i,
        candidateId: candidateId,
        constituency: CONSTITUENCY,
        createdAt: baseTime + i * 100,
        blockNumber: null,
        blockHash: null
      };
      newVotes.push(vote);
      if (newVotes.length === VOTES_PER_BLOCK) {
        var txIds = newVotes.map(function(v) { return v.transactionId; });
        var merkle = simpleHash(txIds.join('-'));
        var hash = simpleHash(blockNum + prevHash + merkle + baseTime + i);
        blocks.push({
          blockNumber: blockNum,
          hash: hash,
          previousHash: prevHash,
          merkleRoot: merkle,
          timestamp: new Date(baseTime + i * 100).toISOString(),
          transactionIds: txIds
        });
        newVotes.forEach(function(v) {
          v.blockNumber = blockNum;
          v.blockHash = hash;
        });
        votes = votes.concat(newVotes);
        newVotes = [];
        prevHash = hash;
        blockNum++;
      }
    }
    if (newVotes.length > 0) {
      var txIds = newVotes.map(function(v) { return v.transactionId; });
      var merkle = simpleHash(txIds.join('-'));
      var hash = simpleHash(blockNum + prevHash + merkle + baseTime);
      blocks.push({ blockNumber: blockNum, hash: hash, previousHash: prevHash, merkleRoot: merkle, timestamp: new Date().toISOString(), transactionIds: txIds });
      newVotes.forEach(function(v) { v.blockNumber = blockNum; v.blockHash = hash; });
      votes = votes.concat(newVotes);
    }
    setVotes(votes);
    setBlocks(blocks);
  }

  function getUser() {
    try {
      return JSON.parse(sessionStorage.getItem(STORAGE_USER) || 'null');
    } catch (_) {
      return null;
    }
  }

  function setUser(user) {
    if (user) sessionStorage.setItem(STORAGE_USER, JSON.stringify(user));
    else sessionStorage.removeItem(STORAGE_USER);
  }

  function simpleHash(str) {
    let h = 0;
    for (let i = 0; i < str.length; i++) {
      h = ((h << 5) - h) + str.charCodeAt(i) | 0;
    }
    return Math.abs(h).toString(16) + str.length.toString(16);
  }

  function makeTxId() {
    return simpleHash(Date.now() + '' + Math.random()) + '-' + Date.now().toString(36);
  }

  function processBlockIfReady(votes) {
    const pending = votes.filter(v => v.blockNumber == null).sort((a, b) => a.createdAt - b.createdAt);
    if (pending.length < VOTES_PER_BLOCK) return votes;
    const toBlock = pending.slice(0, VOTES_PER_BLOCK);
    const blocks = getBlocks();
    const prev = blocks[blocks.length - 1];
    const prevHash = prev ? prev.hash : '0'.repeat(16);
    const blockNum = prev ? prev.blockNumber + 1 : 0;
    const txIds = toBlock.map(v => v.transactionId);
    const merkle = simpleHash(txIds.join('-'));
    const hash = simpleHash(blockNum + prevHash + merkle + Date.now());
    const block = { blockNumber: blockNum, hash, previousHash: prevHash, merkleRoot: merkle, timestamp: new Date().toISOString(), transactionIds: txIds };
    blocks.push(block);
    setBlocks(blocks);
    toBlock.forEach(v => {
      v.blockNumber = blockNum;
      v.blockHash = hash;
    });
    return votes;
  }

  function getPageId() {
    const hash = (window.location.hash || '#home').slice(1) || 'home';
    const map = { home: 'home', login: 'login', dashboard: 'dashboard', results: 'results', explorer: 'explorer', future: 'future' };
    return map[hash] || 'home';
  }

  function showPage(id) {
    document.querySelectorAll('.page').forEach(el => el.classList.add('hidden'));
    const page = document.getElementById('page-' + id);
    if (page) page.classList.remove('hidden');
  }

  function renderNav() {
    const user = getUser();
    const navUser = document.getElementById('nav-user');
    const navLogin = document.getElementById('nav-login');
    const navLogout = document.getElementById('nav-logout');
    if (user) {
      navLogin.style.display = 'none';
      navLogout.style.display = 'inline-block';
      navUser.innerHTML = user.role === 'voter' ? '<a href="#dashboard" class="nav-link">Dashboard</a>' : '';
    } else {
      navLogin.style.display = 'inline-block';
      navLogout.style.display = 'none';
      navUser.innerHTML = '';
    }
  }

  function themeToggle() {
    const html = document.documentElement;
    const isDark = html.classList.contains('dark');
    html.classList.toggle('dark', !isDark);
    html.classList.toggle('light', isDark);
    document.getElementById('theme-toggle').textContent = isDark ? '🌙' : '☀️';
  }

  let loginStep = 'aadhaar';
  let loginAadhaar = '';

  document.getElementById('login-form').addEventListener('submit', function (e) {
    e.preventDefault();
    if (loginStep === 'aadhaar') {
      const raw = (document.getElementById('aadhaar').value || '').replace(/\D/g, '');
      if (raw.length !== 12) {
        alert('Enter a valid 12-digit Aadhaar number');
        return;
      }
      loginAadhaar = raw;
      document.getElementById('step-aadhaar').classList.add('hidden');
      document.getElementById('step-otp').classList.remove('hidden');
      loginStep = 'otp';
      updateStepper('otp');
    } else {
      const otp = (document.getElementById('otp').value || '').trim();
      if (otp !== '123456') {
        alert('Invalid OTP. Use 123456 for simulation.');
        return;
      }
      const role = loginAadhaar === '123456789012' ? 'admin' : loginAadhaar === '987654321098' ? 'general_head' : 'voter';
      const votes = getVotes();
      const hasVoted = votes.some(v => v.aadhaarHash === simpleHash(loginAadhaar));
      const last4 = loginAadhaar.slice(-4);
      setUser({ aadhaarHash: simpleHash(loginAadhaar), role, constituency: CONSTITUENCY, hasVoted, aadhaarLast4: last4 });
      renderNav();
      showPage(role === 'voter' ? 'dashboard' : 'home');
      window.location.hash = role === 'voter' ? '#dashboard' : '#home';
    }
  });

  document.getElementById('back-aadhaar').addEventListener('click', function () {
    loginStep = 'aadhaar';
    document.getElementById('step-otp').classList.add('hidden');
    document.getElementById('step-aadhaar').classList.remove('hidden');
    updateStepper('aadhaar');
  });

  function updateStepper(step) {
    document.querySelectorAll('.stepper-item').forEach(el => {
      el.classList.toggle('active', el.getAttribute('data-step') === step);
    });
  }

  var aadhaarEl = document.getElementById('aadhaar');
  if (aadhaarEl) {
    aadhaarEl.addEventListener('input', function () {
      var digits = (this.value || '').replace(/\D/g, '').slice(0, 12);
      var countEl = document.getElementById('aadhaar-count');
      if (countEl) countEl.textContent = digits.length;
    });
  }

  document.getElementById('nav-logout').addEventListener('click', function () {
    setUser(null);
    renderNav();
    showPage('home');
    window.location.hash = '#home';
  });

  document.getElementById('theme-toggle').addEventListener('click', themeToggle);

  function renderDashboard() {
    var user = getUser();
    if (!user) return;
    var constituencyEl = document.getElementById('constituency-name');
    if (constituencyEl) constituencyEl.textContent = (user.constituency || CONSTITUENCY) + ', Maharashtra';
    var last4El = document.getElementById('aadhaar-last4');
    if (last4El) last4El.textContent = user.aadhaarLast4 || '****';
    var statusDot = document.getElementById('status-dot');
    var statusText = document.getElementById('status-text');
    var votes = getVotes();
    var myVote = votes.find(function(v) { return v.aadhaarHash === user.aadhaarHash; });
    if (statusDot) statusDot.className = 'status-dot' + (myVote ? ' voted' : '');
    if (statusText) statusText.textContent = myVote ? 'Voted' : 'Not Voted';

    var voteSuccessEl = document.getElementById('vote-success');
    var alreadyVotedEl = document.getElementById('already-voted');
    if (voteSuccessEl) voteSuccessEl.classList.add('hidden');
    if (alreadyVotedEl) alreadyVotedEl.classList.add('hidden');
    document.getElementById('candidates-list').innerHTML = '';

    if (myVote) {
      if (alreadyVotedEl) alreadyVotedEl.classList.remove('hidden');
      document.getElementById('my-tx').textContent = 'Tx: ' + myVote.transactionId;
    } else {
      CANDIDATES.forEach(c => {
        var card = document.createElement('div');
        card.className = 'candidate-card';
        card.innerHTML = '<div class="candidate-avatar">' + c.partySymbol + '</div><div class="candidate-name">' + c.name + '</div><div class="candidate-party">' + c.partyName + '</div><p class="candidate-manifesto">' + (c.manifesto || '').slice(0, 80) + '...</p><button type="button" class="btn-vote">Vote for ' + c.name + '</button>';
        card.querySelector('.btn-vote').addEventListener('click', function () {
          var uid = getUser();
          if (!uid || uid.hasVoted) return;
          var txId = makeTxId();
          var newVote = { transactionId: txId, aadhaarHash: uid.aadhaarHash, candidateId: c.id, constituency: uid.constituency, createdAt: Date.now(), blockNumber: null, blockHash: null };
          var allVotes = getVotes();
          allVotes.push(newVote);
          allVotes = processBlockIfReady(allVotes);
          setVotes(allVotes);
          uid.hasVoted = true;
          setUser(uid);
          if (voteSuccessEl) voteSuccessEl.classList.remove('hidden');
          document.getElementById('tx-id').textContent = txId;
          var updated = allVotes.find(function(v) { return v.transactionId === txId; });
          document.getElementById('block-num').textContent = updated && updated.blockNumber != null ? updated.blockNumber : '–';
          document.getElementById('block-hash').textContent = (updated && updated.blockHash ? updated.blockHash.slice(0, 16) + '...' : '–');
          document.getElementById('candidates-list').innerHTML = '';
          document.getElementById('already-voted').classList.remove('hidden');
          document.getElementById('my-tx').textContent = 'Tx: ' + txId;
          if (statusDot) statusDot.className = 'status-dot voted';
          if (statusText) statusText.textContent = 'Voted';
          updateVoteCounts();
          renderNav();
        });
        document.getElementById('candidates-list').appendChild(card);
      });
    }
  }

  function updateVoteCounts() {
    var n = getVotes().length;
    var el1 = document.getElementById('home-votes-count');
    var el2 = document.getElementById('footer-votes-count');
    if (el1) el1.textContent = n;
    if (el2) el2.textContent = n;
  }

  function renderResults() {
    var votes = getVotes();
    var byCandidate = {};
    votes.forEach(function(v) {
      byCandidate[v.candidateId] = (byCandidate[v.candidateId] || 0) + 1;
    });
    var total = votes.length;
    var totalEl = document.getElementById('total-votes');
    if (totalEl) totalEl.textContent = total.toLocaleString();
    var registered = Math.max(total + 100, 1847293);
    var regEl = document.getElementById('registered-voters');
    if (regEl) regEl.textContent = total > 0 ? registered.toLocaleString() : '—';
    var turnoutEl = document.getElementById('turnout-pct');
    if (turnoutEl) turnoutEl.textContent = total > 0 ? ((total / registered) * 100).toFixed(1) + '%' : '0%';

    var maxV = Math.max(1, Math.max.apply(null, Object.values(byCandidate)));
    var bars = '';
    CANDIDATES.forEach(function(c, i) {
      var count = byCandidate[c.id] || 0;
      var pct = maxV ? (count / maxV) * 100 : 0;
      var color = BAR_COLORS[i % BAR_COLORS.length];
      bars += '<div class="bar-row"><span class="bar-label">' + c.name + '</span><div class="bar-track"><div class="bar-fill" style="width:' + pct + '%;background:' + color + '"></div></div><span class="bar-value">' + count.toLocaleString() + '</span></div>';
    });
    var barsEl = document.getElementById('results-bars');
    if (barsEl) barsEl.innerHTML = bars || '<p class="muted">No votes yet.</p>';

    var totalPct = total || 1;
    var rowsHtml = '';
    var sorted = CANDIDATES.slice().map(function(c) {
      var count = byCandidate[c.id] || 0;
      return { c: c, count: count, pct: (count / totalPct) * 100 };
    }).sort(function(a, b) { return b.count - a.count; });
    var leadingId = sorted[0] && sorted[0].count > 0 ? sorted[0].c.id : null;
    sorted.forEach(function(item, i) {
      var color = BAR_COLORS[CANDIDATES.indexOf(item.c) % BAR_COLORS.length];
      var leadingBadge = leadingId === item.c.id ? '<span class="badge-leading">Leading</span>' : '';
      rowsHtml += '<div class="result-row"><span class="rr-symbol">' + item.c.partySymbol + '</span><span class="rr-name">' + item.c.name + '</span>' + leadingBadge + '<span class="rr-party">' + item.c.partyName + '</span><span class="rr-votes">' + item.count.toLocaleString() + '</span><div class="rr-bar-wrap"><div class="rr-bar" style="width:' + item.pct + '%;background:' + color + '"></div></div><span class="rr-pct">' + item.pct.toFixed(1) + '%</span></div>';
    });
    var rowsEl = document.getElementById('results-rows');
    if (rowsEl) rowsEl.innerHTML = rowsHtml || '<p class="muted">No votes yet.</p>';

    var legendHtml = '';
    CANDIDATES.forEach(function(c, i) {
      var color = BAR_COLORS[i % BAR_COLORS.length];
      var count = byCandidate[c.id] || 0;
      var pct = totalPct ? ((count / totalPct) * 100).toFixed(1) : '0';
      legendHtml += '<span><span class="dot" style="background:' + color + '"></span>' + c.name + ' (' + pct + '%)</span>';
    });
    var legendEl = document.getElementById('results-pie-legend');
    if (legendEl) legendEl.innerHTML = legendHtml;

    var pieEl = document.getElementById('results-pie');
    if (pieEl) {
      if (sorted.length === 0 || total === 0) {
        pieEl.innerHTML = '<p class="muted">No data</p>';
      } else {
        var acc = 0;
        var gradientParts = sorted.map(function(item) {
          var color = BAR_COLORS[CANDIDATES.indexOf(item.c) % BAR_COLORS.length];
          var start = acc;
          acc += item.pct;
          return color + ' ' + start + '% ' + acc + '%';
        });
        pieEl.innerHTML = '<div class="pie-chart-circle" style="background:conic-gradient(' + gradientParts.join(', ') + ')"></div>';
      }
    }

    var ledger = votes.slice().sort(function(a, b) { return b.createdAt - a.createdAt; }).slice(0, 30);
    var ledgerEl = document.getElementById('ledger-body');
    if (ledgerEl) ledgerEl.innerHTML = ledger.map(function(v) {
      return '<tr><td class="mono">' + v.transactionId.slice(0, 8) + '...' + v.transactionId.slice(-4) + '</td><td>' + (v.blockNumber != null ? v.blockNumber : '–') + '</td><td>' + new Date(v.createdAt).toLocaleString() + '</td></tr>';
    }).join('') || '<tr><td colspan="3" class="muted">No transactions yet.</td></tr>';
  }

  function renderExplorer() {
    const blocks = getBlocks();
    let html = '';
    blocks.forEach(b => {
      html += '<div class="block-item"><p><span>Block #</span><span class="block-num">' + b.blockNumber + '</span></p><p><span>Hash: </span>' + b.hash + '</p><p><span>Previous: </span>' + b.previousHash + '</p><p><span>Merkle: </span>' + b.merkleRoot + '</p><p><span>Transactions: </span>' + (b.transactionIds ? b.transactionIds.length : 0) + '</p><p><span>Time: </span>' + new Date(b.timestamp).toLocaleString() + '</p></div>';
    });
    document.getElementById('blocks-list').innerHTML = html || '<div class="card"><p class="muted">No blocks yet. Cast votes to create blocks.</p></div>';
  }

  function route() {
    var page = getPageId();
    showPage(page);
    renderNav();
    updateVoteCounts();
    if (page === 'dashboard') renderDashboard();
    else if (page === 'results') renderResults();
    else if (page === 'explorer') renderExplorer();
    if (page === 'login') updateStepper(loginStep);
  }

  window.addEventListener('hashchange', route);
  window.addEventListener('load', function() {
    seedDemoVotes();
    route();
  });
})();
