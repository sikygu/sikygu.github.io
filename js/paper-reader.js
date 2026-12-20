(() => {
  if (!window.HTMLDialogElement) return;
  const section = document.querySelector('#publications');
  const articles = [...section.querySelectorAll('.paper')].filter(item => paperPreviews[item.id]);
  const icon = path => `<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`;
  const eye = icon('M2 12Q12 -4 22 12Q12 28 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0');
  const copy = icon('M9 9H21V21H9zM5 15H3V3H15V5');
  const views = document.createElement('div');
  views.className = 'paper-views';
  views.setAttribute('role','group');
  views.setAttribute('aria-label','Publication layout');
  views.innerHTML = `
    <button type="button" title="Cards" aria-label="Cards" aria-pressed="true">${icon('M3 4H9V10H3zM3 14H9V20H3zM13 5H21M13 9H18M13 15H21M13 19H18')}</button>
    <button type="button" title="List" aria-label="List" aria-pressed="false">${icon('M3 5H4M3 12H4M3 19H4M8 5H21M8 12H21M8 19H21')}
    </button>`;
  section.querySelector('.heading').append(views);
  section.classList.add('with-cards');
  const buttons = [...views.querySelectorAll('button')];
  buttons.forEach((button,index)=>button.addEventListener('click',()=>{
    section.classList.toggle('with-cards',index===0);
    buttons.forEach(item=>item.setAttribute('aria-pressed',item===button));
  }));

  const reader = document.createElement('dialog');
  reader.className = 'paper-reader';
  reader.setAttribute('aria-labelledby','reader-title');
  reader.innerHTML = `
    <div class="reader-bar">
      <span class="reader-venue"></span>
      <button type="button" class="reader-mode"></button>
      <div class="reader-controls">
        <button type="button" aria-label="Previous paper">${icon('M15 5L8 12L15 19')}</button>
        <span class="reader-index" aria-live="polite"></span>
        <button type="button" aria-label="Next paper">${icon('M9 5L16 12L9 19')}</button>
      </div>
      <button type="button" class="reader-close" aria-label="Close preview" autofocus>${icon('M5 5L19 19M19 5L5 19')}</button>
    </div>
    <div class="reader-body">
      <h2 id="reader-title" aria-live="polite"></h2>
      <p class="reader-authors"></p><p class="reader-source"></p>
      <div class="reader-content">
        <figure><div class="reader-figure"></div><figcaption></figcaption></figure>
        <div class="reader-text"><h3></h3><p></p></div>
      </div>
    </div>
    <div class="reader-links"></div>`;
  document.body.append(reader);
  const get = selector=>reader.querySelector(selector);
  const viewer = paperPDF.attach(reader,icon);
  const mode = get('.reader-mode');
  let preferPDF = true;
  function showMode(pdf) {
    preferPDF=pdf;
    const id=results[position].id;
    mode.hidden=!paperPDF.available(id);
    if (pdf && !mode.hidden) {
      mode.textContent='Overview';
      viewer.open(id);
    } else {
      viewer.close();
      mode.textContent='Read PDF';
    }
  }
  mode.onclick=()=>showMode(!reader.classList.contains('reading-pdf'));
  const [previous,next] = reader.querySelectorAll('.reader-controls button');
  let results, position;

  function citeButton(article) {
    const button = document.createElement('button');
    button.className = 'cite-paper';
    button.type = 'button';
    button.innerHTML = copy + '<span aria-live="polite">Cite</span>';
    button.title = 'Copy citation';
    const label = button.querySelector('span');
    let timer;
    button.addEventListener('click', async () => {
      const authors = article.querySelector('.authors').textContent.replaceAll('†','');
      const title = article.querySelector('h3').textContent;
      const venue = article.querySelector('.venue').textContent.replace(' · ', ', ');
      const url = article.querySelector('a[href*="doi.org/"],a[href*="arxiv.org/"]')?.href;
      const text = `${authors}. ${title}. ${venue}.${url ? ' '+url : ''}`;
      try {
        await navigator.clipboard.writeText(text);
        label.textContent = 'Copied';
        clearTimeout(timer);
        timer = setTimeout(()=>label.textContent='Cite',1800);
      } catch {
        window.prompt('Copy citation',text);
      }
    });
    return button;
  }

  function display(index,readPDF=preferPDF) {
    position = (index + results.length) % results.length;
    const article = results[position];
    const data = paperPreviews[article.id];
    get('.reader-venue').textContent = article.querySelector('.paper-tag').textContent;
    get('.reader-index').textContent = `${position+1} / ${results.length}`;
    previous.disabled = next.disabled = results.length===1;
    get('#reader-title').textContent = article.querySelector('h3').textContent;
    const authors = article.querySelector('.authors');
    const byline = get('.reader-authors');
    const highlighted = authors.querySelector('strong')?.textContent;
    byline.replaceChildren();
    authors.textContent.split(', ').forEach((name,i)=>{
      const author = document.createElement('span');
      const target = name.replace('†','')===highlighted ? author.appendChild(document.createElement('strong')) : author;
      target.textContent = name;
      if (i) byline.append(', ');
      byline.append(author);
    });
    get('.reader-source').textContent = article.querySelector('.venue').textContent;
    get('.reader-text h3').textContent = data.question;
    get('.reader-text p').textContent = data.summary;
    get('.reader-figure').innerHTML = paperFigure(data);
    const caption = get('figcaption');
    caption.textContent = data.caption;
    if (data.reference) {
      const link = document.createElement('a');
      [link.textContent,link.href] = data.reference;
      link.target = '_blank';
      link.rel = 'noopener';
      caption.append(' ', link);
    }
    const links = [...article.querySelectorAll('.paper-links a')].map(link=>link.cloneNode(true));
    get('.reader-links').replaceChildren(...links, citeButton(article));
    get('.reader-body').scrollTop = 0;
    if (!reader.open) reader.showModal();
    showMode(readPDF);
  }

  previous.onclick = ()=>display(position-1);
  next.onclick = ()=>display(position+1);
  get('.reader-close').onclick = ()=>reader.close();
  reader.addEventListener('keydown',event=>{
    if (event.key==='ArrowLeft') display(position-1);
    if (event.key==='ArrowRight') display(position+1);
  });
  reader.addEventListener('click',event=>{
    if (event.target!==reader) return;
    const rect=reader.getBoundingClientRect();
    if (event.clientX<rect.left || event.clientX>rect.right ||
        event.clientY<rect.top || event.clientY>rect.bottom) reader.close();
  });

  for (const article of articles) {
    const title = article.querySelector('h3');
    const heading = title.textContent;
    const hasPDF=paperPDF.available(article.id);
    function trigger(name,content,openPDF=hasPDF) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = name;
      button.setAttribute('aria-haspopup','dialog');
      button.setAttribute('aria-label',(openPDF?'Read PDF: ':'Overview: ')+heading);
      button.innerHTML = content;
      button.onclick = () => {
        results = articles.filter(item=>!item.closest('[hidden]'));
        display(results.indexOf(article),openPDF);
      };
      return button;
    }
    const thumbnail = trigger('paper-cover',paperFigure(paperPreviews[article.id]));
    thumbnail.tabIndex = -1;
    article.prepend(thumbnail);
    const opener = trigger('paper-title','');
    opener.textContent = heading;
    title.replaceChildren(opener);
    let actions = article.querySelector('.paper-links');
    if (!actions) {
      actions = document.createElement('div');
      actions.className = 'paper-links';
      article.querySelector('.citation').append(actions);
    }
    const overview=trigger('open-paper',eye+'Overview',false);
    const pdf=hasPDF ? [trigger('open-pdf',icon('M5 2H14L19 7V22H5ZM14 2V8H19M8 13H16M8 17H14')+'PDF')] : [];
    actions.replaceChildren(...pdf,overview,...actions.querySelectorAll('a'),citeButton(article));
  }
})();
