'use strict';
const $=s=>document.querySelector(s), main=$('#main');let course;const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const read=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}};const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
const oldWeeks={8:9,9:10,10:11,11:8};
if(!read('ece750-jit-order',false)){const notes=Object.entries(oldWeeks).map(([a,b])=>[b,read('ece750-notes-'+a,'')]);const prior=read('ece750-progress',[]);if(Array.isArray(prior))write('ece750-progress',prior.map(i=>oldWeeks[i]||i));for(const [b,v] of notes)write('ece750-notes-'+b,v);write('ece750-jit-order',true)}
if(!read('ece750-metrics8-jit10',false)){
  const prior=read('ece750-progress',[]);
  if(Array.isArray(prior))write('ece750-progress',prior.filter(i=>i!==10).map(i=>i===8?10:i));
  write('ece750-notes-supplement',read('ece750-notes-10',''));
  write('ece750-notes-10',read('ece750-notes-8',''));
  write('ece750-notes-8','');
  write('ece750-metrics8-jit10',true);
}
if(!read('ece750-logs11-perf12',false)){
  const prior=read('ece750-progress',[]);
  if(Array.isArray(prior))write('ece750-progress',prior.filter(i=>i!==12).map(i=>i===11?12:i));
  write('ece750-notes-archived-audit',read('ece750-notes-12',''));
  write('ece750-notes-12',read('ece750-notes-11',''));
  write('ece750-notes-11',read('ece750-notes-supplement',''));
  write('ece750-logs11-perf12',true);
}
let completed=read('ece750-progress',[]);if(!Array.isArray(completed))completed=[];completed=completed.filter(x=>Number.isInteger(x)&&x>=1&&x<=12&&x!==6);
if(read('ece750-theme','light')==='dark')document.body.classList.add('dark');
function themeLabel(){let dark=document.body.classList.contains('dark');$('#theme').textContent=dark?'Light theme':'Dark theme';$('#theme').setAttribute('aria-label',dark?'Switch to light theme':'Switch to dark theme')}
$('#theme').onclick=()=>{document.body.classList.toggle('dark');write('ece750-theme',document.body.classList.contains('dark')?'dark':'light');themeLabel()};themeLabel();
function progress(){ $('#progress').textContent=`${completed.length} / 11 weeks reviewed`;$('#weeknav').innerHTML=course.weeks.map(w=>`<a href="#week/${w.week}">Week ${w.week} · ${esc(w.title)}</a>`).join('') + `<a href="#schedule">Week 13 · Project update presentation</a>`}
const downloads=()=>`<a class="button primary" href="downloads/student-labs.zip" download>Download Python notebooks + data</a><a class="button" href="downloads/student-r-labs.zip" download>Download R notebooks + data</a><a class="button" href="#resources">Setup instructions</a>`;
// Monday lectures, with the full university break shown for Week 6.
const weekDate = week => [
  'Jan 11', 'Jan 18', 'Jan 25', 'Feb 1', 'Feb 8', 'Feb 13–21',
  'Feb 22', 'Mar 1', 'Mar 8', 'Mar 15', 'Mar 22', 'Mar 29', 'Apr 5'
][week - 1];
const discussionWeeks = new Set([3,5,8,10,11,12]);
const focusLabel = w => w.week===7 ? '<span class="badge focus-label">In-class presentation</span>' : discussionWeeks.has(w.week) ? '<span class="badge focus-label">In-class discussion and replication</span>' : '';
function readingCards(papers,w={}){return papers.map(p=>`<article class="reading"><span class="venue">${esc(p.venue)}</span><h3><a href="${esc(p.url)}" target="_blank" rel="noopener">${esc(p.title)} ↗</a></h3><p>${esc(p.idea)}</p><p><strong>Discuss:</strong> ${esc(p.question)}</p><p><strong>Lab connection:</strong> ${esc(p.connection)}</p></article>`).join('')}
function home(){main.innerHTML=`<section class="hero"><div class="kicker">University of Waterloo · Graduate course</div><h1>Software data.<br>Defensible decisions.</h1><p class="lead">Learn to investigate software with traditional analysis, large language models and agents.</p><p class="description">An ECE 750 companion connecting research papers to reproducible experiments. Read the evidence, build a baseline, then examine what an LLM changes.</p><p class="small">Taught by <a href="https://ece.uwaterloo.ca/~wshang/">Weiyi Shang</a></p><div class="actions"><a class="button primary" href="#week/1">Start with Week 1 →</a><a class="button" href="#schedule">Explore the weekly plan</a></div></section><div class="stats"><div><b>13</b><span>calendar weeks</span></div><div><b>${course.weeks.reduce((sum,w)=>sum+(w.lessons||[]).length,0)}</b><span>short lessons</span></div><div><b>${course.weeks.reduce((total,w)=>total+w.papers.length+(w.complementary?.length||0),0)}</b><span>research readings</span></div><div><b>${course.weeks.filter(w=>w.notebook).length+1}</b><span>student notebooks & worksheets</span></div></div><div class="section-title"><h2>Explore the course</h2><a href="#assignments">How the assignments connect →</a></div><p><a href="#schedule">Week 13 · ${weekDate(13)}, 2027 · Project update presentation</a></p><div class="filters"><label for="search">Find a week</label><input id="search" type="search" placeholder="e.g. logs, code, modeling"><label class="sr" for="data-type">Filter by data type</label><select id="data-type"><option value="">All topics</option>${[...new Set(course.weeks.map(w=>w.tag).filter(Boolean))].map(t=>`<option>${esc(t)}</option>`).join('')}</select><span id="matches" class="small" aria-live="polite"></span></div><div class="grid" id="cards"></div><section class="note"><strong>Make the comparison traceable.</strong> Use the same inputs, keep test outcomes withheld, and verify explanations against evidence. Current deadlines and allocations are posted on LEARN.</section>`;function cards(){const q=$('#search').value.toLowerCase(),tag=$('#data-type').value;const ws=course.weeks.filter(w=>(!tag||tag===w.tag)&&[w.title,w.subtitle,w.tag,w.connection,...w.papers.concat(w.complementary||[]).map(p=>p.title)].join(' ').toLowerCase().includes(q));$('#matches').textContent=`${ws.length} weeks`;$('#cards').innerHTML=ws.length?ws.map(w=>w.week===6?`<a class="card" href="#week/6"><span class="num">WEEK 06 · ${weekDate(6)}, 2027</span><h3>Reading Week</h3></a>`:`<a class="card" href="#week/${w.week}"><span class="num">WEEK ${String(w.week).padStart(2,'0')} · ${weekDate(w.week)}, 2027 / ${esc(w.tag)}</span><h3>${esc(w.title)}</h3><p>${esc(w.subtitle)}</p>${w.week===7?'':`<span class="badge">${w.complementary?w.papers.length+" main · "+w.complementary.length+" complementary":w.papers.length?w.papers.length+(w.papers.length===1?' reading':' readings'):'Revisit prior readings'}</span>`}${focusLabel(w) || (w.week===9?'<span class="badge">Workshop</span>':'<span class="badge">Analysis lab</span>')}${completed.includes(w.week)?'<span class="badge">Reviewed ✓</span>':''}</a>`).join(''):'<p>No matching weeks. Try a different topic.</p>'}$('#search').oninput=cards;$('#data-type').onchange=cards;cards()}
function week(w){
  const n=w.week;
  let content;
  if(n===7){
    content=`<a class="back" href="#schedule">← Schedule</a>
      <div class="kicker" style="margin-top:28px">Week 07 · Monday, ${weekDate(7)}, 2027</div>
      <h1>${esc(w.title)}</h1><p class="lead">${esc(w.subtitle)}</p>
      <section id="activity"><h2>In class</h2>
      <p>Present in your Assignment 2 pairs. Explain what your Java/JDT detector identifies, how you tested it and where its findings differ from the LLM or agent results.</p>
      <p>Each partner should be ready to predict the result on an unseen case, run the detector, explain the relevant syntax or binding evidence, and test a small change. Explain your individual contribution and one limitation.</p>
      <div class="actions"><a class="button primary" href="handouts/Assignment_2_Student_Handout.html">Assignment 2 instructions and rubric</a><a class="button" href="#week/4">Review Week 4</a></div></section>
      <p class="small">See LEARN for submission details. The project proposal workshop is in <a href="#week/9">Week 9</a>.</p>`;
  }else {if(n===6){main.innerHTML=`<div class="kicker">Week 06 · ${weekDate(6)}, 2027</div><h1>Reading Week</h1>`;return}content=`<a class="back" href="#home">← All weeks</a><div class="kicker" style="margin-top:28px">Week ${String(n).padStart(2,'0')} · ${weekDate(n)}, 2027 · ${esc(w.tag)}</div><h1>${esc(w.title)}</h1>${focusLabel(w)}<p class="lead">${esc(w.subtitle)}</p><div class="link-row"><a href="#week/${n}/lessons">Lesson notes</a><a href="#week/${n}/papers">Papers & discussion</a><a href="#week/${n}/lab">Lab instructions</a><a href="#week/${n}/connection">Assessment connection</a></div>${n===5?'<section id="activity"><h2>How do people and LLMs review code?</h2><p><strong>Individual reviews</strong> &nbsp; Join using your instructor’s link. Read four C functions on your own. Predict each return value, rate TODO urgency and confidence, and justify your answers. Reread two cases independently. Finish all six reviews without running the code, discussing your answers or using an LLM.</p><p><strong>Class release</strong> &nbsp; Wait for the instructor to collect everyone’s answers. Download the class package from the same link. It contains the raw class CSV, a prompt tool and a case guide.</p><p><strong>Group model run</strong> &nbsp; In groups of four, choose one model. Open <code>week05-prompts.html</code> and take one prompt each, A through D. Use separate fresh chats. Send only the prompt. Combine all four first replies in one copy of the tool and save your model CSV.</p><p><strong>Research question</strong> &nbsp; Propose a question and prediction before opening the class data. Compare your 16 model answers with the class’s first reviews on matching code and comments. Analyze independent rereads separately. Submit three slides with your question, evidence and answer.</p><div class="actions"><a class="button primary" href="downloads/Week5-Student-Materials.zip" download>Student materials (ZIP)</a><a class="button" href="downloads/ECE750-Week5-Task.pdf">One-page task (PDF)</a><a class="button" href="week05-activity.html" target="_blank" rel="noopener">Open offline form</a><a class="button" href="downloads/week05-slides.pdf">Lecture slides (PDF)</a><a class="button" href="week05-sources.html">Study data and sources</a></div><p class="small">The student ZIP includes the brief, group notes, Python and R starters and the offline form. Leave names out of your responses. Keep all class data and checked answers out of model chats.</p></section>':''}<section id="lessons"><h2>Build the reasoning</h2>${w.lessons.map((l,i)=>`<article class="lesson"><span class="num">${n}.${i+1}</span><h3>${esc(l.title)}</h3><p>${esc(l.text)}</p></article>`).join('')}</section>${[1,5,10].includes(n)?thresholdLab():n===8?leakageLab():n===12?windowLab():''}<section id="papers"><h2>Papers to present and discuss</h2><p class="small">Present the question, data and method; trace one claim to its evidence; then explain the lab connection.</p>${w.papers.length?readingCards(w.papers,w):'<p>No new required paper. Revisit the earlier readings relevant to your detector, proposal or modeling analysis.</p>'}${w.complementary?`<h2>Complementary readings</h2><p class="small">Optional background. No presentation is required for these papers.</p>${readingCards(w.complementary,w)}`:''}</section><section id="lab"><h2>${n===9?'Project proposal workshop':'Run the lab'}</h2>${n===9?'<p>Use the proposal section of the combined worksheet. The detector demonstration belongs to Week 7.</p>':''}<div class="actions"><a class="button primary" href="labs/${w.notebook}.html">Read Python notebook</a><a class="button" href="notebooks/${w.notebook}.ipynb" download>Download Python notebook</a><a class="button" href="downloads/student-labs.zip" download>Python data package</a></div><div class="actions"><a class="button" href="r/${w.notebook}.html">Read R version</a><a class="button" href="r/${w.notebook}.Rmd" download>Download R Markdown</a><a class="button" href="downloads/student-r-labs.zip" download>Full R package + data</a></div><p class="small">Extract the full package before running. Individual notebooks require its local data and helper. LLM execution is opt-in; TODOs are for you to complete.</p><div class="two"><div class="panel labtext">${w.traditional}</div><div class="panel labtext"><h2>${n===5?'Priority and comprehension':'LLM / agent analysis'}</h2>${w.llm}</div></div><div class="discussion">${w.discussion}</div></section>`;} main.innerHTML=content+`<section id="connection"><h2>Carry this into your assessment</h2><p>${esc(w.connection)}</p><p><a href="#assignments">Assignment requirements and rubrics →</a></p></section><section><h2>Your learning notes</h2><label for="notes" class="small">What did the evidence change about your understanding?</label><textarea id="notes" placeholder="Record an assumption, a disagreement, or a question to investigate."></textarea><p class="save-status" id="saved" aria-live="polite">Notes stay in this browser. They are not submitted or synced.</p></section><div class="week-bottom"><button id="complete">${completed.includes(n)?'Mark as not reviewed':'Mark week as reviewed'}</button><div>${n>1?`<a href="#week/${n-1}">← Week ${n-1}</a> &nbsp; `:''}${n<12?`<a href="#week/${n+1}">Week ${n+1} →</a>`:'<a href="#assignments">Review the assignments →</a>'}</div></div>`;$('#notes').value=read('ece750-notes-'+n,'');$('#notes').oninput=()=>{$('#saved').textContent=write('ece750-notes-'+n,$('#notes').value)?'Saved in this browser only. Not submitted or synced.':'Browser storage unavailable. Copy your notes before leaving.'};$('#complete').onclick=()=>{completed=completed.includes(n)?completed.filter(x=>x!==n):[...completed,n];write('ece750-progress',completed);progress();$('#complete').textContent=completed.includes(n)?'Mark as not reviewed':'Mark week as reviewed'};wirePractice()}
function schedule(){
  const paperData = {
  "https://marcodambros.gitlab.io/publications/msr10.pdf": {
    "links": [
      [
        "https://bug.inf.usi.ch/download.php",
        "Class and change metrics"
      ]
    ],
    "note": "Optional background"
  },
  "https://arxiv.org/pdf/2203.00101": {
    "links": [
      [
        "https://zenodo.org/records/5907847",
        "ApacheJIT data and replication package"
      ]
    ],
    "note": "Optional background"
  },
  "https://doi.org/10.1109/ICSME.2014.44": {
    "links": [
      [
        "https://ir.cwi.nl/pub/22454",
        "Original corpus record"
      ],
      [
        "https://zenodo.org/records/293795",
        "Journal follow-up data"
      ]
    ],
    "note": "Compare method-level and file-level measures."
  },
  "https://research.cs.queensu.ca/home/ahmed/home/teaching/CISC880/F16/papers/HowAndWhyProcessMetricsAreBetter.pdf": {
    "links": [
      [
        "https://2013.icse-conferences.org/content/how-and-why-process-metrics-are-better.html",
        "Conference record"
      ],
      [
        "downloads/week08-qt.zip",
        "Qt practice data"
      ]
    ],
    "note": "Use Qt for a course comparison. The original study covered 12 projects."
  },
  "https://petertsehsun.github.io/papers/peter_icse2014.pdf": {
    "links": [
      [
        "https://github.com/spring-projects/spring-petclinic/tree/08d84ed2b38c42d9410ecca5add77bd339a43fb5",
        "PetClinic · Dec 2013"
      ],
      [
        "https://github.com/BroadleafCommerce/BroadleafCommerce/tree/c48963532496315a686bb210872e56fdceecd5c7",
        "Broadleaf 3.0.0 GA"
      ],
      [
        "week03-sources.html#paper-1",
        "Version notes"
      ]
    ],
    "note": "Candidate snapshots. The paper gives no exact commits."
  },
  "https://guipadua.github.io/resources/scam2017-revisiting-eh_cr.pdf": {
    "links": [
      [
        "https://github.com/google/guava/tree/daa84b68f31898f67a51207e193ee2ddabb088bf",
        "Guava v19.0"
      ],
      [
        "https://github.com/apache/ant/tree/cecbf5c6bc454d4b28aca0a312b676a82264583f",
        "Ant 1.9.7"
      ],
      [
        "week03-sources.html#paper-2",
        "All 16 study subjects"
      ]
    ],
    "note": "Release tags verified against Table II."
  },
  "https://leopard-lab.github.io/paper/FSE2025-HaoranLiu.pdf": {
    "links": [
      [
        "https://github.com/curl/curl/tree/cfe7902111ae5478738c7ace8086db74963b87c6",
        "curl · cfe79021"
      ],
      [
        "https://github.com/EH-Fixer/EH-Fixer/blob/e68bb57b07fe1375dd149db744b1c4d88cd1f017/Dataset/Dataset.csv",
        "Authors’ data · 89 cases"
      ],
      [
        "week03-sources.html#paper-3",
        "Browse case revisions"
      ]
    ],
    "note": "Historical revisions vary by source location."
  },
  "https://users.encs.concordia.ca/~eshihab/pubs/Wehaibi_SANER2016.pdf": {
    "links": [
      [
        "https://users.encs.concordia.ca/~eshihab/data/ICSME2014/data.zip",
        "Original pattern archive"
      ],
      [
        "week05-sources.html#patterns",
        "Five projects and data limits"
      ]
    ],
    "note": "The archive supplies the rules. The five-project database was not located."
  },
  "https://rebels.cs.uwaterloo.ca/papers/msr2014_mcintosh.pdf": {
    "links": [
      [
        "downloads/week08-qt.zip",
        "Qt 5.0 training data"
      ],
      [
        "week08-sources.html#review",
        "Original database citation"
      ]
    ],
    "note": "Course extract. The original database host did not respond."
  },
  "https://arxiv.org/abs/2002.11049": {
    "links": [
      ["downloads/week05-data.zip", "Training label pairs · lab ZIP"],
      ["week05-sources.html#jitterbug", "Dataset notes"],
      [
        "https://github.com/ai-se/Jitterbug",
        "Jitterbug data and scripts · after grading"
      ]
    ],
    "note": "The repository includes labeled comments. Use the course split for assessment."
  },
  "https://arxiv.org/abs/2501.01068": {
    "links": [
      [
        "downloads/week05-data.zip",
        "Survey counts and lab inputs"
      ],
      [
        "week05-sources.html#priority",
        "How to read the ratings"
      ],
      [
        "https://doi.org/10.6084/m9.figshare.26863435.v1",
        "Survey and analysis code on Figshare"
      ]
    ],
    "note": "59 readers judged four examples. Compare wording within each case."
  },
  "https://doi.org/10.1145/3742475": {
    "links": [
      [
        "downloads/week05-data.zip",
        "Comprehension scores and lab inputs"
      ],
      [
        "week05-sources.html#comcat",
        "Scoring and trial design"
      ],
      [
        "https://osf.io/tf2eu/?view_only=4dcf8efa50a346dc96d28b139b0d3b90",
        "Authors’ ComCat materials on OSF"
      ],
      [
        "https://conf.researchr.org/details/ase-2025/ase-2025-journal-first-track/21/ComCat-Expertise-Guided-Context-Generation-to-Enhance-Code-Comprehension",
        "Open study summary"
      ]
    ],
    "note": "Compare the three comment sources in trial 2. The lab uses grouped scores."
  },
  "https://cs.uwaterloo.ca/~m2nagapp/publications/pdfs/Studying-the-Relationship-between-Logging-Characteristics-and-the-Code-Quality-of-Platform-Software.pdf": {
    "links": [
      [
        "https://cs.uwaterloo.ca/~m2nagapp/publications/pdfs/Studying-the-Relationship-between-Logging-Characteristics-and-the-Code-Quality-of-Platform-Software.pdf#page=14",
        "Table 4 · original results"
      ],
      [
        "week08-sources.html#logging",
        "Hadoop tags and JBoss releases"
      ],
      [
        "downloads/week08-data.zip",
        "Week 8 lab data ZIP"
      ]
    ],
    "note": "Eight published comparisons. File-level data unverified."
  },
  "https://guipadua.github.io/resources/eh-model-defects2018_cr.pdf": {
    "links": [
      [
        "https://guipadua.github.io/resources/eh-model-defects2018_data_without_missing.zip",
        "Original merged CSV · ZIP"
      ],
      [
        "https://guipadua.github.io/resources/eh-model-defects2018_scripts_with_input_data.zip",
        "Authors’ inputs and R scripts"
      ],
      [
        "https://guipadua.github.io/eh-model-defects2018/",
        "Replication page"
      ]
    ],
    "note": "Hadoop, Hibernate and Umbraco · 10,195 files."
  },
  "https://arxiv.org/abs/2402.18679": {
    "links": [
      [
        "https://drive.google.com/drive/folders/17SpI9WL9kzd260q2DArbXKNcqhidjA7s?usp=sharing",
        "Data Interpreter datasets"
      ],
      [
        "https://github.com/InfiAgent/InfiAgent/tree/3d6c4a70198e0a41fadf539f5b43c88b8c1a2d9c/examples/DA-Agent/data",
        "InfiAgent-DABench"
      ],
      [
        "week08-sources.html#agent",
        "Benchmark and task guide"
      ]
    ],
    "note": "Try one benchmark question, then audit a software defect model."
  },
  "https://das.encs.concordia.ca/pdf/Kamei_TSE2013.pdf": {
    "links": [
      [
        "https://research.cs.queensu.ca/home/kamei/jittse/jit.zip",
        "Six OSS datasets and R scripts"
      ],
      [
        "week10-sources.html#kamei",
        "Bugzilla data guide"
      ]
    ],
    "note": "The lab uses all 4,620 Bugzilla changes."
  },
  "https://users.encs.concordia.ca/~shang/pubs/Jinfu2020TSE.pdf": {
    "links": [
      [
        "https://github.com/hyh1993959/PerfJIT/tree/f6152052b3598d6522d6fe5ffc64e90a3a017602/data/metrics",
        "Test metrics"
      ],
      [
        "https://github.com/hyh1993959/PerfJIT/tree/f6152052b3598d6522d6fe5ffc64e90a3a017602/data/perfRawData",
        "Raw measurements"
      ],
      [
        "week10-sources.html#perf",
        "Version and label audit"
      ]
    ],
    "note": "Earlier replication package. Check label totals against Table 4."
  },
  "https://www.sciencedirect.com/science/article/pii/S0950584926002338": {
    "links": [
      [
        "downloads/week10-data.zip",
        "All Week 10 lab inputs"
      ],
      [
        "https://github.com/JIT-LSM/JIT-Defect-Extended/tree/f60b12750fda98a0566b6e47e775b826a9bf2ce4",
        "Original labeled data · after grading"
      ],
      [
        "https://github.com/JIT-LSM/JIT_LSM",
        "JIT-LSM code"
      ]
    ],
    "note": "Use the course split only. Upstream folders reveal test outcomes."
  },
  "https://sail.cs.queensu.ca/data/pdfs/JSME_AnAutomatedApproachForAbstractingExecutionLogsToExecutionEvents.pdf": {
    "links": [
      [
        "https://zenodo.org/records/8196385/files/BGL.zip?download=1",
        "Blue Gene/L · Loghub archive"
      ],
      [
        "week11-sources.html#jiang",
        "Four case studies and availability"
      ]
    ],
    "note": "Related public BGL data. Exact study extract unverified."
  },
  "https://arxiv.org/abs/2001.03038": {
    "links": [
      [
        "https://github.com/BlueLionLogram/Logram/tree/5f00d13bd4edd9e7ab1f2b253d8e17037be90cc0/GroundTruth",
        "Authors’ 16 datasets · after grading"
      ],
      [
        "https://github.com/logpai/loghub/tree/dd61d0952749ee7963bde24220d1be5ede023033",
        "Loghub collection"
      ],
      [
        "week11-sources.html#logram",
        "BGL and HDFS comparison"
      ]
    ],
    "note": "Use the course files for assessment. Original archives include labels."
  },
  "https://arxiv.org/abs/2408.13727": {
    "links": [
      [
        "https://github.com/logpai/loghub/tree/dd61d0952749ee7963bde24220d1be5ede023033",
        "Loghub-2k"
      ],
      [
        "https://zenodo.org/records/8275861",
        "LogPub · 14 systems"
      ],
      [
        "downloads/week11-data.zip",
        "All Week 11 lab inputs"
      ]
    ],
    "note": "Use the label-free ZIP for the lab, including the Apache transfer exercise."
  },
  "https://cs.uwaterloo.ca/~m2nagapp/courses/CS846/1171/papers/jiang_icsm08.pdf": {
    "links": [
      [
        "downloads/week12-jiang.zip",
        "Event pairs and case totals · ZIP"
      ],
      [
        "week12-sources.html#jiang",
        "Sources and workloads"
      ]
    ],
    "note": "Transcribed from Tables 5–6 and Figure 4. Raw logs unavailable."
  },
  "https://cs.uwaterloo.ca/~m2nagapp/publications/pdfs/Leveraging-Performance-Counters-and-Execution-Logs-to-Diagnose-Memory-Related-Performance-Issues.pdf": {
    "links": [
      [
        "downloads/week12-syer.zip",
        "Events, memory and sampling · ZIP"
      ],
      [
        "week12-sources.html#syer",
        "WordCount and study inputs"
      ]
    ],
    "note": "Published examples and sampling results. Raw runs unavailable."
  },
  "https://proceedings.iclr.cc/paper_files/paper/2025/file/d29b8d53678015079e1d245c023e49d2-Paper-Conference.pdf": {
    "links": [
      [
        "https://drive.google.com/drive/folders/1wGiEnu4OkWrjPxfx5ZTROnU37-5UDoPM?usp=drive_link",
        "Official telemetry · three systems"
      ],
      [
        "https://github.com/microsoft/OpenRCA",
        "OpenRCA repository · after grading"
      ],
      [
        "downloads/week12-data.zip",
        "All Week 12 lab inputs"
      ]
    ],
    "note": "Three sampled Bank windows. Use only course data for assessment."
  }
};
  function dataLink(p){
    if(!paperData[p.url]) return '';
    const entry = paperData[p.url];
    if(entry.links) return `<div class="paper-data">${entry.links.map(([url,label])=>`<div><a href="${esc(url)}" target="_blank" rel="noopener">${esc(label)} ↗</a></div>`).join('')}<span class="small">${esc(entry.note)}</span></div>`;
    const [file, label, note] = entry;
    return `<div class="paper-data"><a href="downloads/${file}" download>${esc(label)} ↓ ZIP</a>${note?`<span class="small">${esc(note)}</span>`:''}</div>`;
  }
  const papersAt = week => course.weeks.find(w => w.week === week).papers;
  const revisit = {
    4: [papersAt(2)[1], papersAt(3)[1], papersAt(3)[2]],

  };
  function readings(w){
    if(w.week===9) return '<a href="handouts/PROJECT_PROPOSAL_TEMPLATE.html">Project proposal template</a>';
    if(w.week===7) return '<a href="handouts/Assignment_2_Student_Handout.html">Assignment 2 instructions and rubric</a>';
    const papers = w.papers.length ? w.papers : revisit[w.week] || [];
    const label = w.papers.length ? '' : '<strong class="small">Revisit earlier papers</strong>';
    const list = items => '<ul class="schedule-papers">' + items.map(p =>
      `<li><div><a href="${esc(p.url)}" target="_blank" rel="noopener">${esc(p.title)}</a><br><span class="small">${esc(p.venue)}${p.url.includes('sciencedirect.com')?' · Library access may be required':''}</span></div>${dataLink(p)}</li>`
    ).join('') + '</ul>';
    if(w.complementary)return '<strong>Main readings for presentation and discussion</strong>'+list(papers)+'<details><summary>Complementary readings (optional) · '+w.complementary.length+'</summary>'+list(w.complementary)+'</details>';
    return label+list(papers);
  }
  main.innerHTML=`<div class="kicker">Winter 2027 · Monday lectures</div><h1>Course schedule and papers</h1><p class="lead">Open a paper by its title. Use the links beside each paper for source code or lab data. Week 3 lists specific project revisions and the authors’ EH-Fixer dataset.</p><div class="table-wrap"><table class="schedule"><thead><tr><th scope="col">Week</th><th scope="col">Topic</th><th scope="col">Papers and lab data</th></tr></thead><tbody>${course.weeks.map(w=>w.week===6?`<tr><th scope="row">6<span class="week-date">${weekDate(6)}</span></th><td colspan="2">Reading Week</td></tr>`:`<tr><th scope="row">${w.week}<span class="week-date">${weekDate(w.week)}</span></th><td><a href="#week/${w.week}">${esc(w.title)}</a>${w.week===7?"":`<br><span class="small">${esc(w.tag)}</span>${focusLabel(w)}`}</td><td>${readings(w)}</td></tr>`).join('')}<tr><th scope="row">13<span class="week-date">${weekDate(13)}</span></th><td colspan="2"><strong>Project update presentation</strong></td></tr></tbody></table></div>`;
}
function assignments(){main.innerHTML=`<div class="kicker">Apply the course</div><h1>Assignments & project</h1><p class="lead">Build a reproducible reference analysis in Python or R. Use LLMs and agents as methods to investigate and audit.</p><p>Submit a completed Python <code>.ipynb</code> or R <code>.Rmd</code>, executed HTML, helper code, environment details and task-appropriate machine-readable results (including frozen predictions where required). Both languages use the same rubric. Assignment 2 also requires the Java/JDT detector and tests. See each handout for the full submission checklist.</p><div class="two"><section class="panel"><span class="eyebrow">Assignment 2 · Groups of two · 13%</span><h2>Replicate and evaluate a detector</h2><p>Implement assigned exception-handling patterns, test boundary cases, and distinguish structural findings from contextual harm.</p><ul><li>Faithful detector: 30%</li><li>Tests and evaluation: 25%</li><li>LLM / agent comparison: 20%</li><li>Findings and limitations: 10%</li><li>Demonstration: 15%</li></ul><a class="button primary" href="handouts/Assignment_2_Student_Handout.html">Read Assignment 2 →</a><p class="small">Prepare in Weeks 2–4. <a href="#week/7">Present in Week 7 (Feb 22)</a>.</p></section><section class="panel"><span class="eyebrow">Assignment 3 · Individual · 10%</span><h2>Build, audit and verify an analysis</h2><p>Compare groups, model conditional associations, interpret effects, and evaluate frozen predictions on your assigned dataset.</p><ul><li>Q1 group comparison: 2% of course</li><li>Q2 modeling: 2%</li><li>Q3 effects: 3%</li><li>Q4 prediction: 3%</li></ul><a class="button primary" href="handouts/Assignment_3_Student_Handout.html">Read Assignment 3 →</a><p class="small">Prepare in Weeks 5, 8 and 10.</p></section></div><div class="actions"><a class="button" href="downloads/assignment-handouts.zip" download>Download handouts + blank schemas</a><a class="button" href="labs/assignment03_mylyn_analysis_and_agent_audit.html">Mylyn practice notebook (Python)</a><a class="button" href="r/assignment03_mylyn_analysis_and_agent_audit.html">Mylyn practice notebook (R)</a></div><h2>Develop the project in stages</h2><p>Use Python or R for a focused software-analytics study. Submit a report, executed notebook and HTML, reproducible code/environment, data and evaluation manifests, machine-readable results, model traces and a claim audit. The project guide defines a 100-point rubric; course weighting and deadlines remain on LEARN.</p><div class="actions"><a class="button primary" href="handouts/PROJECT_GUIDE.html">Read the project guide →</a><a class="button" href="handouts/PROJECT_GUIDE.md" download>Download project guide</a><a class="button" href="handouts/PROJECT_PROPOSAL_TEMPLATE.html">Proposal template</a><a class="button" href="handouts/PROJECT_FINAL_REPORT_TEMPLATE.html">Final report template</a><a class="button" href="downloads/project-templates.zip" download>Download project templates</a><a class="button primary" href="project-starter/index.html">Project starter kit (Python / R)</a><a class="button" href="downloads/project-starter-kit.zip" download>Download complete project kit</a></div><div class="table-wrap"><table><tr><th>Stage</th><th>Evidence to prepare</th></tr><tr><td>Weeks 1–2</td><td>A question, unit of analysis, relevant paper and data source.</td></tr><tr><td>Weeks 3–5 and 7</td><td>A feasible sample, baseline, labeling plan and evaluation design.</td></tr><tr><td>Week 9</td><td>A proposal with matched comparison, split, metric, budget and risks.</td></tr><tr><td>Weeks 10–12</td><td>Implementation, reproducible runs and investigation of failures.</td></tr><tr><td>Week 13 · April 5</td><td>Project update presentation. Show preliminary evidence, limitations and next steps.</td></tr></table></div><p class="small">These are learning milestones, not additional deadlines or grade weights. Assignment 1 and project submission policies remain as posted on LEARN.</p><h2>Using models responsibly in the experiment</h2><p>Disclose assistance, preserve original and corrected runs, validate outputs, and keep withheld answers outside model tools. Coding assistance and an experimentally evaluated agent are different roles. A justified negative result earns methodological credit; the model does not need to win.</p><p>When a model cannot be run, follow the handout’s protocol-only instructions and mark results not run. Do not invent responses or scores.</p>`}
function resources(){main.innerHTML=`<div class="kicker">Start with a reproducible setup</div><h1>Notebooks & resources</h1><p class="lead">Download the full student package once, then work through the weekly notebooks.</p><div class="actions">${downloads()}</div><h2>Python setup</h2><ol><li>Extract the ZIP and open <code>student/START_HERE.html</code>.</li><li>Create a virtual environment and install <code>student/requirements.txt</code>.</li><li>Select that Python environment in your notebook editor.</li><li>Run from <code>student/</code> or <code>student/notebooks/</code>.</li><li>Complete the TODOs, retain your outputs, and follow the handout’s submission checklist.</li></ol><pre class="panel">python -m venv .venv
source .venv/bin/activate
python -m pip install -r student/requirements.txt
python -m ipykernel install --user --name ece750-student</pre><p class="small">On Windows, activate with <code>.venv\\Scripts\\activate</code>. Setup and data-loading cells were checked; the analyses are intentionally unfinished student exercises.</p><h2>R / RStudio setup</h2><p>Download and extract the full R package. Open a file in notebooks/ with RStudio, complete its TODOs, and Knit to HTML. The package includes matching data, R Markdown files, plain R scripts and an opt-in LLM helper.</p><pre>install.packages(c("rmarkdown", "knitr", "jsonlite", "httr", "digest"))
# Optional Week 5 text-model libraries:
install.packages(c("text2vec", "glmnet"))</pre><p>Weeks 3–4 retain Java/JDT detector implementation; R analyzes exported findings. All other weekly tasks have R counterparts. The supplied splits and grading requirements are identical across languages. R and Python seeds do not produce identical resamples: record fold IDs. Setup and data chunks were executed and the R notebooks rendered; analysis TODOs remain for students.</p><p><a href="r/assignment03_mylyn_analysis_and_agent_audit.html">Read Assignment 3 in R</a> · <a href="r/assignment03_mylyn_analysis_and_agent_audit.Rmd" download>Download Mylyn R Markdown</a></p><p>Reading access: the Week 10 large/small-model paper is publisher-hosted and may require library access. The remaining readings have open author or proceedings links.</p><h2>Choose a notebook</h2><div class="table-wrap"><table><tr><th>Activity</th><th>Read</th><th>Download</th><th>R version</th></tr>${course.weeks.filter(w=>w.notebook).map(w=>`<tr><td>${"Week "+w.week} · ${esc(w.title)}</td><td><a href="labs/${w.notebook}.html">Preview</a></td><td><a href="notebooks/${w.notebook}.ipynb" download>Notebook</a></td><td><a href="r/${w.notebook}.html">Preview</a> · <a href="r/${w.notebook}.Rmd" download>Rmd</a></td></tr>`).join('')}<tr><td>Assignment 3 · Mylyn companion</td><td><a href="labs/assignment03_mylyn_analysis_and_agent_audit.html">Preview</a></td><td><a href="notebooks/assignment03_mylyn_analysis_and_agent_audit.ipynb" download>Notebook</a></td><td><a href="r/assignment03_mylyn_analysis_and_agent_audit.html">Preview</a> · <a href="r/assignment03_mylyn_analysis_and_agent_audit.Rmd" download>Rmd</a></td></tr></table></div><h2>LLM access</h2><p>The notebook helper supports a locally configured Ollama service. Set <code>ECE750_MODEL</code> to an installed model and enable <code>RUN_LIVE=True</code> in Python or <code>RUN_LIVE &lt;- TRUE</code> in R only after writing and checking your prompt. Nothing downloads or runs automatically. Keep prompts, responses, tool calls and failures as part of your evidence.</p><h2>Data boundaries</h2><p>Development labels needed for supervised learning are supplied. Test outcomes, gold log templates and reference diagnoses are withheld. Ant outcomes support explanatory analysis. Read the package’s data guide for units, sampling and source provenance. Public source availability does not permit looking up evaluation answers.</p><p><a href="https://drive.google.com/drive/folders/1zbGi2stYcdq21pm000Bh5NrhQP4dn1PU" target="_blank" rel="noopener">Student materials on Google Drive ↗</a> · <a href="https://learn.uwaterloo.ca/" target="_blank" rel="noopener">Open LEARN ↗</a></p>`}
function about(){main.innerHTML=`<div class="kicker">Course companion</div><h1>Read. Analyze. Verify.</h1><p class="lead">A student-facing companion to the Winter 2027 ECE 750 plan.</p><p>The structure connects research papers, traditional methods, LLM/agent protocols and reproducible labs. Short lesson notes introduce the reasoning; the notebooks contain the complete tasks. The interactive activities use invented teaching examples and do not reveal withheld lab answers.</p><h2>Sources and scope</h2><p>Weekly readings link to their original papers. The student data package documents source repositories, sampling and the 2025 LEARN datasets. A lab may transfer a method without reproducing a paper’s full system; each week explains that connection.</p><p>The website follows the academic visual style of the SE 464 course companion: restrained typography, visible lesson navigation and practical exercises. Learning notes and review progress remain in your browser and are not submissions. This companion does not issue new teaching dates, allocations or deadlines.</p><h2>Course links</h2><p><a href="https://ece.uwaterloo.ca/~wshang/">Weiyi Shang</a> · <a href="https://sense.eng.uwaterloo.ca/">SENSE Lab</a> · <a href="https://learn.uwaterloo.ca/">LEARN</a></p><p class="small">Course materials and companion prepared for Winter 2027. Live-model results depend on the actual recorded run, model and evaluation protocol.</p>`}
function thresholdLab(){return `<section class="practice"><div class="eyebrow">Try the idea · Synthetic example</div><h3>A threshold changes the decision</h3><p>Eight invented records have fixed scores and labels. Move the threshold to see how hard predictions change. The ranking stays fixed.</p><label for="threshold">Decision threshold <output id="threshold-value">0.50</output></label><input type="range" id="threshold" min="0" max="1" step="0.05" value="0.5"><div id="threshold-results" aria-live="polite"></div><p class="small">Discuss: why can a higher accuracy conceal a missed positive? Choose thresholds on validation data, not the final test set.</p></section>`}
function leakageLab(){return `<section class="practice"><div class="eyebrow">Check your reasoning · Synthetic scenario</div><h3>Which experiment protects the holdout?</h3><p>You have a training partition and a final test partition. Select the defensible protocol.</p><label><input type="radio" name="leakage" value="a"> Scale all rows, then cross-validate the training rows.</label><label><input type="radio" name="leakage" value="b"> Fit preprocessing inside training folds, choose settings there, then evaluate the frozen pipeline once.</label><label><input type="radio" name="leakage" value="c"> Try thresholds on the test labels and report the strongest result.</label><button id="check-leakage">Check reasoning</button><div id="leakage-feedback" aria-live="polite"></div></section>`}
function windowLab(){return `<section class="practice"><div class="eyebrow">Try the idea · Invented telemetry</div><h3>A late incident can disappear in an average</h3><p>Each bar is one five-minute bucket. The first five have latency 10 ms; the final bucket has latency 100 ms.</p><label for="window">Trailing aggregation window: <output id="window-value">6 buckets</output></label><input id="window" type="range" min="1" max="6" value="6"><div class="bar-chart" aria-label="Six latency buckets; the last is higher">${[10,10,10,10,10,100].map(v=>`<div style="height:${v}%" title="${v} ms"></div>`).join('')}</div><p class="chart-caption">Earlier ← five-minute buckets → later</p><div id="window-results" aria-live="polite"></div><p class="small">This is a windowing demonstration, not an OpenRCA result or causal diagnosis.</p></section>`}
function wirePractice(){if($('#threshold')){const update=()=>{const scores=[.9,.8,.7,.6,.4,.3,.2,.1],truth=[1,0,1,0,0,1,0,0],t=+$('#threshold').value;let tp=0,fp=0,fn=0,tn=0;scores.forEach((s,i)=>{const p=s>=t;if(p&&truth[i])tp++;else if(p)fp++;else if(truth[i])fn++;else tn++});$('#threshold-value').textContent=t.toFixed(2);$('#threshold-results').innerHTML=`<div class="metric-row"><div><strong>${tp+fp?Math.round(100*tp/(tp+fp))+'%':'—'}</strong><span>precision</span></div><div><strong>${Math.round(100*tp/3)}%</strong><span>recall</span></div><div><strong>${Math.round(100*(tp+tn)/8)}%</strong><span>accuracy</span></div></div><p>TP ${tp} · FP ${fp} · FN ${fn} · TN ${tn}</p><p class="small">Scores: ${scores.join(', ')}<br>Labels: ${truth.join(', ')}</p>`};$('#threshold').oninput=update;update()}
if($('#check-leakage'))$('#check-leakage').onclick=()=>{const chosen=$('input[name=leakage]:checked')?.value;$('#leakage-feedback').innerHTML=`<p class="feedback">${!chosen?'Select a protocol first.':chosen==='b'?'Correct. The validation folds include preprocessing, and the final holdout stays outside selection.':chosen==='a'?'Scaling all rows lets holdout information influence preprocessing. Fit it separately within each training fold.':'Test-label threshold selection turns the holdout into tuning data. Use training-only validation and freeze the decision rule.'}</p>`};
if($('#window')){const update=()=>{const n=+$('#window').value,v=[10,10,10,10,10,100].slice(-n),s=[...v].sort((a,b)=>a-b),median=n%2?s[(n-1)/2]:(s[n/2-1]+s[n/2])/2;$('#window-value').textContent=n+' bucket'+(n===1?'':'s');document.querySelectorAll('.bar-chart div').forEach((b,i)=>b.classList.toggle('active',i>=6-n));$('#window-results').innerHTML=`<div class="metric-row"><div><strong>${(v.reduce((a,b)=>a+b,0)/n).toFixed(1)} ms</strong><span>window mean</span></div><div><strong>${median} ms</strong><span>window median</span></div><div><strong>100 ms</strong><span>peak bucket</span></div></div>`};$('#window').oninput=update;update()}}
function render(){const [route,arg,section]=(location.hash||'#home').slice(1).split('/');progress();if(route==='week'){const w=course.weeks.find(w=>w.week===Number(arg));if(w)week(w);else main.innerHTML='<h1>Week not found</h1><p><a href="#home">Browse the twelve weeks</a></p>'}else if(route==='schedule')schedule();else if(route==='assignments')assignments();else if(route==='resources')resources();else if(route==='about')about();else home();$('#browse').open=false;document.title=($('#main h1')?.textContent||'Software Analytics')+' · ECE 750';if(section&&['lessons','papers','lab','connection','activity'].includes(section)){document.getElementById(section)?.scrollIntoView()}else window.scrollTo(0,0)}
fetch('course.json?v=w27-read8',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('Course load failed');return r.json()}).then(d=>{course=d;render();addEventListener('hashchange',render)}).catch(()=>{main.innerHTML='<h1>The course could not load</h1><p>Reload the hosted site, or serve the downloaded website through a local HTTP server.</p>'});
$('.skip').onclick=e=>{e.preventDefault();main.focus();main.scrollIntoView()};
