/* ntt.js: vẽ danh sách nhà tài trợ từ /data/ntt.json vào #nttList.
   Thêm NTT = thêm một dòng vào file JSON, không cần sửa HTML/CSS. Hạng: kc | vang | bac | dh.
   Hạng nào chưa có NTT thì không hiện. Chưa có NTT nào: hiện dòng "đang được cập nhật". */
(function () {
  var TIERS = [
    { key: "kc",   name: "NTT Kim Cương" },
    { key: "vang", name: "NTT Vàng" },
    { key: "bac",  name: "NTT Bạc" },
    { key: "dh",   name: "NTT Đồng hành" }
  ];
  var box = document.getElementById("nttList");
  var empty = document.getElementById("nttEmpty");
  if (!box) return;

  function safeUrl(u) { return /^https?:\/\//i.test(u || "") ? u : ""; }   // chỉ nhận link http/https

  function tile(it) {
    var url = safeUrl(it.url);
    var el = document.createElement(url ? "a" : "div");
    el.className = "logo" + (it.fill ? " logo--fill" : "");
    if (url) { el.href = url; el.target = "_blank"; el.rel = "noopener sponsored"; el.title = it.name; }
    el.setAttribute("aria-label", it.name);
    if (!it.logo) {                                   // cá nhân không có logo: thẻ chữ tên + vai trò
      el.className += " logo--text";
      var who = document.createElement("span"); who.className = "logo__who"; who.textContent = it.name;
      var role = document.createElement("span"); role.className = "logo__role"; role.textContent = it.role;
      el.appendChild(who); el.appendChild(role);
      return el;
    }
    var img = document.createElement("img");
    img.src = it.logo; img.alt = it.name; img.loading = "lazy";
    img.onerror = function () { img.remove(); el.textContent = it.name; };   // ảnh lỗi: hiện chữ tên NTT
    el.appendChild(img);
    return el;
  }

  fetch("/data/ntt.json", { cache: "no-cache" })
    .then(function (r) { if (!r.ok) throw 0; return r.json(); })
    .then(function (d) {
      var items = (d && d.items) || [];
      var shown = 0;
      TIERS.forEach(function (t) {
        var list = items.filter(function (it) { return it.tier === t.key && (it.logo || it.role); });
        if (!list.length) return;
        shown += list.length;
        var tier = document.createElement("div"); tier.className = "tier tier--" + t.key;
        var h = document.createElement("h3"); h.className = "tier__name"; h.textContent = t.name;
        var logos = document.createElement("div"); logos.className = "tier__logos";
        list.forEach(function (it) {
          if (t.key !== "kc") { logos.appendChild(tile(it)); return; }
          var card = document.createElement("div"); card.className = "logo-card";   // Kim Cương: kèm tên bên dưới
          var nm = document.createElement("p"); nm.className = "logo__name"; nm.textContent = it.name;
          card.appendChild(tile(it)); card.appendChild(nm); logos.appendChild(card);
        });
        tier.appendChild(h); tier.appendChild(logos); box.appendChild(tier);
      });
      if (shown && empty) empty.hidden = true;
    })
    .catch(function () { /* lỗi tải: giữ dòng "đang được cập nhật" */ });
})();
