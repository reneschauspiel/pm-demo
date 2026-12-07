/* pm-klick.js – eigenes Klick-Tracking von Pro Media Solutions (07.12.2026)
 * Meldet Seitenaufrufe und markierte Klicks an die eigene Datenbank (Business OS, Tabelle web_clicks).
 * Keine Cookies, nichts wird auf dem Gerät gespeichert, keine IP-Adresse wird gespeichert.
 * Einbinden: <script defer src="https://reneschauspiel.github.io/pm-demo/klick/pm-klick.js"></script>
 * Klicks markieren: <a data-pm-event="demo-pdf-mail">  ·  eigene Ereignisse: window.pmKlick("demo-video-start")
 * Firma: aus ?f= oder utm_content, sonst aus dem Pfad (/pm-demo/<slug>/).
 */
(function () {
  if (window.pmKlick) return;
  var URL_RPC = "https://cqefeoikecnxxiedwgxc.supabase.co/rest/v1/rpc/log_web_click";
  var KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNxZWZlb2lrZWNueHhpZWR3Z3hjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODg4NzcyOTMsImV4cCI6MjEwNDQ1MzI5M30.H_ZiN4y1wZod6MtfstNf8mhKaLXHkOFnfWCDATRzlss";
  var q = new URLSearchParams(location.search);
  var teile = location.pathname.split("/").filter(Boolean);
  var firma = q.get("f") || q.get("utm_content") || (teile[0] === "pm-demo" && teile[1] && teile[1] !== "klick" ? teile[1] : "");
  if (firma === "direkt") firma = "";
  var ua = navigator.userAgent;
  var geraet = /iPad|Tablet/i.test(ua) ? "tablet" : /Mobi|Android|iPhone/i.test(ua) ? "handy" : "desktop";
  var browser = /Edg\//.test(ua) ? "Edge" : /Firefox\//.test(ua) ? "Firefox" : /Chrome\//.test(ua) ? "Chrome" : /Safari\//.test(ua) ? "Safari" : "andere";
  var os = /Windows/.test(ua) ? "Windows" : /Android/.test(ua) ? "Android" : /iPhone|iPad|iOS/.test(ua) ? "iOS" : /Mac OS/.test(ua) ? "macOS" : /Linux/.test(ua) ? "Linux" : "andere";
  var sitzung = Math.random().toString(36).slice(2, 12); // nur für diesen Seitenaufruf, wird nicht gespeichert
  var ref = "";
  try { ref = document.referrer ? new URL(document.referrer).hostname : ""; } catch (e) {}
  if (/(^|\.)localhost$|127\.0\.0\.1/.test(location.hostname)) return; // keine Testaufrufe zählen

  function senden(event) {
    var id = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : sitzung + "-" + Date.now() + "-" + Math.random();
    try {
      fetch(URL_RPC, {
        method: "POST", keepalive: true,
        headers: { "Content-Type": "application/json", apikey: KEY, Authorization: "Bearer " + KEY },
        body: JSON.stringify({ p: {
          id: id, event: event, firma: firma, quelle: q.get("utm_source"), medium: q.get("utm_medium"),
          kampagne: q.get("utm_campaign"), stelle: q.get("utm_term"), seite: location.hostname + location.pathname,
          referrer: ref, geraet: geraet, browser: browser, os: os, sitzung: sitzung } })
      }).catch(function () {});
    } catch (e) {}
  }
  window.pmKlick = senden;
  senden("seitenaufruf");
  document.addEventListener("click", function (e) {
    var el = e.target.closest && e.target.closest("[data-pm-event],a[href^='tel:'],a[href^='mailto:']");
    if (!el) return;
    senden(el.getAttribute("data-pm-event") || (el.getAttribute("href").indexOf("tel:") === 0 ? "klick-telefon" : "klick-mail"));
  }, true);
  // Videos: Start, Hälfte, Ende je Seitenaufruf einmal melden
  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll("video").forEach(function (v) {
      var st = false, halb = false, ende = false;
      v.addEventListener("play", function () { if (!st) { st = true; senden("demo-video-start"); } });
      v.addEventListener("timeupdate", function () { if (!halb && v.duration && v.currentTime > v.duration / 2) { halb = true; senden("demo-video-50"); } });
      v.addEventListener("ended", function () { if (!ende) { ende = true; senden("demo-video-ende"); } });
    });
  });
})();
