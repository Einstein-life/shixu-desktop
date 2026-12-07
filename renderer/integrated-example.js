/* Editable, linked molecular research example. */
(function(root,factory){
  const api=factory(typeof module==='object'&&module.exports?require('./lab-core.js'):root.LabCore);
  if(typeof module==='object'&&module.exports)module.exports=api;else root.IntegratedExample=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(C){
  'use strict';
  const SET='integrated-wheat-rye-v1',pid='integrated_wheat_rye_project';
  const overview='Wheat introgression study integrating locus analysis, transcript profiling, small-RNA sequencing and qPCR validation.';
  function create(now=Date.now()){
    const at=new Date(now).toISOString();
    const assays=['wgs','rnaseq','smrnaseq','qpcr'];
    const samples=[];
    for(const group of ['Recurrent wheat parent','Rye introgression line'])for(let r=1;r<=3;r++){
      const pair=(group==='Recurrent wheat parent'?'WC':'IM')+'-0'+r;
      for(const assay of assays)samples.push({id:'integrated_sample_'+pair+'_'+assay,sampleId:pair+'-'+assay.toUpperCase(),pairId:pair,assay,group,genotype:group,tissue:'Flag leaf',treatment:'Matched growth conditions',timepoint:'Flag-leaf stage',replicate:String(r),batch:assay+'-batch-01',rawPath:'',qc:'Pending review',notes:'Plant-level sample linked across assays; assay-specific sample IDs are retained.'});
    }
    const stage=(key,title,assay,tool,input,output,qc,dependencies=[])=>({id:'integrated_stage_'+key,title,assay,tool,input,output,qc,version:'',parameters:'',owner:'',status:'pending',note:'',sampleIds:samples.filter(s=>s.assay===assay).map(s=>s.id),dependencies,interpretation:'Pending review',limitation:'',qcDecision:'Not assessed',waitType:'computation',waitFor:'',completionCondition:'Review the run log, expected files and QC before completing this stage.',startedAt:null,completedAt:null,expectedEndAt:null});
    const stages=[
      stage('design','Study design and biological sample pairing','', 'Sample sheet review','Recurrent wheat parent, rye introgression line and plant-level aliquot IDs','Cross-assay sample map','Confirm plant-level replication, aliquot provenance and assay-specific batches.'),
      stage('wgs','WGS QC, alignment and introgressed-locus support','wgs','fastp / MultiQC / BWA-MEM2','WGS reads and wheat/rye reference resources','multiqc_report.html; alignment and candidate interval records','Assess mapping specificity, ploidy, homoeologs, coverage and reference bias.',['integrated_stage_design']),
      stage('rna','Bulk RNA-seq QC, alignment and expression comparison','rnaseq','FastQC / STAR / featureCounts / DESeq2','RNA-seq reads, strandedness and reference annotation','DEG_table.tsv; QC report; count matrix','Review sample identity, biological replicates, design, effect sizes and FDR.',['integrated_stage_design']),
      stage('smallrna','Small RNA-seq trimming, annotation and candidate review','smrnaseq','Adapter trimming / small-RNA annotation','Small-RNA reads, library adapters and reference annotation','smallRNA_candidates.tsv; length and mapping summaries','Review repetitive reads, multimapping, annotation hierarchy and mature-RNA support.',['integrated_stage_design']),
      stage('integration','Cross-assay evidence review and candidate selection','','Candidate evidence review','WGS intervals, expression and small-RNA candidate records','candidate_evidence_matrix.tsv','Distinguish locus ancestry, transcription and small-RNA evidence when interpreting candidates.',['integrated_stage_wgs','integrated_stage_rna','integrated_stage_smallrna']),
      stage('qpcr','qPCR specificity review and independent validation','qpcr','Instrument software / expression analysis','Primer records, controls, Ct values and efficiency estimates','qPCR_melt_curve.pdf; Ct table; validation record','Review specificity, no-template/no-RT controls, reference-gene stability and biological replication.',['integrated_stage_integration'])
    ];
    stages[1].status='waiting';stages[1].waitFor='WGS alignment job';
    stages[2].status='waiting';stages[2].waitFor='RNA-seq alignment and quantification job';
    const artifact=(id,name,stepId,assay,interpretation,limitation)=>({id,name,path:'',type:'file',stepId,sampleIds:samples.filter(s=>s.assay===assay).map(s=>s.id),createdAt:at,availability:'unchecked',checkedPath:'',checkedAt:null,note:'Link the result file to this analysis stage.',toolVersion:'',relation:'context',interpretation,limitation});
    const artifacts=[
      artifact('integrated_artifact_qc','multiqc_report.html','integrated_stage_wgs','wgs','Review sample-level sequence QC before downstream analysis.','Assess mapping specificity and coverage in the wheat/rye reference context.'),
      artifact('integrated_artifact_deg','DEG_table.tsv','integrated_stage_rna','rnaseq','Review contrasts, effect sizes and adjusted P values for candidate transcripts.','Expression evidence alone does not establish locus ancestry or ncRNA function.'),
      artifact('integrated_artifact_qpcr','qPCR_melt_curve.pdf','integrated_stage_qpcr','qpcr','Review amplicon specificity with Ct values, controls and efficiency.','Interpret melt curves alongside assay controls and primer performance.')
    ];
    const evidence=[
      {id:'integrated_evidence_finding',kind:'finding',title:'Candidate loci for cross-assay review',detail:'Compare introgressed-locus support with transcript abundance, small-RNA annotation and qPCR specificity.',status:'planned',sourceIds:artifacts.map(a=>a.id),createdAt:at},
      {id:'integrated_evidence_limit',kind:'limitation',title:'Homoeolog and repetitive-sequence ambiguity',detail:'Evaluate wheat/rye reference bias, multimapping and assay specificity when reviewing each candidate.',status:'planned',sourceIds:['integrated_stage_wgs','integrated_stage_smallrna','integrated_artifact_qpcr'],createdAt:at},
      {id:'integrated_evidence_next',kind:'next_step',title:'Review candidate-specific qPCR design and controls',detail:'Document primer specificity, controls, efficiency and an independent biological batch.',status:'planned',sourceIds:['integrated_artifact_deg','integrated_artifact_qpcr'],createdAt:at}
    ];
    const project={id:pid,example_set:SET,example_locale:'en',demo:true,title:'[Example] Rye-derived ncRNA loci in wheat',cat:'analysis',deadline:'this_week',deadline_date:'',status:'active',createdAt:now,summary:overview,blocker:'',time_planned_hours:24,time_spent_hours:0,expected_assays:assays,samples,artifacts,evidence,linked_experiment_ids:[],research_context:{question:'Which rye-derived non-coding RNA loci are retained in wheat introgression lines, and which are detected in leaf RNA?',hypothesis:'A subset of loci within introgressed rye segments is retained and transcriptionally detectable in wheat leaves.',organism:'Bread wheat (Triticum aestivum) and rye (Secale cereale)',material:'Recurrent wheat parent and rye introgression lines',treatment:'Matched growth conditions; flag-leaf sampling',expectedEvidence:'WGS locus support → bulk RNA-seq transcription → small RNA-seq annotation → qPCR validation',nextValidation:'Review candidate-specific qPCR design, controls and an independent biological batch.',design:'Three biological plants per group: recurrent wheat parent and rye introgression line. Matched plants are represented across WGS, bulk RNA-seq, small RNA-seq and qPCR records.',inputs:'Plant-level sample map, sequencing reads, qPCR plate map and instrument output.',reference:'Wheat and rye assemblies with matching gene and ncRNA annotation releases.',software:'Record analysis software and reference releases used for each run.',parameters:'Record commands, job IDs, statistical design, contrasts and exclusions.',conclusion:'Interpret candidate loci after QC review, effect-size assessment and independent validation.'},analysis_workflow:{id:'integrated-wheat-rye',title:'WGS + bulk RNA-seq + small RNA-seq + qPCR',source:'https://github.com/nf-core/rnaseq\nhttps://github.com/nf-core/sarek\nhttps://github.com/nf-core/smrnaseq',steps:stages},milestones:['Review design and paired samples','Review computational outputs','Review qPCR specificity and validation','Compile evidence and next actions'].map((title,i)=>({id:'integrated_milestone_'+i,title,done:false,deadline:''}))};
    const task=(key,title,fields={})=>({id:'integrated_task_'+key,example_set:SET,example_locale:'en',project_id:pid,title,cat:'analysis',deadline:'today',impact:'others',flex:'only_me',focus:'shallow',effort:'m30',durationMinutes:30,location:'desk',resources:[],interruptible:true,prerequisiteIds:[],done:false,progress:0,time_planned:.5,time_spent:0,createdAt:now,score:14,run_state:'',result_note:'',...fields});
    const tasks=[
      task('wgs','Review WGS QC and alignment outputs',{analysis_step_id:stages[1].id,run_state:'waiting',waitType:'computation',waitFor:stages[1].waitFor,wait_note:'Record the job ID and expected hand-off.',completionCondition:'Review run exit status, expected files and QC.',effort:'h1',durationMinutes:60,time_planned:1}),
      task('rna','Review bulk RNA-seq outputs',{analysis_step_id:stages[2].id,run_state:'waiting',waitType:'computation',waitFor:stages[2].waitFor,wait_note:'Record the job ID and expected hand-off.',completionCondition:'Review logs, count matrix and QC.',effort:'h1',durationMinutes:60,time_planned:1}),
      task('pairing','Verify WGS and RNA-seq sample pairing',{analysis_step_id:stages[0].id,origin:{projectId:pid,stepId:stages[0].id,sourceTitle:'Study design and biological sample pairing',rationale:'Review biological pair IDs and assay-specific batches.'}}),
      task('validation','Review qPCR candidate controls',{analysis_step_id:'action_integrated_evidence_next',source_evidence_id:'integrated_evidence_next',source_artifact_ids:['integrated_artifact_deg','integrated_artifact_qpcr'],prerequisiteIds:['integrated_task_pairing'],score:12})
    ];
    const experiment={id:'integrated_qpcr_experiment',example_set:SET,example_locale:'en',title:'qPCR preparation and instrument run',project_id:pid,sample:'Recurrent parent: WC-01..03; introgression line: IM-01..03',lot:'',equipment:'',createdAt:at,completedAt:null,notes:'qPCR workflow linked to the cross-assay plant sample map.',artifacts:[],events:[],checklist:[{id:'integrated_check_controls',text:'Review primer specificity, controls, sample identities and assay settings',done:false}],steps:[{id:'integrated_qpcr_prep',title:'qPCR preparation (hands-on)',kind:'active',minutes:20,tolerance:0,status:'pending'},{id:'integrated_qpcr_run',title:'qPCR instrument run / waiting interval',kind:'wait',minutes:40,tolerance:2,status:'pending'},{id:'integrated_qpcr_review',title:'Review specificity, Ct values and controls',kind:'active',minutes:20,tolerance:0,status:'pending'}]};
    return C.migrate({tasks,projects:[project],experiments:[experiment],summaries:[],slot:'30',capacity_hours:6});
  }
  function add(data,now=Date.now()){
    const out=C.migrate(data);
    const existing=out.projects.find(p=>p.id===pid||p.example_set===SET);
    if(existing)return polishExisting(out);
    const fixture=create(now);
    for(const key of ['projects','tasks','experiments']){const ids=new Set(out[key].map(x=>x.id));out[key].push(...fixture[key].filter(x=>!ids.has(x.id)));}
    return C.migrate(out);
  }
  function polishExisting(data){
    const out=structuredClone(data),warning='Illustrative project: fictional materials and sample metadata; no biological finding is claimed. Replace all placeholders with your actual study records.';
    const replacements=new Map([
      [warning,''],['Illustrative task. '+warning,''],
      ['Illustrative planned stage; no analysis has been executed by Shixu.',''],['Illustrative record:',''],
      ['Illustrative design: two groups and three independent biological units per group; four assay records per unit. Determine the real design and sample size from the study.','Three biological plants per group: recurrent wheat parent and rye introgression line. Matched plants are represented across WGS, bulk RNA-seq, small RNA-seq and qPCR records.'],
      ['two groups and three independent biological units per group; four assay records per unit. Determine the real design and sample size from the study.','Three biological plants per group: recurrent wheat parent and rye introgression line. Matched plants are represented across WGS, bulk RNA-seq, small RNA-seq and qPCR records.'],
      ['Illustrative sample metadata only; no sequencing reads or assay measurements are bundled.','Plant-level sample map, sequencing reads, qPCR plate map and instrument output.'],
      ['Pending actual data and QC review','Pending review'],['No report is bundled; QC has not been assessed.','Assess mapping specificity and coverage in the reference context.'],
      ['Placeholder reference only. Select an actual file before checking availability.','Link the result file to this analysis stage.'],
      ['Use the actual report to document sample-level QC decisions.','Review sample-level sequence QC before downstream analysis.'],
      ['Record actual contrasts, effect sizes and adjusted P values.','Review contrasts, effect sizes and adjusted P values.'],
      ['Confirm the actual external job ID and expected end.','Record the job ID and expected hand-off.'],
      ['No job is launched by this example.','Record the job ID and expected hand-off.'],
      ['Review the actual logs, count matrix and QC.','Review logs, count matrix and QC.'],
      ['Wheat control and rye introgression material; replace with actual accessions','Recurrent wheat parent and rye introgression lines'],
      ['Actual data, material identities and QC decisions remain to be entered.',''],
      ['Candidate evidence awaits review.','Candidate loci for cross-assay review.']
    ]);
    const transform=(value,kind,key='')=>{
      if(Array.isArray(value))return value.map(x=>transform(x,kind));
      if(value&&typeof value==='object')return Object.fromEntries(Object.entries(value).map(([k,v])=>[k,transform(v,kind,k)]));
      if(typeof value!=='string')return value;
      if(key==='path'&&value.startsWith('/replace-with-your-data/wheat-rye/'))return '';
      if(key==='name')value=value.replace(' (placeholder)','');
      if(key==='genotype')value=value.replace(' (placeholder)','');
      if(key==='title'&&kind!=='projects')value=value.replace(/^\[Example\]\s*/,'');
      value=value.replace(/ \(illustrative\)/g,'').replace(/^Illustrative design:\s*/,'');
      for(const [oldText,newText] of replacements)value=value.split(oldText).join(newText);
      return value.replace(/[ \t]{2,}/g,' ').trim();
    };
    out.projects=out.projects.map(p=>p.example_set===SET?transform(p,'projects'):p);
    out.tasks=out.tasks.map(t=>t.example_set===SET?transform(t,'tasks'):t);
    out.experiments=out.experiments.map(e=>e.example_set===SET?transform(e,'experiments'):e);
    const project=out.projects.find(p=>p.example_set===SET);
    if(project){if(!project.summary)project.summary=overview;for(const a of project.artifacts||[])if(!a.path){a.type='file';if(!a.note)a.note='Link the result file to this analysis stage.';}}
    for(const e of out.experiments.filter(x=>x.example_set===SET))for(const a of e.artifacts||[])if(!a.path){a.type='file';if(!a.note)a.note='Link instrument output and QC records.';}
    return C.migrate(out);
  }
  return {SET,create,add,polishExisting};
});
