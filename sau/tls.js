'use strict';
(() => {
 const {add,step:s,table,band}=ChuyenSau;
 const ends=[[0,'Chrome','Máy A'],[3,'Máy chủ','hoc.test']];
 const ref='<a href="#tls">Xem trong bắt tay TLS</a>';
 const chip=(a,b,c)=>`<div class="tiles">${[a,b,c].map(([name,desc,style=''])=>`<div class="tile ${style}"><b>${name}</b><small>${desc}</small></div>`).join('')}</div>`;
 add({id:'matma',name:'HTTP & mật mã',title:'Trên đường truyền, ai đọc được gì?',ends,
  lead:'Cùng đường dẫn /chao, thử HTTP và HTTPS. Sau đó phân biệt băm, ký và mã hóa bằng dữ liệu mẫu trên máy bạn.',
  cases:['HTTP','HTTPS','Băm, ký, mã hóa'],build:m=>{
   if(m===2)return [
    s('SHA-256','Băm để tóm lược dữ liệu','SHA-256 tạo 32 byte dù dữ liệu dài hay ngắn. Hai đầu TLS băm các thông điệp bắt tay theo thứ tự để có transcript hash. Một giá trị băm công khai tự nó chưa xác thực người gửi.',[['Đầu vào','Các byte'],['Đầu ra','256 bit']],'·',band(['Thông điệp','SHA-256','Giá trị băm'],1)),
    s('Chữ ký số','Dùng cặp khóa bất đối xứng','Máy chủ ký bằng khóa riêng. Chrome dùng khóa công khai đã được xác thực để kiểm tra. Mọi người có khóa công khai đều có thể kiểm tra chữ ký, nội dung được ký có thể vẫn công khai.',[['Khóa ký','Riêng của máy chủ'],['Khóa kiểm tra','Công khai trong chứng chỉ']],'<',band(['Ký','Chữ ký','Xác minh'],1)),
    s('AES-GCM','Bảo vệ nội dung bằng khóa đối xứng','Với mỗi chiều, bên gửi mã hóa và bên nhận giải mã bằng cùng khóa bí mật. AEAD còn xác thực dữ liệu, gồm cả phần thông tin bổ sung được bảo vệ nhưng không cần giấu.',[['Bản mã','Giấu nội dung'],['Tag','Kiểm tra toàn vẹn']],'>',band(['Bản rõ','Bản mã + tag','Kiểm tra rồi đọc'],1))
   ];
   const secure=m===1;
   return [
    s('TCP','Kết nối TCP đã sẵn sàng','SYN và ACK đã đồng bộ hai dãy số. TCP có thể truyền lại khi mất dữ liệu. Checksum phát hiện lỗi ngẫu nhiên nhưng không chứng minh bên kia sở hữu tên miền.',[['Cổng đích',secure?443:80],['Trạng thái','ESTABLISHED']],'=',band(['TCP',secure?'TLS':'HTTP','Ứng dụng'],0)),
    s(secure?'TLS 1.3':'GET /chao',secure?'Thiết lập kênh bảo mật':'Gửi HTTP trực tiếp',secure?'Trình duyệt xác thực máy chủ, hai bên thỏa thuận bí mật và dẫn xuất khóa. Mỗi chiều dùng một khóa dữ liệu riêng.':'Nội dung HTTP đi thẳng vào TCP. Người có thể quan sát lưu lượng ở đoạn này đọc được đường dẫn và tiêu đề.',[['Xác thực tên miền',secure?'Có':'Không'],['Giao thức','HTTP/1.1']],secure?'=':'>',band(['TCP',secure?'TLS':'HTTP','Ứng dụng'],1)),
    s(secure?'Application Data':'HTTP rõ','Đứng tại router',secure?'Router vẫn thấy IP, cổng, kích thước và thời điểm truyền. SNI thường lộ nếu không dùng ECH. Đường dẫn, cookie và nội dung HTTP được bảo vệ.':'Dù header IP và TCP trông bình thường, đường dẫn và cookie mẫu lộ trên đường truyền. Chỉ dùng ví dụ giả khi học.',[['Đích','203.0.113.8:'+(secure?443:80)],['Đường dẫn',secure?'Được bảo vệ':'/chao']],'>',
     `<pre>${secure?'TLS Application Data · [bản mã + tag]':'GET /chao HTTP/1.1\nHost: hoc.test\nCookie: lab=mau'}</pre>`),
    s('200 OK','Ứng dụng đọc yêu cầu',secure?'Bên kết thúc TLS kiểm tra tag và giải mã trước khi xử lý HTTP. Nếu CDN hoặc reverse proxy kết thúc TLS tại đó, đường tới ứng dụng là một kết nối riêng.':'Ứng dụng nhận dữ liệu và gửi phản hồi cũng ở dạng rõ.',[['Yêu cầu','GET /chao'],['Nội dung','Xin chào!']],'<')
   ];
  },notes:[['Vì sao cần cả ba công cụ?','Mã hóa giữ bí mật. Chữ ký cùng khóa công khai đáng tin giúp xác thực. Giá trị băm tóm lược dữ liệu đã trao đổi. TLS kết hợp chúng cùng thỏa thuận khóa và kiểm tra toàn vẹn. '+ref+'.'],
   ['Đọc dữ liệu thật ở đâu?', 'DevTools hiển thị HTTP ở đầu cuối nên bạn thấy đường dẫn ngay cả khi dùng HTTPS. Trong bản ghi mạng thông thường, thử lọc <code>tls.handshake.type == 1</code> hoặc <code>tls.handshake.type == 2</code>. Sau ServerHello, nhiều bản ghi mang nhãn Application Data thực ra chứa thông điệp bắt tay đã được mã hóa.']],
  quiz:['Sau khi TLS hoạt động, router PAT vẫn đọc được trường nào?',['Cookie','Cổng TCP','Đường dẫn'],1,'IP và cổng nằm ngoài phần được TLS mã hóa.'],refs:[8446,9110]});
 const checks=[
  ['Đúng tên','Tên miền không khớp','SAN chỉ có khac.test. Kiểm tra lại tên truy cập và chứng chỉ mà máy chủ chọn theo SNI.'],
  ['Còn hạn','Chứng chỉ đã hết hạn','Kiểm tra đồng hồ, gia hạn rồi triển khai đúng chuỗi chứng chỉ.'],
  ['Chuỗi tin cậy','Không có gốc tin cậy','Không xây dựng được đường dẫn tới gốc đã tin cậy. Kiểm tra đơn vị cấp và các chứng chỉ trung gian.'],
  ['Chữ ký phiên','CertificateVerify không hợp lệ','Không xác minh được chữ ký cho phiên này. Kiểm tra cặp khóa và chứng chỉ trên máy chủ. Không tiếp tục gửi HTTP.']
 ];
 function chain(m,i){
  return chip(['Root CA',m===3?'Không có trong kho':'Kho tin cậy',i>=2?(m===3?'wait':'live'):''],
    ['CA trung gian','Ký chứng chỉ web',i>=1?'live':''],
    ['Máy chủ',m===1?'khac.test':'hoc.test',m===1||m===2?'wait':'live']);
 }
 add({id:'ca',name:'Chứng chỉ',title:'Ai xác nhận khóa của hoc.test?',ends,lead:'Đi từ chứng chỉ máy chủ lên gốc tin cậy rồi kiểm tra chữ ký của chính phiên này. Thử đổi tên, hạn hoặc nơi cấp.',
  cases:['Hợp lệ','Sai tên','Hết hạn','CA lạ','Sai chữ ký'],build:m=>{
   const r=[
    s('X.509','Cấp chứng chỉ trước khi mở web','Chủ website tạo cặp khóa, gửi yêu cầu cấp kèm khóa công khai và chứng minh quyền kiểm soát tên. CA ký chứng chỉ. Khóa riêng của máy chủ vẫn ở phía máy chủ.',[['Issuer','CA trung gian'],['Serial','01-AB · ví dụ'],['Public key','ECDSA P-256']],'·',chain(m,0)),
    s('Certificate','Máy chủ gửi chuỗi chứng chỉ','Trong TLS 1.3, thông điệp này đã được bảo vệ sau ServerHello. Máy chủ thường gửi chứng chỉ của mình trước, tiếp theo là chứng chỉ trung gian. Trình duyệt đã có danh sách gốc tin cậy riêng.',[['Tên cần kiểm','hoc.test'],['SAN',m===1?'khac.test':'hoc.test'],['Hạn mẫu',m===2?'Đã hết':'Còn hiệu lực']],'<',chain(m,1))];
   checks.forEach(([k,title,why],i)=>{
    if(m&&i>=m)return;
    const failed=i+1===m;
    const description=[
     'Chrome so tên miền truy cập với các DNS-ID trong Subject Alternative Name. SNI giúp máy chủ chọn chứng chỉ. Kiểm tra SAN mới xác nhận tên được cấp.',
     'Thời điểm kiểm tra phải nằm trong khoảng notBefore đến notAfter. Việc máy chủ có khóa đúng không làm chứng chỉ hết hạn trở thành hợp lệ.',
     'Kiểm tra chữ ký của CA cấp dưới bằng khóa của cấp trên, các ràng buộc CA và mục đích sử dụng. Gốc đáng tin vì có trong kho tin cậy theo chính sách trình duyệt.',
     'Khóa công khai trong chứng chỉ kiểm tra chữ ký trên ngữ cảnh TLS và transcript hash. Sao chép chứng chỉ công khai không đủ để ký cho phiên mới.'
    ][i];
    r.push(s(i===3?'CertificateVerify':k,failed?title:['SAN khớp tên','Thời hạn phù hợp','Chuỗi dẫn đến gốc tin cậy','Máy chủ chứng minh quyền dùng khóa'][i],failed?why:description,
     [['Kiểm tra',k],['Kết quả',failed?'Dừng kết nối':'Đạt'],['Tiếp theo',failed?'Không gửi HTTP':checks[i+1]?.[0]||'Xác minh Finished']],failed?'!':i===3?'<':'·',chain(m,i+2)));
   });
   return r;
  },notes:[['Hai chữ ký khác nhau thế nào?', 'CA ký vào thông tin chứng chỉ khi cấp. Server ký dữ liệu gắn với lần bắt tay này trong CertificateVerify. Chứng chỉ hợp lệ không bảo đảm nội dung trang vô hại. Ví dụ giản lược kiểm tra đường dẫn và chính sách, không xác minh một tên miền thật.'],
   ['Đọc X.509','Subject mô tả chủ thể. Issuer cho biết nơi cấp. Serial phân biệt các chứng chỉ của nơi cấp. SAN chứa các định danh cần kiểm tra. SubjectPublicKeyInfo chứa khóa công khai và loại khóa. Signature Algorithm mô tả cách xác minh chữ ký của CA.']],
  quiz:['Sao chép chứng chỉ công khai có đủ để ký cho phiên mới?',['Đủ','Cần khóa riêng tương ứng'],1,'CertificateVerify ràng buộc bằng chứng sở hữu khóa với nội dung bắt tay mới.'],refs:[5280,9525,8446]});
 const keySteps=[
  ['Tạo cặp khóa','Mỗi bên giữ một khóa riêng tạm thời','Chrome tạo khóa riêng a và phần công khai A. Máy chủ tạo b và B. Chữ thường chỉ bí mật, chữ hoa chỉ phần được gửi. Đây là ký hiệu minh họa, không phải giá trị khóa.', '·','a, A','b, B'],
  ['ClientHello','Gửi A','Chrome gửi Key Share A. Khóa riêng a ở lại trong máy. Giá trị Random 32 byte trong Hello là trường riêng, không phải khóa riêng.','>','a, A','b, B, A'],
  ['ServerHello','Trả về B','Máy chủ chọn nhóm tương thích và gửi B. Bây giờ mỗi bên đều có phần công khai của bên kia.','<','a, A, B','b, B, A'],
  ['ECDHE','Tính cùng một bí mật','Với cùng nhóm và hai cặp khóa hợp lệ, ECDH(a, B) và ECDH(b, A) cho cùng kết quả Z. Z không đi trên dây. Đến đây Chrome vẫn cần xác thực máy chủ.','=','ECDH(a, B) → Z','ECDH(b, A) → Z'],
  ['HKDF','Tạo khóa bắt tay','TLS dùng HKDF để trích xuất và mở rộng bí mật theo từng giai đoạn. Các nhãn khác nhau và hash của ClientHello cùng ServerHello tách bí mật theo chiều. Mỗi bên dẫn xuất khóa và IV để gửi và nhận.','=','Gửi C-hs · nhận S-hs','Gửi S-hs · nhận C-hs'],
  ['Xác thực','Ràng buộc trao đổi khóa với danh tính','Chrome kiểm tra chứng chỉ, chữ ký và Finished. Khóa ký dài hạn của máy chủ khác với khóa riêng tạm dùng cho ECDHE. Finished dùng khóa xác nhận riêng được dẫn xuất từ bí mật bắt tay.','<','Kiểm tra chữ ký','Ký bằng khóa chứng chỉ'],
  ['Khóa ứng dụng','Hai chiều, hai bộ khóa','Bí mật lưu lượng ứng dụng ban đầu dựa trên master secret và transcript đến hết Server Finished. Client gửi Finished bằng khóa bắt tay trước khi gửi yêu cầu thông thường. Các nhãn bên dưới chỉ vai trò, không phải byte khóa.','=','Gửi C-app · nhận S-app','Gửi S-app · nhận C-app']
 ];
 add({id:'khoa',name:'Trao đổi khóa',title:'Cùng một bí mật, không gửi bí mật',ends,label:'TLS 1.3 · ECDHE → HKDF',
  lead:'Theo dõi thông tin mỗi máy có sau từng lượt. Sau đó thử tạo hai cặp khóa tạm ngay trong trình duyệt và đối chiếu dấu vân tay.',
  build:()=>keySteps.map(([signal,t,b,d,left,right],i)=>s(signal,t,b,[['Qua mạng',['Chưa gửi','Key Share A','Key Share B','Không gửi Z','Không gửi khóa','Bằng chứng xác thực','Bản ghi đã bảo vệ'][i]],['Khóa riêng','Giữ tại mỗi đầu']],d,table(['Chrome','Máy chủ'],[[left,right]],0))),
  notes:[['Vì sao cần khóa tạm thời?', 'Ephemeral nghĩa là tạm thời. Xóa khóa riêng tạm sau khi dùng giúp bảo vệ các phiên ECDHE trước đây nếu sau này khóa ký dài hạn bị lộ. Điều này giả định bí mật và khóa phiên cũ không bị lưu lại hoặc lộ.'],
   ['Các giai đoạn dẫn xuất khóa','Trong bắt tay đầy đủ không dùng PSK, TLS bắt đầu bằng giá trị mặc định ở giai đoạn early secret, đưa bí mật ECDHE vào handshake secret rồi dẫn xuất master secret. HKDF dùng nhãn và ngữ cảnh riêng cho từng bí mật lưu lượng. Từ đó dẫn xuất khóa và IV. '+ref+'.']],
  quiz:['Giá trị nào đi trong ClientHello?',['Khóa riêng a','Bí mật Z','Key Share A'],2,'Khóa riêng a và bí mật chung Z đều được giữ cục bộ.'],refs:[5869,7748,8446]});

 const messages=[
  ['ClientHello','Chrome đề nghị tham số','Sau bắt tay TCP, hai bên mới có luồng byte. Chrome đề nghị TLS 1.3, gửi tên máy chủ, nhóm hỗ trợ, thuật toán chữ ký, các bộ mã và một Key Share tạm. Phiên này không dùng ECH.',
   [['SNI','hoc.test'],['ALPN','h2, http/1.1'],['Random','32 byte'],['Key Share','X25519 · A'],['Chữ ký','ECDSA, RSA-PSS']],'>'],
  ['ServerHello','Máy chủ chọn TLS 1.3','Server chọn bộ mã trong danh sách được đề nghị, gửi Random mới và phần công khai B. Từ sau thông điệp này, các thông điệp bắt tay còn lại trong ví dụ được bảo vệ.',
   [['Phiên bản','TLS 1.3'],['Random','32 byte'],['Bộ mã','TLS_AES_128_GCM_SHA256'],['Key Share','X25519 · B']],'<'],
  ['ECDHE → HKDF','Hai bên tạo khóa bắt tay','Đây là phép tính cục bộ. Khóa riêng của mỗi bên kết hợp với Key Share đối tác tạo cùng bí mật. TLS dùng HKDF và transcript để dẫn xuất bí mật theo hai chiều. Chưa xác thực xong danh tính máy chủ.',
   [['Chrome','a và B → Z'],['Máy chủ','b và A → Z'],['Khóa','C-hs và S-hs']],'·','khoa'],
  ['EncryptedExtensions','Hai bên sẽ dùng HTTP/2','Máy chủ chọn h2 trong danh sách ALPN của ClientHello. Router không đọc được lựa chọn này từ thông điệp đã bảo vệ.',
   [['ALPN đã chọn','h2'],['Khóa gửi','S-hs']],'<'],
  ['Certificate','Kiểm tra chứng chỉ','Chrome kiểm tra hoc.test trong SAN, thời hạn, mục đích sử dụng và chuỗi chữ ký dẫn tới gốc tin cậy. Public key trong chứng chỉ sẽ dùng để xác minh chữ ký ở bước tiếp theo.',
   [['SAN','hoc.test'],['Thời hạn','Hợp lệ'],['Chuỗi','Web → CA → Gốc']],'<','ca'],
  ['CertificateVerify','Xác minh chữ ký của phiên','Máy chủ ký dữ liệu có ngữ cảnh TLS và giá trị băm của các thông điệp bắt tay trước đó. Chrome kiểm tra bằng khóa công khai trong chứng chỉ. Quá trình này gắn hai Key Share với danh tính máy chủ.',
   [['Khóa ký','Riêng của máy chủ'],['Kiểm tra','Hợp lệ']],'<','ca'],
  ['Finished','Chrome kiểm tra Finished của máy chủ','Máy chủ tính HMAC trên transcript hash với finished_key phía máy chủ. Chrome tự tính và đối chiếu. Hai bên có thể dẫn xuất khóa dữ liệu từ transcript tới hết thông điệp này.',
   [['Gửi bằng','S-hs'],['Kiểm tra','verify_data khớp']],'<'],
  ['Finished','Máy khách xác nhận','Chrome gửi Finished dùng khóa xác nhận phía client trên transcript đã bao gồm Finished của máy chủ. Máy chủ xác minh trước khi chấp nhận yêu cầu thông thường. Ví dụ này chỉ xác thực danh tính máy chủ.',
   [['Gửi bằng','C-hs'],['Máy chủ','Xác minh thành công']],'>'],
  ['Application Data','Gửi yêu cầu của tab 2','Giả sử tab 1 đã mở stream 1. Chrome gửi HEADERS của tab 2 trên stream 3 trong bản ghi được bảo vệ. Máy chủ kiểm tra tag rồi mới giao dữ liệu cho HTTP. Cổng 443 và các số TCP vẫn nằm ngoài TLS.',
   [['Phương thức','GET'],['Đường dẫn','/chao'],['Khóa gửi','C-app']],'>','record'],
  ['Application Data','Tab 2 nhận đủ phản hồi','Máy chủ trả lời trên stream 3 bằng khóa chiều ngược. Sau khi TLS kiểm tra và giải mã, HTTP/2 dùng mã stream để ghép với yêu cầu.',
   [['Khóa gửi','S-app'],['HTTP','200 OK'],['Nội dung','Xin chào!']],'<','tab']
 ];
 const failures=[
  null,
  [1,'protocol_version','Không có phiên bản chung','Client chỉ đề nghị TLS 1.3, server trong tình huống này chỉ hỗ trợ TLS 1.2. Server gửi cảnh báo và không thiết lập khóa.'],
  [4,'Sai SAN','Tên miền không khớp','Chrome chờ hoc.test nhưng chứng chỉ ghi khac.test. Kiểm tra SNI và tên được cấp.'],
  [4,'Hết hạn','Ngoài khoảng hiệu lực','Thời điểm xác minh đã qua notAfter. Kiểm tra đồng hồ và hạn chứng chỉ.'],
  [4,'CA lạ','Không có đường tin cậy','Chuỗi chứng chỉ dẫn tới gốc chưa được tin cậy trong mô hình.'],
  [5,'Lỗi chữ ký','CertificateVerify thất bại','Chứng chỉ qua bước trước nhưng chữ ký không xác minh được cho transcript này.'],
  [6,'Lỗi Finished','Giá trị xác nhận khác nhau','Chrome tính được verify_data khác với giá trị máy chủ gửi. Phiên bị hủy trước khi gửi yêu cầu.'],
  [9,'Lỗi tag','Chrome loại bản ghi phản hồi','Bắt tay đã thành công nhưng Chrome không xác thực được bản ghi do máy chủ gửi về. Bản ghi này dùng khóa chiều máy chủ gửi (S-app). TLS đóng kết nối và không giao nội dung lỗi cho HTTP.']
 ];
 function handshake(m){
  const failure=failures[m],end=failure?failure[0]:messages.length-1;
  return messages.slice(0,end+1).map(([sig,t,b,fields,dir,link],i)=>{
   const fail=failure&&i===end;
   const extra=chip(['Trên dây',i<=1?'Hello rõ':i===2?'Không có gói':i<8?'Khóa bắt tay':'Khóa ứng dụng',i>2?'live':''],
    ['Danh tính',i<4?'Chưa kiểm':fail&&i<=5?'Lỗi':i===4?'Đã xét chuỗi':'Đã xét chữ ký',fail&&i<=5?'wait':i>=5?'live':''],
    ['Kết nối',fail?'Dừng':i<7?'Đang bắt tay':'Sẵn sàng',fail?'wait':i>=7?'live':'']);
   if(fail)return {...s(failure[1],failure[2],failure[3],[['Bước',i===1?'Sau ClientHello':sig],['HTTP',i<8?'Chưa gửi':'Đã gửi, không nhận nội dung']], '!',extra),
    link:m===7?'record':link,at:m===7?'3/6':m>=2&&m<=5?(m-1)+'/'+(m+1):undefined};
   return {...s(sig,t,b,fields,dir,extra),link,at:link==='tab'?'0/7':undefined};
  });
 }
 add({id:'tls',name:'TLS 1.3',title:'Từ ClientHello đến trang web',ends,
  lead:'TCP đã nối hai máy. Theo từng thông điệp để biết khi nào dữ liệu được mã hóa và khi nào Chrome tin máy chủ. Chọn một lỗi rồi bấm Xem kết quả để tìm điểm dừng.',
  cases:['Bình thường','Khác phiên bản','Sai tên','Hết hạn','CA lạ','Sai chữ ký','Sai Finished','Sửa bản ghi'],build:handshake,
  notes:[
   ['Đọc sâu ClientHello và ServerHello',table(['Trường','Client đề nghị','Server chọn'],[
    ['supported_versions','1.3 trong ví dụ','1.3'],['cipher_suites','AES-128-GCM/SHA256, AES-256-GCM/SHA384, ChaCha20-Poly1305/SHA256','AES-128-GCM/SHA256'],
    ['supported_groups','X25519, secp256r1','X25519 qua key_share'],['key_share','A','B'],['signature_algorithms','ECDSA, RSA-PSS','ECDSA trong CertificateVerify'],['ALPN','h2, http/1.1','h2 trong EncryptedExtensions']])+
    'TLS_AES_128_GCM_SHA256 dùng AES với khóa 128 bit, GCM để mã hóa có xác thực và SHA-256 cho các phép băm và dẫn xuất khóa. Bộ mã TLS 1.3 không ấn định thuật toán chữ ký hoặc nhóm trao đổi khóa.'],
   ['Các bước nào được gộp trên dây?', 'Máy chủ có thể gửi ServerHello tới Finished trong cùng lượt truyền. Bước tính ECDHE và HKDF không sinh gói. Nếu ClientHello thiếu Key Share phù hợp nhưng có nhóm chung, máy chủ có thể gửi HelloRetryRequest. Khi yêu cầu mTLS, máy chủ gửi thêm CertificateRequest và client cũng có thể phải chứng minh danh tính.'],
   ['So với TCP và Wireshark','Bắt tay TCP đồng bộ số thứ tự và trạng thái, TLS bảo vệ luồng dữ liệu. Không có khóa phiên, bộ phân tích thường chỉ thấy ClientHello, ServerHello rồi các bản ghi có kiểu ngoài là Application Data. Khi đã giải mã bản ghi hợp lệ, mã handshake 11, 15, 20 lần lượt là Certificate, CertificateVerify và Finished. <a href="phong-lab.html#web">Xem CDN kết thúc TLS</a>.']],
  quiz:['Thông điệp đầu tiên được bảo vệ sau ServerHello trong bài là gì?',['ClientHello','EncryptedExtensions','HTTP GET'],1,'Hai máy đã đủ thông tin tạo khóa bắt tay trước khi máy chủ gửi EncryptedExtensions.'],refs:[8446,8448,7301]});

 const layers=['Ethernet','IPv4','TCP','TLS','HTTP/2'];
 // Lượt về của S10. Giữ nguyên stream 3 và ánh xạ của A được tạo ở S01.
 function badResponse(){
  const reverse=[
   ['HEADERS','Máy chủ tạo phản hồi','Máy chủ trả lời GET /chao bằng HTTP/2. Khung HEADERS minh họa dài 40 byte, gồm 9 byte đầu khung và 31 byte trường nén. Đây là góc nhìn máy chủ trước mã hóa.',[['Chiều','Máy chủ → Chrome'],['Stream ID',3],[':status','200']]],
   ['TLS Record','Máy chủ bảo vệ bản ghi','TLS thêm một byte loại nội dung, không đệm. Bản mã dài 41 byte, tag 16 byte và header 5 byte. Khóa S-app dành cho dữ liệu máy chủ gửi về Chrome.',[['Khóa gửi','S-app'],['Tổng','5 + 41 + 16 = 62 B']]],
   ['TCP Segment','Trả về cổng ngoài của A','TCP phía máy chủ mang 62 byte dữ liệu TLS. Đầu xa nhìn từ máy chủ là địa chỉ và cổng đã được PAT ở router nhà.',[['Cổng','443 → 62001'],['Tổng','20 + 62 = 82 B']]],
   ['IPv4 Packet','Đưa phản hồi tới router nhà','Gói IPv4 từ máy chủ tới địa chỉ công cộng của router, trước khi dịch ngược. Giả sử IPv4 và TCP không có tùy chọn.',[['Nguồn','203.0.113.8'],['Đích','198.51.100.7'],['Total Length','20 + 82 = 102 B']]],
   ['Ethernet II','Chuyển vào mạng LAN','Router khôi phục đích 192.168.1.20:51514 rồi gửi khung tới MAC máy A. TCP nhận đủ byte và giao bản ghi cho TLS trên máy A.',[['Cổng','443 → 51514'],['Đích','Máy A'],['Gồm FCS','14 + 102 + 4 = 120 B']]],
   ['Lỗi xác thực','Chrome loại bản ghi phản hồi','Giả sử bản ghi đến lớp TLS của Chrome đã bị thay đổi như ở S10. Kiểm tra tag bằng khóa chiều máy chủ gửi thất bại. Chrome đóng kết nối, không giao bản rõ cho HTTP/2. Tab 2 không nhận được nội dung.',[['Chiều','Máy chủ → Chrome'],['Khóa nhận','S-app'],['AEAD','Thất bại'],['HTTP/2','Không giao dữ liệu']]]
  ];
  return reverse.map(([sig,t,b,fields],i)=>s(sig,t,b,fields,['·','·','<','<','<','!'][i],
   band(layers,[4,3,2,1,0,3][i]),i===4?[[0,'Máy A','192.168.1.20'],[1,'Router','192.168.1.1']]:ends));
 }
 function records(m){
  if(m===3)return badResponse();
  const parts=[
   ['HEADERS','HTTP/2 tạo yêu cầu','Bộ mã hóa HTTP/2 tạo một frame HEADERS giả định dài 40 byte, gồm header 9 byte và khối tiêu đề đã nén. Các trường bên phải là cách đọc sau khi giải nén.',['Stream ID',3],[':method','GET'],[':path','/chao']],
   ['TLS Record','Thêm kiểu nội dung và mã hóa','Giả sử một frame nằm gọn trong một bản ghi. TLS thêm một byte kiểu bên trong, không đệm. AES-GCM sinh bản mã dài 41 byte và tag 16 byte. Header ngoài 5 byte được xác thực như dữ liệu bổ sung.',['Type · Version','23 · 0x0303'],['Length',57],['Tổng','5 + 41 + 16 = 62 B']],
   ['TCP Segment','TCP đếm cả bản ghi','Giả sử segment này chỉ chứa đúng một bản ghi TLS, TCP header 20 byte. Chỉ 62 byte payload làm tăng SEQ. Cổng vẫn lộ để router dịch được.',['Cổng','51514 → 443'],['SEQ → tiếp','8001 → 8063'],['Tổng','20 + 62 = 82 B']],
   ['IPv4 Packet','Thêm địa chỉ định tuyến','A chọn tuyến tới máy chủ qua gateway. Trước NAT, IP nguồn là địa chỉ trong LAN. Ví dụ IPv4 không có Options, Protocol 6 chỉ TCP.',['Nguồn','192.168.1.20'],['Đích','203.0.113.8'],['Total Length','20 + 82 = 102 B']],
   ['Ethernet II','Giao cho router','MAC đích thuộc router LAN. Header 14 byte và FCS 4 byte, không VLAN. Wireshark thường không thấy FCS nên có thể chỉ báo 116 byte.',['EtherType','0x0800'],['Đích','02:00:00:00:01:01'],['Tổng','14 + 102 + 4 = 120 B']],
   ['TLS mở bản ghi','Máy chủ kiểm tra trước khi đọc','Qua từng router, khung liên kết thay đổi. TCP phía nhận ghép đủ byte. TLS kiểm tra AEAD với nonce tương ứng, khôi phục loại nội dung rồi chuyển frame cho HTTP/2.',['Khóa','C-app'],['Tag','Hợp lệ'],['Giao cho','HTTP/2 · Stream 3']]
  ];
  if(m===2)return [1460,2920,4000].map((n,j)=>s('TCP '+(j+1),'Nhận '+n+' trong 4.000 byte',
    j<2?'Một bản ghi TLS lớn 4.000 byte tính cả header được chia trong ví dụ MSS 1.460. Chưa đủ bản ghi để xác thực và giao bản rõ cho ứng dụng.':'Bây giờ TLS có đủ bản ghi để kiểm tra tag. TCP chỉ biết luồng byte. Một segment cũng có thể mang nhiều bản ghi nhỏ.',
    [['TCP Len',j===2?1080:1460],['Còn thiếu',4000-n],['TLS',j===2?'Đủ để kiểm tra':'Chờ thêm']],'>',band(['1.460 B','1.460 B','1.080 B'],j)));
  return parts.map(([sig,t,b,...fields],i)=>{
   const extra=band(layers,[4,3,2,1,0,3][i]);
   if(i===5&&m===1)return s('Lỗi xác thực','Máy chủ loại bản ghi yêu cầu','Giả định TCP đã giao một bản ghi yêu cầu bị thay đổi cho TLS phía máy chủ. Tag không hợp lệ nên TLS không chuyển bất kỳ nội dung nào của bản ghi cho HTTP và hủy kết nối.',[['AEAD','Thất bại'],['HTTP/2','Không giao dữ liệu']],'!',extra);
   return s(sig,t,b,fields,i===4?'>':'·',extra);
  });
 }
 add({id:'record',name:'Bản ghi TLS',title:'40 byte HTTP/2 thành bao nhiêu byte trên dây?',ends,
  lead:'Cộng kích thước từng lớp rồi thử thay đổi một bản ghi. Dưới mô phỏng, bạn có thể mã hóa và kiểm tra một chuỗi mẫu bằng AES-GCM.',cases:['Đóng gói','Yêu cầu lỗi','Chia 4.000 byte','Phản hồi lỗi'],build:records,
  notes:[['Vì sao thấy 0x0303 dù dùng TLS 1.3?', 'Header ngoài của bản ghi đã bảo vệ gồm Content Type 1 byte, legacy_record_version 2 byte và Length 2 byte. 0x0303 là giá trị tương thích. Phiên bản thực tế lấy từ supported_versions trong ServerHello.'],
   ['Khóa, nonce và tag','AEAD bảo vệ tính bí mật và toàn vẹn. TLS 1.3 tạo nonce từng bản ghi từ IV và số thứ tự bản ghi theo chiều, tách biệt với SEQ của TCP. Không dùng lại cùng nonce với cùng khóa. Tag giúp kiểm tra cả bản mã và dữ liệu bổ sung như header.']],
  quiz:['Gửi 62 byte dữ liệu từ TCP SEQ 8001, không SYN hay FIN. SEQ tiếp theo?',['8041','8063','8083'],1,'TCP đếm cả bản ghi TLS 62 byte, không cộng TCP header.'],refs:[8446,9113,9293]});
 function resume(m){
  const steps=[s('NewSessionTicket','Giữ thông tin cho lần sau','Sau bắt tay thành công, server có thể cấp vé. Chrome lưu vé cùng thông tin bí mật dẫn xuất để khôi phục phiên nếu chính sách cho phép. Vé không phải cookie đăng nhập.',[['Kết nối cũ','Đã được bảo vệ'],['Lưu','Vé và thông tin PSK']],'<')];
  if(m===3)return [s('Dùng lại h2','Không mở TCP mới','Khi trình duyệt có sẵn kết nối phù hợp, nó có thể gửi yêu cầu trên stream mới mà không bắt tay TCP hay TLS lần nữa. Đây là tái sử dụng kết nối, khác với khôi phục phiên.',[['Bắt tay mới','0 RTT'],['Stream mới',5]],'>'),
   s('200 OK','Nhận byte phản hồi đầu','Giả sử không có cache, mất gói hoặc thời gian xử lý đáng kể. Mất khoảng một lượt đi về cho yêu cầu và phản hồi.',[['RTT','50 ms'],['Tổng','≈ 50 ms']],'<')];
  steps.push(s('TCP mới','Mở kết nối mới','Ví dụ dùng HTTPS qua TCP với RTT 50 ms. Bắt đầu tính thời gian ở SYN của lần kết nối mới. DNS đã có kết quả.',[['Chi phí TCP','1 RTT'],['Đã qua','50 ms']],'='));
  steps.push(s('ClientHello + PSK','Đề nghị dùng vé','Chrome gửi định danh PSK và binder chứng minh có bí mật tương ứng, không gửi khóa bí mật. Ví dụ tiếp tục dùng Key Share mới cho PSK kết hợp ECDHE.'+(m===1?' Client gửi sớm một lượt đọc tài nguyên tĩnh được phép trước khi nhận phản hồi. Dữ liệu sớm có nguy cơ bị phát lại.':''),[['Vé','Đã gửi'],['Early Data',m===1?'GET /logo.svg':'Không']],'>'));
  steps.push(s('ServerHello',m===2?'Từ chối vé, bắt tay đầy đủ':'Máy chủ chọn PSK',m===2?'Vé đã hết hiệu lực. Server vẫn có thể dùng ClientHello để bắt tay đầy đủ, có Certificate và CertificateVerify.':'Server chọn PSK, gửi EncryptedExtensions và Finished, bỏ qua Certificate cùng CertificateVerify trong lượt này.'+(m===1?' Ở đây giả sử server chấp nhận early data. Nếu không, ứng dụng quyết định có gửi lại sau bắt tay.':''),[['Đã qua','100 ms'],['Chứng chỉ',m===2?'Có':'Bỏ qua']],'<'));
  steps.push(s('Finished','Hoàn tất lần kết nối mới',m===1?'Chrome gửi Finished. Trong kịch bản lý tưởng, server xử lý dữ liệu sớm và gửi phản hồi cùng lượt bắt tay, tiết kiệm khoảng một RTT. Không dùng 0-RTT cho hành động như đặt hàng hay chuyển tiền.':'Chrome gửi Finished và yêu cầu HTTP. TLS 1.3 khôi phục thông thường bớt chữ ký và dữ liệu chứng chỉ nhưng vẫn thường mất 1 RTT TLS như bắt tay đầy đủ.',[['RTT','50 ms'],['Đến byte phản hồi đầu',m===1?'≈ 100 ms':'≈ 150 ms']],'=',band(['TCP','TLS','HTTP'],2)));
  return steps;
 }
 add({id:'phien',name:'Khôi phục phiên',title:'Quay lại website có phải bắt tay lại?',ends,label:'RTT mẫu · 50 ms',lead:'So sánh một vé hợp lệ, dữ liệu sớm, vé hết hạn và một kết nối còn mở. Bỏ qua DNS, thời gian xử lý và truyền tải lớn.',
  cases:['Khôi phục','0-RTT','Vé hết hạn','Dùng lại h2'],build:resume,
  notes:[['0-RTT có nghĩa là tức thì?', '0-RTT chỉ việc gửi dữ liệu ứng dụng mà chưa cần chờ phản hồi TLS mới. Kết nối TCP mới vẫn cần thời gian. Dữ liệu sớm có giới hạn an toàn riêng và có thể bị từ chối. QUIC tích hợp TLS trong quá trình thiết lập kết nối và không bắt tay TCP.'],
   ['So sánh khi RTT thay đổi','Với bắt tay đầy đủ TLS 1.3 qua TCP mới và không yêu cầu gửi lại Key Share, ví dụ tốn khoảng 1 RTT TCP + 1 RTT TLS + 1 RTT cho yêu cầu và byte phản hồi đầu tiên. Khi dùng lại h2 chỉ còn lượt HTTP.']],
  quiz:['Còn một kết nối h2 phù hợp đang mở. Cần thêm bao nhiêu lượt bắt tay?',['0','1','2'],0,'Có thể gửi yêu cầu trên stream mới của chính kết nối đó.'],refs:[8446,8470,9001]});
})();
