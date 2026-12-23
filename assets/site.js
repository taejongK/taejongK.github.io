/* 화면 동작: 접힌 작업 펼치기 · 목차와 상단 메뉴의 현재 위치.
   JS가 없어도 내용은 전부 보인다. 스크롤 등장 효과와 진행 바는 두지 않는다. */
(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 인쇄할 때는 접힌 프로젝트 본문을 모두 펼친다
  window.addEventListener("beforeprint", function () {
    document.querySelectorAll("details").forEach(function (d) { d.open = true; });
  });

  // '#작업-id' 로 들어오면 그 줄을 펼쳐 둔다 (대표 작업 → 목록의 접힌 줄)
  function openTarget() {
    var el = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    var d = el && el.querySelector("details");
    if (d) d.open = true;
  }
  window.addEventListener("hashchange", openTarget);
  // 같은 링크를 다시 누르면 hash 가 안 바뀌므로 클릭에서도 연다
  document.addEventListener("click", function (e) {
    if (e.target.closest && e.target.closest("a[href^='#']")) setTimeout(openTarget);
  });
  openTarget();

  // 프로젝트 본문 펼치기·접기: 높이를 부드럽게 늘이고 줄인다 (모션 축소 설정이면 기본 동작 그대로)
  if (!reduce && Element.prototype.animate) {
    document.querySelectorAll("details").forEach(function (d) {
      var body = d.querySelector(".work-body"), anim = null;
      if (!body) return;
      d.querySelector("summary").addEventListener("click", function (e) {
        e.preventDefault();
        var from = anim ? body.getBoundingClientRect().height : null;   // 도중에 다시 누르면 지금 높이에서 이어간다
        if (anim) anim.cancel();
        var opening = !d.open || d.classList.contains("closing");
        d.classList.toggle("closing", !opening);
        d.open = true;
        var full = body.scrollHeight;
        if (from === null) from = opening ? 0 : full;
        var to = opening ? full : 0;
        body.style.overflow = "hidden";
        anim = body.animate(
          [{ height: from + "px", opacity: opening ? Math.min(from / full, 1) : 1 },
           { height: to + "px", opacity: opening ? 1 : 0 }],
          { duration: (600 + Math.min(full, 1500) * 0.3) * (opening ? 1 : 0.7),   // 길수록 조금 더 천천히, 접기는 더 빨리
            easing: "cubic-bezier(.65, 0, .35, 1)" });
        anim.onfinish = function () {
          anim = null;
          body.style.overflow = "";
          if (!opening) { d.open = false; d.classList.remove("closing"); }
        };
      });
    });
  }

  // 목차·상단 메뉴에 현재 섹션 표시
  var links = {};
  document.querySelectorAll(".toc a[href^='#'], .navbar-links a[href^='#']").forEach(function (a) {
    links[decodeURIComponent(a.getAttribute("href").slice(1))] = a;
  });
  var heads = Object.keys(links).map(function (id) { return document.getElementById(id); }).filter(Boolean);
  if (!heads.length) return;
  var current = null;
  function pick() {
    var line = window.innerHeight * 0.25, hit = null;   // 첫 섹션 위(히어로)에서는 표시 없음
    heads.forEach(function (h) { if (h.getBoundingClientRect().top <= line) hit = h; });
    if (hit === current) return;
    if (current) links[current.id].classList.remove("active");
    if (hit) links[hit.id].classList.add("active");
    current = hit;
  }
  window.addEventListener("scroll", pick, { passive: true });
  pick();
})();
