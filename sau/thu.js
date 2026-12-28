'use strict';
// Các thí nghiệm Web Crypto chạy cục bộ, độc lập với mô phỏng TLS.
(() => {
 const {tools}=ChuyenSau;
 const hex=bytes=>Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join(' ');
 const encode=text=>new TextEncoder().encode(text);
 const subtle=window.crypto?.subtle;
 function experiment(el,title,description,inputs,action,run){
  el.className='panel pad';
  el.innerHTML=`<h2>${title}</h2><p>${description}</p>
   <form class="stack gap">${inputs}<div><button class="primary" type="submit">${action}</button></div></form>
   <pre role="status" aria-live="polite">Chỉ dùng dữ liệu mẫu. Thử nghiệm chạy tại máy bạn.</pre>`;
  const form=el.querySelector('form'),button=form.querySelector('button'),result=el.querySelector('pre');
  if(!subtle){
   result.textContent='Trình duyệt chưa cung cấp Web Crypto ở đây. Hãy mở bằng HTTPS hoặc localhost để chạy thử. Mô phỏng bên trên vẫn dùng được.';
   button.disabled=true;return;
  }
  form.onsubmit=async e=>{
   e.preventDefault();button.disabled=true;
   result.textContent='Đang tính…';
   try{result.textContent=await run(new FormData(form))}
   catch{result.textContent='Không thực hiện được phép thử. Hãy kiểm tra hỗ trợ Web Crypto trên trình duyệt.'}
   finally{button.disabled=false}
  };
 }
 tools.matma=el=>experiment(el,'Đổi một chữ, so sánh chữ ký','Thử SHA-256 và ECDSA bằng cặp khóa mới tạo. Chỉ văn bản thứ nhất được ký. Thử điền hai đoạn giống nhau rồi đổi một ký tự.',
  '<div class="split"><label>Bản gốc<input name="a" value="Xin chào!" maxlength="96"></label><label>Bản cần kiểm tra<input name="b" value="Xin chào?" maxlength="96"></label></div>',
  'Băm, ký và xác minh',async data=>{
   const a=encode(data.get('a')),b=encode(data.get('b'));
   const keys=await subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},false,['sign','verify']);
   const params={name:'ECDSA',hash:'SHA-256'};
   const signature=await subtle.sign(params,keys.privateKey,a);
   const test=async bytes=>await subtle.verify(params,keys.publicKey,signature,bytes)?'hợp lệ':'không hợp lệ';
   const hash=async bytes=>hex(await subtle.digest('SHA-256',bytes));
   return `SHA-256 gốc   · ${await hash(a)}\nSHA-256 nhận  · ${await hash(b)}\n\nChữ ký trên bản gốc · ${await test(a)}\nChữ ký trên bản nhận · ${await test(b)}`;
  });
 tools.khoa=el=>experiment(el,'Tạo hai cặp khóa tạm','Thử ECDH với P-256 bằng Web Crypto để minh họa nguyên lý trong bài X25519. Mỗi bên dùng khóa riêng của mình và khóa công khai bên kia. Dùng HKDF với hai nhãn minh họa để tách chiều gửi và nhận. Đây là ví dụ rút gọn, không thay thế quy trình dẫn xuất đầy đủ của TLS. Chỉ hiện 12 byte đầu của mỗi dấu vân tay SHA-256. Không hiển thị khóa riêng hoặc bí mật.',
  '','Tạo phiên mới',async()=>{
   const generate=()=>subtle.generateKey({name:'ECDH',namedCurve:'P-256'},false,['deriveBits']);
   const [a,b]=await Promise.all([generate(),generate()]);
   const salt=crypto.getRandomValues(new Uint8Array(32));
   const fingerprint=async bytes=>hex((await subtle.digest('SHA-256',bytes)).slice(0,12));
   async function compute(local,peer){
    const bytes=new Uint8Array(await subtle.deriveBits({name:'ECDH',public:peer.publicKey},local.privateKey,256));
    const material=await subtle.importKey('raw',bytes,'HKDF',false,['deriveBits']);
    const secret=await fingerprint(bytes);
    bytes.fill(0);
    async function derive(label){
     const params={name:'HKDF',hash:'SHA-256',salt,info:encode(label)};
     const key=new Uint8Array(await subtle.deriveBits(params,material,128));
     const mark=await fingerprint(key);
     key.fill(0);
     return mark;
    }
    return {secret,client:await derive('demo client'),server:await derive('demo server')};
   }
   const key=async k=>hex((await subtle.exportKey('raw',k.publicKey)).slice(0,12));
   const [left,right]=await Promise.all([compute(a,b),compute(b,a)]);
   const match=left.secret===right.secret&&left.client===right.client&&left.server===right.server;
   return `Đầu khóa công khai A · ${await key(a)} …
Đầu khóa công khai B · ${await key(b)} …

Dấu vân tay bí mật A · ${left.secret}
Dấu vân tay bí mật B · ${right.secret}

Khóa gửi A  · ${left.client}
Khóa nhận B · ${right.client}
Khóa gửi B  · ${right.server}
Khóa nhận A · ${left.server}

${match?'Các dấu vân tay trùng nhau theo từng cặp. Thử tạo phiên mới để thấy giá trị thay đổi.':'Không trùng khớp.'}`;
  });
 tools.record=el=>experiment(el,'Kiểm tra một bản mã AES-GCM','Mỗi lần thử dùng khóa 128 bit và nonce 12 byte mới. Thử nghiệm riêng này mã hóa một chuỗi UTF-8, không dựng toàn bộ bản ghi TLS.',
  '<label>Bản rõ mẫu<input name="msg" required maxlength="96" value="GET /chao"></label><label class="check"><input type="checkbox" name="change"> Thay đổi một bit bản mã trước khi kiểm tra</label>',
  'Mã hóa và kiểm tra',async data=>{
   const k=await subtle.generateKey({name:'AES-GCM',length:128},false,['encrypt','decrypt']);
   const params={name:'AES-GCM',iv:crypto.getRandomValues(new Uint8Array(12)),tagLength:128};
   const bytes=new Uint8Array(await subtle.encrypt(params,k,encode(data.get('msg'))));
   const original=hex(bytes.slice(0,-16)),tag=hex(bytes.slice(-16));
   if(data.has('change'))bytes[0]^=1;
   let status;
   try{
    const plain=await subtle.decrypt(params,k,bytes);
    status='Tag hợp lệ. Đọc được '+new TextDecoder().decode(plain);
   }catch(error){
    if(error.name!=='OperationError'||!data.has('change'))throw error;
    status='Kiểm tra thất bại. Không giao dữ liệu cho ứng dụng.';
   }
   return `Nonce · ${hex(params.iv)}\nGửi   · ${original}\nNhận  · ${hex(bytes.slice(0,-16))}\nTag   · ${tag}\n\n${status}`;
  });
 tools.phien=el=>{
  el.className='panel pad';
  el.innerHTML=`<h2>Đổi khoảng cách mạng</h2><label class="gap">RTT mẫu<input type="range" min="10" max="300" step="10" value="50"></label><div id="rtt" role="status"></div>`;
  function update(){
   const r=+el.querySelector('input').value;
   el.querySelector('#rtt').innerHTML=`<b>${r} ms mỗi lượt đi về</b> · Ước lượng đến byte phản hồi đầu tiên${['Dùng lại h2','0-RTT được chấp nhận','TLS mới hoặc vé thường'].map((v,i)=>`<div class="gap">${v}<div class="duration" style="width:${(i+1)*100/3}%">${r*(i+1)} ms</div></div>`).join('')}`;
  }
  el.oninput=update;update();
 };
})();
