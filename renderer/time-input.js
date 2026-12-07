/* Local date/time controls with explicit shortcuts and lossless legacy reads. */
(function(root,factory){
  'use strict';
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  if(root.document){root.TimeInput=api;api.attach(root.document);}
})(typeof window==='object'?window:globalThis,function(){
  'use strict';
  const L=(zh,en)=>typeof document!=='undefined'&&document.documentElement.lang==='en'?en:zh;
  const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const pad=value=>String(value).padStart(2,'0');
  function toLocal(value){
    if(!value)return '';
    const date=new Date(value);
    if(!Number.isFinite(date.getTime()))return '';
    return `${date.getFullYear()}-${pad(date.getMonth()+1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
  }
  function toStored(value){
    if(!value)return null;
    const date=new Date(value);
    if(!Number.isFinite(date.getTime()))throw new Error(L('请选择完整的日期和时间。','Choose a complete date and time.'));
    return date.toISOString();
  }
  function read(input,...prior){
    if(input.validity?.badInput)throw new Error(L('请选择完整的日期和时间。','Choose a complete date and time.'));
    const previous=prior.length?prior[0]:(input.dataset.timeOriginal||null);
    // An unrelated edit must not truncate seconds or rewrite a stored offset.
    if(input.value===input.dataset.timeInitial&&!input.dataset.timeEdited)return previous;
    return toStored(input.value);
  }
  function field(label,attributes,value,expected=false){
    const original=value||'',local=toLocal(value),disabled=local?' disabled':'';
    const button=(action,text,minutes='')=>`<button type="button" class="time-shortcut" data-time-action="${action}"${minutes?` data-time-minutes="${minutes}"`:''}${action!=='clear'?disabled:''}>${text}</button>`;
    return `<div class="time-field" data-time-field><label>${label}<input ${attributes} type="datetime-local" step="60" lang="${L('zh-CN','en-GB')}" data-time-input data-time-original="${esc(original)}" data-time-initial="${esc(local)}" value="${esc(local)}"></label><div class="time-shortcuts" role="group" aria-label="${esc(label)}">${button('now',L('现在','Now'))}${expected?[30,60,120].map(minutes=>button('later',L(minutes===30?'30 分钟后':`${minutes/60} 小时后`,minutes===30?'In 30 min':`In ${minutes/60} h`),minutes)).join(''):''}${button('clear',L('清空','Clear'))}</div><small class="time-error" data-time-error role="status" hidden></small></div>`;
  }
  function sync(field){
    const input=field.querySelector('[data-time-input]');
    for(const button of field.querySelectorAll('[data-time-action]')){
      button.disabled=button.dataset.timeAction!=='clear'&&!!input.value;
      button.title=button.disabled?L('先清空，再使用快捷填写；也可直接修改日期和时间。','Clear first to use a shortcut, or edit the date and time directly.'):'';
    }
  }
  function validateOrder(stage){
    const start=stage.querySelector('[data-step-field="startedAt"]'),end=stage.querySelector('[data-step-field="completedAt"]');
    if(!start||!end)return true;
    const incomplete=start.validity.badInput||end.validity.badInput;
    const first=incomplete?null:read(start),last=incomplete?null:read(end),invalid=first&&last&&new Date(last)<new Date(first);
    const message=invalid?L('完成时间不能早于开始时间。','Completion time cannot be earlier than start time.'):'';
    end.setCustomValidity(message);
    const hint=end.closest('[data-time-field]').querySelector('[data-time-error]');
    hint.textContent=message;hint.hidden=!message;
    return !invalid&&!incomplete;
  }
  function refresh(container){
    for(const field of container.querySelectorAll('[data-time-field]'))sync(field);
    for(const stage of container.querySelectorAll('[data-research-step]'))validateOrder(stage);
  }
  function attach(doc){
    doc.addEventListener('click',event=>{
      const button=event.target.closest('[data-time-action]');
      if(!button||button.disabled)return;
      event.preventDefault();event.stopPropagation();
      const field=button.closest('[data-time-field]'),input=field.querySelector('[data-time-input]');
      input.value=button.dataset.timeAction==='clear'?'':toLocal(Date.now()+Number(button.dataset.timeMinutes||0)*60000);
      input.dataset.timeEdited='true';
      input.dispatchEvent(new doc.defaultView.Event('input',{bubbles:true}));
      input.dispatchEvent(new doc.defaultView.Event('change',{bubbles:true}));
      input.focus();
    },true);
    const changed=event=>{
      const input=event.target;
      if(!input.matches('[data-time-input]'))return;
      input.dataset.timeEdited='true';sync(input.closest('[data-time-field]'));
      const stage=input.closest('[data-research-step]');if(stage)validateOrder(stage);
    };
    doc.addEventListener('input',changed);doc.addEventListener('change',changed);
    doc.addEventListener('invalid',event=>{
      if(!event.target.matches('[data-time-input]'))return;
      for(let parent=event.target.parentElement;parent;parent=parent.parentElement)if(parent.tagName==='DETAILS')parent.open=true;
    },true);
  }
  return {field,toLocal,toStored,read,refresh,attach,format:value=>toLocal(value).replace('T',' ')};
});
