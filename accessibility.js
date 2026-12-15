/* 简易无障碍设置：本地记住显示偏好，不记录个人信息 */
(function () {
  var button = document.getElementById('hmAccess');
  if (!button) return;
  var states = ['普通', '大字', '高对比'];
  var state = 0;
  try { state = Math.max(0, states.indexOf(localStorage.getItem('g4m_a11y') || '普通')); } catch (e) {}
  function apply() {
    document.documentElement.classList.toggle('a11y-large', states[state] === '大字');
    document.documentElement.classList.toggle('a11y-contrast', states[state] === '高对比');
    button.textContent = '无障碍：' + states[state];
    try { localStorage.setItem('g4m_a11y', states[state]); } catch (e) {}
  }
  button.addEventListener('click', function () { state = (state + 1) % states.length; apply(); });
  apply();

  var sound = document.createElement('button');
  sound.type = 'button'; sound.className = 'hm-tool'; sound.id = 'hmSound';
  sound.setAttribute('aria-pressed', 'false'); sound.textContent = '声音：开';
  button.parentNode.appendChild(sound);
  sound.addEventListener('click', function () {
    window.__audioMuted = !window.__audioMuted;
    sound.setAttribute('aria-pressed', String(window.__audioMuted));
    sound.textContent = window.__audioMuted ? '声音：关' : '声音：开';
  });
})();
