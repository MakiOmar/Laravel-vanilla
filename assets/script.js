document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.copy-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
            const codeEl = btn.closest('.code-block').querySelector('pre code');
            if (!codeEl) return;
            try {
                await navigator.clipboard.writeText(codeEl.textContent);
                const original = btn.textContent;
                btn.textContent = 'Copied!';
                setTimeout(() => { btn.textContent = original; }, 1500);
            } catch {
                btn.textContent = 'Error';
            }
        });
    });

    const links = Array.from(document.querySelectorAll('.nav-link'))
        .filter((l) => (l.getAttribute('href') || '').startsWith('#'));
    const sections = links.map((l) => document.querySelector(l.getAttribute('href'))).filter(Boolean);

    const onScroll = () => {
        const scrollPos = window.scrollY + 120;
        let current = sections[0];
        for (const sec of sections) {
            if (sec.offsetTop <= scrollPos) current = sec;
        }
        links.forEach((l) => l.classList.toggle('active', current && l.getAttribute('href') === '#' + current.id));
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
});
