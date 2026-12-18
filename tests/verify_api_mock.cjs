const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),vm=require('node:vm');
const ts=require(require('node:path').join(__dirname,'../frontend/node_modules/typescript'));
const root=path.resolve(__dirname,'..'),src=path.join(root,'frontend/src');let count=0;
function walk(dir){for(const f of fs.readdirSync(dir)){const p=path.join(dir,f);if(fs.statSync(p).isDirectory())walk(p);else if(/\.tsx?$/.test(f)){const source=fs.readFileSync(p,'utf8');const out=ts.transpileModule(source,{fileName:p,reportDiagnostics:true,compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}});assert.equal(out.diagnostics.filter(x=>x.category===ts.DiagnosticCategory.Error).length,0,p+JSON.stringify(out.diagnostics));for(const m of source.matchAll(/(?:from\s*|import\s*)['"](\.[^'"]+)['"]/g)){const target=path.resolve(path.dirname(p),m[1]);assert.ok(['','.ts','.tsx','.css','.js','/index.ts','/index.tsx'].some(s=>fs.existsSync(target+s)),p+' missing '+m[1]);}count++;}}}walk(src);console.log('PASS syntax/imports',count,'TS/TSX');
const data=new Map(),localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k)};
let mode='ok',calls=[];const user={id:123,username:'tester',role:'user',email:'tester@example.invalid'};
const fetch=async(url,opts={})=>{calls.push([url,opts]);if(mode==='offline')throw Error('offline');if(mode==='denied')return {ok:false,status:403,json:async()=>({success:false,message:'Từ chối'})};if(mode==='unauth')return {ok:false,status:401,json:async()=>({success:false,message:'Hết hạn'})};return {ok:true,status:200,json:async()=>url.includes('/health')?{databaseConnected:true}:url.includes('/auth/me')?{success:true,user}:url.includes('/auth/')?{success:true,token:'test-token',user}:url.includes('/profile')?{success:true,user:{...user,username:'changed'}}:url.includes('/user/xp')?{success:true,currentXp:150,streak:2}:{success:true,data:[]}};};
const code=ts.transpileModule(fs.readFileSync(src+'/services/api.ts','utf8').replace('import.meta.env.VITE_API_URL','undefined'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
const exportsObj={};vm.runInNewContext(code,{exports:exportsObj,require:()=>({INITIAL_VOCABULARY:[],INITIAL_KANJI:[],INITIAL_GRAMMAR:[],INITIAL_ACHIEVEMENTS:[]}),localStorage,fetch,AbortSignal,URLSearchParams,console});const api=exportsObj.api;
(async()=>{
  assert.equal((await api.auth.register('tester','tester@example.invalid','secret123','N5')).success,true);
  assert.equal(calls.at(-1)[0],'/api/auth/register');
  assert.equal((await api.user.updateProfile({username:'changed'})).user.username,'changed');
  assert.equal(calls.at(-1)[1].headers.Authorization,'Bearer test-token');
  // TC-AUTO-12: addXp đồng bộ về POST /api/user/xp
  const xpRes = await api.gamification.addXp(50, 'Test XP');
  assert.equal(xpRes.synced, true);
  assert.equal(xpRes.currentXp, 150);
  assert.equal(calls.at(-1)[0], '/api/user/xp');
  // TC-AUTO-13: notebook gọi GET/POST/DELETE /api/user/notebook
  await api.notebook.fetchNotebook();
  assert.equal(calls.at(-1)[0], '/api/user/notebook');
  await api.notebook.saveWord({id:5,word:'食べる',reading:'たべる',romaji:'taberu',meaning:'Ăn',jlpt_level:'N5',word_type:'Động từ',topic:'Ăn uống'});
  assert.equal(calls.at(-1)[1].method, 'POST');
  await api.notebook.removeWord(5);
  assert.equal(calls.at(-1)[0], '/api/user/notebook/5');
  assert.equal(calls.at(-1)[1].method, 'DELETE');
  await api.admin.saveVocabulary({word:'テスト'},null);assert.equal(calls.at(-1)[1].method,'POST');
  await api.admin.saveVocabulary({word:'テスト'},7);assert.equal(calls.at(-1)[0],'/api/admin/vocabulary/7');assert.equal(calls.at(-1)[1].method,'PUT');
  await api.admin.saveKanji({},8);assert.equal(calls.at(-1)[0],'/api/admin/kanji/8');
  await api.admin.deleteKanji(8);assert.equal(calls.at(-1)[1].method,'DELETE');
  mode='denied';await assert.rejects(()=>api.admin.deleteVocabulary(7),/Từ chối/);
  // TC-AUTO-11: refreshUser lỗi mạng trả ApiError status 0 (không tự xóa token)
  mode='offline';
  await assert.rejects(()=>api.auth.refreshUser(), err => err.status === 0);
  assert.equal(data.get('nihongo_quest_token'), 'test-token');
  // refreshUser gặp 401 trả ApiError status 401
  mode='unauth';
  await assert.rejects(()=>api.auth.refreshUser(), err => err.status === 401);
  mode='offline';
  assert.equal((await api.user.updateProfile({username:'bad'})).success,false);
  assert.equal(JSON.parse(data.get('nihongo_quest_user')).username,'changed');
  api.auth.logout();
  assert.equal((await api.auth.login('admin','123456')).success,false);
  assert.equal(api.auth.getCurrentUser(),null);
  await assert.rejects(()=>api.admin.saveKanji({},null),/đăng nhập/);
  assert.equal(data.has('nihongo_quest_vocab'),false);
  console.log('PASS mocked API: registration, profile, XP sync, notebook, CRUD, auth error status, permission and offline failures (TC-AUTO-11 -> TC-AUTO-13)');
})().catch(e=>{console.error(e);process.exitCode=1;});
