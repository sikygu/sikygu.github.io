// Keys refer to the article IDs in the publication list. The text is a short
// editorial summary. Diagrams are illustrative unless they give measured values.
const paperPreviews = {
  testart: {
    question: 'What can a failed test teach the next round of generation?',
    summary: 'A model can write a test that looks plausible but fails to compile. TestART repairs common errors with templates, runs the tests, and uses the branches they miss to guide the next round of generation.',
    caption: 'Test pass rates across 8,192 focal methods in Defects4J.',
    reference: ['Table 2', 'https://arxiv.org/html/2408.03095v6'],
    chart: ['Test pass rate', ['TestART', 78.55], ['ChatGPT-4.0', 59.75], ['ChatGPT-3.5', 49.91]]
  },
  actesting: {
    question: 'Did the image get the relationship right?',
    summary: 'A picture can contain both objects from a prompt and still put them in the wrong places. ACTesting changes objects and relationships in captions, then checks the generated images for mismatches. The study covers 142,170 images from five systems.',
    caption: 'Illustration of a spatial error. Both scenes contain the same objects, but only one puts the ball on the box.',
    reference: ['Experimental setup', 'https://arxiv.org/html/2312.12933v3'],
    diagram: 'scene'
  },
  attnprobe: {
    question: 'Where should a model focus when a test misses a branch?',
    summary: 'AttnProbe uses coverage to guide pruning and mutation feedback to steer model attention during unit test generation. The two signals address different questions. Which paths did the test visit, and would it catch a change in the code?',
    caption: 'Conceptual view of attention before and after pruning.',
    diagram: 'attention'
  },
  'fine-tuning': {
    question: 'When does fine-tuning help with unit testing?',
    summary: 'This study compares fine-tuning and prompting across three tasks. Can a model generate a test, supply the right assertion, and update an existing test when the code changes? The experiments cover 37 models and five benchmarks.',
    caption: 'The study evaluates three tasks using eight metrics.',
    reference: ['Study design', 'https://arxiv.org/abs/2412.16620'],
    counts: [['37', 'models'], ['5', 'benchmarks'], ['3', 'tasks']]
  },
  rgbt: {
    question: 'How can visible and thermal images help count a crowd?',
    summary: 'A visible-light camera records color and texture, while a thermal camera captures heat patterns. This framework learns to combine the two views and estimate both crowd density and the total number of people.',
    caption: 'Illustration of two views of the same scene.',
    diagram: 'sensors'
  },
  reuse: {
    question: 'Which earlier test cases fit a new requirement?',
    summary: 'A useful test may already exist under different wording. The method matches new testing needs with historical cases by meaning. Training with negative examples helps distinguish useful matches from similar but irrelevant ones.',
    caption: 'A new request matched to an existing test by meaning.',
    diagram: 'match'
  },
  dvtest: {
    question: 'How can visualization help us test a neural network?',
    summary: 'A prediction tells us what the network decided. DVTest explores how visualizing a deep neural network can help testers examine the behavior behind that decision.',
    caption: 'Illustrative network with one path highlighted.',
    diagram: 'network'
  },
  metaa: {
    question: 'What makes an adversarial example a useful test?',
    summary: 'An example may fool a model yet differ so much from the original that the comparison loses meaning. MetaA evaluates adversarial examples along several dimensions, including whether the attack succeeds and how closely the inputs resemble each other.',
    caption: 'Two questions to ask about an adversarial example.',
    steps: ['Did the prediction change?', 'Are the inputs still similar?']
  },
  summit: {
    question: 'What happens when a search stops reaching new branches?',
    summary: 'SUMMIT brings a language model into EvoSuite when evolutionary search stalls. The model proposes tests for uncovered branches. Tests that run successfully become candidates for the next round of search.',
    caption: 'The generated tests feed back into the search.',
    steps: ['Search for new branches', 'Generate a targeted test', 'Run it and resume search']
  },
  selection: {
    question: 'Can the code tell us which test generator to try first?',
    summary: 'TestGenSelector examines source code before running a generator. It uses features such as complexity and program size to choose a test generation approach suited to the code.',
    caption: 'The project groups 60 static features into four categories.',
    reference: ['Feature definitions', 'https://github.com/sikygu/Nomoreguesswork#readme'],
    steps: ['Extract code features', 'Compare approaches', 'Select a generator']
  },
  testbench: {
    question: 'How much context does a model need to test a class?',
    summary: 'TestBench varies the context a model receives for the same Java class. The benchmark checks syntax, compilation, test correctness, coverage and fault detection. The preprint reports that smaller models can benefit from a shorter, more selective description.',
    caption: 'Evaluation design in the earlier public preprint.',
    counts: [['108', 'Java programs'], ['9', 'projects'], ['3', 'prompts']]
  },
  agents: {
    question: 'What changes when different agents plan, write and review tests?',
    summary: 'TestAgent separates planning, generation and review. The agents share information about code dependencies, test runs and earlier failures, so a reviewer can use execution evidence to guide the next attempt.',
    caption: 'TestAgent results across six Java projects.',
    chart: ['TestAgent', ['Line coverage', 92.34], ['Branch coverage', 90.24], ['Mutation score', 83.69]]
  },
  survey: {
    question: 'Which parts of unit testing can language models support?',
    summary: 'This review organizes work through March 2025 by testing task, including generating inputs and deciding what a correct output should be. It also compares how researchers adapt models and combine them with existing testing tools.',
    caption: 'Three ways to read the literature on language models for testing.',
    steps: ['Testing tasks', 'Model adaptation', 'Hybrid approaches']
  }
};

// Render the same scalable figure on the card and in the reading window.
function paperFigure(data) {
  const ink = '#193364', blue = 'var(--accent)', mint = '#008579', slate = '#52688d';
  const label = (x,y,text,size=12,color=ink,anchor='middle',weight=600) =>
    `<text x="${x}" y="${y}" fill="${color}" font-size="${size}" text-anchor="${anchor}" font-weight="${weight}">${text}</text>`;
  const box = (x,y,w,h,fill,r=4) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
  const dot = (x,y,r,fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
  const repeat = (n,draw) => Array.from({length:n},(_,i)=>draw(i)).join('');
  const arrow = '<path d="M100 72h19m-6-6 6 6-6 6" fill="none" stroke="#708bbb" stroke-width="2"/>';
  let art = '';
  if (data.chart) {
    const [title,...rows] = data.chart;
    art = label(15,23,title,14,ink,'start',700);
    rows.forEach(([name,value],i) => {
      const y = 45 + i*35;
      const color = [blue,'#527ca9','#7299b5'][i];
      art += label(15,y,name,12,slate,'start') + label(205,y,value+'%',12,ink,'end',700)
           + box(15,y+6,190,8,'#dfe8f7') + box(15,y+6,1.9*value,8,color);
    });
  } else if (data.counts) {
    data.counts.forEach(([n,name],i) => {
      const x=[110,58,162][i], y=i ? 105 : 44;
      art += box(x-(i?49:101),y-35,i?98:202,58,i?'white':'#dfeaff',7)
          + label(x,y,n,i?24:32,i?mint:blue,'middle',700) + label(x,y+15,name,11);
    });
  } else if (data.steps) {
    const top = data.steps.length===2 ? 34 : 12;
    data.steps.forEach((step,i) => {
      const y=top+43*i;
      if (i) art += box(25,y-14,2,18,'#adc8eb',1);
      art += box(9,y,202,34,'white',7) + dot(26,y+17,10,i===1?mint:blue)
           + label(26,y+21,i+1,11,'white') + label(43,y+21,step,11.5,ink,'start');
    });
  } else if (data.diagram==='scene') {
    art = label(110,23,'“A ball on a box”',14);
    [13,117].forEach((x,i)=>{
      art += box(x,34,90,75,'white',8) + box(x+(i?10:24),71,42,31,'#5484e6')
           + box(x+(i?10:24),71,42,7,'#83abff',2) + dot(x+(i?68:45),i?89:58,13,'#ed885b')
           + dot(x+(i?64:41),i?85:54,3.7,'#ffbd9c') + label(x+45,127,i?'Beside':'On',12,i?'#b54b1f':mint);
    });
  } else if (data.diagram==='attention') {
    art = arrow;
    [12,128].forEach((x,i)=>{
      art += repeat(36,n=>{
        const v=(n*13+Math.floor(n/6)*3)%11;
        return box(x+n%6*13.5,32+Math.floor(n/6)*13.5,12,12,v>8?blue:i?'#dae6fb':['#8ebdf5','#b7dbfe','#d7e5fa','#60bdc8'][v%4],2);
      }) + label(x+40,130,i?'Pruned':'Original');
    });
  } else if (data.diagram==='sensors') {
    [12,115].forEach((x,i)=>{
      const color=i?'#fc9d57':'#5176bc';
      art += box(x,15,93,94,i?'#273567':'#d6e5fe',7);
      for (const [dx,dy] of [[22,32],[65,34],[43,53],[73,65],[17,70]]) {
        art += box(x+dx-10,dy+9,20,27,color,8) + dot(x+dx,dy,7,i?'#ffe899':ink);
      }
      art+=label(x+46,129,i?'Thermal':'Visible');
    });
  } else if (data.diagram==='network') {
    const layers=[[48,96],[24,56,88,120],[24,56,88,120],[48,96]];
    layers.slice(1).forEach((rows,i)=>{
      for (const a of layers[i]) for (const b of rows) art+=`<path d="M${25+i*57} ${a}L${82+i*57} ${b}" stroke="#bed3eb"/>`;
    });
    art+='<path d="M25 48 82 88 139 56 196 96" fill="none" stroke="#0f918a" stroke-width="3"/>';
    layers.forEach((rows,i)=>rows.forEach(y=>art+=dot(25+i*57,y,7,[48,88,56,96][i]===y?mint:blue)));
  } else if (data.diagram==='match') {
    art = label(110,23,'New request',12,slate) + box(12,31,196,31,'white')
        + label(110,51,'Reject an empty password') + box(109,62,2,20,'#91b8e2')
        + box(12,82,196,31,'#d7f3f0') + label(110,102,'Blank password fails',12,mint)
        + label(110,131,'Matched test',12,slate);
  }
  return `<svg aria-hidden="true" viewBox="0 0 220 144">${art}</svg>`;
}
