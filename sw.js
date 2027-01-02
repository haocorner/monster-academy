/* 怪獸學院 離線快取（js/37-offline.js 註冊）
   - 首頁（導覽請求）：先抓網路，4 秒沒回應或斷網就用快取；抓到新的就更新快取。
   - js/css/圖片：網址帶 ?v= 版本，先用快取，沒有才抓；存新版時刪掉同一檔案的舊版本。
   - 只處理本站；其他網站（訪客計數等）不經過這裡。
   - 頁面送 {type:"prepare"}（37 號檔查到新版時）：把新首頁和它用到的檔案、已經存過的年級題庫整套下載到 NEXT，
     全部到齊才一次換進 CACHE。之後重新載入就算網路很慢、或剛好斷線，拿到的也是完整的新版。
   改快取的存法時，把 CACHE 換新名字（72 號檔也要改），舊快取會在啟用時清掉；
   注意換名字會連已存的年級題庫一起清掉，要等下次連線打開才會補回。 */
var CACHE="ma-cache-v5";
var NEXT="ma-next";
var ROOT=new URL("./",self.registration.scope).href;

self.addEventListener("install",function(e){
  self.skipWaiting();
  e.waitUntil(precache());
});
self.addEventListener("activate",function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.filter(function(k){return k!==CACHE}).map(function(k){return caches.delete(k)}));
  }).then(function(){return self.clients.claim()}));
});

/* 首頁用到的檔案；年級分檔題庫由頁面依年級載入時 runtime 快取，不預抓其他年級 */
function assetsOf(t){
  var urls={'manifest.webmanifest':1,'img/icon-192.png':1,'img/icon-512.png':1,'img/icon-maskable.svg':1,'img/icon-180.png':1,'parent.html':1,'parent.webmanifest':1,'img/icon-parent.svg':1},m,re=/(?:src|href)="((?:js|css|img)\/[^"#]+|manifest\.webmanifest)"/g;
  while((m=re.exec(t)))if(m[1].indexOf('bank-g')<0)urls[m[1]]=1;
  return Object.keys(urls).map(function(u){return new URL(u,ROOT).href});
}
function six(list,job){
  var idx=0;
  function worker(){return idx<list.length?job(list[idx++]).then(worker):Promise.resolve()}
  return Promise.all([worker(),worker(),worker(),worker(),worker(),worker()]);
}

function precache(){
  return caches.open(CACHE).then(function(c){
    return fetch(ROOT,{cache:"no-store"}).then(function(r){
      if(!r.ok)return;
      return r.clone().text().then(function(t){
        return c.put(ROOT,r).then(function(){
          return six(assetsOf(t),function(u){return fetch(u).then(function(x){if(x.ok)return putAsset(c,new Request(u),x)}).catch(function(){})});
        });
      });
    }).catch(function(){});
  });
}

self.addEventListener("message",function(e){
  if(!e.data||e.data.type!=="prepare"||!e.ports[0])return;
  var port=e.ports[0];
  e.waitUntil((preparing||(preparing=prepare())).then(function(v){preparing=null;port.postMessage({ok:true,ver:v})},
    function(){preparing=null;port.postMessage({ok:false})}));
});
var preparing=null;
function prepare(){
  var page,ver,list;
  return Promise.all([caches.open(CACHE),caches.open(NEXT)]).then(function(cs){
    var c=cs[0],n=cs[1];
    return Promise.all([fetch(ROOT,{cache:"no-store"}),c.keys()]).then(function(a){
      if(!a[0].ok)throw new Error(a[0].status);
      page=a[0];
      return page.clone().text().then(function(t){
        ver=(/name="ma-version" content="([0-9a-z]+)"/i.exec(t)||[])[1];
        if(!ver)throw new Error("not home"); /* 公共 Wi-Fi 登入頁之類的，不可以存成首頁 */
        list=assetsOf(t);
        var bv=(/js\/01-question-bank\.js(\?v=[^"]+)"/.exec(t)||[])[1];
        if(bv)a[1].forEach(function(k){
          var x=new URL(k.url);if(/\/js\/bank-g\d\.js$/.test(x.pathname)&&list.indexOf(x.origin+x.pathname+bv)<0)list.push(x.origin+x.pathname+bv);
        });
        return six(list,function(u){
          return Promise.all([c.match(u),n.match(u)]).then(function(h){
            if(h[0]||h[1])return;
            return fetch(u).then(function(x){
              if(x.ok)return n.put(u,x);
              if(/\.(js|css)\b/.test(u))throw new Error(x.status);
            });
          });
        });
      });
    }).then(function(){return n.keys()}).then(function(ks){
      /* 先放新檔、再換首頁、最後才刪舊檔：中途斷掉也還是完整的一版 */
      return Promise.all(ks.filter(function(k){return list.indexOf(k.url)>=0}).map(function(k){return n.match(k).then(function(r){return c.put(k,r)})}))
        .then(function(){return c.put(ROOT,page)})
        .then(function(){return c.keys()})
        .then(function(old){
          var keep={};list.forEach(function(u){var x=new URL(u);keep[x.pathname]=x.search});
          return Promise.all(old.filter(function(k){var x=new URL(k.url);return x.pathname in keep&&keep[x.pathname]!==x.search}).map(function(k){return c.delete(k)}));
        })
        .then(function(){return caches.delete(NEXT)});
    });
  }).then(function(){return ver});
}
function putAsset(c,req,res){
  var u=new URL(req.url);
  return c.put(req,res).then(function(){
    return c.keys().then(function(ks){
      return Promise.all(ks.filter(function(k){var x=new URL(k.url);return x.pathname===u.pathname&&x.search!==u.search}).map(function(k){return c.delete(k)}));
    });
  });
}

self.addEventListener("fetch",function(e){
  var req=e.request;if(req.method!=="GET")return;
  var u=new URL(req.url);if(u.origin!==self.location.origin)return;
  if(req.mode==="navigate"){e.respondWith(page(req));return}
  if(/\/(js|css|img)\//.test(u.pathname)||/\.webmanifest$/.test(u.pathname))e.respondWith(asset(req));
});

function page(req){
  var u=new URL(req.url),isRoot=(u.pathname===new URL(ROOT).pathname||/\/index\.html$/.test(u.pathname));
  return caches.open(CACHE).then(function(c){
    var net=fetch(req).then(function(r){
      if(r&&r.ok&&isRoot)c.put(ROOT,r.clone());
      return r;
    });
    if(!isRoot)return net.catch(function(){return c.match(ROOT)});
    return new Promise(function(resolve,reject){
      var done=false;
      var timer=setTimeout(function(){c.match(ROOT).then(function(m){if(m&&!done){done=true;resolve(m)}})},4000);
      net.then(function(r){if(!done){done=true;clearTimeout(timer);resolve(r)}})
        .catch(function(){c.match(ROOT).then(function(m){if(done)return;done=true;clearTimeout(timer);if(m)resolve(m);else reject(new Error("offline"))})});
    });
  });
}
function asset(req){
  return caches.open(CACHE).then(function(c){
    return c.match(req).then(function(m){
      if(m)return m;
      return fetch(req).then(function(r){
        if(r&&r.ok&&r.type==="basic")putAsset(c,req,r.clone());
        return r;
      }).catch(function(){
        /* 離線又沒有這個版本：退而求其次用同檔名的任何版本 */
        return c.match(req,{ignoreSearch:true}).then(function(x){if(x)return x;throw new Error("offline")});
      });
    });
  });
}
