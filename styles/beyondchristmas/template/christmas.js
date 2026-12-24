/* Beyond Christmas, by Beyondchat Team */
(function () {
	'use strict';
	var doc = document;

	function each(list, fn) { Array.prototype.forEach.call(list, fn); }
	function ready(fn) { if (doc.readyState !== 'loading') { fn(); } else { doc.addEventListener('DOMContentLoaded', fn); } }

	/* ---- categories: Hide / Show, remembered in this browser ---- */
	function categories() {
		var KEY = 'beyondchristmas-closed', closed = [];
		try { closed = JSON.parse(localStorage.getItem(KEY)) || []; } catch (err) {}
		if (!Array.isArray(closed)) { closed = []; }
		each(doc.querySelectorAll('.bc-cat'), function (cat) {
			var button = cat.querySelector('.bc-exit'), id = cat.getAttribute('data-cat');
			if (!button) { return; }
			function set(shut) {
				cat.classList.toggle('bc-shut', shut);
				button.setAttribute('aria-expanded', String(!shut));
				button.firstElementChild.textContent = button.getAttribute(shut ? 'data-show' : 'data-hide');
			}
			button.hidden = false;
			set(closed.indexOf(id) !== -1);
			button.addEventListener('click', function () {
				var shut = !cat.classList.contains('bc-shut');
				set(shut);
				closed = closed.filter(function (x) { return x !== id; });
				if (shut) { closed.push(id); }
				try { localStorage.setItem(KEY, JSON.stringify(closed)); } catch (err) {}
			});
		});
	}

	/* ---- header: the search button opens its field first, and a tagline that would be cut off is left out ---- */
	function header() {
		var field = doc.querySelector('.bc-find .inputbox'), go = doc.querySelector('.bc-find .button-search');
		if (field && go) {
			var open = false;
			go.addEventListener('mousedown', function () { open = doc.activeElement === field; });
			/* e.detail is 0 for the Enter key, which should still submit */
			go.addEventListener('click', function (e) {
				if (e.detail && !open && !field.value) { e.preventDefault(); field.focus(); }
			});
		}
		var tagline = doc.querySelector('.bc-tagline');
		if (!tagline) { return; }
		function fit() {
			tagline.classList.remove('bc-cut');
			tagline.classList.toggle('bc-cut', tagline.scrollWidth > tagline.clientWidth + 1);
		}
		fit();
		window.addEventListener('resize', fit);
		if (doc.fonts && doc.fonts.ready) { doc.fonts.ready.then(fit); }
	}

	/* ---- menu: tabs that don't fit move into "More" ---- */
	function menu() {
		var tabs = doc.getElementById('bc-tabs'), more = doc.getElementById('quick-links'), box = doc.getElementById('bc-overflow');
		if (!tabs || !more || !box) { return; }
		var items = [], child = tabs.firstElementChild, width = 0;
		for (; child; child = child.nextElementSibling) { if (child !== more) { items.push(child); } }

		function fit() {
			if (more.classList.contains('dropdown-visible')) { return; }
			items.forEach(function (li) { tabs.insertBefore(li, more); });
			more.classList.remove('bc-empty');
			var n = items.length;
			while (n > 1 && tabs.scrollWidth > tabs.clientWidth + 1) {
				n--;
				box.insertBefore(items[n], box.firstElementChild);
			}
			more.classList.toggle('bc-empty', !box.children.length);
			tabs.classList.add('bc-fitted');
		}
		fit();
		window.addEventListener('resize', function () { if (window.innerWidth !== width) { width = window.innerWidth; fit(); } });
		if (doc.fonts && doc.fonts.ready) { doc.fonts.ready.then(fit); }

		/* mark the tab of a saved search ("New posts", "Unanswered") while it is open */
		var here = /[?&]search_id=(\w+)/.exec(location.search);
		if (here && !tabs.querySelector('.bc-here')) {
			items.some(function (li) {
				var a = li.querySelector('a');
				if (a && a.href.indexOf('search_id=' + here[1]) !== -1) { li.classList.add('bc-here'); return true; }
			});
		}
		each(doc.querySelectorAll('.bc-here > a'), function (a) { a.setAttribute('aria-current', 'page'); });
	}

	/* ---- phpBB opens the drop-downs; this tells screen readers about it, and Escape closes them ---- */
	function dropdowns() {
		each(doc.querySelectorAll('.bc-nav .dropdown-container'), function (box) {
			var trigger = box.querySelector('.dropdown-trigger');
			if (!trigger || !window.MutationObserver) { return; }
			trigger.setAttribute('aria-expanded', 'false');
			new MutationObserver(function () {
				trigger.setAttribute('aria-expanded', String(box.classList.contains('dropdown-visible')));
			}).observe(box, { attributes: true, attributeFilter: ['class'] });
		});
		doc.addEventListener('keydown', function (e) {
			if (e.key !== 'Escape') { return; }
			var open = doc.querySelector('.bc-nav .dropdown-visible > .dropdown-trigger');
			if (open) { open.click(); open.focus(); }
		});
	}

	/* ---- page-load bar ----
	   Only for real page loads: AJAX actions, downloads, anchors and new tabs are skipped.
	   It clears itself after 12 seconds or when the page is shown again. */
	function progress() {
		var bar = doc.getElementById('bc-bar'), timer = null;
		if (!bar) { return; }
		function stop() { clearTimeout(timer); bar.classList.remove('on'); }
		function start() { bar.classList.add('on'); clearTimeout(timer); timer = setTimeout(stop, 12000); }
		window.addEventListener('pageshow', stop);
		doc.addEventListener('click', function (e) {
			var a = e.target.closest && e.target.closest('a[href]');
			if (!a || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === '_blank' || a.hasAttribute('download')) { return; }
			var h = a.getAttribute('href');
			if (!h || h.charAt(0) === '#' || !/^https?:$/.test(a.protocol) || a.hasAttribute('data-ajax') || a.classList.contains('dropdown-trigger')) { return; }
			if (a.host !== location.host || /(^|\/)(download\/file|feed)\.php/.test(h)) { return; }
			if (a.pathname === location.pathname && a.search === location.search && a.hash) { return; }
			setTimeout(function () { if (!e.defaultPrevented) { start(); } }, 0);
		});
		doc.addEventListener('submit', function (e) {
			if (e.target.hasAttribute('data-ajax') || e.target.target === '_blank') { return; }
			setTimeout(function () { if (!e.defaultPrevented) { start(); } }, 0);
		});
	}

	/* ---- readable colours ----
	   Pale group colours and [color=yellow] text vanish on a light card. Any inline
	   colour under 4.5:1 contrast is mixed towards black until it passes. */
	function parse(s) {
		var m = /rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)/.exec(s || '');
		return m ? [+m[1], +m[2], +m[3]] : null;
	}
	function lum(c) {
		var a = c.map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
		return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2];
	}
	function contrast(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
	var PANEL = [247, 239, 225];
	function lighten(c) {
		var k = 0, out = c;
		while (k < 1 && contrast(out, PANEL) < 4.5) {
			k += 0.08;
			out = c.map(function (v) { return Math.max(0, Math.round(v * (1 - k))); });
		}
		return 'rgb(' + out.join(',') + ')';
	}
	function colours(scope) {
		each(scope.querySelectorAll('.content [style*="color"], .signature [style*="color"], .username-coloured, a[style*="color"], span[style*="color"]'), function (el) {
			if (el.closest('.bc-nav, .bc-sub')) { return; } // these sit on red, not on a light card
			var c = parse(getComputedStyle(el).color);
			if (c && contrast(c, PANEL) < 4.5) { el.style.setProperty('color', lighten(c), 'important'); }
		});
	}

	/* ---- snow: one canvas over the page, with an on/off switch that is remembered ---- */
	function snow() {
		var KEY = 'beyondchristmas-snow', button = doc.querySelector('.bc-snow-toggle'), saved = null;
		var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		try { saved = localStorage.getItem(KEY); } catch (err) {}
		/* people who asked for less motion, or to save data, start without snow and can switch it on */
		var on = saved ? saved === 'on' : !still && !(navigator.connection && navigator.connection.saveData);
		var canvas = null, ctx = null, flakes = [], frame = 0, last = 0, w = 0, h = 0;

		function flake(anywhere) {
			var depth = Math.random();
			return { x: Math.random() * w, y: anywhere ? Math.random() * h : -8, r: 0.8 + depth * 2.2, v: 18 + depth * 34, sway: 6 + Math.random() * 18, phase: Math.random() * 6.283 };
		}
		function size() {
			var ratio = Math.min(window.devicePixelRatio || 1, 2);
			w = window.innerWidth; h = window.innerHeight;
			canvas.width = w * ratio; canvas.height = h * ratio;
			ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
			var count = Math.min(w < 700 ? 40 : 110, Math.round(w * h / 13000));
			while (flakes.length < count) { flakes.push(flake(true)); }
			flakes.length = count;
		}
		function draw(now) {
			var dt = Math.min((now - (last || now)) / 1000, 0.05);
			last = now;
			ctx.clearRect(0, 0, w, h);
			/* a pale blue-white reads as snow on the red cards and on the cream page alike */
			ctx.fillStyle = '#d6e4f4';
			flakes.forEach(function (f, i) {
				f.y += f.v * dt; f.phase += dt;
				if (f.y > h + 8) { flakes[i] = f = flake(false); }
				ctx.globalAlpha = 0.45 + f.r / 6;
				ctx.beginPath();
				ctx.arc(f.x + Math.sin(f.phase) * f.sway, f.y, f.r, 0, 6.283);
				ctx.fill();
			});
			frame = requestAnimationFrame(draw);
		}
		function start() {
			if (!canvas) {
				canvas = doc.createElement('canvas');
				canvas.className = 'bc-snow';
				canvas.setAttribute('aria-hidden', 'true');
				ctx = canvas.getContext('2d');
				if (!ctx) { canvas = null; return; }
				window.addEventListener('resize', function () { if (on) { size(); } });
			}
			doc.body.appendChild(canvas);
			size();
			last = 0;
			cancelAnimationFrame(frame);
			frame = requestAnimationFrame(draw);
		}
		function stop() {
			cancelAnimationFrame(frame);
			if (canvas && canvas.parentNode) { canvas.parentNode.removeChild(canvas); }
		}
		if (button) {
			button.hidden = false;
			button.setAttribute('aria-pressed', String(on));
			button.addEventListener('click', function () {
				on = !on;
				button.setAttribute('aria-pressed', String(on));
				try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch (err) {}
				if (on) { start(); } else { stop(); }
			});
		}
		if (on) { start(); }
	}

	/* ---- countdown to Christmas Day, on the visitor's own clock ---- */
	function countdown() {
		var box = doc.querySelector('.bc-count');
		if (!box) { return; }
		var title = box.querySelector('.bc-count-title'), list = box.querySelector('ol'), units = {};
		each(box.querySelectorAll('[data-unit]'), function (el) { units[el.getAttribute('data-unit')] = el; });
		function tick() {
			var now = new Date(), month = now.getMonth(), day = now.getDate();
			var greeting = month === 11 && day >= 25 ? (day <= 26 ? 'merry' : 'newyear') : (month === 0 && day === 1 ? 'newyear' : '');
			title.textContent = box.getAttribute('data-' + (greeting || 'lead'));
			list.hidden = !!greeting;
			if (greeting) { return; }
			var left = Math.max(0, Math.floor((new Date(now.getFullYear(), 11, 25) - now) / 1000));
			units.d.textContent = Math.floor(left / 86400);
			units.h.textContent = Math.floor(left / 3600) % 24;
			units.m.textContent = Math.floor(left / 60) % 60;
			units.s.textContent = left % 60;
		}
		tick();
		box.hidden = false;
		setInterval(tick, 1000);
	}

	/* ---- the welcome: the presents hold the latest posts, and the greeting takes turns ---- */
	function welcome() {
		var hand = doc.querySelector('.bc-hand');
		if (hand && !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) {
			var words = hand.getAttribute('data-words').split('|'), turn = 0;
			setInterval(function () {
				hand.classList.add('bc-fade');
				setTimeout(function () { turn = (turn + 1) % words.length; hand.textContent = words[turn]; hand.classList.remove('bc-fade'); }, 350);
			}, 5000);
		}
		var gifts = doc.querySelectorAll('.bc-gifts a'), posts = [];
		if (!gifts.length) { return; }
		each(doc.querySelectorAll('.forums dd.lastpost'), function (cell) {
			var time = cell.querySelector('time'), link = cell.querySelector('.bc-when'), by = cell.querySelector('.bc-by'), title = cell.querySelector('.lastsubject');
			if (!time || !link || !by) { return; }
			posts.push({ at: Date.parse(time.getAttribute('datetime')) || 0, href: link.href, by: by.textContent.trim(), title: title ? title.textContent.trim() : link.textContent.trim() });
		});
		posts.sort(function (a, b) { return b.at - a.at; });
		var seen = {}, repeats = [];
		posts = posts.filter(function (p) { if (seen[p.by]) { repeats.push(p); return false; } seen[p.by] = true; return true; }).concat(repeats);
		each(gifts, function (a, i) {
			var post = posts[i];
			if (!post) { return; }
			a.href = post.href;
			a.querySelector('span').textContent = post.by;
			a.querySelector('em').textContent = post.title;
			a.setAttribute('aria-label', post.title + ', ' + post.by);
		});
	}

	/* ---- a candy cane that fills as you read, and the bauble that takes you back up ---- */
	function scrolling() {
		var candy = doc.createElement('div'), up = doc.querySelector('.bc-up'), waiting = false;
		candy.className = 'bc-candy';
		candy.setAttribute('aria-hidden', 'true');
		doc.body.appendChild(candy);
		function paint() {
			var max = doc.documentElement.scrollHeight - window.innerHeight, y = window.pageYOffset;
			waiting = false;
			candy.style.width = (max > 0 ? Math.min(100, y / max * 100) : 0) + '%';
			if (up) { up.classList.toggle('on', y > 500); }
		}
		window.addEventListener('scroll', function () { if (!waiting) { waiting = true; requestAnimationFrame(paint); } }, { passive: true });
		paint();
	}

	ready(function () {
		welcome();
		scrolling();
		snow();
		countdown();
		categories();
		header();
		menu();
		dropdowns();
		progress();
		colours(doc);
		/* posts that phpBB loads later (quick edit, preview, post review) */
		if (window.jQuery) { window.jQuery(doc).ajaxComplete(function () { colours(doc); }); }
	});
})();
