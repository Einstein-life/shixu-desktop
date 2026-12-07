const test=require('node:test');
const assert=require('node:assert/strict');
const R=require('../renderer/research-core.js');
const C=require('../renderer/lab-core.js');

function project(){return {id:'plant',title:'Rye-derived ncRNA loci',research_context:{question:'Which loci are retained and expressed?',hypothesis:'Retained loci may be transcribed',organism:'Wheat',material:'Introgression line',expectedEvidence:'WGS and expression evidence',nextValidation:'Review primer specificity'},expected_assays:['wgs','rnaseq','smrnaseq','qpcr'],samples:['wgs','rnaseq','smrnaseq','qpcr'].map((assay,i)=>({id:'s'+i,sampleId:'P01-'+assay,pairId:'P01',assay,group:'IL',genotype:'IL1',tissue:'Leaf',treatment:'Control',timepoint:'T0',replicate:'1',batch:'B1'})),analysis_workflow:{id:'custom',title:'Integrated workflow',steps:[{id:'qc',title:'QC review',status:'done',sampleIds:['s0','s1']},{id:'align',title:'Alignment',status:'waiting',dependencies:['qc'],sampleIds:['s0'],assay:'wgs',tool:'BWA-MEM2',version:'2.2.1',waitType:'computation',waitFor:'Cluster job 123',expectedEndAt:'2026-12-02T12:00:00Z',interpretation:'Awaiting output',limitation:'Cross-species mapping must be reviewed'}]},artifacts:[{id:'report',name:'multiqc_report.html',path:'/analysis/multiqc_report.html',stepId:'qc',sampleIds:['s0','s1'],availability:'available',checkedPath:'/analysis/multiqc_report.html',checkedAt:'2026-12-02T10:00:00Z',sizeBytes:1024,checksum:'abc'}],evidence:[{id:'action',kind:'next_step',title:'Review mapping specificity',detail:'Review against wheat and rye references',sourceIds:['report','align'],validationGoal:'Exclude ambiguous alignments'}]};}

test('integrated scientific context, waiting stages, samples and metadata persist through import and window merges',()=>{
  const p=project(),base=C.migrate({tasks:[],projects:[p]});
  const round=C.migrate(JSON.parse(JSON.stringify(base))).projects[0];
  assert.equal(round.research_context.hypothesis,p.research_context.hypothesis);
  assert.equal(round.analysis_workflow.steps[1].status,'waiting');
  assert.deepEqual(round.samples,p.samples.map(s=>R.normalizeSamples([s])[0]));
  assert.deepEqual(round.artifacts[0].sampleIds,['s0','s1']);
  assert.equal(round.artifacts[0].sizeBytes,1024);
  const main=structuredClone(base),dock=structuredClone(base);main.projects[0].samples[0].qc='Reviewed';dock.tasks.push({id:'task',title:'Other task'});
  const merged=C.mergeSnapshot(main,base,dock);assert.equal(merged.projects[0].samples[0].qc,'Reviewed');assert.equal(merged.tasks[0].id,'task');
});

test('sample pairing checks missing assays, duplicate assays and biological metadata conflicts without guessing identity',()=>{
  const p=project();assert.equal(R.samplePairing(p).groups[0].status,'complete');
  p.samples=p.samples.filter(s=>s.assay!=='qpcr');p.samples[1].tissue='Root';p.samples.push({...p.samples[0],id:'duplicate',sampleId:'P01-WGS-2'});p.samples.push({id:'unpaired',sampleId:'X',assay:'wgs'});
  const result=R.samplePairing(p);
  assert.deepEqual(result.groups[0].missingAssays,['qpcr']);
  assert.deepEqual(result.groups[0].duplicateAssays,['wgs']);
  assert.equal(result.groups[0].conflicts[0].field,'tissue');
  assert.ok(result.issues.some(x=>x.kind==='missing_pair'&&x.sampleId==='X'));
  assert.equal(result.groups[0].status,'review');
});

test('pairing assay aliases normalize while independent biological samples remain separate',()=>{
  const result=R.samplePairing({expected_assays:['WGS','bulk RNA-seq'],samples:[{id:'a',sampleId:'A-DNA',replicate:'1',pairId:'A',assay:'WGS'},{id:'b',sampleId:'A-RNA',replicate:'1',pairId:'A',assay:'RNA-seq'},{id:'c',sampleId:'B-DNA',replicate:'2',pairId:'B',assay:'wgs'}]});
  assert.deepEqual(result.expectedAssays,['wgs','rnaseq']);assert.equal(result.groups.length,2);assert.equal(result.groups[0].status,'complete');assert.deepEqual(result.groups[1].missingAssays,['rnaseq']);
});

test('pairing flags absent replicate labels and reused assay sample IDs without inventing a required replicate count',()=>{
  const p=project();p.samples[0].replicate='';p.samples[1].sampleId=p.samples[0].sampleId;
  const result=R.samplePairing(p);
  assert.equal(result.groups[0].status,'review');
  assert.ok(result.issues.some(x=>x.kind==='missing_field'&&x.field==='replicate'));
  assert.ok(result.issues.some(x=>x.kind==='duplicate_sample_id'));
  assert.ok(result.groups[0].missingFields.length);assert.ok(result.groups[0].duplicateSampleIds.length);
});

test('changing an artifact path invalidates the old accessibility check, size and checksum',()=>{
  const p=project();p.artifacts[0].path='/moved/multiqc_report.html';const a=R.normalizeProject(p).artifacts[0];
  assert.equal(a.availability,'unchecked');assert.equal(a.checkedAt,null);assert.equal(a.sizeBytes,null);assert.equal(a.checksum,'');
  assert.equal(p.artifacts[0].availability,'available');
  const text=R.structuredSummary(p,'en');assert.match(text,/File availability: unchecked/);assert.doesNotMatch(text,/SHA-256: abc/);
});

test('evidence chain tracks sample inputs, stage outputs, follow-up sources and missing dependencies',()=>{
  const p=project();p.analysis_workflow.steps[1].dependencies.push('deleted');
  const chain=R.evidenceChain(p);
  assert.ok(chain.sources.some(s=>s.id==='sample:s0'));
  assert.ok(chain.links.some(x=>x.from==='sample:s0'&&x.to==='qc'));
  assert.ok(chain.links.some(x=>x.from==='qc'&&x.to==='report'));
  assert.ok(chain.links.some(x=>x.from==='report'&&x.to==='action'));
  assert.deepEqual(chain.missingDependencies,[{stepId:'align',dependencyId:'deleted'}]);
});

test('follow-up tasks retain project, stage, evidence, file and validation-goal provenance',()=>{
  const p=project(),t=R.followUpTask(p,p.evidence[0],{minutes:15,location:'desk'});
  assert.equal(t.project_id,'plant');assert.equal(t.source_evidence_id,'action');assert.deepEqual(t.source_artifact_ids,['report']);assert.equal(t.analysis_step_id,'qc');
  assert.equal(t.estimated_minutes,15);assert.equal(t.effort,'m15');assert.equal(t.validation_goal,'Exclude ambiguous alignments');assert.ok(t.source_ids.includes('align'));
  const round=C.migrate({projects:[p],tasks:[t]}).tasks[0];assert.deepEqual(round.source_ids,t.source_ids);
});

test('all three structured summaries include ten sections and distinguish access from scientific validation',()=>{
  for(const mode of ['meeting','archive','manuscript']){
    const text=R.structuredSummary(project(),'en',[],[{id:'blocked',title:'Repeat qPCR',project_id:'plant',blocker:'Missing reagent',score:10}],mode);
    assert.deepEqual([...text.matchAll(/^## (\d+)\./gm)].map(x=>Number(x[1])),[1,2,3,4,5,6,7,8,9,10]);
    for(const fragment of ['Retained loci may be transcribed','P01','Alignment — Waiting','multiqc_report.html','Missing reagent','Repeat qPCR','not scientific validity'])assert.ok(text.includes(fragment),fragment);
    assert.ok(!/[\u3400-\u9fff]/.test(text));assert.ok(!text.includes('undefined'));
  }
});

test('malformed new collections and reference arrays reject import instead of losing records',()=>{
  for(const patch of [{samples:{}},{samples:[null]},{expected_assays:[4]},{research_context:[]},{analysis_workflow:{steps:[{title:'Bad',sampleIds:{}}]}},{artifacts:[{name:'Bad',sampleIds:[{}]}]}])assert.throws(()=>C.migrate({tasks:[],projects:[{id:'p',...patch}]}),{message:'INVALID_DATA'});
});
