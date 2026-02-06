(function() {
    // 1. Loading Animation / Skeleton Screen
    window.addEventListener('load', function() {
        const loader = document.querySelector('.loading-screen');
        if (loader) {
            loader.style.opacity = '0';
            setTimeout(() => loader.style.display = 'none', 500);
        }
    });

    // 2. Real-time Smooth Parallax (optimized)
    function setupSmoothParallax() {
        const mq = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
        if (mq && mq.matches) return;

        const coarse = window.matchMedia && window.matchMedia('(hover: none), (pointer: coarse)');
        if (coarse && coarse.matches) return;

        try {
            const dm = navigator.deviceMemory || 0;
            const hc = navigator.hardwareConcurrency || 0;
            if ((dm && dm <= 2) || (hc && hc <= 4)) return;
        } catch (_) {
            // noop
        }

        const items = Array.from(document.querySelectorAll('[data-parallax]'));
        if (!items.length) return;

        let raf = 0;
        function apply() {
            raf = 0;
            const scrolled = window.pageYOffset || 0;
            const vh = window.innerHeight || 0;
            items.forEach(item => {
                const r = item.getBoundingClientRect();
                if (r.bottom < 0 || r.top > vh) return;
                const speed = parseFloat(item.getAttribute('data-parallax') || '0.25');
                const yPos = -(scrolled * speed);
                item.style.transform = `translate3d(0, ${yPos}px, 0)`;
                item.style.willChange = 'transform';
            });
        }

        function onScroll() {
            if (raf) return;
            raf = requestAnimationFrame(apply);
        }

        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll);
        apply();
    }

    // 3. Text Reveal Logic (Splitting text for span animations)
    function setupTextReveal() {
        const titles = document.querySelectorAll('.heroTitle:not(.processed)');
        titles.forEach(title => {
            const text = title.textContent.trim();
            title.innerHTML = `<span>${text}</span>`;
            title.classList.add('processed');
        });
    }

    // 4. Form Validation & Success/Error Feedback
    function setupFeedbackAnimations() {
        const form = document.getElementById('contactForm');
        if (!form) return;

        const status = document.getElementById('formStatus');

        function setStatus(msg, ok) {
            if (!status) return;
            status.textContent = msg;
            status.style.color = ok ? 'rgba(11,11,15,.75)' : 'rgba(176,0,0,.72)';
        }

        function shake() {
            form.classList.remove('error-shake');
            // Force reflow
            void form.offsetWidth;
            form.classList.add('error-shake');
            setTimeout(() => form.classList.remove('error-shake'), 520);
        }

        function success() {
            form.classList.remove('success-pop');
            void form.offsetWidth;
            form.classList.add('success-pop');
            setTimeout(() => form.classList.remove('success-pop'), 620);
        }

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = form.querySelector('#name');
            const phone = form.querySelector('#phone');
            const msg = form.querySelector('#msg');

            const n = name && name.value ? name.value.trim() : '';
            const p = phone && phone.value ? phone.value.trim() : '';
            const m = msg && msg.value ? msg.value.trim() : '';

            if (n.length < 2 || p.length < 8 || m.length < 6) {
                setStatus('تحقق من البيانات (الاسم/الهاتف/الرسالة).', false);
                shake();
                return;
            }

            setStatus('تم الإرسال (عرض تجريبي).', true);
            success();
            form.reset();
        });
    }

    // 5. Scrollytelling (lightweight)
    function setupScrollytelling() {
        const wrap = document.querySelector('.scrolly');
        if (!wrap) return;

        const text = document.getElementById('scrollyText');
        const fill = document.getElementById('scrollyFill');
        const steps = Array.from(wrap.querySelectorAll('.step'));
        if (!steps.length || !text || !fill) return;

        const copy = [
            'واجهة نظيفة مثل Apple.',
            'Scroll reveal + parallax ناعم.',
            'Micro-interactions سريعة.',
            'قابل للتوسعة لكل أقسام FOJ.'
        ];

        let raf = 0;
        function apply() {
            raf = 0;
            const vh = window.innerHeight || 1;
            let active = 0;
            steps.forEach((s, i) => {
                const r = s.getBoundingClientRect();
                const mid = r.top + r.height * 0.5;
                const inBand = mid > vh * 0.18 && mid < vh * 0.82;
                if (inBand) active = i;
            });

            text.textContent = copy[Math.min(active, copy.length - 1)];
            fill.style.width = String(((active + 1) / steps.length) * 100) + '%';
        }

        function onScroll() {
            if (raf) return;
            raf = requestAnimationFrame(apply);
        }

        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll);
        apply();
    }

    function init() {
        setupSmoothParallax();
        setupTextReveal();
        setupFeedbackAnimations();
        setupScrollytelling();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
