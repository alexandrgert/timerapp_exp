export function backupFilename(date=new Date()){
 const p=(n,width=2)=>String(n).padStart(width,'0');
 return `tasktimer-${date.getFullYear()}-${p(date.getMonth()+1)}-${p(date.getDate())}_${p(date.getHours())}-${p(date.getMinutes())}-${p(date.getSeconds())}-${p(date.getMilliseconds(),3)}.json`;
}
export function validateBackupSettings(value){
 if(!value||typeof value.enabled!=='boolean'||!Number.isInteger(value.minutes)||value.minutes<1||value.minutes>10080||!['downloads','folder','server'].includes(value.destination)||!Number.isFinite(value.nextAt)||value.nextAt<0)throw new Error('Некорректны настройки автокопий. Сохраните их заново.');
 return value;
}
export function createBackupScheduler({read,write,save,lock,now=()=>Date.now(),status=()=>{},paused=()=>false}){
 let busy=false,retryAt=0;
 return {async tick(){
 if(busy||paused()||now()<retryAt)return;busy=true;
 try{const pending=validateBackupSettings(await read());if(!pending.enabled||now()<pending.nextAt)return;await lock(async()=>{const config=validateBackupSettings(await read());if(paused()||!config.enabled||now()<config.nextAt)return;
 const name=backupFilename(new Date(now())),result=await save(name,config);if(result===false)return;const at=now();await write({...config,lastAt:at,lastName:result?.name||name,lastLocation:result?.location||null,lastDestination:config.destination,nextAt:at+config.minutes*60000});
 status(config.destination!=='downloads'?`Копия сохранена: ${result?.name||name}`:`Копия передана браузеру: ${name}. Проверьте загрузки.`);});
 }catch(error){retryAt=now()+60000;status(error.message||'Не удалось сохранить копию.');}finally{busy=false;}
 }};
}
export async function writeBackupFile(directory,name,text){
 if(await directory.queryPermission({mode:'readwrite'})!=='granted')throw new Error('Разрешите доступ к папке: откройте настройки автокопий и нажмите «Сохранить».');
 let stream;
 try{const file=await directory.getFileHandle(name,{create:true});stream=await file.createWritable();await stream.write(text);await stream.close();}catch(error){try{await stream?.abort();}catch{}throw new Error('Не удалось записать копию в папку. Проверьте доступ и свободное место.');}
}
function folderStore(scope){
 async function access(mode,handle){
 const db=await new Promise((resolve,reject)=>{const r=indexedDB.open('tasktimer-backup-folder:'+scope,1);r.onupgradeneeded=()=>r.result.createObjectStore('settings');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});
 try{return await new Promise((resolve,reject)=>{const tx=db.transaction('settings',mode),store=tx.objectStore('settings');const r=mode==='readonly'?store.get('directory'):handle?store.put(handle,'directory'):store.delete('directory');let value;r.onsuccess=()=>value=r.result;tx.oncomplete=()=>resolve(value);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);});}finally{db.close();}
 }
 return {get:()=>access('readonly'),set:handle=>access('readwrite',handle)};
}
// A separate device-local journal: never part of exported tasks or synchronization.
export const BACKUP_LOG_LIMIT=10000;
export function backupLogRange(mode,from,to,now=Date.now()){
 if(mode==='recent')return {from:now-86400000,to:now+1};
 const day=value=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(value||''))throw new Error('Выберите дату.');const d=new Date(value+'T00:00:00');if(!Number.isFinite(d.getTime())||[String(d.getFullYear()).padStart(4,'0'),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')!==value)throw new Error('Выберите корректную дату.');return d;};
 if(!['date','period'].includes(mode))throw new Error('Выберите период журнала.');
 const start=day(from),end=day(mode==='date'?from:to);if(end<start)throw new Error('Дата «По» должна быть не раньше даты «С».');end.setDate(end.getDate()+1);return {from:start.getTime(),to:end.getTime()};
}
export function createBackupLog(scope=location.pathname){
 async function open(){return new Promise((resolve,reject)=>{const r=indexedDB.open('tasktimer-backup-log:'+scope,1);r.onupgradeneeded=()=>{const store=r.result.createObjectStore('events',{keyPath:'id',autoIncrement:true});store.createIndex('at','at');};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});}
 async function transaction(mode,action){const db=await open();try{return await new Promise((resolve,reject)=>{const tx=db.transaction('events',mode);let value;action(tx.objectStore('events'),v=>value=v);tx.oncomplete=()=>resolve(value);tx.onabort=()=>reject(tx.error||new Error('Журнал недоступен.'));tx.onerror=()=>reject(tx.error);});}finally{db.close();}}
 return {
 clear(){return transaction('readwrite',store=>{store.clear();});},
 async append(event){
 if(!Number.isFinite(event.at)||!['manual','auto'].includes(event.kind)||!['downloads','folder','server'].includes(event.destination)||!['download','saved','error'].includes(event.status)||typeof event.name!=='string'||typeof event.location!=='string')throw new Error('Некорректная запись журнала.');
 // Only allowlisted metadata; no task contents, tokens, handles or full server responses.
 const row={at:event.at,kind:event.kind,destination:event.destination,status:event.status,name:event.name.slice(0,250),location:event.location.slice(0,1000),error:String(event.error||'').slice(0,500)};
 return transaction('readwrite',(store,done)=>{const add=store.add(row);add.onsuccess=()=>done(add.result);const count=store.count();count.onsuccess=()=>{let excess=count.result-BACKUP_LOG_LIMIT;if(excess>0){const cursor=store.openCursor();cursor.onsuccess=()=>{const c=cursor.result;if(c&&excess-->0){c.delete();c.continue();}};}};});
 },
 list({from,to}){if(!Number.isFinite(from)||!Number.isFinite(to)||to<=from)throw new Error('Некорректный период журнала.');return transaction('readonly',(store,done)=>{const r=store.index('at').getAll(IDBKeyRange.bound(from,to,false,true));r.onsuccess=()=>done(r.result.reverse());});},
 last(){return transaction('readonly',(store,done)=>{const r=store.index('at').openCursor(null,'prev');r.onsuccess=()=>{const c=r.result;if(!c)return done(null);if(c.value.status!=='error')done(c.value);else c.continue();};});}
 };
}

export function installAutoBackup({exportData,download,saveServer,serverTarget,root=document}){
 const $=id=>root.querySelector('#'+id),scope=location.pathname,key='tasktimer-auto-backup:'+scope,folders=folderStore(scope);
 const defaults=()=>({enabled:false,minutes:60,destination:'downloads',nextAt:0});
 const read=()=>{const raw=localStorage.getItem(key);return raw?validateBackupSettings(JSON.parse(raw)):defaults();};
 const write=value=>localStorage.setItem(key,JSON.stringify(value));
 const status=text=>{$('backup-auto-status').textContent=text;};
 let selectedDirectory=null,pendingDestination=null,dirty=false,pickerBusy=false,lastEvent=null,logGeneration=0,logWarning='';
 const history=createBackupLog(scope),logChannel=typeof BroadcastChannel==='function'?new BroadcastChannel('tasktimer-backup-log:'+scope):null;
 const logStatus=text=>{$('backup-log-status').textContent=text+(logWarning?' '+logWarning:'');};
 function locationFor(config,name){return config.destination==='server'?`${config.serverTarget?.repository||'GitHub'} · ${config.serverTarget?.branch||''} · backups/ (запись не подтверждена)`:config.destination==='folder'?`Папка «${selectedDirectory?.name||'выбранная ранее'}» / ${name} (полный путь недоступен)`:'Загрузки браузера (полный путь и запись на диск недоступны приложению)';}
 function renderLast(){const config=read();$('backup-auto-last').textContent=lastEvent?`${lastEvent.status==='download'?'Последняя отправка в загрузки':'Последняя копия'}: ${new Date(lastEvent.at).toLocaleString('ru-RU')} · ${lastEvent.name} · ${lastEvent.location}`:config.lastAt?`${config.lastDestination==='downloads'?'Последняя отправка в загрузки':'Последняя копия'}: ${new Date(config.lastAt).toLocaleString('ru-RU')} · ${config.lastName||''} · ${config.lastLocation||'Место не записано: копия сделана до появления журнала.'}`:'Копий в журнале ещё нет.';}
 async function renderLog(){if(!$('backup-log-dialog').open)return;const generation=++logGeneration;try{
 const mode=$('backup-log-mode').value;$('backup-log-from-field').hidden=mode==='recent';$('backup-log-to-field').hidden=mode!=='period';$('backup-log-from-label').textContent=mode==='date'?'Дата':'С';
 const range=backupLogRange(mode,$('backup-log-from').value,$('backup-log-to').value),rows=await history.list(range);if(generation!==logGeneration)return;
 const fragment=document.createDocumentFragment();for(const event of rows){const row=document.createElement('tr');row.className='backup-log-'+event.status;
 for(const value of [new Date(event.at).toLocaleString('ru-RU'),event.kind==='manual'?'Вручную':'Автоматически',event.status==='saved'?'Сохранено':event.status==='download'?'Передано браузеру; запись на диск не подтверждена':'Ошибка: '+event.error,event.name+'\n'+event.location]){const cell=document.createElement('td');cell.textContent=value;row.append(cell);}fragment.append(row);}
 $('backup-log-rows').replaceChildren(fragment);logStatus(rows.length?`Записей: ${rows.length}`:'За выбранный период записей нет.');
 }catch(error){if(generation===logGeneration){$('backup-log-rows').replaceChildren();logStatus(error.message||'Не удалось прочитать журнал.');}}}
 async function refreshHistory(){try{const event=await history.last();if(!lastEvent||event?.at>=lastEvent.at)lastEvent=event;renderLast();await renderLog();}catch{logWarning='Не удалось прочитать журнал. Проверьте копии в месте хранения.';logStatus('Журнал недоступен.');}}
 async function record(event){try{await history.append(event);if(event.status!=='error'&&(!lastEvent||event.at>=lastEvent.at))lastEvent=event;renderLast();await renderLog();logChannel?.postMessage('changed');return true;}catch{logWarning='Не удалось записать журнал; он может быть неполным. Проверьте файлы в месте хранения.';logStatus('');status(logWarning);return false;}}
 const recordDownload=name=>record({at:Date.now(),kind:'manual',destination:'downloads',status:'download',name,location:locationFor({destination:'downloads'},name)});
 const date=new Date(),today=[date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');$('backup-log-from').value=today;$('backup-log-to').value=today;
 $('backup-log-open').addEventListener('click',()=>{$('backup-log-mode').value='recent';$('backup-log-dialog').showModal();void renderLog();});
 $('backup-log-clear').addEventListener('click',async()=>{if(!globalThis.confirm('Очистить весь журнал на этом устройстве, за все даты? Файлы резервных копий и задачи останутся.'))return;const button=$('backup-log-clear');button.disabled=true;try{await history.clear();await renderLog();logChannel?.postMessage('changed');}catch{logStatus('Не удалось очистить журнал. Попробуйте ещё раз.');}finally{button.disabled=false;}});
 for(const id of ['backup-log-mode','backup-log-from','backup-log-to'])$(id).addEventListener('change',()=>void renderLog());
 if(logChannel)logChannel.onmessage=()=>void refreshHistory();

 function render(){try{const config=read();if(!dirty){$('backup-auto-enabled').checked=config.enabled;$('backup-auto-minutes').value=config.minutes;$('backup-storage').value=config.destination==='server'?'server':'device';}
 const destination=pendingDestination||config.destination;$('backup-device-controls').hidden=destination==='server';$('backup-server-help').hidden=destination!=='server';$('backup-auto-destination').textContent=destination==='server'?'Приватный репозиторий из настроек синхронизации → backups/':destination==='folder'?`Папка: ${selectedDirectory?.name||'выбранная ранее'}`:'Папка загрузок браузера';$('backup-use-downloads').hidden=destination!=='folder';
 renderLast();
 }catch(error){status(error.message);}}
 $('backup-choose-folder').hidden=typeof globalThis.showDirectoryPicker!=='function';
 const scheduler=createBackupScheduler({read,write,paused:()=>pickerBusy,save:async(name,config)=>{
 let location=locationFor(config,name),actualName=name;
 try{const backup=await exportData(),text=JSON.stringify(backup,null,2);if(pickerBusy)return false;
 if(config.destination==='server'){if(!saveServer)throw new Error('Серверное хранение недоступно в этой версии.');const result=await saveServer(name,text,config);if(!result?.path)throw new Error('Сервер не подтвердил путь копии. Проверьте репозиторий.');location=`${config.serverTarget.repository} · ${config.serverTarget.branch} · ${result.path}`;actualName=result.path.split('/').at(-1);
 }else if(config.destination==='folder'){const directory=await folders.get();if(!directory)throw new Error('Папка недоступна. Выберите её повторно в настройках автокопий.');location=`Папка «${directory.name}» / ${name} (полный путь недоступен)`;await writeBackupFile(directory,name,text);}else download(text,name);
 await record({at:Date.now(),kind:'auto',destination:config.destination,status:config.destination==='downloads'?'download':'saved',name:actualName,location});return {name:actualName,location};
 }catch(error){await record({at:Date.now(),kind:'auto',destination:config.destination,status:'error',name:actualName,location,error:error.message||'Не удалось сохранить копию.'});throw error;}
 },lock:async action=>{if(!navigator.locks?.request)throw new Error('Браузер не поддерживает безопасные автокопии. Используйте «Скачать JSON».');return navigator.locks.request('tasktimer-auto-backup:'+scope,{ifAvailable:true},lock=>lock?action():undefined);},status:text=>{status(text+(logWarning?' '+logWarning:''));render();}});
 $('backup-storage').addEventListener('change',()=>{pendingDestination=$('backup-storage').value==='server'?'server':'downloads';dirty=true;render();});
 $('backup-choose-folder').addEventListener('click',async()=>{
 if(pickerBusy)return;pickerBusy=true;$('backup-choose-folder').disabled=true;$('backup-auto-save').disabled=true;
 try{
 // Keep user activation: invoke the native picker directly from this click, before any await.
 const directory=await globalThis.showDirectoryPicker({mode:'readwrite',id:'tasktimer-backups'});
 selectedDirectory=directory;pendingDestination='folder';dirty=true;render();status('Папка выбрана. Сохраните настройки.');
 }catch(error){status(error.name==='AbortError'?'Выбор папки не завершён. Прежнее место сохранения не изменено. Можно сохранять в загрузки браузера: при необходимости нажмите «В загрузки браузера» и сохраните настройки. Папка загрузок задаётся в настройках Chrome → Скачанные файлы. Для прямого выбора папки проверьте обновления Chrome или попробуйте уменьшить окно выбора.':error.name==='SecurityError'?'Браузер не разрешил выбор папки. Откройте PWA отдельным окном или вкладкой и нажмите «Выбрать папку» повторно.':'Не удалось выбрать папку. Можно сохранять в загрузки браузера.');}
 finally{pickerBusy=false;$('backup-choose-folder').disabled=false;$('backup-auto-save').disabled=false;}
 });
 $('backup-use-downloads').addEventListener('click',()=>{pendingDestination='downloads';selectedDirectory=null;dirty=true;render();});
 for(const id of ['backup-auto-enabled','backup-auto-minutes'])$(id).addEventListener('input',()=>dirty=true);
 $('backup-auto-form').addEventListener('submit',async event=>{event.preventDefault();const button=$('backup-auto-save');button.disabled=true;
 try{const old=read(),enabled=$('backup-auto-enabled').checked,minutes=Number($('backup-auto-minutes').value),destination=pendingDestination||old.destination;
 validateBackupSettings({...old,enabled,minutes,destination,nextAt:Date.now()+minutes*60000});
 if(enabled&&!navigator.locks?.request)throw new Error('Браузер не поддерживает безопасные автокопии. Используйте «Скачать JSON».');
 if(destination==='folder'&&enabled){const directory=selectedDirectory||await folders.get();if(!directory)throw new Error('Выберите папку для копий.');if(await directory.requestPermission({mode:'readwrite'})!=='granted')throw new Error('Нет разрешения на запись в папку. Выберите её повторно.');}
 const target=destination==='server'?(enabled?serverTarget?.():old.serverTarget):undefined;if(destination==='server'&&enabled&&!target)throw new Error('Укажите репозиторий, ветку и токен в настройках синхронизации.');
 const persist=async()=>{const latest=read();if(destination==='folder'&&selectedDirectory)await folders.set(selectedDirectory);else if(destination==='downloads'&&latest.destination==='folder')await folders.set(null);write({...latest,enabled,minutes,destination,serverTarget:target,nextAt:Date.now()+minutes*60000});};
 if(navigator.locks?.request)await navigator.locks.request('tasktimer-auto-backup:'+scope,persist);else await persist();
 dirty=false;pendingDestination=null;render();status(enabled?`Автокопии включены. Первая копия через ${minutes} мин. При закрытой PWA расписание не выполняется.`:'Автокопии выключены.');
 }catch(error){status(error.message||'Не удалось сохранить настройки автокопий.');}finally{button.disabled=false;}});
 const timer=setInterval(()=>void scheduler.tick(),10000);
 const wake=()=>{if(pickerBusy)return;render();void scheduler.tick();if($('backup-log-dialog').open)void refreshHistory();};document.addEventListener('visibilitychange',wake);window.addEventListener('focus',wake);window.addEventListener('storage',event=>{if(event.key===key){dirty=false;pendingDestination=null;render();}});
 try{if(read().destination==='folder')void folders.get().then(handle=>{if(!dirty&&!selectedDirectory)selectedDirectory=handle;render();}).catch(()=>status('Папка недоступна. Выберите её повторно.'));}catch{}
 render();void refreshHistory();void scheduler.tick();
 return {recordDownload,dispose(){logChannel?.close();clearInterval(timer);document.removeEventListener('visibilitychange',wake);window.removeEventListener('focus',wake);}};
}
