/* 首页封面 · 只负责「点开始 → 淡出露出场景选择」
   不改任何游戏逻辑、门闸或评分，场景层本来就已就绪 */
(function () {
  var layer = document.getElementById('homeLayer');
  var btn = document.getElementById('hmStart');
  if (!layer || !btn) return;
  btn.addEventListener('click', function () {
    layer.classList.add('hide');
  });
})();
