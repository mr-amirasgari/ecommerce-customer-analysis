(() => {
  'use strict';
  const DATA = window.DASHBOARD_DATA;
  if (!DATA || !Array.isArray(DATA.products)) {
    document.body.innerHTML = '<div style="padding:40px;font-family:Tahoma;direction:rtl">فایل داده بارگذاری نشد. پوشه data را در کنار فایل‌های داشبورد نگه دارید.</div>';
    return;
  }
  const products = DATA.products;
  const kpis = DATA.kpis || {};
  const $ = (id) => document.getElementById(id);
  const fa = new Intl.NumberFormat('fa-IR');
  const en = new Intl.NumberFormat('en-US');
  const pct = (n, total) => total ? (n / total * 100) : 0;
  const number = (n) => fa.format(Number.isFinite(Number(n)) ? Number(n) : 0);
  const money = (n) => n == null || !Number.isFinite(Number(n)) ? 'ثبت نشده' : `${fa.format(Math.round(Number(n)))} تومان`;
  const compact = (n) => {
    n = Number(n) || 0;
    if (n >= 1e9) return `${(n/1e9).toFixed(1)} میلیارد`;
    if (n >= 1e6) return `${(n/1e6).toFixed(1)} میلیون`;
    if (n >= 1e3) return `${(n/1e3).toFixed(0)} هزار`;
    return number(n);
  };
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const categoryLabel = (v) => ({'لوازم خانگی کوچک':'لوازم خانگی کوچک','لوازم خانگی بزرگ':'لوازم خانگی بزرگ','محصولات دانلودی':'محصولات دانلودی','شوینده':'شوینده','راهنمای فارسی':'راهنمای فارسی','فاقد دسته بندی':'فاقد دسته‌بندی','قیمت رایگان':'قیمت رایگان','لوازم جانبی':'لوازم جانبی'}[v] || v || 'دسته‌بندی نامشخص');
  const brandLabel = (v) => ({'Multiple identified brands':'چند برند شناسایی‌شده','Unidentified / generic':'نامشخص / عمومی'}[v] || v || 'برند نامشخص');
  const diagnosisLabel = (v) => ({'Confirmed available':'موجودی تأییدشده','Available - quantity missing':'موجود، تعداد نامشخص','Consistent unavailable':'ناموجود','Unknown stock status':'وضعیت نامشخص'}[v] || v || 'نامشخص');
  const stockClass = (v) => v === 'موجود' ? 'status-available' : v === 'ناموجود' ? 'status-unavailable' : 'status-unknown';
  const stockLabel = (p) => p.stock_status === 'موجود' && !(Number(p.stock_quantity) > 0) ? 'موجود · تعداد نامشخص' : (p.stock_status || 'نامشخص');
  const formatP = (p) => {
    const value = Number(p);
    if (!Number.isFinite(value)) return '—';
    return value < 0.001 ? value.toExponential(2) : value.toFixed(4);
  };
  const duplicateClassLabel = (v) => ({
    'Different technical-code sets':'کدهای فنی متفاوت',
    'Same code set, different prices':'کد یکسان، قیمت متفاوت',
    'Metadata differences - review':'اختلاف متادیتا؛ نیازمند بازبینی',
    'Strong duplicate candidate':'نامزد تکراری قوی'
  }[v] || v || 'نامشخص');
  const toast = (msg) => { let el=$('toast'); if(!el){el=document.createElement('div');el.id='toast';el.className='toast';document.body.appendChild(el);} el.textContent=msg;el.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove('show'),2400); };

  function renderHeader(){
    const date = DATA.metadata?.generated_at;
    if(date){const d=new Date(date);$('generatedAt').textContent = Number.isNaN(d.getTime()) ? date : d.toLocaleString('fa-IR',{dateStyle:'medium',timeStyle:'short'});}
    $('dataVersion').textContent = DATA.metadata?.version || '۱.۰';
  }
  function renderKpis(){
    const cards=[
      ['کل محصولات',kpis.total_products,'رکورد محصول در کاتالوگ','▣','#4778e8','#eaf0ff'],
      ['محصولات با نام بوش',kpis.bosch_title_products,`${pct(kpis.bosch_title_products,kpis.total_products).toFixed(1)}٪ از کل محصولات`,'⌕','#8d75d8','#f0edff'],
      ['دارای قیمت مثبت',kpis.positive_price_products,`${pct(kpis.positive_price_products,kpis.total_products).toFixed(1)}٪ از کل محصولات`,'◷','#21a58b','#e7f7f2'],
      ['موجودی تأییدشده',kpis.confirmed_available_products,'تعداد موجودی بزرگ‌تر از صفر','✓','#249b76','#e7f6f0'],
      ['ناموجود',kpis.unavailable_products,`${pct(kpis.unavailable_products,kpis.total_products).toFixed(1)}٪ از کل محصولات`,'⊘','#df6868','#fff0f0'],
      ['دارای تصویر',kpis.products_with_images,`${pct(kpis.products_with_images,kpis.total_products).toFixed(1)}٪ از کل محصولات`,'▧','#d59a37','#fff5e3']
    ];
    $('kpiGrid').innerHTML=cards.map(([label,value,foot,icon,accent,tint])=>`<article class="kpi-card" style="--accent:${accent};--tint:${tint}"><div class="kpi-top"><span class="kpi-label">${label}</span><span class="kpi-icon">${icon}</span></div><div class="kpi-value">${number(value)}</div><div class="kpi-foot">${foot}</div></article>`).join('');
  }
  function renderDonut(elId, entries, center, sub){
    const total=entries.reduce((s,x)=>s+x.value,0)||1;let angle=0;
    const segments=entries.map(x=>{const start=angle;angle+=x.value/total*360;return `${x.color} ${start}deg ${angle}deg`;}).join(',');
    const el=$(elId);
    el.innerHTML=`<div class="donut-chart" style="background:conic-gradient(${segments})"><div class="donut-center"><strong>${number(center)}</strong><span>${sub}</span></div></div><div class="chart-legend">${entries.map(x=>`<div class="legend-row"><i class="legend-swatch" style="background:${x.color}"></i><span>${esc(x.label)}</span><strong>${number(x.value)}</strong></div>`).join('')}</div>`;
  }
  function renderBars(elId, obj, limit=8, labelFn=x=>x, colors=['#4778e8','#7395eb','#8ba8ed','#a7baf0']){
    const entries=Object.entries(obj||{}).sort((a,b)=>b[1]-a[1]).slice(0,limit);const max=Math.max(...entries.map(x=>x[1]),1);
    $(elId).innerHTML=entries.map(([label,value],i)=>`<div class="bar-row"><span class="bar-label" title="${esc(label)}">${esc(labelFn(label))}</span><div class="bar-track"><div class="bar-fill" style="width:${value/max*100}%;background:${colors[i%colors.length]}"></div></div><span class="bar-value">${number(value)}</span></div>`).join('');
  }
  function renderHistogram(){
    const values=products.filter(p=>p.currency_standard==='Toman' && Number(p.price)>0).map(p=>Number(p.price));
    if(!values.length){$('priceHistogram').textContent='داده قیمتی در دسترس نیست';return;}
    const min=Math.log10(Math.min(...values)), max=Math.log10(Math.max(...values)), bins=18, counts=Array(bins).fill(0);
    values.forEach(v=>{let i=Math.floor((Math.log10(v)-min)/(max-min||1)*bins);i=Math.min(bins-1,Math.max(0,i));counts[i]++;});
    const W=720,H=220,L=48,R=14,T=12,B=38,plotW=W-L-R,plotH=H-T-B,maxCount=Math.max(...counts,1),barW=plotW/bins;
    const grid=[0,.25,.5,.75,1].map(f=>{let y=T+plotH*(1-f),val=Math.round(maxCount*f);return `<line x1="${L}" y1="${y}" x2="${W-R}" y2="${y}" stroke="#edf0f5"/><text x="${L-9}" y="${y+3}" text-anchor="end" font-size="9" fill="#9aa5b5">${val}</text>`;}).join('');
    const bars=counts.map((c,i)=>{const h=c/maxCount*plotH,x=L+i*barW+2,y=T+plotH-h;return `<rect x="${x}" y="${y}" width="${Math.max(2,barW-4)}" height="${h}" rx="3" fill="#5b86e8"><title>${number(c)} محصول</title></rect>`;}).join('');
    const ticks=[0,.25,.5,.75,1].map(f=>{const val=Math.pow(10,min+(max-min)*f);return `<text x="${L+plotW*f}" y="${H-12}" text-anchor="middle" font-size="9" fill="#8996a9">${compact(val)}</text>`;}).join('');
    $('priceHistogram').innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="نمودار توزیع قیمت محصولات"><defs><linearGradient id="histGrad" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#4778e8"/><stop offset="1" stop-color="#9bb5f4"/></linearGradient></defs>${grid}<line x1="${L}" y1="${T+plotH}" x2="${W-R}" y2="${T+plotH}" stroke="#dfe5ee"/>${bars}${ticks}<text x="${W/2}" y="${H-1}" text-anchor="middle" font-size="9" fill="#9aa5b5">قیمت (تومان) · مقیاس لگاریتمی</text></svg>`;
  }
  function renderPricing(){
    const p=DATA.price_summary||{};
    const tiles=[['میانه قیمت',money(p.median),'Median'],['میانگین قیمت',money(p.mean),'Mean'],['چارک اول',money(p.q1),'Q1'],['چارک سوم',money(p.q3),'Q3']];
    $('priceSummary').innerHTML=tiles.map(([a,b,c])=>`<div class="summary-tile"><span>${a}</span><strong>${b}</strong><small>${c}</small></div>`).join('');
    renderDonut('priceStatusDonut',[
      {label:'قیمت مثبت',value:kpis.positive_price_products,color:'#4778e8'},
      {label:'قیمت صفر',value:kpis.zero_price_products,color:'#e4a33b'},
      {label:'قیمت ثبت‌نشده',value:kpis.missing_price_products,color:'#cbd2de'}
    ],kpis.total_products,'کل محصولات');
    const median=p.median||0,mean=p.mean||0;
    $('priceInsights').innerHTML=[
      ['میانه قیمت',`میانه قیمت محصولات دارای قیمت مثبت ${money(median)} است؛ نیمی از قیمت‌ها پایین‌تر و نیمی بالاتر از این مقدار قرار دارند.`,'success'],
      ['فاصله میانگین و میانه',`میانگین ${money(mean)} و بالاتر از میانه است؛ وجود قیمت‌های بزرگ‌تر، میانگین را به سمت بالا می‌برد.`,''],
      ['محصولات بدون قیمت',`${number(kpis.zero_price_products)} محصول قیمت صفر و ${number(kpis.missing_price_products)} محصول فاقد قیمت ثبت‌شده دارند.`,'warning']
    ].map(([h,t,c])=>`<div class="insight-item ${c}"><span class="insight-mark">${c==='warning'?'!':'•'}</span><div><strong>${h}</strong><p>${t}</p></div></div>`).join('');
    const anomaly=DATA.analysis?.price_anomalies||{};
    $('priceAnomaly').innerHTML=[
      ['قیمت دقیقاً ۱٬۰۰۰ تومان',number(anomaly.exact_1000_toman_count),`${Number(anomaly.exact_1000_toman_share_of_positive_prices_pct||0).toFixed(1)}٪ از قیمت‌های مثبت`],
      ['داده‌های پرت بر اساس IQR',number(anomaly.iqr_outlier_count),`${Number(anomaly.iqr_outlier_share_pct||0).toFixed(1)}٪ از قیمت‌های مثبت`],
      ['میانه پس از حذف ۱٬۰۰۰ تومان',money(anomaly.excluding_1000_median),'سناریوی حساسیت؛ بدون حذف از داده اصلی'],
      ['حد بالای غیرپرت IQR',money(anomaly.iqr_upper_fence),'مقادیر بالاتر نیازمند بررسی']
    ].map(([label,value,note])=>`<div class="anomaly-tile"><span>${label}</span><strong>${value}</strong><small>${note}</small></div>`).join('');
  }
  function renderInventory(){
    const available=kpis.available_products||0,confirmed=kpis.confirmed_available_products||0,missingQty=Math.max(0,available-confirmed);
    renderDonut('stockDonut',[
      {label:'ناموجود',value:kpis.unavailable_products,color:'#df7777'},
      {label:'موجود',value:available,color:'#25a486'},
      {label:'نامشخص',value:kpis.unknown_stock_products,color:'#c5ccd7'}
    ],kpis.total_products,'کل محصولات');
    $('inventoryCallout').innerHTML=`<div><strong>شکاف اطلاعات موجودی</strong><p>از محصولات دارای وضعیت «موجود»، برای بخشی از محصولات تعداد دقیق موجودی ثبت نشده است.</p></div><div class="callout-stat"><strong>${number(missingQty)}</strong><span>موجود با تعداد نامشخص</span></div>`;
    const diagnoses=DATA.distributions?.stock_status||{};
    const diag=[
      ['موجودی تأییدشده',confirmed,'#25a486'],
      ['موجود، تعداد نامشخص',missingQty,'#e4a33b'],
      ['ناموجود',kpis.unavailable_products,'#df7777'],
      ['وضعیت نامشخص',kpis.unknown_stock_products,'#b9c2d0']
    ];
    $('inventoryDiagnosis').innerHTML=diag.map(([label,value,color])=>`<div class="diagnosis-row"><span class="diagnosis-label">${label}</span><div class="diagnosis-track"><div class="diagnosis-fill" style="width:${pct(value,kpis.total_products)}%;background:${color}"></div></div><span class="diagnosis-value">${number(value)}</span></div>`).join('');
    $('inventoryInsights').innerHTML=[
      ['موجودی قابل اتکا',`${number(confirmed)} محصول دارای وضعیت موجود و تعداد مثبت ثبت‌شده هستند.`,'success'],
      ['نیازمند تکمیل اطلاعات',`${number(missingQty)} محصول با وضعیت موجود، مقدار stock_quantity ندارند.`,'warning'],
      ['موجودی صفر',`${number(kpis.unavailable_products)} محصول با وضعیت ناموجود و تعداد صفر شناسایی شده‌اند.`,'']
    ].map(([h,t,c])=>`<div class="insight-item ${c}"><span class="insight-mark">${c==='warning'?'!':'•'}</span><div><strong>${h}</strong><p>${t}</p></div></div>`).join('');
  }
  function renderQuality(){
    const total=products.length;
    const metrics=[
      ['دارای تصویر',kpis.products_with_images],['دارای کد فنی',kpis.products_with_technical_codes],
      ['دارای توضیحات',products.filter(p=>p.has_description).length],['دارای لینک محصول',products.filter(p=>!!p.canonical_id).length],
      ['دارای اطلاعات برند',kpis.products_with_brand_metadata],['دارای نظر',kpis.products_with_comments]
    ];
    $('qualityBars').innerHTML=metrics.map(([label,value])=>`<div><div class="quality-row-top"><span>${label}</span><strong>${number(value)} · ${pct(value,total).toFixed(1)}٪</strong></div><div class="quality-track"><div class="quality-fill" style="width:${pct(value,total)}%"></div></div></div>`).join('');
    const missing=DATA.data_quality?.missing_values||{};
    const labels={
      canonical_id:'شناسه / لینک محصول',
      base_price:'قیمت پایه',
      currency:'واحد پول خام',
      stock_status:'وضعیت موجودی خام (پیش از استانداردسازی)',
      stock_quantity:'تعداد موجودی',
      rating:'امتیاز',
      reviews_count:'تعداد امتیازدهندگان',
      description:'توضیحات محصول',
      comments:'نظرهای محصول'
    };
    const rows=Object.entries(missing).filter(([k])=>labels[k]).sort((a,b)=>b[1]-a[1]);
    $('missingFields').innerHTML=rows.map(([key,val])=>`<div class="missing-row"><span>${labels[key]}</span><strong>${number(val)}</strong></div>`).join('');
    const empty=DATA.data_quality?.empty_content_counts||{};
    const emptyLabels={
      brand_metadata_unavailable:'اطلاعات برند خالی یا ناموجود',
      images:'بدون تصویر',
      technical_codes:'بدون کد فنی',
      faq:'بدون پرسش متداول',
      table_of_contents:'بدون فهرست مطالب'
    };
    $('emptyContent').innerHTML=Object.entries(empty).map(([key,val])=>`<div class="missing-row"><span>${emptyLabels[key]||esc(key)}</span><strong>${number(val)}</strong></div>`).join('');
    $('normalizationNotes').innerHTML=`<ul>${(DATA.data_quality?.normalization_notes||[]).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`;
    $('qualityFootnote').textContent=`مجموع ${number(DATA.data_quality?.total_missing_fields||0)} خانه خالی در ۹ فیلد منتخبِ منبع خام ثبت شده است؛ این عدد تعداد محصولات یکتا نیست و یک محصول ممکن است در چند فیلد مقدار خالی داشته باشد. آرایه‌های خالی جداگانه گزارش شده‌اند.`;
  }

  function renderStatistics(){
    const analysis=DATA.analysis||{};
    const overall=analysis.overall_price_tests||[];
    $('overallTestTable').innerHTML=overall.map(r=>`<tr>
      <td>${esc(r.scenario)}</td><td>${number(r.bosch_n)}</td><td>${number(r.non_bosch_n)}</td>
      <td>${money(r.bosch_median)}</td><td>${money(r.non_bosch_median)}</td>
      <td>${number(r.mann_whitney_u)}</td><td class="p-value">${formatP(r.p_value)}</td><td>${Number(r.rank_biserial).toFixed(3)}</td>
    </tr>`).join('');
    const within=analysis.within_category_tests||[];
    $('withinCategoryTable').innerHTML=within.map(r=>`<tr>
      <td>${esc(r.scenario)}</td><td>${esc(categoryLabel(r.category))}</td>
      <td>${number(r.bosch_n)}</td><td>${number(r.non_bosch_n)}</td>
      <td>${money(r.bosch_median)}</td><td>${money(r.non_bosch_median)}</td>
      <td class="p-value">${formatP(r.p_value)}</td><td class="p-value">${formatP(r.holm_adjusted_p_value_within_scenario)}</td>
      <td>${Number(r.rank_biserial).toFixed(3)}</td>
    </tr>`).join('');
    const method=analysis.methodology||{};
    $('statisticsMethodNote').innerHTML=`<strong>روش و محدودیت تفسیر</strong><ul>
      <li>${esc(method.bosch_group_definition||'')}</li>
      <li>${esc(method.price_inclusion||'')}</li>
      <li>${esc(method.primary_test||'')}؛ اندازه اثر: ${esc(method.effect_size||'')}</li>
      <li>${esc(method.multiple_testing||'')}</li>
      <li>مقایسه‌ها مشاهده‌ای هستند و اختلاف قیمت به‌تنهایی رابطه علّی یا اثر برند را اثبات نمی‌کند.</li>
    </ul>`;
  }

  function renderDuplicates(){
    const audit=DATA.analysis?.duplicate_audit||{};
    const counts=audit.classification_counts||{};
    const cards=[
      ['گروه‌های عنوان تکراری',audit.unique_title_groups||0,'پس از نرمال‌سازی عنوان'],
      ['رکوردهای داخل گروه‌ها',audit.repeated_title_rows||0,'شامل رکوردهای اصلی و تکراری'],
      ['ردیف‌های مازاد',audit.excess_rows_beyond_one_per_group||0,'بیش از یک رکورد در هر گروه'],
      ['نامزد تکراری قوی',counts['Strong duplicate candidate']||0,'نیازمند تأیید انسانی']
    ];
    $('duplicateKpis').innerHTML=cards.map(([label,value,note])=>`<div class="summary-tile duplicate-summary"><span>${label}</span><strong>${number(value)}</strong><small>${note}</small></div>`).join('');
    const groups=audit.groups||[];
    const filter=$('duplicateClassFilter');
    const classes=[...new Set(groups.map(g=>g.classification))];
    filter.innerHTML='<option value="">همه طبقه‌بندی‌ها</option>'+classes.map(c=>`<option value="${esc(c)}">${esc(duplicateClassLabel(c))} (${number(counts[c]||0)})</option>`).join('');
    const renderRows=()=>{
      const selected=filter.value;
      const visible=groups.filter(g=>!selected||g.classification===selected);
      $('duplicateGroupsBody').innerHTML=visible.map(g=>`<tr>
        <td class="duplicate-title">${esc(g.product_title)}</td><td>${number(g.product_count)}</td>
        <td>${number(g.category_variants)}</td><td>${number(g.technical_code_variants)}</td>
        <td>${number(g.price_variants)}</td><td>${number(g.stock_variants)}</td>
        <td><span class="duplicate-badge ${g.classification==='Strong duplicate candidate'?'strong':g.classification==='Metadata differences - review'?'review':''}">${esc(duplicateClassLabel(g.classification))}</span></td>
      </tr>`).join('');
      $('duplicateResultCount').textContent=`نمایش ${number(visible.length)} گروه از ${number(groups.length)} گروه`;
    };
    filter.addEventListener('change',renderRows);
    renderRows();
  }

  let filtered=products.slice(), page=1, pageSize=12;
  const sortState={key:'title',direction:'asc'};
  function setupFilters(){
    const categories=[...new Set(products.map(p=>p.category_level_1).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'fa'));
    const brands=[...new Set(products.map(p=>p.brand_group).filter(Boolean))].sort((a,b)=>a.localeCompare(b));
    $('categoryFilter').innerHTML='<option value="">همه دسته‌بندی‌ها</option>'+categories.map(x=>`<option value="${esc(x)}">${esc(categoryLabel(x))}</option>`).join('');
    $('brandFilter').innerHTML='<option value="">همه برندها</option>'+brands.map(x=>`<option value="${esc(x)}">${esc(brandLabel(x))}</option>`).join('');
    ['searchInput','categoryFilter','brandFilter','stockFilter','priceFilter','sortFilter'].forEach(id=>$(id).addEventListener(id==='searchInput'?'input':'change',()=>{page=1;applyFilters();}));
    $('clearFilters').addEventListener('click',()=>{['searchInput','categoryFilter','brandFilter','stockFilter','priceFilter'].forEach(id=>$(id).value='');$('sortFilter').value='title-asc';page=1;applyFilters();});
    $('prevPage').addEventListener('click',()=>{if(page>1){page--;renderTable();}});
    $('nextPage').addEventListener('click',()=>{if(page<Math.ceil(filtered.length/pageSize)){page++;renderTable();}});
    $('productsBody').addEventListener('click',e=>{const btn=e.target.closest('[data-detail]');if(btn){const p=products.find(x=>x.product_key===btn.dataset.detail);if(p)openDetail(p);}});
    $('exportAllBtn').addEventListener('click',()=>exportCsv(filtered,'roberahservice-products-filtered.csv'));
    $('exportDuplicatesBtn').addEventListener('click',()=>exportDuplicateAudit(DATA.analysis?.duplicate_audit?.groups||[]));
    $('refreshBtn').addEventListener('click',()=>{applyFilters();toast('داشبورد با داده‌های بارگذاری‌شده بازخوانی شد.');});
    $('menuToggle').addEventListener('click',()=>$('sidebar').classList.toggle('open'));
    $('dialogClose').addEventListener('click',()=>$('productDialog').close());
    $('productDialog').addEventListener('click',e=>{if(e.target===$('productDialog'))$('productDialog').close();});
  }
  function applyFilters(){
    const q=$('searchInput').value.trim().toLocaleLowerCase();const cat=$('categoryFilter').value,brand=$('brandFilter').value,stock=$('stockFilter').value,price=$('priceFilter').value;
    const sort=$('sortFilter').value;
    filtered=products.filter(p=>{
      if(cat&&p.category_level_1!==cat)return false;if(brand&&p.brand_group!==brand)return false;if(stock&&p.stock_status!==stock)return false;if(price&&p.price_status!==price)return false;
      if(q){const hay=[p.title,p.product_key,p.category_path,p.category_level_1,p.category_level_2,p.brand,p.brand_group,p.description,(p.technical_codes||[]).join(' ')].join(' ').toLocaleLowerCase();if(!hay.includes(q))return false;}
      return true;
    });
    filtered.sort((a,b)=>{
      if(sort==='price-desc'||sort==='price-asc'){
        const av=Number(a.price),bv=Number(b.price);
        const aMissing=!Number.isFinite(av)||av<=0,bMissing=!Number.isFinite(bv)||bv<=0;
        if(aMissing!==bMissing)return aMissing?1:-1;
        return sort==='price-desc'?bv-av:av-bv;
      }
      if(sort==='stock-desc')return (Number(b.stock_quantity)||0)-(Number(a.stock_quantity)||0);
      return String(a.title||'').localeCompare(String(b.title||''),'fa');
    });
    const active=[];if(q)active.push('جست‌وجو');if(cat)active.push(categoryLabel(cat));if(brand)active.push(brandLabel(brand));if(stock)active.push(stock);if(price)active.push(price==='Positive price'?'قیمت مثبت':price==='Zero price'?'قیمت صفر':'بدون قیمت');
    $('activeFilterLabel').textContent=active.length?`فیلترهای فعال: ${active.join(' · ')}`:'نمایش همه محصولات';
    $('productResultCount').textContent=`${number(filtered.length)} محصول از ${number(products.length)}`;
    renderTable();
  }
  function renderTable(){
    const pages=Math.max(1,Math.ceil(filtered.length/pageSize));page=Math.min(page,pages);
    const start=(page-1)*pageSize, rows=filtered.slice(start,start+pageSize);
    $('productsBody').innerHTML=rows.length?rows.map(p=>{
      const img=p.images?.[0];const thumb=img?`<img class="product-thumb" src="${esc(img)}" alt="" loading="lazy" onerror="this.outerHTML='<span class=\'product-thumb product-thumb-placeholder\'>▧</span>'">`:'<span class="product-thumb product-thumb-placeholder">▧</span>';
      const priceText=p.price_status==='Positive price'?money(p.price):p.price_status==='Zero price'?'قیمت صفر':'ثبت نشده';
      const st=p.stock_status||'نامشخص';
      return `<tr><td><div class="product-cell">${thumb}<div><div class="product-title" title="${esc(p.title)}">${esc(p.title)}</div><div class="product-subtitle">${p.canonical_id?'لینک محصول موجود':'بدون لینک مستقیم'}</div></div></div></td><td><div class="category-cell" title="${esc(p.category_path)}">${esc(categoryLabel(p.category_level_1))}</div></td><td><span class="brand-pill">${esc(brandLabel(p.brand_group))}</span></td><td class="price-cell">${esc(priceText)}</td><td><span class="status-pill ${stockClass(st)}">${esc(stockLabel(p))}</span></td><td>${number(p.technical_code_count||0)}</td><td><button class="detail-button" data-detail="${esc(p.product_key)}">جزئیات</button></td></tr>`;
    }).join(''):'<tr><td colspan="7" class="empty-state">محصولی با این مشخصات پیدا نشد.</td></tr>';
    $('paginationInfo').textContent=filtered.length?`نمایش ${number(start+1)} تا ${number(Math.min(start+pageSize,filtered.length))} از ${number(filtered.length)} محصول`:'۰ محصول';
    $('pageNumber').textContent=`${number(page)} / ${number(pages)}`;$('prevPage').disabled=page<=1;$('nextPage').disabled=page>=pages;
  }
  function openDetail(p){
    $('dialogTitle').textContent=p.title||'جزئیات محصول';
    const images=(p.images||[]).slice(0,5);const img=images[0];
    const facts=[['دسته‌بندی',p.category_path||'نامشخص'],['برند',brandLabel(p.brand_group)],['قیمت',p.price_status==='Positive price'?money(p.price):p.price_status==='Zero price'?'صفر تومان':'ثبت نشده'],['وضعیت موجودی',stockLabel(p)],['تعداد موجودی',p.stock_quantity==null?'ثبت نشده':number(p.stock_quantity)],['تشخیص موجودی',diagnosisLabel(p.inventory_diagnosis)],['تعداد کد فنی',number(p.technical_code_count||0)],['امتیاز',p.rating==null?'ثبت نشده':`${p.rating} از ۵`],['تعداد امتیازدهندگان',p.reviews_count==null?'ثبت نشده':number(p.reviews_count)],['تعداد نظرها',number(p.comments_count||0)],['دارای FAQ',p.has_faq?'بله':'خیر']];
    $('dialogContent').innerHTML=`<div class="detail-top">${img?`<img class="detail-image" src="${esc(img)}" alt="${esc(p.title)}" onerror="this.style.display='none'">`:'<div class="detail-image" style="display:grid;place-items:center;color:#9aa7ba">بدون تصویر</div>'}<div class="detail-facts">${facts.map(([a,b])=>`<div class="detail-fact"><span>${a}</span><strong>${esc(b)}</strong></div>`).join('')}</div></div>${p.description?`<div class="detail-description">${esc(p.description)}</div>`:'<div class="no-data">برای این محصول توضیحاتی ثبت نشده است.</div>'}<div><span class="section-kicker">TECHNICAL CODES</span><div class="detail-codes" style="margin-top:7px">${(p.technical_codes||[]).length?p.technical_codes.map(c=>`<span class="code-chip">${esc(c)}</span>`).join(''):'<span class="no-data">کد فنی ثبت نشده</span>'}</div></div>${images.length>1?`<div class="detail-images">${images.map(url=>`<img src="${esc(url)}" alt="تصویر محصول" loading="lazy">`).join('')}</div>`:''}${p.canonical_id?`<a class="detail-link" href="${esc(p.canonical_id)}" target="_blank" rel="noopener">مشاهده صفحه محصول ↗</a>`:''}`;
    $('productDialog').showModal();
  }
  function exportCsv(rows,filename){
    if(!rows.length){toast('محصولی برای خروجی گرفتن وجود ندارد.');return;}
    const cols=[['title','نام محصول'],['product_key','شناسه داخلی'],['category_path','مسیر دسته‌بندی'],['brand_group','گروه برند'],['price','قیمت'],['currency_standard','واحد پول استاندارد'],['price_status','وضعیت قیمت'],['stock_status','وضعیت موجودی'],['stock_quantity','تعداد موجودی'],['inventory_diagnosis','تشخیص موجودی'],['technical_codes','کدهای فنی'],['canonical_id','لینک محصول']];
    const cell=v=>{if(Array.isArray(v))v=v.join(' | ');if(v==null)v='';return '"'+String(v).replace(/"/g,'""')+'"';};
    const csv='\ufeff'+[cols.map(c=>cell(c[1])).join(','),...rows.map(p=>cols.map(c=>cell(p[c[0]])).join(','))].join('\r\n');
    const blob=new Blob([csv],{type:'text/csv;charset=utf-8;'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();URL.revokeObjectURL(url);toast(`${number(rows.length)} ردیف برای خروجی آماده شد.`);
  }
  function exportDuplicateAudit(rows){
    if(!rows.length){toast('گروه تکراری برای خروجی وجود ندارد.');return;}
    const cols=[
      ['product_title','عنوان محصول'],['product_count','تعداد رکورد'],
      ['category_variants','تنوع دسته'],['technical_code_variants','تنوع کد فنی'],
      ['price_variants','تنوع قیمت'],['stock_variants','تنوع وضعیت موجودی'],
      ['quantity_variants','تنوع تعداد موجودی'],['canonical_id_variants','تنوع شناسه محصول'],
      ['profile_variants','تنوع پروفایل'],['classification','طبقه‌بندی'],
      ['product_keys','شناسه‌های داخلی']
    ];
    const cell=v=>{if(Array.isArray(v))v=v.join(' | ');if(v==null)v='';return '"'+String(v).replace(/"/g,'""')+'"';};
    const csv='\ufeff'+[cols.map(c=>cell(c[1])).join(','),...rows.map(r=>cols.map(c=>cell(r[c[0]])).join(','))].join('\r\n');
    const blob=new Blob([csv],{type:'text/csv;charset=utf-8;'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='duplicate-title-audit.csv';document.body.appendChild(a);a.click();a.remove();URL.revokeObjectURL(url);toast(`${number(rows.length)} گروه تکراری برای خروجی آماده شد.`);
  }
  function setupNavigation(){
    const links=[...document.querySelectorAll('.nav-link')];
    links.forEach(a=>a.addEventListener('click',()=>{$('sidebar').classList.remove('open');links.forEach(x=>x.classList.remove('active'));a.classList.add('active');}));
    const sections=links.map(a=>document.querySelector(a.getAttribute('href'))).filter(Boolean);
    if('IntersectionObserver' in window){const obs=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting){links.forEach(a=>a.classList.toggle('active',a.getAttribute('href')==='#'+entry.target.id));}});},{rootMargin:'-25% 0px -65% 0px'});sections.forEach(s=>obs.observe(s));}
  }
  function init(){
    renderHeader();renderKpis();renderHistogram();renderDonut('stockDonut',[
      {label:'ناموجود',value:kpis.unavailable_products,color:'#df7777'},
      {label:'موجود',value:kpis.available_products,color:'#25a486'},
      {label:'نامشخص',value:kpis.unknown_stock_products,color:'#c5ccd7'}
    ],kpis.total_products,'کل محصولات');
    renderBars('categoryBars',DATA.distributions?.categories,8,categoryLabel,['#4778e8','#5f88e5','#7c9be9','#9bb3ee']);
    renderBars('brandBars',DATA.distributions?.brands,16,brandLabel,['#8d75d8','#9d8bdc','#b2a5e5','#c6bdec']);
    renderPricing();renderStatistics();renderInventory();renderQuality();renderDuplicates();setupFilters();applyFilters();setupNavigation();
  }
  init();
})();
