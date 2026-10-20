(function () {
    'use strict';
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ---------- Boot sequence ---------- */
    var boot = document.getElementById('boot');
    var bootLog = document.getElementById('bootLog');
    var lines = [
        '> esp32.boot()  ............ OK',
        '> wifi.connect("kerala") ... OK',
        '> firebase.link() .......... OK',
        '> signal: kerala -> berlin . LOCKED',
        '> loading shalbin.dev'
    ];
    var seen = false;
    try { seen = sessionStorage.getItem('booted') === '1'; } catch (e) {}
    function closeBoot() {
        if (boot.classList.contains('done')) return;
        boot.classList.add('done');
        try { sessionStorage.setItem('booted', '1'); } catch (e) {}
        revealHero();
    }
    if (reduce || seen) {
        boot.classList.add('done');
    } else {
        var i = 0;
        (function type() {
            if (boot.classList.contains('done')) return;
            if (i < lines.length) { bootLog.textContent += lines[i++] + '\n'; setTimeout(type, 260); }
            else setTimeout(closeBoot, 450);
        })();
        boot.addEventListener('click', closeBoot);
    }

    /* ---------- Reveal on scroll ---------- */
    var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.15 });
    var rvs = document.querySelectorAll('.rv');
    function revealHero() {
        document.querySelectorAll('.hero .rv').forEach(function (el, k) {
            setTimeout(function () { el.classList.add('in'); }, 120 * k);
        });
    }
    rvs.forEach(function (el) { if (!el.closest('.hero')) io.observe(el); });
    if (boot.classList.contains('done')) revealHero();

    /* ---------- Rail active section ---------- */
    var links = document.querySelectorAll('.rail a');
    var sio = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
            if (e.isIntersecting) {
                links.forEach(function (a) { a.classList.toggle('on', a.dataset.s === e.target.dataset.sec); });
            }
        });
    }, { threshold: 0.5 });
    document.querySelectorAll('[data-sec]').forEach(function (s) { sio.observe(s); });

    /* ---------- IST clock ---------- */
    var clock = document.getElementById('clock');
    function tick() {
        try { clock.textContent = new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Kolkata' }); } catch (e) {}
    }
    tick(); setInterval(tick, 1000);

    /* ---------- Cursor spotlight ---------- */
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
        window.addEventListener('mousemove', function (e) {
            document.documentElement.style.setProperty('--mx', e.clientX + 'px');
            document.documentElement.style.setProperty('--my', e.clientY + 'px');
        });
    }

    /* ---------- Globe ---------- */
    var cv = document.getElementById('globe');
    var ctx = cv.getContext('2d');
    var W, H, DPR, pts = [];
    var rad = function (d) { return d * Math.PI / 180; };
    var ll = function (lat, lon) { lat = rad(lat); lon = rad(lon); return [Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon)]; };
    var KERALA = { lat: 9.99, lon: 76.58 };
    var BERLIN = { lat: 52.52, lon: 13.4 };
    var kv = ll(KERALA.lat, KERALA.lon), bv = ll(BERLIN.lat, BERLIN.lon);

    function build() {
        var n = window.innerWidth < 700 ? 700 : 1400;
        pts = [];
        var ga = Math.PI * (3 - Math.sqrt(5));
        for (var k = 0; k < n; k++) {
            var y = 1 - (k / (n - 1)) * 2, r = Math.sqrt(1 - y * y), th = ga * k;
            pts.push([Math.cos(th) * r, y, Math.sin(th) * r]);
        }
    }
    function resize() {
        DPR = Math.min(window.devicePixelRatio || 1, 2);
        W = window.innerWidth; H = window.innerHeight;
        cv.width = W * DPR; cv.height = H * DPR;
        cv.style.width = W + 'px'; cv.style.height = H + 'px';
        ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
        build();
    }
    resize();
    window.addEventListener('resize', resize);

    var mouseX = 0, mouseY = 0;
    window.addEventListener('mousemove', function (e) { mouseX = e.clientX / W - 0.5; mouseY = e.clientY / H - 0.5; });

    function xf(v, yaw, pitch) {
        var x = v[0] * Math.cos(yaw) + v[2] * Math.sin(yaw);
        var z = -v[0] * Math.sin(yaw) + v[2] * Math.cos(yaw);
        var y = v[1] * Math.cos(pitch) - z * Math.sin(pitch);
        z = v[1] * Math.sin(pitch) + z * Math.cos(pitch);
        return [x, y, z];
    }
    function arcPoint(t) {
        var d = bv[0] * kv[0] + bv[1] * kv[1] + bv[2] * kv[2];
        var w = Math.acos(Math.max(-1, Math.min(1, d))), s = Math.sin(w);
        var a = Math.sin((1 - t) * w) / s, b = Math.sin(t * w) / s;
        var lift = 1 + 0.28 * Math.sin(Math.PI * t);
        return [(a * kv[0] + b * bv[0]) * lift, (a * kv[1] + b * bv[1]) * lift, (a * kv[2] + b * bv[2]) * lift];
    }

    function frame(ms) {
        var t = reduce ? 0 : ms / 1000;
        var sy = window.scrollY, p = Math.min(1, sy / (H * 0.9));
        var wide = W > 900;
        var cx = wide ? W * (0.7 - 0.2 * p) : W * 0.5;
        var cy = H * (wide ? 0.52 : 0.76 - 0.12 * p);
        var R = Math.min(W, H) * (wide ? 0.4 : 0.3) * (1 + 0.15 * p);

        var yaw = -rad(KERALA.lon) + Math.sin(t * 0.18) * 0.5 + sy * 0.0016 + mouseX * 0.4;
        var pitch = rad(KERALA.lat) * 0.7 + mouseY * 0.25;

        cv.style.opacity = String(Math.max(0.16, 1 - 0.84 * p));
        ctx.clearRect(0, 0, W, H);

        // sphere outline + glow
        var g = ctx.createRadialGradient(cx, cy, R * 0.6, cx, cy, R * 1.25);
        g.addColorStop(0, 'rgba(56,225,255,0)'); g.addColorStop(0.8, 'rgba(56,225,255,0.07)'); g.addColorStop(1, 'rgba(56,225,255,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R * 1.25, 0, 6.2832); ctx.fill();
        ctx.strokeStyle = 'rgba(120,170,220,0.22)'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(cx, cy, R, 0, 6.2832); ctx.stroke();

        // dots
        for (var i = 0; i < pts.length; i++) {
            var q = xf(pts[i], yaw, pitch);
            if (q[2] < -0.05) continue;
            var a = 0.12 + 0.6 * q[2];
            ctx.fillStyle = 'rgba(150,215,255,' + a.toFixed(3) + ')';
            ctx.fillRect(cx + q[0] * R, cy - q[1] * R, 1.6, 1.6);
        }

        // arc
        var prev = null;
        ctx.lineWidth = 1.4;
        for (var s = 0; s <= 60; s++) {
            var ap = xf(arcPoint(s / 60), yaw, pitch);
            var px = cx + ap[0] * R, py = cy - ap[1] * R;
            if (prev && ap[2] > -0.05) {
                ctx.strokeStyle = 'rgba(56,225,255,0.75)';
                ctx.beginPath(); ctx.moveTo(prev[0], prev[1]); ctx.lineTo(px, py); ctx.stroke();
            }
            prev = [px, py];
        }
        // packet
        var pk = xf(arcPoint((t * 0.22) % 1), yaw, pitch);
        if (pk[2] > -0.05) {
            ctx.fillStyle = '#ffffff';
            ctx.beginPath(); ctx.arc(cx + pk[0] * R, cy - pk[1] * R, 2.6, 0, 6.2832); ctx.fill();
        }

        // pins
        function pin(v, col, label, pulse) {
            var q = xf(v, yaw, pitch);
            if (q[2] < 0) return;
            var x = cx + q[0] * R, y = cy - q[1] * R;
            if (pulse) {
                var ph = (t % 2) / 2;
                ctx.strokeStyle = 'rgba(255,106,61,' + (0.6 * (1 - ph)).toFixed(3) + ')';
                ctx.beginPath(); ctx.arc(x, y, 4 + ph * 26, 0, 6.2832); ctx.stroke();
            }
            ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, 4, 0, 6.2832); ctx.fill();
            ctx.font = '500 11px JetBrains Mono, monospace';
            ctx.fillStyle = 'rgba(232,238,245,0.85)';
            ctx.fillText(label, x + 12, y + 4);
        }
        pin(kv, '#ff6a3d', 'KERALA', true);
        pin(bv, '#38e1ff', 'BERLIN', false);

        requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);

})();
