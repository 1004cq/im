(() => {
  const isEnglish = document.documentElement.lang.toLowerCase().startsWith('en');
  const moreToggle = document.querySelector('[data-more-toggle]');
  const moreMenu = document.querySelector('#more-menu');
  const moreCloseControls = moreMenu ? Array.from(moreMenu.querySelectorAll('[data-more-dismiss]')) : [];

  const themeButtons = Array.from(document.querySelectorAll('[data-theme-toggle]'));
  const themeColor = document.querySelector('meta[name="theme-color"]');
  const themeStorageKey = 'imimchat-theme';
  const themePictures = Array.from(document.querySelectorAll('[data-theme-picture]'));
  const updateThemePictures = (theme) => {
    const isDark = theme === 'dark';
    themePictures.forEach((picture) => {
      const source = picture.querySelector('source');
      const image = picture.querySelector('img');
      if (!source || !image) return;

      const sourceSet = isDark ? source.dataset.darkSrcset : source.dataset.lightSrcset;
      const imageSource = isDark ? image.dataset.darkSrc : image.dataset.lightSrc;
      if (sourceSet) source.srcset = sourceSet;
      if (imageSource) image.src = imageSource;
    });
  };
  const setTheme = (theme, persist = false) => {
    const isDark = theme === 'dark';
    document.documentElement.dataset.theme = isDark ? 'dark' : 'light';
    if (themeColor) themeColor.setAttribute('content', isDark ? '#101621' : '#ffffff');
    updateThemePictures(theme);
    themeButtons.forEach((button) => {
      const label = isDark
        ? (isEnglish ? 'Switch to light mode' : '切换到浅色模式')
        : (isEnglish ? 'Switch to dark mode' : '切换到深色模式');
      button.setAttribute('aria-pressed', String(isDark));
      button.setAttribute('aria-label', label);
      button.title = label;
    });
    if (persist) {
      try { window.localStorage.setItem(themeStorageKey, isDark ? 'dark' : 'light'); }
      catch (error) { /* Keep the current-page choice if storage is unavailable. */ }
    }
  };
  let savedTheme = 'light';
  try { savedTheme = window.localStorage.getItem(themeStorageKey) === 'dark' ? 'dark' : 'light'; }
  catch (error) { /* The light theme remains the safe default. */ }
  setTheme(savedTheme);
  themeButtons.forEach((button) => {
    button.addEventListener('click', () => {
      setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark', true);
    });
  });

  if (moreToggle instanceof HTMLButtonElement && moreMenu instanceof HTMLElement) {
    const closeMoreMenu = (restoreFocus = false) => {
      moreMenu.hidden = true;
      moreToggle.setAttribute('aria-expanded', 'false');
      if (restoreFocus) moreToggle.focus();
    };

    moreToggle.addEventListener('click', () => {
      const shouldOpen = moreMenu.hidden;
      moreMenu.hidden = !shouldOpen;
      moreToggle.setAttribute('aria-expanded', String(shouldOpen));
      if (shouldOpen) moreMenu.querySelector('.more-menu-link')?.focus();
    });

    moreCloseControls.forEach((control) => {
      control.addEventListener('click', () => closeMoreMenu(true));
    });

    moreMenu.querySelectorAll('.more-menu-link').forEach((link) => {
      link.addEventListener('click', () => closeMoreMenu(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !moreMenu.hidden) closeMoreMenu(true);
    });
  }

  const initializeNonCritical = () => {
  document.querySelectorAll('.policy-content').forEach((article, articleIndex) => {
    const headings = Array.from(article.querySelectorAll('h2'));
    if (!headings.length || !article.parentElement) return;

    const layout = document.createElement('div');
    layout.className = 'policy-layout';

    const toc = document.createElement('aside');
    toc.className = 'policy-toc';
    const title = document.createElement('strong');
    title.textContent = isEnglish ? 'On this page' : '本页目录';
    const nav = document.createElement('nav');
    nav.setAttribute('aria-label', isEnglish ? 'Sections on this page' : '本页章节');

    headings.forEach((heading, index) => {
      if (!heading.id) heading.id = `policy-${articleIndex + 1}-section-${index + 1}`;
      const link = document.createElement('a');
      link.href = `#${heading.id}`;
      link.textContent = heading.textContent.trim();
      nav.append(link);
    });

    toc.append(title, nav);
    article.before(layout);
    layout.append(toc, article);
  });

  const form = document.querySelector('#contact-form');
  const feedback = document.querySelector('#contact-feedback');
  if (form instanceof HTMLFormElement) {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      if (!form.reportValidity()) return;

      const data = new FormData(form);
      const name = String(data.get('name') || '').trim();
      const phone = String(data.get('phone') || '').trim();
      const email = String(data.get('email') || '').trim();
      const messageText = String(data.get('message') || '').trim();
      const subject = isEnglish ? `Message from the imimchat website: ${name}` : `imimchat 官网留言：${name}`;
      const body = isEnglish
        ? [`Name: ${name}`, `Phone: ${phone || 'Not provided'}`, `Email: ${email || 'Not provided'}`, '', 'Message:', messageText].join('\n')
        : [`姓名：${name}`, `电话：${phone || '未填写'}`, `邮箱：${email || '未填写'}`, '', '留言内容：', messageText].join('\n');

      if (feedback) feedback.textContent = isEnglish
        ? 'Opening your email app. Please review the recipient, admin@imim.chat, and the message before sending.'
        : '正在打开邮件应用。请检查收件人 admin@imim.chat 与邮件内容后再发送。';
      window.location.href = `mailto:admin@imim.chat?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    });
  }

  const demo = document.querySelector('#encryption-demo');
  if (demo) {
    const trigger = demo.querySelector('[data-demo-trigger]');
    const steps = Array.from(demo.querySelectorAll('[data-demo-step]'));
    const message = demo.querySelector('[data-demo-message]');
    const status = demo.querySelector('[data-demo-status]');
    const plainText = isEnglish ? 'Shall we meet tomorrow? I’ll send you the address.' : '明天见面吗？我把地址发给你。';
    const illustratedCipher = '••• 9F2A · 71C8 · 4D0B •••';
    let timer = null;

    trigger?.addEventListener('click', () => {
      if (timer) window.clearTimeout(timer);
      demo.classList.add('is-running');
      trigger.setAttribute('aria-busy', 'true');
      trigger.textContent = isEnglish ? 'Demo in progress…' : '演示进行中…';

      const frames = [
        { step: 0, text: plainText, statusText: isEnglish ? 'Sending device: example message text' : '发送设备：消息示意文本' },
        { step: 1, text: illustratedCipher, statusText: isEnglish ? 'In transit: an illustrative encrypted appearance' : '传输过程：以密文外观作概念示意' },
        { step: 2, text: plainText, statusText: isEnglish ? 'Receiving device: readable text in this concept flow' : '接收设备：概念流程回到可读文本' },
      ];

      let index = 0;
      const showFrame = () => {
        const frame = frames[index];
        steps.forEach((item, itemIndex) => item.classList.toggle('is-active', itemIndex === frame.step));
        if (message) message.textContent = frame.text;
        if (status) status.textContent = frame.statusText;
        index += 1;
        if (index < frames.length) {
          timer = window.setTimeout(showFrame, 1100);
        } else {
          timer = window.setTimeout(() => {
            demo.classList.remove('is-running');
            trigger.removeAttribute('aria-busy');
            trigger.textContent = isEnglish ? 'Replay the flow' : '再看一次流程';
          }, 800);
        }
      };

      showFrame();
    });
  }
  };

  const scheduleNonCritical = (callback) => {
    if ('requestIdleCallback' in window) {
      window.requestIdleCallback(callback, { timeout: 1200 });
    } else {
      window.setTimeout(callback, 80);
    }
  };

  scheduleNonCritical(initializeNonCritical);
})();
