/*
 * journey.js
 * The Journey banner: a live scene that shows how far your company has come,
 * from a single small planet all the way out to the wider universe.
 * Each era has its own scene; reaching a new era plays a zoom-out transition
 * and a chapter title card.
 */

Game.journey = (function(){

    var TAU = Math.PI * 2;

    var ERAS = [
        { key: 'earth',    chapter: 'Chapter I',    title: 'Earthbound',          short: 'Earth',    hue: 200,
          blurb: 'A single small planet, and a company with big ideas.',
          objective: function(){ return 'Build up your industry, research rocketry and launch a rocket to the Moon.'; } },
        { key: 'moon',     chapter: 'Chapter II',   title: 'The Lunar Frontier',  short: 'Moon',     hue: 220,
          blurb: 'Your first footprints beyond the sky.',
          objective: function(){ return 'Fuel your rockets and explore Venus, Mars or the Asteroid Belt.'; } },
        { key: 'inner',    chapter: 'Chapter III',  title: 'The Inner Worlds',    short: 'Inner',    hue: 30,
          blurb: 'Mines on Mars, refineries above Venus, haulers in the belt.',
          objective: function(){ return 'Push past the Asteroid Belt and reach Jupiter.'; } },
        { key: 'outer',    chapter: 'Chapter IV',   title: 'Giants of the Deep',  short: 'Outer',    hue: 265,
          blurb: 'The whole solar system answers to you now.',
          objective: function(){ return 'Unlock Dyson technology at the Sol Center and build your first segment.'; } },
        { key: 'forge',    chapter: 'Chapter V',    title: 'The Star Forge',      short: 'Sun',      hue: 42,
          blurb: 'You have begun to wrap the Sun itself in machinery.',
          objective: function(){ return 'Activate the Communications wonder and explore a neighbouring star.'; } },
        { key: 'stars',    chapter: 'Chapter VI',   title: 'Between the Stars',   short: 'Stars',    hue: 205,
          blurb: 'Your fleets cross the dark between suns.',
          objective: function(){ return 'Conquer 3 star systems (' + conqueredCount() + ' / 3).'; } },
        { key: 'galaxy',   chapter: 'Chapter VII',  title: 'Galactic Dominion',   short: 'Galaxy',   hue: 285,
          blurb: 'Whole arms of the galaxy fly your company\'s colours.',
          objective: function(){ return 'Build a Dyson Sphere, then rebirth through the Stargaze tab.'; } },
        { key: 'universe', chapter: 'Chapter VIII', title: 'Master of the Cosmos', short: 'Universe', hue: 320,
          blurb: 'Reborn by the Overlord, your empire spans galaxies.',
          objective: function(){
              var total = 0, owned = 0, stars = Game.interstellar && Game.interstellar.stars ? Game.interstellar.stars.entries : {};
              for (var id in stars) { total++; if (stars[id].owned) owned++; }
              return 'Claim every star system (' + owned + ' / ' + total + ') and keep growing your Dark Matter.';
          } }
    ];

    var instance = {
        era: 0,
        displayedEra: 0,
        transition: null,      // {from, to, start}
        canvas: null,
        ctx: null,
        width: 0,
        height: 0,
        dpr: 1,
        running: false,
        lastFrame: 0,
        reducedMotion: false,
        stars: [],
        galaxy: [],
        cosmos: [],
        neighbours: [],
        swarm: [],
        belt: [],
        continents: [],
        titleTimer: null
    };

    function conqueredCount() {
        return (Game.interstellar && Game.interstellar.stars && Game.interstellar.stars.systemsConquered) || 0;
    }

    function has(arr, value) {
        return arr && arr.indexOf(value) !== -1;
    }

    // Seeded random so scenes look the same every load
    var seed = 7;
    function rand() {
        seed = (seed * 16807) % 2147483647;
        return (seed - 1) / 2147483646;
    }

    /********************
    ** Era detection   **
    ********************/

    instance.computeEra = function() {
        var rebirths = Game.statistics && Game.statistics.entries.rebirthCount ? Game.statistics.entries.rebirthCount.valueAlltime : 0;
        if (rebirths >= 1) return 7;
        if (conqueredCount() >= 3) return 6;

        var starExplored = false;
        if (Game.interstellar && Game.interstellar.stars) {
            for (var id in Game.interstellar.stars.entries) {
                if (Game.interstellar.stars.entries[id].explored) { starExplored = true; break; }
            }
        }
        if (starExplored) return 5;
        if (dyson > 0 || ring > 0 || swarm > 0 || sphere > 0) return 4;

        var outer = ['jupiter', 'saturn', 'uranus', 'neptune', 'pluto', 'kuiperBelt'];
        for (var i = 0; i < outer.length; i++) if (has(explored, outer[i])) return 3;
        if (has(explored, 'venus') || has(explored, 'mars') || has(explored, 'asteroidBelt')) return 2;
        if (has(explored, 'moon') || rocketLaunched === true) return 1;
        return 0;
    };

    /********************
    ** Setup           **
    ********************/

    instance.buildData = function() {
        seed = 7;
        var i;
        this.stars = [];
        for (i = 0; i < 260; i++) {
            this.stars.push({ x: rand(), y: rand(), r: rand() * 1.1 + 0.25, tw: rand() * TAU, depth: rand() });
        }
        this.continents = [];
        for (i = 0; i < 15; i++) {
            var lobes = [];
            for (var lb = 0; lb < 6; lb++) lobes.push([(rand() - 0.5) * 1.6, (rand() - 0.5) * 1.2, 0.35 + rand() * 0.5]);
            this.continents.push({ lon: rand() * TAU, lat: (rand() - 0.5) * 1.5, size: 0.15 + rand() * 0.17, lobes: lobes, dry: rand() < 0.3 });
        }
        this.clouds = [];
        for (i = 0; i < 26; i++) this.clouds.push({ lon: rand() * TAU, lat: (rand() - 0.5) * 1.8, w: 0.12 + rand() * 0.3, h: 0.03 + rand() * 0.04 });
        this.galaxyBlobs = [];
        for (i = 0; i < 70; i++) { var dd = Math.pow(rand(), 0.6); this.galaxyBlobs.push({ d: dd, a: (i % 2) * Math.PI + dd * 3.4 + (rand() - 0.5) * 0.5 }); }
        this.belt = [];
        for (i = 0; i < 220; i++) this.belt.push({ a: rand() * TAU, r: 0.9 + rand() * 0.2, s: 0.4 + rand() });
        this.swarm = [];
        for (i = 0; i < 420; i++) this.swarm.push({ a: rand() * TAU, tilt: (rand() - 0.5) * Math.PI, ring: Math.floor(rand() * 5), speed: 0.15 + rand() * 0.25 });
        this.neighbours = [];
        for (i = 0; i < 16; i++) {
            var ang = rand() * TAU, dist = 0.25 + rand() * 0.75;
            this.neighbours.push({ x: Math.cos(ang) * dist, y: Math.sin(ang) * dist * 0.55, hue: [30, 200, 0, 50, 220][Math.floor(rand() * 5)], size: 1 + rand() * 1.6 });
        }
        this.galaxy = [];
        for (i = 0; i < 1600; i++) {
            var arm = i % 3;
            var d = Math.pow(rand(), 0.7);
            var a = arm * TAU / 3 + d * 4.2 + (rand() - 0.5) * 0.55 * (1 - d * 0.5);
            this.galaxy.push({ d: d, a: a, s: rand() * 1.2 + 0.3, hue: d < 0.25 ? 40 : (rand() < 0.75 ? 220 : 300) });
        }
        this.cosmos = [];
        for (i = 0; i < 22; i++) {
            this.cosmos.push({ x: rand() * 1.6 - 0.8, y: rand() * 1.1 - 0.55, r: 0.03 + rand() * 0.07, rot: rand() * TAU, tilt: 0.3 + rand() * 0.6, hue: 200 + rand() * 140 });
        }
    };

    instance.initialise = function() {
        this.canvas = document.getElementById('journeyCanvas');
        if (!this.canvas || !this.canvas.getContext) return;
        this.ctx = this.canvas.getContext('2d');
        this.buildData();

        var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
        this.reducedMotion = !!(mq && mq.matches);
        if (mq && mq.addEventListener) {
            mq.addEventListener('change', function(e){ instance.reducedMotion = e.matches; });
        }

        this.buildTrack();
        this.era = this.computeEra();
        this.displayedEra = this.era;
        // Remember what has already been celebrated so reloading never replays a chapter card
        var seen = Game.settings.entries.journeyEra;
        if (typeof seen !== 'number' || seen > this.era) {
            Game.settings.set('journeyEra', this.era);
        } else if (seen < this.era) {
            this.displayedEra = seen;
        }
        this.applyEraText(this.displayedEra);
        // Slim by default so the game itself stays above the fold
        this.setCollapsed(Game.settings.entries.journeyCollapsed !== false);

        var self = this;
        window.addEventListener('resize', function(){ self.resize(); });
        document.addEventListener('visibilitychange', function(){ if (!document.hidden) self.start(); });
        this.resize();
        this.start();
    };

    instance.buildTrack = function() {
        var track = document.getElementById('journeyTrack');
        if (!track) return;
        var html = [];
        for (var i = 0; i < ERAS.length; i++) {
            html.push('<li class="jt-node" data-era="' + i + '" title="' + ERAS[i].chapter + ': ' + ERAS[i].title + '">' +
                '<span class="jt-dot"></span><span class="jt-label">' + ERAS[i].short + '</span></li>');
        }
        track.innerHTML = html.join('');
    };

    instance.applyEraText = function(era) {
        var e = ERAS[era];
        $('#journeyChapter').text(e.chapter);
        $('#journeyTitle').text(e.title);
        $('#journeyBlurb').text(e.blurb);
        this.updateObjective();
        document.body.style.setProperty('--era-hue', e.hue);
        // Only eras already reached are named; the next one is a single unknown step
        $('#journeyTrack .jt-node').each(function(){
            var n = parseInt(this.getAttribute('data-era'), 10);
            var isNext = n === era + 1;
            this.className = 'jt-node' + (n < era ? ' done' : '') + (n === era ? ' current' : '') + (isNext ? ' unknown' : '');
            this.style.display = n > era + 1 ? 'none' : '';
            this.setAttribute('title', isNext ? 'Undiscovered' : ERAS[n].chapter + ': ' + ERAS[n].title);
            $(this).find('.jt-label').text(isNext ? '?' : ERAS[n].short);
        });
    };

    instance.updateObjective = function() {
        var e = ERAS[this.displayedEra];
        $('#journeyObjective').text(e.objective());
    };

    instance.toggle = function() {
        this.setCollapsed(!$('#journey').hasClass('collapsed'));
    };

    instance.setCollapsed = function(collapsed, temporary) {
        $('#journey').toggleClass('collapsed', collapsed);
        $('#journeyToggle').attr('aria-expanded', collapsed ? 'false' : 'true')
            .attr('aria-label', collapsed ? 'Expand journey banner' : 'Collapse journey banner');
        if (!temporary) Game.settings.set('journeyCollapsed', collapsed);
        var self = this;
        setTimeout(function(){ self.resize(); }, 320);
    };

    instance.resize = function() {
        if (!this.canvas) return;
        var rect = this.canvas.getBoundingClientRect();
        this.dpr = Math.min(window.devicePixelRatio || 1, 2);
        this.width = Math.max(1, rect.width);
        this.height = Math.max(1, rect.height);
        this.canvas.width = Math.round(this.width * this.dpr);
        this.canvas.height = Math.round(this.height * this.dpr);
        this.draw(performance.now() / 1000);
    };

    /********************
    ** Loop            **
    ********************/

    instance.start = function() {
        if (this.running || !this.ctx) return;
        this.running = true;
        var self = this;
        var loop = function(now) {
            if (document.hidden) { self.running = false; return; }
            // ~30fps normally; a slow tick for reduced motion keeps transitions legible
            var minGap = self.reducedMotion && !self.transition ? 1000 : 33;
            if (now - self.lastFrame >= minGap) {
                self.lastFrame = now;
                self.draw(now / 1000);
            }
            requestAnimationFrame(loop);
        };
        requestAnimationFrame(loop);
    };

    instance.update = function() {
        if (!this.ctx) return;
        var era = this.computeEra();
        if (era > this.displayedEra && !this.transition) {
            this.advanceTo(this.displayedEra + 1);
        } else if (era < this.displayedEra && !this.transition) {
            // A save was imported/reset; snap without ceremony
            this.displayedEra = era;
            Game.settings.set('journeyEra', era);
            this.applyEraText(era);
        }
        this.era = era;
        this.updateObjective();
    };

    instance.advanceTo = function(era) {
        this.transition = { from: this.displayedEra, to: era, start: performance.now() / 1000, duration: this.reducedMotion ? 1.2 : 3.2 };
        this.displayedEra = era;
        Game.settings.set('journeyEra', era);
        var self = this;
        setTimeout(function(){ self.applyEraText(era); }, this.reducedMotion ? 300 : 1200);
        this.showTitleCard(era);
    };

    instance.showTitleCard = function(era) {
        var card = document.getElementById('journeyCard');
        if (!card) return;
        $('#journeyCardChapter').text(ERAS[era].chapter);
        $('#journeyCardTitle').text(ERAS[era].title);
        card.classList.remove('is-visible');
        void card.offsetWidth;
        card.classList.add('is-visible');
        clearTimeout(this.titleTimer);
        // Open up for the new chapter, then return to the slim strip if that is how the player had it
        var self = this;
        var reCollapse = $('#journey').hasClass('collapsed');
        if (reCollapse) this.setCollapsed(false, true);
        this.titleTimer = setTimeout(function(){
            card.classList.remove('is-visible');
            if (reCollapse && Game.settings.entries.journeyCollapsed !== false) {
                setTimeout(function(){ self.setCollapsed(true, true); }, 2500);
            }
        }, 4600);
    };

    /********************
    ** Drawing         **
    ********************/

    function easeInOut(p) { return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; }

    instance.draw = function(t) {
        var ctx = this.ctx;
        if (!ctx) return;
        var w = this.width, h = this.height;
        var motion = this.reducedMotion ? 0 : 1;
        var time = this.reducedMotion ? 0 : t;

        ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);

        var cx = w * (w > 700 ? 0.72 : 0.62);
        var cy = h * 0.5;
        var unit = Math.min(h, w * 0.5);

        // Back starfield
        this.drawStarfield(ctx, w, h, time);

        if (this.transition) {
            var p = Math.min(1, (t - this.transition.start) / this.transition.duration);
            var e = easeInOut(p);
            var fromScale = motion ? 1 - 0.8 * e : 1;
            var toScale = motion ? 3.2 - 2.2 * e : 1;
            this.drawScene(this.transition.from, ctx, cx, cy, unit * fromScale, time, 1 - e);
            this.drawScene(this.transition.to, ctx, cx, cy, unit * toScale, time, e);
            if (p >= 1) this.transition = null;
        } else {
            this.drawScene(this.displayedEra, ctx, cx, cy, unit, time, 1);
        }

        // Legibility scrim for the text column
        var narrow = w < 700;
        var g = ctx.createLinearGradient(0, 0, w * (narrow ? 1 : 0.62), 0);
        g.addColorStop(0, 'rgba(9, 12, 26, 0.94)');
        g.addColorStop(0.55, narrow ? 'rgba(9, 12, 26, 0.8)' : 'rgba(9, 12, 26, 0.72)');
        g.addColorStop(1, 'rgba(9, 12, 26, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
    };

    instance.drawStarfield = function(ctx, w, h, t) {
        for (var i = 0; i < this.stars.length; i++) {
            var s = this.stars[i];
            var a = 0.35 + 0.45 * (0.5 + 0.5 * Math.sin(t * (0.6 + s.depth) + s.tw));
            ctx.fillStyle = 'rgba(220, 230, 255,' + a.toFixed(3) + ')';
            var x = (s.x * w + t * 2 * s.depth) % w;
            ctx.fillRect(x, s.y * h, s.r, s.r);
        }
    };

    instance.drawScene = function(era, ctx, cx, cy, u, t, alpha) {
        if (alpha <= 0.01 || u <= 0) return;
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
        switch (era) {
            case 0: this.drawEarthScene(ctx, cx, cy, u, t); break;
            case 1: this.drawMoonScene(ctx, cx, cy, u, t); break;
            case 2: this.drawInnerScene(ctx, cx, cy, u, t); break;
            case 3: this.drawOuterScene(ctx, cx, cy, u, t); break;
            case 4: this.drawForgeScene(ctx, cx, cy, u, t); break;
            case 5: this.drawStarsScene(ctx, cx, cy, u, t); break;
            case 6: this.drawGalaxyScene(ctx, cx, cy, u, t); break;
            case 7: this.drawUniverseScene(ctx, cx, cy, u, t); break;
        }
        ctx.restore();
    };

    function glow(ctx, x, y, r, color, strength) {
        var g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, color.replace('A', strength));
        g.addColorStop(1, color.replace('A', 0));
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    }

    instance.drawPlanetEarth = function(ctx, x, y, r, t, detailed) {
        // Atmosphere
        glow(ctx, x, y, r * 1.35, 'rgba(90, 170, 255, A)', 0.35);

        ctx.save();
        ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip();

        // Ocean
        var og = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r);
        og.addColorStop(0, '#3fa3e8');
        og.addColorStop(0.6, '#1b5fae');
        og.addColorStop(1, '#0b2c63');
        ctx.fillStyle = og;
        ctx.fillRect(x - r, y - r, r * 2, r * 2);

        // Continents on a rotating sphere
        var rot = t * 0.12;
        for (var i = 0; i < this.continents.length; i++) {
            var c = this.continents[i];
            for (var k = 0; k < c.lobes.length; k++) {
                var lobe = c.lobes[k];
                var lon = c.lon + rot + lobe[0] * c.size * 1.4;
                var z = Math.cos(lon);
                if (z < 0) continue;
                var lat = c.lat * 0.7 + lobe[1] * c.size;
                var px = x + r * Math.sin(lon) * Math.cos(lat);
                var py = y + r * Math.sin(lat);
                var rr = r * c.size * lobe[2];
                ctx.fillStyle = c.dry && k % 2 ? '#b9a466' : (k % 3 === 0 ? '#2f8a4a' : '#3c9f55');
                ctx.beginPath();
                ctx.ellipse(px, py, rr * Math.max(0.15, z), rr * Math.cos(lat) * 0.9 + 0.5, 0, 0, TAU);
                ctx.fill();
            }
        }
        // Polar caps
        ctx.fillStyle = 'rgba(240, 248, 255, 0.9)';
        ctx.beginPath(); ctx.ellipse(x, y - r * 0.97, r * 0.42, r * 0.13, 0, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.ellipse(x, y + r * 0.98, r * 0.34, r * 0.1, 0, 0, TAU); ctx.fill();

        if (detailed) {
            // Soft clouds drift slightly faster than the ground
            ctx.save();
            ctx.filter = 'blur(' + Math.max(1, r * 0.025).toFixed(1) + 'px)';
            ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
            var crot = t * 0.16;
            for (var q = 0; q < this.clouds.length; q++) {
                var cl = this.clouds[q];
                var clon = cl.lon + crot;
                var cz = Math.cos(clon);
                if (cz < 0.05) continue;
                var clat = cl.lat * 0.7;
                ctx.beginPath();
                ctx.ellipse(x + r * Math.sin(clon) * Math.cos(clat), y + r * Math.sin(clat), r * cl.w * cz, r * cl.h, 0, 0, TAU);
                ctx.fill();
            }
            ctx.restore();
        }

        // Night side
        var ng = ctx.createLinearGradient(x - r * 0.4, y - r * 0.2, x + r, y + r * 0.3);
        ng.addColorStop(0, 'rgba(2, 6, 20, 0)');
        ng.addColorStop(0.55, 'rgba(2, 6, 20, 0.55)');
        ng.addColorStop(1, 'rgba(2, 6, 20, 0.92)');
        ctx.fillStyle = ng;
        ctx.fillRect(x - r, y - r, r * 2, r * 2);

        if (detailed) {
            // City lights on the night side
            for (var j = 0; j < this.continents.length; j++) {
                var cc = this.continents[j];
                var l2 = cc.lon + rot;
                if (Math.cos(l2) < 0.2) continue;
                var qx = x + r * Math.sin(l2) * Math.cos(cc.lat * 0.62);
                var qy = y + r * Math.sin(cc.lat * 0.62);
                if (qx < x + r * 0.25) continue;
                ctx.fillStyle = 'rgba(255, 200, 110, 0.85)';
                ctx.fillRect(qx, qy, 1.4, 1.4);
                ctx.fillRect(qx + 3, qy + 2, 1.2, 1.2);
            }
        }
        ctx.restore();

        // Rim light
        ctx.strokeStyle = 'rgba(150, 210, 255, 0.55)';
        ctx.lineWidth = Math.max(1, r * 0.02);
        ctx.beginPath(); ctx.arc(x, y, r, Math.PI * 0.75, Math.PI * 1.6); ctx.stroke();
    };

    instance.drawEarthScene = function(ctx, cx, cy, u, t) {
        // Sunlight from the upper left
        glow(ctx, cx - u * 1.2, cy - u * 0.6, u * 1.1, 'rgba(255, 210, 150, A)', 0.12);
        this.drawPlanetEarth(ctx, cx, cy, u * 0.34, t, true);
        // A lone satellite: the company's first step
        var a = t * 0.5;
        var sx = cx + Math.cos(a) * u * 0.46, sy = cy + Math.sin(a) * u * 0.14;
        if (Math.sin(a) > -0.2 || Math.abs(Math.cos(a)) > 0.8) {
            ctx.fillStyle = 'rgba(255,255,255,0.9)';
            ctx.fillRect(sx - 1, sy - 1, 2.5, 2.5);
        }
    };

    function drawMoon(ctx, x, y, r) {
        var g = ctx.createRadialGradient(x - r * 0.4, y - r * 0.4, r * 0.1, x, y, r);
        g.addColorStop(0, '#e9e6df');
        g.addColorStop(1, '#6f6c69');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(80,78,75,0.45)';
        ctx.beginPath(); ctx.arc(x + r * 0.2, y - r * 0.1, r * 0.22, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(x - r * 0.25, y + r * 0.3, r * 0.15, 0, TAU); ctx.fill();
    }

    instance.drawMoonScene = function(ctx, cx, cy, u, t) {
        var a = t * 0.25;
        var orx = u * 0.62, ory = u * 0.17;
        ctx.strokeStyle = 'rgba(160, 190, 255, 0.22)';
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.ellipse(cx, cy, orx, ory, -0.12, 0, TAU); ctx.stroke();

        var mx = cx + Math.cos(a) * orx, my = cy + Math.sin(a) * ory - Math.cos(a) * orx * 0.12;
        var behind = Math.sin(a) < 0;
        if (behind) drawMoon(ctx, mx, my, u * 0.055);
        this.drawPlanetEarth(ctx, cx, cy, u * 0.2, t, true);
        if (!behind) drawMoon(ctx, mx, my, u * 0.065);

        // Supply run from Earth to the Moon
        var p = (t * 0.18) % 1;
        var rx = cx + (mx - cx) * p, ry = cy + (my - cy) * p - Math.sin(p * Math.PI) * u * 0.08;
        ctx.fillStyle = 'rgba(255, 190, 110, 0.95)';
        ctx.beginPath(); ctx.arc(rx, ry, 1.6, 0, TAU); ctx.fill();
    };

    function drawSun(ctx, x, y, r, t) {
        glow(ctx, x, y, r * 4, 'rgba(255, 170, 60, A)', 0.28);
        glow(ctx, x, y, r * 1.8, 'rgba(255, 220, 140, A)', 0.6);
        var g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, '#fffbe8');
        g.addColorStop(0.7, '#ffd36b');
        g.addColorStop(1, '#ff9f2e');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(x, y, r * (1 + 0.015 * Math.sin(t * 2)), 0, TAU); ctx.fill();
    }

    function orbit(ctx, x, y, rx, tilt) {
        ctx.beginPath(); ctx.ellipse(x, y, rx, rx * tilt, 0, 0, TAU); ctx.stroke();
    }

    function planet(ctx, x, y, r, c1, c2) {
        var g = ctx.createRadialGradient(x - r * 0.4, y - r * 0.4, r * 0.1, x, y, r);
        g.addColorStop(0, c1); g.addColorStop(1, c2);
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    }

    instance.drawInnerScene = function(ctx, cx, cy, u, t) {
        var tilt = 0.34;
        var sx = cx - u * 0.15;
        ctx.strokeStyle = 'rgba(160, 190, 255, 0.16)';
        ctx.lineWidth = 1;
        var bodies = [
            { d: 0.22, s: 1.6, r: 0.018, c: ['#d8c7b5', '#6f5f53'] },
            { d: 0.36, s: 1.1, r: 0.03, c: ['#ffe2a8', '#b3793a'] },
            { d: 0.52, s: 0.8, r: 0.032, c: ['#7fc8ff', '#1d4f99'] },
            { d: 0.68, s: 0.6, r: 0.024, c: ['#ffb08a', '#a33c22'] }
        ];
        drawSun(ctx, sx, cy, u * 0.09, t);
        for (var i = 0; i < bodies.length; i++) orbit(ctx, sx, cy, u * bodies[i].d * 1.6, tilt);
        // Asteroid belt
        for (var k = 0; k < this.belt.length; k++) {
            var b = this.belt[k];
            var ang = b.a + t * 0.05 * b.s;
            var rr = u * 0.84 * 1.6 * b.r;
            ctx.fillStyle = 'rgba(200, 190, 170, 0.55)';
            ctx.fillRect(sx + Math.cos(ang) * rr, cy + Math.sin(ang) * rr * tilt, 1.2, 1.2);
        }
        for (var j = 0; j < bodies.length; j++) {
            var body = bodies[j];
            var a = t * 0.2 * body.s + j * 1.7;
            planet(ctx, sx + Math.cos(a) * u * body.d * 1.6, cy + Math.sin(a) * u * body.d * 1.6 * tilt, Math.max(1.5, u * body.r), body.c[0], body.c[1]);
        }
    };

    instance.drawOuterScene = function(ctx, cx, cy, u, t) {
        var tilt = 0.3;
        ctx.strokeStyle = 'rgba(160, 190, 255, 0.13)';
        ctx.lineWidth = 1;
        drawSun(ctx, cx, cy, u * 0.04, t);
        var bodies = [
            { d: 0.1, s: 1.4, r: 0.008, c: ['#7fc8ff', '#1d4f99'] },
            { d: 0.14, s: 1.2, r: 0.007, c: ['#ffb08a', '#a33c22'] },
            { d: 0.32, s: 0.5, r: 0.03, c: ['#f3d2a2', '#9b6a3c'] },
            { d: 0.5, s: 0.38, r: 0.025, c: ['#f5e3b0', '#b08f4f'], ring: true },
            { d: 0.68, s: 0.28, r: 0.017, c: ['#bff3f5', '#4a9fae'] },
            { d: 0.84, s: 0.22, r: 0.016, c: ['#8fb2ff', '#2a49b8'] }
        ];
        for (var i = 0; i < bodies.length; i++) orbit(ctx, cx, cy, u * bodies[i].d * 1.5, tilt);
        // Kuiper belt haze
        for (var k = 0; k < this.belt.length; k++) {
            var b = this.belt[k];
            var ang = b.a + t * 0.015 * b.s;
            var rr = u * 1.02 * 1.5 * b.r;
            ctx.fillStyle = 'rgba(170, 190, 230, 0.35)';
            ctx.fillRect(cx + Math.cos(ang) * rr, cy + Math.sin(ang) * rr * tilt, 1, 1);
        }
        for (var j = 0; j < bodies.length; j++) {
            var body = bodies[j];
            var a = t * 0.15 * body.s + j * 2.1;
            var px = cx + Math.cos(a) * u * body.d * 1.5, py = cy + Math.sin(a) * u * body.d * 1.5 * tilt;
            var pr = Math.max(1.2, u * body.r);
            planet(ctx, px, py, pr, body.c[0], body.c[1]);
            if (body.ring) {
                ctx.strokeStyle = 'rgba(240, 220, 170, 0.7)';
                ctx.lineWidth = Math.max(1, pr * 0.25);
                ctx.beginPath(); ctx.ellipse(px, py, pr * 2, pr * 0.6, -0.3, 0, TAU); ctx.stroke();
                ctx.strokeStyle = 'rgba(160, 190, 255, 0.13)';
                ctx.lineWidth = 1;
            }
        }
    };

    instance.drawForgeScene = function(ctx, cx, cy, u, t) {
        var R = u * 0.3;
        var progress = Math.min(1, 0.25 + (ring > 0 ? 0.2 : 0) + (swarm > 0 ? 0.25 : 0) + (sphere > 0 ? 0.3 : 0) + Math.min(0.2, dyson / 250));
        // Back half of the swarm
        this.drawSwarm(ctx, cx, cy, R, t, progress, false);
        drawSun(ctx, cx, cy, u * 0.13, t);
        // Lattice arcs: the sphere taking shape
        ctx.strokeStyle = 'rgba(255, 210, 140, 0.35)';
        ctx.lineWidth = 1;
        var arcs = Math.round(3 + progress * 9);
        for (var i = 0; i < arcs; i++) {
            var ang = (i / arcs) * Math.PI + t * 0.05;
            ctx.beginPath();
            ctx.ellipse(cx, cy, R * 0.82, R * 0.82 * Math.abs(Math.cos(ang)) + 0.5, 0, 0, Math.PI * (0.4 + progress * 1.6));
            ctx.stroke();
        }
        this.drawSwarm(ctx, cx, cy, R, t, progress, true);
    };

    instance.drawSwarm = function(ctx, cx, cy, R, t, progress, front) {
        var count = Math.floor(this.swarm.length * progress);
        for (var i = 0; i < count; i++) {
            var s = this.swarm[i];
            var a = s.a + t * s.speed;
            var z = Math.sin(a);
            if ((z > 0) !== front) continue;
            var rr = R * (0.85 + s.ring * 0.07);
            var x = cx + Math.cos(a) * rr;
            var y = cy + Math.sin(a) * rr * Math.sin(s.tilt) * 0.9;
            ctx.fillStyle = front ? 'rgba(255, 230, 170, 0.9)' : 'rgba(255, 200, 120, 0.35)';
            ctx.fillRect(x, y, front ? 1.8 : 1.2, front ? 1.8 : 1.2);
        }
    };

    instance.drawStarsScene = function(ctx, cx, cy, u, t) {
        var span = u * 1.25;
        var owned = conqueredCount();
        // Home star
        drawSun(ctx, cx, cy, u * 0.025, t);
        for (var i = 0; i < this.neighbours.length; i++) {
            var n = this.neighbours[i];
            var x = cx + n.x * span, y = cy + n.y * span;
            var isOwned = i < owned;
            var isExplored = i < owned + 3;
            if (isExplored) {
                // Animated travel lanes
                ctx.strokeStyle = isOwned ? 'rgba(94, 225, 255, 0.7)' : 'rgba(180, 200, 255, 0.38)';
                ctx.setLineDash([4, 6]);
                ctx.lineDashOffset = -t * 12;
                ctx.lineWidth = 1;
                ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(x, y); ctx.stroke();
                ctx.setLineDash([]);
            }
            glow(ctx, x, y, n.size * 7, 'hsla(' + n.hue + ', 90%, 70%, A)', 0.35);
            ctx.fillStyle = 'hsl(' + n.hue + ', 80%, 88%)';
            ctx.beginPath(); ctx.arc(x, y, n.size, 0, TAU); ctx.fill();
            if (isOwned) {
                ctx.strokeStyle = 'rgba(94, 225, 255, 0.8)';
                ctx.beginPath(); ctx.arc(x, y, n.size + 5, 0, TAU); ctx.stroke();
            }
        }
        // A fleet in transit
        var target = this.neighbours[(Math.floor(t / 6)) % Math.max(1, Math.min(this.neighbours.length, owned + 3))];
        var p = (t % 6) / 6;
        ctx.fillStyle = 'rgba(255, 190, 110, 0.95)';
        ctx.beginPath(); ctx.arc(cx + target.x * span * p, cy + target.y * span * p, 1.8, 0, TAU); ctx.fill();
    };

    instance.drawGalaxyScene = function(ctx, cx, cy, u, t) {
        var R = u * 0.95;
        var rot = t * 0.02;
        glow(ctx, cx, cy, R * 0.45, 'rgba(255, 220, 160, A)', 0.4);
        for (var i = 0; i < this.galaxy.length; i++) {
            var s = this.galaxy[i];
            var a = s.a + rot * (1.4 - s.d);
            var x = cx + Math.cos(a) * s.d * R;
            var y = cy + Math.sin(a) * s.d * R * 0.42;
            ctx.fillStyle = 'hsla(' + s.hue + ', 70%, 82%, ' + (0.4 + (1 - s.d) * 0.55).toFixed(2) + ')';
            ctx.fillRect(x, y, s.s, s.s);
        }
        // Your territory: a pulsing region on one arm
        var ha = 1.1 + rot * 0.9;
        var hx = cx + Math.cos(ha) * R * 0.5, hy = cy + Math.sin(ha) * R * 0.5 * 0.42;
        var pulse = 0.5 + 0.5 * Math.sin(t * 1.5);
        glow(ctx, hx, hy, R * (0.16 + 0.03 * pulse), 'rgba(94, 225, 255, A)', 0.35);
        ctx.strokeStyle = 'rgba(94, 225, 255, 0.75)';
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(hx, hy, 4 + pulse * 2, 0, TAU); ctx.stroke();
    };

    instance.drawUniverseScene = function(ctx, cx, cy, u, t) {
        var span = u * 1.1;
        // Cosmic web filaments
        ctx.strokeStyle = 'rgba(170, 140, 255, 0.12)';
        ctx.lineWidth = 1;
        for (var i = 0; i < this.cosmos.length; i++) {
            for (var j = i + 1; j < this.cosmos.length; j++) {
                var a = this.cosmos[i], b = this.cosmos[j];
                var dx = a.x - b.x, dy = a.y - b.y;
                if (dx * dx + dy * dy < 0.12) {
                    ctx.beginPath(); ctx.moveTo(cx + a.x * span, cy + a.y * span); ctx.lineTo(cx + b.x * span, cy + b.y * span); ctx.stroke();
                }
            }
        }
        var rebirths = Game.statistics && Game.statistics.entries.rebirthCount ? Game.statistics.entries.rebirthCount.valueAlltime : 1;
        var claimed = Math.min(this.cosmos.length, 1 + rebirths * 2 + conqueredCount());
        for (var k = 0; k < this.cosmos.length; k++) {
            var g = this.cosmos[k];
            var x = cx + g.x * span, y = cy + g.y * span, r = g.r * span;
            var own = k < claimed;
            glow(ctx, x, y, r * 1.4, (own ? 'rgba(94, 225, 255, A)' : 'hsla(' + g.hue + ', 70%, 70%, A)'), own ? 0.4 : 0.2);
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(g.rot + t * 0.03);
            ctx.scale(1, g.tilt);
            ctx.fillStyle = own ? 'rgba(190, 245, 255, 0.85)' : 'hsla(' + g.hue + ', 60%, 85%, 0.6)';
            for (var bl = 0; bl < this.galaxyBlobs.length; bl++) {
                var gb = this.galaxyBlobs[bl];
                ctx.fillRect(Math.cos(gb.a) * gb.d * r, Math.sin(gb.a) * gb.d * r, 1.3, 1.3);
            }
            ctx.fillStyle = own ? 'rgba(220, 250, 255, 0.95)' : 'hsla(' + g.hue + ', 60%, 92%, 0.85)';
            ctx.beginPath(); ctx.arc(0, 0, Math.max(1.5, r * 0.12), 0, TAU); ctx.fill();
            ctx.restore();
        }
    };

    instance.debugSetEra = function(era) {
        this.advanceTo(Math.max(0, Math.min(ERAS.length - 1, era)));
    };

    instance.ERAS = ERAS;
    return instance;
}());
