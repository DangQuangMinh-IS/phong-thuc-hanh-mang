/* Bộ mã hóa byte cho tệp PCAP học tập. Toàn bộ dữ liệu ở trong bộ nhớ. */
'use strict';
const Khung=(()=>{
 const u16=n=>[n>>>8&255,n&255],u32=n=>[n>>>24&255,n>>>16&255,n>>>8&255,n&255];
 const read=(a,i,n=2)=>a.slice(i,i+n).reduce((t,b)=>t*256+b,0);
 const utf=s=>Array.from(new TextEncoder().encode(s)),str=a=>new TextDecoder().decode(Uint8Array.from(a));
 const hex=(n,k=2)=>n.toString(16).padStart(k,'0');
 const mac=s=>s.split(':').map(x=>parseInt(x,16));
 const v4=s=>s.split('.').map(Number);
 const v6=s=>{
  if(!/^[a-f0-9:]+$/i.test(s)||s.split('::').length>2)throw Error('Dùng địa chỉ IPv6 dạng hextet, ví dụ 2001:db8::10.');
  const [a,b]=s.split('::').map(x=>x?x.split(':'):[]);
  let h=a;
  if(b){const pad=8-a.length-b.length;if(pad<1)throw Error('IPv6 chỉ có 8 nhóm 16 bit.');h=a.concat(Array(pad).fill('0'),b)}
  if(h.length!==8||h.some(x=>!/^[a-f0-9]{1,4}$/i.test(x)))throw Error('IPv6 cần 8 nhóm, có thể rút gọn một lần bằng ::.');
  return h.flatMap(x=>u16(parseInt(x,16)))
 };
 function checksum(a){
  let s=0;
  for(let i=0;i<a.length;i+=2)s+=a[i]*256+(a[i+1]||0);
  while(s>65535)s=(s&65535)+(s>>>16);
  return 65535-s
 }
 function crc(a){
  let c=0xffffffff;
  for(const b of a){
   c^=b;
   for(let j=0;j<8;j++)c=(c>>>1)^((c&1)?0xedb88320:0)
  }
  return (c^0xffffffff)>>>0
 }
 const flags={FIN:1,SYN:2,RST:4,PSH:8,ACK:16,URG:32,ECE:64,CWR:128};
 function dns(name='may.test',address=''){
  const labels=name.toLowerCase().replace(/\.$/,'').split('.');
  if(name.length>253||labels.some(x=>!/^[a-z0-9_-]{1,63}$/.test(x)))throw Error('Tên truy vấn DNS phải có từng nhãn 1–63 ký tự, ví dụ may.test.');
  return [0x2a,0x17,address?129:1,address?128:0,0,1,0,address?1:0,0,0,0,0,...labels.flatMap(x=>[x.length,...utf(x)]),0,0,1,0,1,
    ...(address?[192,12,0,1,0,1,0,0,0,60,0,4,...v4(address)]:[])]
 }
 function pseudo(sa,da,proto,size){return [...sa,...da,...(sa.length===4?[0,proto,...u16(size)]:[...u32(size),0,0,0,proto])]}
 function build(o){
  const {sm,dm,sip,dip,seq=1000,ack=0,ttl=64,tag=0,id=41,sp=51514,dp=80,window=32768}=o;
  const data=Array.isArray(o.data)?o.data:utf(o.data||'');
  const six=sip.includes(':'),addr=six?v6:v4,src=addr(sip),dst=addr(dip);
  let a=[...mac(dm),...mac(sm),...(tag?[129,0,...u16(tag)]:[])];
  if(o.type==='ARP'){
   a.push(8,6,0,1,8,0,6,4,0,o.answer?2:1,...mac(sm),...src,...(o.answer?mac(dm):[0,0,0,0,0,0]),...dst)
  }else{
   const p=o.type==='UDP'?17:o.type==='ICMP'?(six?58:1):6;
   let l4,off;
   if(p===17){l4=[...u16(sp),...u16(dp),...u16(8+data.length),0,0];off=6}
   else if(p===6){
    l4=[...u16(sp),...u16(dp),...u32(seq),...u32(ack),80,o.flags??2,...u16(window),0,0,0,0];off=16
   }else{l4=[o.answer?(six?129:0):(six?128:8),0,0,0,0,12,0,1];off=2}
   l4.push(...data);
   let sum=checksum([...(p===1?[]:pseudo(src,dst,p,l4.length)),...l4]);
   if(!sum&&p===17)sum=65535;
   l4.splice(off,2,...u16(o.corrupt==='l4'?(sum===1?2:1):sum));
   if(six)a.push(134,221,96,0,0,0,...u16(l4.length),p,ttl,...src,...dst);
   else{
    const ip=[69,0,...u16(20+l4.length),...u16(id),64,0,ttl,p,0,0,...src,...dst];
    ip.splice(10,2,...u16(checksum(ip)^(o.corrupt==='ip'?1:0)));
    a.push(8,0,...ip)
   }
   a.push(...l4)
  }
  while(a.length<60)a.push(0);
  return a
 }
 function parse(bytes){
  const a=Array.from(bytes),fields=[];
  const r=(i,n=2)=>read(a,i,n),h=(i,n=2)=>'0x'+hex(r(i,n),n*2);
  const addr=(i,v=4)=>v===4?a.slice(i,i+4).join('.'):Array.from({length:8},(_,j)=>r(i+j*2).toString(16)).join(':');
  const m=i=>a.slice(i,i+6).map(b=>hex(b)).join(':');
  function f(layer,at,len,title,val,hint){
   if(!len)return;
   if(at+len>a.length)throw Error('Khung thiếu byte cho '+title);
   fields.push({layer,at,len,title,val:String(val),hint})
  }
  const L2='L2 · Ethernet',L3='L3 · IP',L4='L4 · Vận chuyển',L7='L7 · Ứng dụng';
  f(L2,0,6,'MAC đích',m(0),'Đích của chặng Ethernet hiện tại. Khi IP ở xa, đây thường là MAC của gateway.');
  f(L2,6,6,'MAC nguồn',m(6),'Switch học địa chỉ này trên cổng nhận trong VLAN tương ứng.');
  let z=12;
  if(r(z)===33024){f(L2,12,2,'TPID','0x8100','Thẻ VLAN 802.1Q.');f(L2,14,2,'TCI · VLAN',r(14)&4095,'12 bit thấp chứa VLAN ID.');z+=4}
  const type=r(z);f(L2,z,2,'EtherType',h(z),'0x0800 là IPv4, 0x86dd là IPv6, 0x0806 là ARP.');
  z+=2;
  const rec={a,fields,sm:m(6),dm:m(0),proto:'ARP',info:'',crc:hex(crc(a),8)};
  let end;
  if(type===2054){
   const l='L2 · ARP',op=r(z+6);
   if(r(z)!==1||r(z+2)!==2048||r(z+4)!==0x604||![1,2].includes(op))throw Error('Chỉ đọc ARP Ethernet / IPv4.');
   rec.sip=addr(z+14);rec.dip=addr(z+24);rec.info=op===1?'Ai có '+rec.dip+'?':rec.sip+' ở '+m(z+8);
   f(l,z,6,'Kiểu và độ dài','Ethernet / IPv4','MAC 6 byte, IPv4 4 byte.');
   f(l,z+6,2,'Opcode',op,op===1?'Request hỏi MAC.':'Reply thông báo MAC.');
   for(const [o,n,t,v] of [[8,6,'SHA',m(z+8)],[14,4,'SPA',rec.sip],[18,6,'THA',m(z+18)],[24,4,'TPA',rec.dip]])f(l,z+o,n,t,v,'S chỉ bên gửi, T chỉ đích. H là địa chỉ phần cứng, P là địa chỉ giao thức.');
   end=z+28
  }else{
   if(![2048,34525].includes(type))throw Error('Bài này đọc Ethernet với ARP, IPv4 hoặc IPv6.');
   const six=type===34525,iplen=six?40:(a[z]&15)*4;
   if((a[z]>>4)!==(six?6:4)||(!six&&(r(z+6)&0x3fff)))throw Error('Sai phiên bản IP hoặc cần ghép mảnh trước khi đọc.');
   const l=z+iplen,p=a[z+(six?6:9)],ttl=a[z+(six?7:8)],sa=z+(six?8:12),n=six?16:4,da=sa+n;
   end=z+(six?40+r(z+4):r(z+2));
   if(end>a.length||end<l||iplen<20)throw Error('Chiều dài IP không khớp khung.');
   Object.assign(rec,{sip:addr(sa,n),dip:addr(da,n),six,ttl,p,iplen});
   if(six){
    f(L3,z,4,'Version · TC · Flow label',h(z,4),'IPv6 có header cơ sở 40 byte, không có checksum ở header IP.');
    f(L3,z+4,2,'Payload length',end-l,'Số byte sau header cơ sở.');
   }else{
    f(L3,z,1,'Version / IHL','4 / '+iplen+' B','4 bit đầu là phiên bản. IHL tính theo từ 32 bit, 5 × 4 = 20 byte.');
    f(L3,z+1,1,'DSCP / ECN',a[z+1],'6 bit phân lớp dịch vụ và 2 bit thông báo nghẽn.');
    f(L3,z+2,2,'Total length',end-z+' B','Chiều dài cả gói IPv4. Không tính Ethernet và padding.');
    f(L3,z+4,2,'Identification',r(z+4),'Các mảnh của cùng datagram dùng chung ID.');
    f(L3,z+6,2,'Flags / Offset',h(z+6),'DF 0x4000 cấm phân mảnh. MF 0x2000 cho biết còn mảnh sau.');
   }
   f(L3,z+(six?6:9),1,six?'Next header':'Protocol',p,'TCP 6, UDP 17, ICMPv4 1 và ICMPv6 58.');
   f(L3,z+(six?7:8),1,six?'Hop Limit':'TTL',ttl,'Mỗi router giảm ít nhất một. Khi hết, router không chuyển tiếp.');
   if(!six){
    rec.ipOk=checksum(a.slice(z,l))===0;
    f(L3,z+10,2,'Header checksum',h(z+10)+(rec.ipOk?' · đúng':' · sai'),'Tính bù một trên phần header IPv4, phải cập nhật khi TTL đổi.');
   }
   f(L3,sa,n,'IP nguồn',rec.sip,'NAT nguồn có thể thay đổi trường này.');
   f(L3,da,n,'IP đích',rec.dip,'Router tra bảng định tuyến theo tiền tố dài nhất.');
   const trans=p===6?'TCP':p===17?'UDP':p===1?'ICMP':p===58?'ICMPv6':'';
   if(!trans)throw Error('Không có bộ đọc cho giao thức IP này.');
   rec.proto=trans;
   const isTcp=p===6,icmp=p===1||p===58,t=icmp?'L3 · '+trans:L4+' · '+trans;
   const head=isTcp?(a[l+12]>>4)*4:8,body=l+head,sz=end-body,off=l+(isTcp?16:p===17?6:2);
   if(head<(isTcp?20:8)||sz<0)throw Error('Header vận chuyển không đủ byte.');
   if(p===17&&r(l+4)!==end-l)throw Error('Độ dài UDP không khớp.');
   const verify=checksum([...(p===1?[]:pseudo(a.slice(sa,da),a.slice(da,da+n),p,end-l)),...a.slice(l,end)]);
   rec.l4Ok=verify===0;
   if(!icmp){
    rec.sp=r(l);rec.dp=r(l+2);
    f(t,l,2,'Cổng nguồn',rec.sp,'Khi trả lời, thường trở thành cổng đích.');
    f(t,l+2,2,'Cổng đích',rec.dp,'Cùng số cổng, TCP và UDP vẫn là hai dịch vụ độc lập.');
    rec.info=rec.sp+' → '+rec.dp;
   }
   if(isTcp){
    rec.flag=a[l+13];rec.seq=r(l+4,4);rec.ack=r(l+8,4);
    const names=Object.keys(flags).filter(k=>flags[k]&rec.flag).join(', ');
    rec.info+=' ['+names+'] Seq='+rec.seq+' Ack='+rec.ack+' Len='+sz;
    f(t,l+4,4,'Sequence',rec.seq,'Số tuyệt đối trên dây. Wireshark thường hiển thị số tương đối. SYN và FIN mỗi cờ chiếm một vị trí.');
    f(t,l+8,4,'Acknowledgment',rec.ack,'Khi ACK bật, đây là byte tiếp theo muốn nhận. Không phải số thứ tự gói.');
    f(t,l+12,1,'Data offset',head+' B','Bốn bit cao × 4. Sau đây là payload khi hết header TCP.');
    f(t,l+13,1,'Flags',h(l+13,1)+' '+names,'SYN khởi tạo, ACK xác nhận, FIN kết thúc một chiều, RST hủy.');
    f(t,l+14,2,'Window',r(l+14),'Cửa sổ nhận thô. Khác với cửa sổ nghẽn cwnd ở bên gửi.');
    f(t,l+18,2,'Urgent pointer',r(l+18),'Có ý nghĩa khi URG bật.');
    f(t,l+20,head-20,'TCP options',head-20+' B','Có thể chứa MSS hoặc Window Scale.');
   }else if(icmp){
    f(t,l,2,'Type / Code',a[l]+' / '+a[l+1],'Echo Request dùng type 8 trong IPv4 và 128 trong IPv6.');
    f(t,l+4,4,'Identifier / Sequence',h(l+4,4),'Giúp bên gửi khớp Echo Reply.');
    rec.info=({8:'Echo Request',0:'Echo Reply',128:'Echo Request',129:'Echo Reply',11:'Time Exceeded',3:'Destination Unreachable'})[a[l]]||'Type '+a[l];
   }else f(t,l+4,2,'UDP length',r(l+4),'Tính cả header UDP 8 byte.');
   if(p===17&&!six&&!r(off))rec.l4Ok=null;
   f(t,off,2,'Checksum',h(off)+(rec.l4Ok===null?' · bỏ qua':rec.l4Ok?' · đúng':' · sai'),'UDP/IPv4 có thể bỏ checksum bằng giá trị 0. TCP và UDP tính cả pseudo-header IP. Capture tại nguồn có thể chưa tính xong do offload.');
   rec.payload=a.slice(body,end);
   if(sz>0){
    let start=body;
    const text=str(rec.payload);
    if(p===17&&[rec.sp,rec.dp].includes(53)&&sz>=12){
     rec.proto='DNS';rec.info=(a[body+2]&128?'Phản hồi':'Truy vấn')+' A';
     f(L7,body,2,'Transaction ID',h(body),'Ghép câu hỏi với câu trả lời DNS trong cùng luồng.');
     f(L7,body+2,2,'DNS flags',h(body+2),'Bit QR bằng 0 khi hỏi, 1 khi đáp.');
     f(L7,body+4,8,'QD / AN / NS / AR',[4,6,8,10].map(i=>r(body+i)).join(' / '),'Số câu hỏi, câu trả lời, thẩm quyền và bổ sung.');
     let i=body+12,labels=[];
     while(i<end&&a[i]&&a[i]<64&&i+a[i]<end){labels.push(str(a.slice(i+1,i+1+a[i])));i+=a[i]+1}
     start=body+12;
     if(i+5<=end&&a[i]===0){
      f(L7,start,i+1-start,'QNAME',labels.join('.'),'Mỗi nhãn bắt đầu bằng một byte độ dài. Byte 00 kết thúc tên.');
      rec.info+=' '+labels.join('.');
      f(L7,i+1,4,'QTYPE / QCLASS',r(i+1)+' / '+r(i+3),'1 / 1 tương ứng A và Internet.');
      start=i+5;
      if(start+16===end&&r(start)===0xc00c){
       f(L7,start,12,'Answer · A',r(start+6,4)+' giây','c0 0c trỏ tới tên ở offset 12 của DNS. TTL bản ghi tính bằng giây.');
       f(L7,start+12,4,'RDATA',addr(start+12),'IP trả về cho tên hỏi.');start+=16
      }
     }
    }else if(isTcp&&/^(GET |POST |HTTP\/)/.test(text)){
     rec.proto='HTTP';rec.info=text.split('\r\n')[0];
     for(let i=body;i+1<end;i++)if(a[i]===13&&a[i+1]===10){
      const v=str(a.slice(start,i));f(L7,start,i+2-start,'HTTP',v||'Dòng trống',v?'Dòng kết thúc bởi 0d 0a.':'Phân cách header và body.');
      start=i+2;i++;if(!v)break
     }
    }
    f(L7,start,end-start,'Payload',str(a.slice(start,end)).slice(0,240),'Nội dung ứng dụng. Có thể cần ghép nhiều segment mới đủ một thông điệp.')
   }
  }
  f(L2,end,a.length-end,'Padding',a.length-end+' B','Phần đệm Ethernet, không thuộc payload IP.');
  fields.sort((x,y)=>x.at-y.at);return rec
 }

 function encode(frames){
  const little=n=>u32(n).reverse(),raw=[212,195,178,161,2,0,4,0,...little(0),...little(0),...little(65535),...little(1)];
  frames.forEach((v,i)=>{
   const bytes=v.a||v,t=v.time??i*12000;
   raw.push(...little(1735689600+Math.floor(t/1000000)),...little(t%1000000),...little(bytes.length),...little(bytes.length),...bytes)
  });
  return Uint8Array.from(raw)
 }
 function decode(buf){
  const a=new Uint8Array(buf),d=new DataView(a.buffer),little=a[0]===212;
  if(a.length<24||d.getUint32(0,little)!==0xa1b2c3d4||d.getUint32(20,little)!==1)throw Error('Cần PCAP Ethernet cổ điển, dấu thời gian microsecond. Tệp pcapng cần xuất lại bằng Save As.');
  let i=24,start,bad=0;
  const frames=[];
  while(i+16<=a.length&&frames.length<350){
   const t=d.getUint32(i,little)*1e6+d.getUint32(i+4,little),len=d.getUint32(i+8,little);
   i+=16;
   if(i+len>a.length)throw Error('Tệp bị cắt giữa khung.');
   if(!Number.isFinite(start))start=t;
   try{
    if(len>9000)throw Error('Quá dài');
    const rec=parse(a.slice(i,i+len));
    frames.push({...rec,time:t-start})
   }catch{bad++}
   i+=len
  }
  if(!frames.length)throw Error('Không tìm thấy khung được hỗ trợ.');
  return {frames,bad,more:i<a.length}
 }
 function sample(){
  const send={sm:'02:4d:41:00:01:01',dm:'02:4d:41:00:02:01',sip:'192.168.1.11',dip:'192.168.1.2',sp:51514,dp:80};
  const receive={sm:send.dm,dm:send.sm,sip:send.dip,dip:send.sip,sp:80,dp:51514};
  const list=[];
  function add(time,src,o){const a=build({...src,id:list.length+1,...o});list.push({...parse(a),time})}
  add(0,send,{type:'ARP',dm:'ff:ff:ff:ff:ff:ff'});
  add(510,receive,{type:'ARP',answer:true});
  add(1290,send,{type:'UDP',sp:53000,dp:53,data:dns()});
  add(2250,receive,{type:'UDP',sp:53,dp:53000,data:dns('may.test',send.dip)});
  const tcp=(t,s,seq,ack,flags,data='')=>add(t,s,{type:'TCP',seq,ack,flags,data});
  const req='GET /menu HTTP/1.1\r\nHost: may.test\r\nConnection: close\r\n\r\n';
  const res='HTTP/1.1 200 OK\r\nContent-Type: text/plain\r\nContent-Length: 5\r\nConnection: close\r\n\r\nHello';
  const x=1001+req.length,y=7001+res.length;
  tcp(3000,send,1000,0,2);tcp(3620,receive,7000,1001,18);tcp(4010,send,1001,7001,16);
  tcp(6200,send,1001,7001,24,req);tcp(306200,send,1001,7001,24,req);
  tcp(306890,receive,7001,x,16);tcp(308350,receive,7001,x,24,res);
  tcp(308790,send,x,y,16);tcp(309700,receive,y,x,17);
  tcp(310110,send,x,y+1,16);tcp(311000,send,x,y+1,17);tcp(311300,receive,y+1,x+1,16);
  add(410000,{...send,sip:'2001:db8::11',dip:'2001:db8::2'},{type:'UDP',tag:10,dp:9500,data:'IPv6 lab'});
  return list
 }
 return {build,parse,encode,decode,sample,checksum,crc,utf,hex,dns,v6}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Khung;
