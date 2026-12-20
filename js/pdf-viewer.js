const paperPDF = (() => {
  const publicIds = new Set(['testart','actesting','fine-tuning','testbench','agents','survey']);
  const available = id => publicIds.has(id);
  const vendor = new URL('vendor/pdfjs/',document.baseURI);
  let engine;

  async function loadEngine() {
    const pdf = await import(new URL('pdf.min.mjs',vendor).href);
    pdf.GlobalWorkerOptions.workerSrc = new URL('pdf.worker.min.mjs',vendor).href;
    return pdf;
  }

  function attach(reader,icon) {
    const pane = document.createElement('div');
    pane.className='pdf-pane';
    pane.innerHTML=`
      <div class="pdf-tools">
        <span class="pdf-kind"></span>
        <div class="pdf-paging">
          <button aria-label="Previous page" title="Previous page">${icon('M6 15L12 9L18 15')}</button>
          <input aria-label="Page number" inputmode="numeric" autocomplete="off" value="1">
          <span class="pdf-count"></span>
          <button aria-label="Next page" title="Next page">${icon('M6 9L12 15L18 9')}</button>
        </div>
        <div class="pdf-zoom">
          <button aria-label="Zoom out" title="Zoom out">${icon('M5 12H19')}</button>
          <button aria-label="Fit to width" title="Fit to width">100%</button>
          <button aria-label="Zoom in" title="Zoom in">${icon('M5 12H19M12 5V19')}</button>
        </div>
        <a target="_blank" rel="noopener" aria-label="Open PDF in a new tab" title="Open PDF in a new tab">${icon('M10 5H4V20H19V14M13 4H20V11M20 4L10 14')}</a>
      </div>
      <div class="pdf-scroll" tabindex="0" role="region" aria-label="PDF pages">
        <div class="pdf-stack"></div>
      </div>
      <div class="pdf-status" role="status"></div>`;
    reader.querySelector('.reader-bar').after(pane);
    const find=s=>pane.querySelector(s);
    const scroll=find('.pdf-scroll'), stack=find('.pdf-stack'), field=find('input');
    const status=find('.pdf-status'), link=find('a');
    const [prev,next,minus,fit,plus]=pane.querySelectorAll('button');
    let active, zoom=1, current=1, resizeTimer;

    function setPage(n) {
      current = n;
      if (document.activeElement!==field) field.value=n;
      prev.disabled=n<=1;
      next.disabled=n>=stack.children.length;
    }
    function jump(n) {
      if (!stack.childElementCount) return;
      const index = Math.min(stack.children.length,Math.max(1,Number.isInteger(n)?n:current));
      scroll.scrollTop=stack.children[index-1].offsetTop-10;
      setPage(index);
      field.value=index;
    }
    scroll.addEventListener('scroll',()=>{
      if (!stack.childElementCount) return;
      const y = scroll.scrollTop + Math.min(100,scroll.clientHeight*.3);
      const n = [...stack.children].filter(page=>page.offsetTop<=y).length;
      setPage(Math.max(n,1));
    },{passive:true});
    prev.onclick=()=>jump(current-1);
    next.onclick=()=>jump(current+1);
    field.onfocus=()=>field.select();
    field.onchange=()=>jump(Number(field.value)||current);
    field.onkeydown=e=>{ if(e.key==='Enter') {field.blur();scroll.focus();} };
    reader.addEventListener('keydown',event=>{
      if (!active || event.target===field || event.altKey || event.metaKey || event.ctrlKey) return;
      if (['PageDown','PageUp'].includes(event.key)) {
        event.preventDefault();
        jump(current+(event.key==='PageDown'?1:-1));
      }
    });

    // Pages outside the viewport keep their size but release their canvases.
    function release(slot) {
      slot.paint?.cancel();
      slot.layer?.cancel();
      slot.paint=slot.layer=slot.token=null;
      slot.replaceChildren();
    }
    async function draw(doc,slot) {
      if (slot.token) return;
      const token=slot.token={};
      const valid=()=>active===doc && slot.token===token;
      try {
        const page = await doc.file.getPage(Number(slot.dataset.number));
        if (!valid()) return;
        const scale=slot.clientWidth/page.getViewport({scale:1}).width;
        const viewport=page.getViewport({scale});
        const ratio=Math.min(Math.max(devicePixelRatio,1.4),2,Math.sqrt(6500000/(viewport.width*viewport.height)));
        const canvas=document.createElement('canvas');
        canvas.width=Math.ceil(viewport.width*ratio);
        canvas.height=Math.ceil(viewport.height*ratio);
        canvas.setAttribute('aria-hidden','true');
        slot.style.aspectRatio=viewport.width+' / '+viewport.height;
        slot.paint=page.render({canvas,viewport,transform:[ratio,0,0,ratio,0,0]});
        await slot.paint.promise;
        if (!valid()) return;
        slot.append(canvas);
        status.hidden=true;
        const text=document.createElement('div');
        text.className='pdf-text';
        text.style.setProperty('--total-scale-factor',scale);
        slot.append(text);
        slot.layer=new doc.pdf.TextLayer({container:text,viewport,textContentSource:page.streamTextContent()});
        await slot.layer.render();
      } catch (err) {
        if (valid() && !slot.querySelector('canvas')) {
          slot.textContent='Page unavailable. Open the PDF in a new tab.';
          status.hidden=true;
          console.error(err);
        }
      }
    }
    function layout(level) {
      const doc=active;
      if (!doc?.file || !doc.dimensions || !scroll.clientWidth) return;
      const here=stack.children[current-1];
      const offset=here ? Math.max(0,(scroll.scrollTop-here.offsetTop)/here.offsetHeight) : 0;
      const center=(scroll.scrollLeft+scroll.clientWidth/2)/Math.max(1,scroll.scrollWidth);
      zoom=Math.min(3,Math.max(.5,level));
      fit.textContent=Math.round(zoom*100)+'%';
      minus.disabled=zoom<=.5;
      plus.disabled=zoom>=3;
      doc.observer?.disconnect();
      for (const slot of stack.children) release(slot);
      stack.style.width=Math.floor(Math.min(920,scroll.clientWidth-20)*zoom)+'px';
      const observer=new IntersectionObserver(entries=>{
        if (active!==doc || doc.observer!==observer) return;
        for (const entry of entries) {
          if (entry.isIntersecting) draw(doc,entry.target);
          else release(entry.target);
        }
      },{root:scroll,rootMargin:'200px 0px'});
      doc.observer=observer;
      for (const slot of stack.children) observer.observe(slot);
      jump(current);
      if (offset) scroll.scrollTop=here.offsetTop+offset*here.offsetHeight;
      scroll.scrollLeft=scroll.scrollWidth*center-scroll.clientWidth/2;
    }
    plus.onclick=()=>layout(zoom+.25);
    minus.onclick=()=>layout(zoom-.25);
    fit.onclick=()=>layout(1);
    new ResizeObserver(()=>{
      if (!active?.dimensions || active.width===scroll.clientWidth) return;
      active.width=scroll.clientWidth;
      clearTimeout(resizeTimer);
      resizeTimer=setTimeout(()=>layout(zoom),130);
    }).observe(scroll);

    function close() {
      clearTimeout(resizeTimer);
      const doc=active;
      active=null;
      doc?.observer?.disconnect();
      for (const slot of stack.children) release(slot);
      stack.replaceChildren();
      doc?.task?.destroy().catch(()=>{});
      doc?.frame?.remove();
      link.removeAttribute('href');
      reader.classList.remove('reading-pdf');
    }
    async function open(id) {
      close();
      const doc=active={};
      reader.classList.add('reading-pdf');
      status.textContent='Loading PDF…';
      status.hidden=false;
      find('.pdf-kind').textContent='arXiv preprint';
      find('.pdf-count').textContent='/ —';
      field.value='1';
      fit.textContent='100%';
      prev.disabled=next.disabled=minus.disabled=plus.disabled=true;
      try {
        const src = new URL('assets/papers/'+id+'.pdf',document.baseURI).href;
        link.href=src;
        const direct = location.protocol==='file:';
        find('.pdf-paging').hidden=direct;
        find('.pdf-zoom').hidden=direct;
        scroll.hidden=direct;
        if (direct) {
          const frame=doc.frame=document.createElement('iframe');
          frame.className='pdf-native';
          frame.title=reader.querySelector('#reader-title').textContent;
          frame.src=src;
          pane.append(frame);
          status.hidden=true;
          return;
        }
        engine ??= loadEngine().catch(err=>{engine=null;throw err;});
        const pdf=await engine;
        if (active!==doc) return;
        doc.pdf=pdf;
        doc.task=pdf.getDocument({url:src,isEvalSupported:false,useSystemFonts:true,useWasm:false});
        doc.file=await doc.task.promise;
        if (active!==doc) return;
        const first=await doc.file.getPage(1);
        if (active!==doc) return;
        const {width,height}=first.getViewport({scale:1});
        doc.dimensions={width,height};
        doc.width=scroll.clientWidth;
        find('.pdf-count').textContent='/ '+doc.file.numPages;
        for (let i=1;i<=doc.file.numPages;i++) {
          const slot=document.createElement('div');
          slot.className='pdf-page';
          slot.dataset.number=i;
          slot.style.aspectRatio=width+' / '+height;
          slot.setAttribute('aria-label','Page '+i);
          stack.append(slot);
        }
        current=1;
        layout(1);
      } catch (err) {
        if (active!==doc) return;
        status.textContent='Could not load this PDF. Choose Overview for the paper details and source links.';
        console.error(err);
      }
    }
    reader.addEventListener('close',close);
    return {open,close};
  }
  return {available,attach};
})();
