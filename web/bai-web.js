// Các bài 6–8 dùng cùng ví dụ với dịch vụ cục bộ trong may_chu.py.
const webFiles=[
 ['/', 'HTML','text/html','Trình duyệt nhận bản mô tả trang','Tài liệu có chữ “Cà phê sữa”, chỗ đợi giá và các đường dẫn. Trình duyệt đọc thẻ HTML để tạo cây phần tử trong bộ nhớ gọi là DOM. Nhìn vào ba đường dẫn, bạn có đoán được các yêu cầu tiếp theo không?',
  `<link rel="stylesheet" href="/quan.css">
<script src="/quan.js" defer></script>
<h1>Cà phê sữa</h1>
<p id="gia">Đang lấy giá…</p>
<img src="/ly.svg" alt="Ly cà phê sữa">`],
 ['/quan.css','CSS','text/css','CSS quy định trang trông thế nào','Thẻ <link> chỉ tới tệp CSS. Trình duyệt đọc các quy tắc, tính kiểu cho từng phần tử, sắp xếp vị trí và kích thước rồi vẽ ra màn hình. Hãy chú ý nền, phông chữ và vị trí tên món.',
  `.may-cover {
  display: flex;
  background: #f8e6c6;
  border-radius: 18px;
}
.may-cover p { color: #1a6759; }`],
 ['/ly.svg','Ảnh','image/svg+xml','Ảnh cũng có phản hồi riêng','Thẻ <img> khiến trình duyệt tìm ảnh ở địa chỉ trong src. Đây là ảnh vector nên bạn có thể đọc mã mô tả hình. Ảnh JPEG hay PNG thường được truyền dưới dạng byte nhị phân.',
  `<svg viewBox="0 0 220 172">
  <ellipse cx="106" cy="128" rx="89" ry="24" />
  <!-- Các nét vẽ chiếc ly -->
</svg>`],
 ['/quan.js','JavaScript','text/javascript','JavaScript yêu cầu dữ liệu mới','Thẻ <script defer> cho phép tải mã trong lúc trình duyệt đọc HTML rồi chạy sau khi phân tích HTML. Dòng fetch khởi tạo một yêu cầu HTTP mới. Trong ví dụ này giá chưa có trong HTML, JS đang đợi API trả lời.',
  `async function layGia() {
  const r = await fetch("/api/mon");
  const mon = await r.json();
  document.getElementById("gia").textContent =
    mon.gia.toLocaleString("vi-VN") + " đ";
}
layGia();`],
 ['/api/mon','JSON','application/json','Giá xuất hiện mà không tải lại trang','API là cách các chương trình trao đổi theo quy ước. Ở đây máy chủ gửi một đối tượng JSON. JavaScript đọc trường gia và sửa phần tử có id là gia trong DOM. Trình duyệt cập nhật phần nhìn thấy. Tệp HTML ban đầu vẫn giữ nguyên.',
  `{"ten":"Cà phê sữa","gia":35000}`]
];
const webFaults=[
 ['Đủ tệp','Trang có tên món, cách trình bày, ảnh và giá.'],
 ['Thiếu CSS','Tên, giá và ảnh vẫn có. Trình duyệt dùng kiểu mặc định vì không nhận được CSS.'],
 ['Thiếu ảnh','Tên và giá vẫn còn. Trình duyệt có thể hiện nội dung alt thay cho ảnh.'],
 ['Thiếu JS','Không có mã gọi fetch nên yêu cầu /api/mon không được tạo. Giá vẫn là chữ chờ trong HTML.'],
 ['API lỗi','JavaScript đã chạy, nhưng API không có nút phục vụ. Ví dụ này xử lý lỗi bằng dòng “Chưa lấy được giá”.']
];
function liveInstructions(){
 return `<section class="panel pad stack"><div class="flex between"><h2>Mở quán thật trên máy</h2><span class="tag">Windows · Python 3.10+</span></div>
 <div>${NoiBai.download}<p>Nhấp đúp <code>chay-web.cmd</code> trong thư mục bài học. Một cửa sổ lệnh in địa chỉ <code>http://127.0.0.1:…/</code> và mở trình duyệt. Giữ cửa sổ lệnh trong lúc thử. Nếu muốn dùng Terminal, chạy <code>python -X utf8 may_chu.py --mo</code>.</p>
 <ol><li>Nhấn <b>F12 → Network → Ctrl + R</b>. Bấm dòng tài liệu, xem <b>Response</b>. Tìm ba đường dẫn <code>/quan.css</code>, <code>/quan.js</code> và <code>/ly.svg</code>.</li>
 <li>Chọn <b>Fetch/XHR</b> rồi bấm dòng <code>mon</code>. Tìm giá 35000. So sánh chữ “Đang lấy giá…” trong HTML ban đầu với giá trong thẻ <b>Elements</b>.</li>
 <li>Chọn <b>POST Tạo đơn</b>. Trong dòng <code>don</code>, xem <b>Payload</b> (đã gửi), <b>Response</b> (nhận lại) và <b>Headers → X-Node</b> (nút đã xử lý). Thử GET hai lần.</li></ol>
 <p class="muted">Đây là quán giả lập với kết nối HTTP thật, chỉ trên máy bạn. Dữ liệu thử nằm trong bộ nhớ. Nhấn Ctrl + C trong cửa sổ lệnh để dừng, hoặc để máy chủ tự đóng sau 20 phút không có yêu cầu. Không cần cài thêm gói Python.</p></div></section>`;
}
function website(){
 return heading('Vì sao mở web chỉ thấy HTML?','Bạn đang xem phản hồi cho một yêu cầu. Trình duyệt còn gửi các yêu cầu khác dựa vào HTML và mã JavaScript. Hãy lắp trang quán cà phê từ từng phản hồi.')+`
 <div class="stack"><section class="panel pad stack">
 <div class="flex between"><h2>Một trang, nhiều yêu cầu</h2><span class="tag">Mô phỏng · Chưa có cache</span></div>
 <div class="build-grid">
 <div class="netlist" id="netlist">${webFiles.map(([path,kind],i)=>`<button type="button" onclick="buildWeb(${i})"><span>GET ${path}</span><em>${kind}</em><b></b></button>`).join('')}</div>
 <div class="browser-demo"><div class="browser-title"><i></i><i></i><i></i><span>may.test /</span></div><div id="webView"></div></div>
 </div>
 <div class="flex between"><button id="webBack" onclick="buildWeb(webStep-1)">← Lùi</button><span class="micro" id="numReq"></span><button class="primary" id="webNext" onclick="buildWeb((webStep+1)%5)">Tải tiếp →</button></div>
 <div id="webExplain" aria-live="polite"></div>
 <div class="record"><div><h3>Request</h3><pre id="webAsk"></pre></div><div><h3>Response rút gọn</h3><pre id="webReply"></pre></div></div>
 <small>Thứ tự trên được tách ra để dễ xem. Trình duyệt thật có thể tải nhiều tệp song song hoặc chờ CSS trước khi vẽ lần đầu. Mỗi dòng là một giao dịch HTTP, có thể trải qua nhiều gói. Nhiều yêu cầu cũng có thể dùng chung kết nối.</small>
 </section>
 <section class="panel pad stack">
 <h2>Thử làm hỏng một phần của trang</h2>
 <p>Dự đoán trước khi chọn. Nếu không tải được JavaScript, yêu cầu lấy giá có xuất hiện không?</p>
 <div id="faultKeys">${keys(webFaults.map(a=>a[0]),0,'breakWeb')}</div>
 <div class="split"><div class="browser-demo"><div class="browser-title">Kết quả sau khi tải</div><div id="faultView"></div></div>
 <div id="faultInfo" aria-live="polite"></div></div></section>
 <section class="panel pad stack">
 <h2>Khi nào đúng là chỉ có một HTML?</h2>
 <div class="notice">HTML có thể chứa trực tiếp <code>&lt;style&gt;</code>, <code>&lt;script&gt;</code> và cả hình SVG. Nếu không cần thêm tài nguyên hoặc dữ liệu bên ngoài, một phản hồi có thể đã đủ.</div>
 <details open><summary>HTML ban đầu, DOM và hình bạn nhìn thấy</summary><p><b>Network → Response</b> của tài liệu cho biết nội dung máy chủ gửi. <b>Elements</b> hiển thị DOM hiện tại, gồm cả phần JavaScript đã sửa. Ảnh trên màn hình là kết quả trình duyệt dựng từ nội dung, kiểu, phông chữ, hình ảnh và trạng thái hiện tại.</p><p>Trong thí nghiệm quán, giá chỉ có trong JSON. Hãy thử tìm số 35000 trong phản hồi của tài liệu rồi tìm lại trong phản hồi của API.</p></details>
 <details><summary>Tệp nằm đâu? Vì sao không thấy mã Python hay PHP?</summary><p>Máy chủ có thể đọc một tệp HTML tĩnh, hoặc chạy Python, PHP hay Node.js để tạo phản hồi. Mã xử lý và truy vấn cơ sở dữ liệu thường ở phía máy chủ. Trình duyệt nhận kết quả mà máy chủ chọn gửi. Mã JS dành cho trình duyệt có thể được gộp và rút gọn thành tệp như <code>app.8ac2.js</code>.</p><p>Ví dụ nếu thư mục trên máy có index.html, quan.css và quan.js, việc mở URL <code>/</code> chỉ yêu cầu tài nguyên tại đường dẫn đó. Muốn lấy CSS riêng, trình duyệt phải biết URL của nó.</p></details>
 <details><summary>SSR, CSR, SSG và SPA khác nhau ra sao?</summary>
 <p><b>SSR</b> là dựng HTML trên máy chủ khi nhận yêu cầu. Máy chủ có thể đã chèn giá vào HTML trước khi gửi. <b>SSG</b> là tạo HTML sẵn từ lúc xây dựng trang, phù hợp nội dung ít đổi.</p>
 <p><b>CSR</b> là để trình duyệt dựng nội dung nhờ JavaScript. Phần giá quán Mây là ví dụ. <b>Hydration</b> là JavaScript tiếp quản HTML đã dựng sẵn để thêm tương tác.</p>
 <p><b>SPA</b> là ứng dụng có thể đổi màn hình bằng JavaScript mà không phải tải tài liệu mới ở mỗi lần chuyển. Chính bài học này đổi mục bằng phần sau dấu #. Trang có thể vừa dùng SSR ở lượt đầu vừa có các lượt chuyển tiếp kiểu SPA.</p></details>
 <details><summary>Vì sao Network đôi khi chỉ còn một dòng?</summary>
 <p>Mở Network trước khi tải, chọn <b>All</b>, bỏ chữ trong ô lọc, bật <b>Disable cache</b> trong lúc DevTools đang mở rồi tải lại. Cột <b>Initiator</b> cho biết thứ gì khởi tạo yêu cầu. Nếu chỉ lọc Doc, bạn sẽ bỏ qua CSS, JS, Img và Fetch/XHR.</p>
 <p>Tệp có thể đã ở bộ nhớ đệm của trình duyệt, do service worker cung cấp hoặc được nhúng sẵn. Nếu máy chủ trả 304, trình duyệt dùng lại bản đã lưu. Một số tài nguyên chỉ được yêu cầu sau khi cuộn hoặc bấm nút. Khi mở bài học bằng <code>file://</code>, trình duyệt đọc tệp trên đĩa. Hãy dùng thí nghiệm bên dưới để quan sát HTTP thật.</p></details>
 </section>${liveInstructions()}</div>`;
}
let webStep=0;
function cup(step,fault=0){
 const styled=step>=1&&fault!==1;
 const picture=step>=2&&fault!==2;
 const cost=step<4||fault===3?'Đang lấy giá…':fault===4?'Chưa lấy được giá':'35.000 đ';
 return `<div class="${styled?'may-cover':'without-css'}">
 <div><small>Thực đơn hôm nay</small><h3>Cà phê sữa</h3><p>${cost}</p></div>
 ${picture?'<img src="web/ly.svg" alt="Ly cà phê sữa">':'<span class="image-space">Ly cà phê sữa</span>'}</div>`;
}
function buildWeb(i){
 webStep=i;
 const [path,kind,mime,title,explain,snippet]=webFiles[i];
 markPressed('netlist',i);
 $('netlist').querySelectorAll('b').forEach((el,k)=>el.textContent=k<=i?'200':'—');
 $('webView').innerHTML=cup(i);
 $('webBack').disabled=i===0;
 $('webNext').textContent=i===4?'↻ Xem lại':'Tải tiếp →';
 $('numReq').textContent=(i+1)+' / 5 · '+kind;
 $('webExplain').innerHTML=`<h3>${title}</h3><p>${safe(explain)}</p>`;
 $('webAsk').textContent='GET '+path+' HTTP/1.1\nHost: may.test';
 $('webReply').textContent='HTTP/1.1 200 OK\nContent-Type: '+mime+'\n\n'+snippet;
}
function breakWeb(i){
 markPressed('faultKeys',i);
 $('faultView').innerHTML=cup(4,i);
 const results=webFiles.map(([path],n)=>[path,n===4&&i===3?'Không gửi':n===i&&i!==0?(i===4?'503':'404'):'200']);
 $('faultInfo').innerHTML=grid(results)+'<p>'+webFaults[i][1]+'</p>';
}

const codeGroups=[
 ['1xx','Thông báo tạm thời','100 Continue','Máy chủ cho phép tiếp tục gửi phần thân. Vẫn cần chờ phản hồi cuối. Người dùng thường không thấy nhóm này.'],
 ['2xx','Thành công','200 OK · 201 Created · 204 No Content','GET thành công thường trả 200 cùng dữ liệu. POST tạo đơn có thể trả 201 và Location. Xóa thành công có thể trả 204 với phần thân trống.'],
 ['3xx','Chuyển hướng hoặc dùng bản đã lưu','301 · 302 · 304 · 307 · 308','301 và 308 thường chỉ chuyển vĩnh viễn, 302 và 307 chuyển tạm. 307 và 308 giữ nguyên phương thức khi đi theo chuyển hướng. 304 báo bản lưu vẫn dùng được sau một yêu cầu có điều kiện, không gửi lại nội dung.'],
 ['4xx','Yêu cầu cần xem lại','400 · 401 · 403 · 404 · 405 · 429','400 thường do yêu cầu không hợp lệ. 401 yêu cầu thông tin xác thực hợp lệ. 403 là từ chối thực hiện. 404 là không tìm thấy hoặc không công bố tài nguyên. 405 là sai phương thức tại URL đó. 429 là gửi quá nhiều yêu cầu.'],
 ['5xx','Phía dịch vụ gặp sự cố','500 · 502 · 503 · 504','500 là lỗi nội bộ. 502 là gateway nhận phản hồi không hợp lệ từ phía sau. 503 là dịch vụ tạm không sẵn sàng. 504 là gateway chờ phía sau quá lâu. Thử cho cả cụm nghỉ ở bài sau để nhận 503.']
];
function httpLesson(){
 return heading('Một lời hỏi, một lời đáp','Request là thông điệp máy khách gửi. Response là thông điệp trả về. Cùng URL của một đơn, GET đọc thông tin còn DELETE yêu cầu xóa. Thử đổi động từ và quan sát kết quả.')+`
 <div class="stack">
 <div class="panel pad" id="offlineHttp"></div>
 <section class="panel pad stack">
 <h2>Cách đọc từng dòng HTTP</h2>
 <div class="record"><div><h3>Yêu cầu đọc thực đơn</h3><pre>GET /api/mon?lang=vi HTTP/1.1
Host: may.test
Accept: application/json</pre></div><div><h3>Phản hồi của API</h3><pre>HTTP/1.1 200 OK
Content-Type: application/json

{"ten":"Cà phê sữa","gia":35000}</pre></div></div>
 <div><p><b>Dòng đầu.</b> Trong HTTP/1.1, request ghi phương thức, đích và phiên bản. Response bắt đầu với phiên bản và mã trạng thái. HTTP/2 và HTTP/3 biểu diễn các thông tin này dưới dạng khung nhị phân.</p>
 <p><b>Địa chỉ.</b> Trong <code>https://may.test/api/mon?lang=vi#gia</code>, giao thức là HTTPS, tên máy là may.test, đường dẫn là /api/mon, tham số truy vấn là lang=vi. Phần #gia được trình duyệt xử lý và không gửi trong yêu cầu HTTP.</p>
 <p><b>Header.</b> Host chỉ website cần truy cập. Accept cho biết kiểu máy khách mong nhận. Content-Type mô tả định dạng của nội dung thực gửi. Content-Length, khi có và dùng cho nội dung, tính theo byte. Cookie có thể giúp máy chủ nhận biết phiên qua nhiều yêu cầu.</p>
 <p><b>Body.</b> Dòng trống kết thúc phần header. Phía sau có thể là JSON, HTML, văn bản, ảnh hay dữ liệu khác. GET thông thường không gửi body. Bấm POST ở trên để thấy body ở cả hai chiều. Thử HEAD và 204 để xem phản hồi không có body.</p></div>
 <div class="notice">Một endpoint là điểm gọi của API, thường mô tả bằng phương thức và đường dẫn. Một yêu cầu HTTP có thể được chia qua nhiều gói IP. Mã 404 vẫn là phản hồi HTTP. Nếu DNS lỗi hoặc TCP không kết nối được, trình duyệt có thể chưa nhận bất kỳ mã HTTP nào.</div>
 </section>
 <section class="panel pad stack"><h2>Hàng trăm trong mã trạng thái nói gì?</h2>
 <div id="groupKeys">${keys(codeGroups.map(a=>a[0]),1,'group')}</div>
 <div id="groupInfo" aria-live="polite"></div></section>
 <details open><summary>Chọn GET, POST, PUT hay PATCH?</summary>
 <p><b>GET</b> đọc một tài nguyên. <b>POST</b> giao dữ liệu để máy chủ xử lý theo quy ước, ví dụ tạo đơn. <b>PUT</b> gửi trạng thái đầy đủ để thay hoặc tạo tại một địa chỉ cụ thể nếu API cho phép. <b>PATCH</b> gửi thay đổi từng phần. <b>DELETE</b> yêu cầu xóa tài nguyên.</p>
 <p>Gửi lặp PUT hoặc DELETE giống hệt nhau có cùng tác động mong muốn như gửi một lần, dù mã phản hồi có thể khác. Tính chất này gọi là <i>idempotent</i>. Thử DELETE hai lần để thấy 204 rồi 404. POST và PATCH không có bảo đảm chung này. PATCH đặt số ly thành 2 khác với thao tác tăng thêm 2 ly.</p>
 <p><b>HEAD</b> xem phần đầu như GET nhưng không nhận nội dung. <b>OPTIONS</b> hỏi các lựa chọn giao tiếp. Trình duyệt đôi khi dùng OPTIONS để kiểm tra trước một yêu cầu khác nguồn (CORS). <b>CONNECT</b> đề nghị proxy mở đường hầm. <b>TRACE</b> dùng cho chẩn đoán, ít gặp trong ứng dụng web.</p></details>
 <details><summary>Doc, Fetch/XHR, JSON, form và WebSocket có phải phương thức?</summary>
 <p>Trong Network, <b>Doc, CSS, JS, Img</b> phân loại tài nguyên. <b>Fetch/XHR</b> là yêu cầu do mã JavaScript khởi tạo qua các API tương ứng. Một lệnh fetch có thể dùng GET, POST hoặc phương thức khác.</p>
 <p><b>JSON</b> là định dạng dữ liệu. Biểu mẫu HTML thường gửi <code>application/x-www-form-urlencoded</code> hoặc <code>multipart/form-data</code> khi tải tệp. Phản hồi có thể là <code>text/html</code>, <code>application/json</code>, <code>image/png</code> hoặc <code>application/pdf</code>. Phương thức và kiểu nội dung trả lời hai câu hỏi khác nhau.</p>
 <p>Với cập nhật liên tục, trình duyệt có thể hỏi lại theo chu kỳ (polling), nhận luồng sự kiện một chiều (SSE) hoặc dùng WebSocket để hai phía gửi thông điệp qua một kết nối lâu dài.</p></details>
 <div class="tip">Để thử đúng các thao tác này qua HTTP thật, mở <code>chay-web.cmd</code>. ${link('web','Xem hướng dẫn ở cuối bài 06')}.</div>
 </div>`;
}
function group(i){
 markPressed('groupKeys',i);
 const [,name,examples,text]=codeGroups[i];
 $('groupInfo').innerHTML=`<h3>${name}</h3><pre>${examples}</pre><p>${text}</p>`;
}

const roles=[
 ['DNS','Tên miền này ứng với địa chỉ nào?','Máy chủ DNS trả lời bản ghi tên miền. Khi tra may.test trong mô phỏng, máy khách có thể nhận IP của điểm vào dùng chung. DNS không nhất thiết tham gia mỗi lượt HTTP vì kết quả có thể được lưu.','Tra cứu tên → địa chỉ IP'],
 ['CDN','Có sẵn bản gần người xem không?','CDN là mạng máy chủ ở nhiều nơi. Một nút gần người dùng có thể trả ảnh ly.svg đã lưu nếu còn dùng được. Nếu thiếu bản phù hợp, nó lấy từ máy gốc theo chính sách cache.','Trình duyệt → CDN → máy gốc khi cần'],
 ['Web server','Ai trả tệp giao diện?','Web server như Nginx, Apache hoặc chương trình Python trong bài có thể phục vụ HTML, CSS, JS và ảnh. Nó cũng có thể chuyển đường dẫn /api/ đến một dịch vụ khác.','GET /quan.css → text/css'],
 ['Bộ chia tải','Nút ứng dụng nào sẽ nhận việc?','Một reverse proxy có thể nhận kết nối phía trước, kết thúc TLS và chọn một máy phía sau. Chia lần lượt gọi là round robin. Cách khác là chọn máy có ít kết nối đang hoạt động hoặc phân theo trọng số.','POST /api/don → API B'],
 ['Ứng dụng','Đặt 0 ly có hợp lệ không?','Máy chủ ứng dụng chạy logic của quán như kiểm tra số ly, tính giá và lưu đơn. API là giao diện mà ứng dụng cung cấp cho chương trình khác. Web server và ứng dụng có thể ở chung một tiến trình hoặc tách riêng.','JSON đầu vào → kiểm tra → JSON kết quả'],
 ['Cơ sở dữ liệu','Đơn vừa tạo nằm ở đâu?','Máy chủ dữ liệu như PostgreSQL lưu các bản ghi và xử lý truy vấn, giao dịch. Nút B có thể tra đơn do A tạo khi chúng dùng kho nhất quán chung. Thí nghiệm nhỏ chỉ dùng bộ nhớ dùng chung trong Python.','Đơn 12 → 2 ly · ít đá'],
 ['Cache','Đọc giá món nhanh hơn bằng cách nào?','Cache như Redis có thể giữ một bản giá ngắn hạn để giảm lượt đọc cơ sở dữ liệu. Nếu quán đổi giá mà chưa cập nhật cache, người xem có thể thấy giá cũ.','Có bản phù hợp → trả nhanh · thiếu → đọc nguồn'],
 ['Hàng đợi','Ai gửi hóa đơn khi khách đã rời trang?','Dịch vụ hàng đợi giữ việc cần làm. Tiến trình worker nhận việc và gửi thư, xử lý ảnh hoặc xuất hóa đơn sau. Khi thử lại, ứng dụng cần tránh gửi trùng.','Đơn được ghi → hàng đợi → worker → máy chủ thư'],
 ['Tệp và thư','Dữ liệu khác có dùng cùng loại server?','Máy chủ tệp chia sẻ tệp. Kho đối tượng chứa ảnh, video và bản sao lưu theo khóa. Máy chủ thư trao đổi email qua SMTP. Các dịch vụ này có thể phục vụ nhiều ứng dụng.','Ảnh → kho đối tượng · email → SMTP']
];
function servers(){
 return heading('Một website có bao nhiêu máy chủ?','Server có thể là chương trình nhận yêu cầu hoặc chiếc máy chạy chương trình đó. Một máy chạy được nhiều dịch vụ. Một dịch vụ cũng có thể có nhiều bản chạy trên nhiều máy.')+`<div class="stack">
 <section class="panel pad" id="offlineCluster"></section>
 <div class="notice"><b>Thử gây gián đoạn.</b> Cho B nghỉ và gửi GET vài lần. Hai nút còn lại vẫn có thể xử lý. Khi cả ba nghỉ, bộ chia tải trả 503. Bật lại một nút rồi đọc đơn vừa tạo. Đơn còn đó vì dữ liệu nằm ở kho chung.</div>
 <section class="panel pad stack"><h2>Máy nào làm việc gì?</h2>
 <p>Các tên dưới đây chỉ vai trò. Một hệ thống nhỏ có thể gộp nhiều vai trò vào một máy. Bạn có thể bấm từng vai trò để biết nó tham gia lúc nào.</p>
 <div id="roleKeys">${keys(roles.map(a=>a[0]),2,'role')}</div><div id="roleText" aria-live="polite"></div></section>
 <section class="panel pad stack"><h2>Từ một máy đến hệ thống phân tán</h2>
 <div class="chain"><span>Trình duyệt</span><b>→</b><span class="major">Máy duy nhất</span><span>Web + API + dữ liệu</span></div>
 <p><b>Một máy.</b> Cài thêm RAM hoặc đổi CPU mạnh hơn là mở rộng theo chiều dọc. Triển khai đơn giản, nhưng nếu máy duy nhất hỏng thì dịch vụ trên máy đó cũng dừng.</p>
 <div class="chain"><span>Chia tải</span><b>→</b><span class="major">A hoặc B hoặc C</span><b>→</b><span>Kho chung</span></div>
 <p><b>Cụm máy chủ (cluster).</b> Nhiều nút phối hợp cung cấp dịch vụ. Thêm bản chạy của ứng dụng là mở rộng theo chiều ngang. Trong hình, mỗi yêu cầu bình thường chỉ tới một nút. Khi chạy thật trên nhiều máy, bộ chia tải thường kiểm tra sức khỏe để loại nút lỗi và cho nút đã hồi phục trở lại.</p>
 <div class="chain"><span>Đặt món</span><b>→</b><span class="major">Đơn hàng</span><b>↔</b><span>Kho nguyên liệu</span><span>Thanh toán</span></div>
 <p><b>Hệ thống phân tán.</b> Nhiều thành phần tính toán độc lập phối hợp qua mạng để hoàn thành công việc. Một yêu cầu đặt món có thể cần nhiều dịch vụ khác nhau. Mỗi dịch vụ lại có thể có cụm riêng. Một cụm nhiều máy là một ví dụ của hệ phân tán. Không phải hệ phân tán nào cũng chia thành microservice.</p>
 <p class="tip">Nếu bộ chia tải hoặc kho dữ liệu chung chỉ có một bản, đó vẫn có thể là điểm lỗi duy nhất. Thêm các máy API không tự làm dữ liệu bền hơn hay bảo đảm hệ thống luôn hoạt động.</p></section>
 <section class="panel pad stack">
 <div class="flex between"><h2>Hai nơi có thể thấy hai giá trị khác nhau?</h2><span class="tag">Mô phỏng riêng · Sao chép</span></div>
 <p>Lần này quán có hai bản dữ liệu ở hai nơi. Đơn 12 đang có 1 ly. Thử thêm 1 ly ở bản chính rồi đọc từ bản sao trước và sau khi cho đồng bộ.</p>
 <div class="replica-pair">
   <div><span>Bản chính · Hà Nội</span><strong id="primaryCups"></strong><button onclick="replicate('write')" type="button">Thêm 1 ly</button></div>
   <div class="replica-mid"><span id="repLag"></span><button onclick="replicate('sync')" type="button">Đồng bộ →</button></div>
   <div><span>Bản sao · Đà Nẵng</span><strong id="secondaryCups"></strong><button onclick="replicate('read')" type="button">Đọc bản sao</button></div>
 </div>
 <div class="notice" id="repInfo" aria-live="polite"></div>
 <div class="flex between"><small>Thời gian được dừng để bạn điều khiển lúc bản sao nhận dữ liệu.</small><button onclick="replicate('reset')">Thử lại</button></div>
 </section>
 <details open><summary>Vì sao vừa đặt xong có lúc chưa thấy đơn?</summary>
 <p>Ví dụ, bản sao chưa nhận được thao tác tạo đơn 12. Nút đọc từ đó có thể báo chưa thấy đơn, trong khi bản chính đã ghi xong. Đây là hệ quả có thể gặp khi sao chép bất đồng bộ. Một cách xử lý là đọc từ bản chính sau khi ghi, hoặc đợi bản sao nhận đủ phiên bản cần thiết.</p>
 <p><b>Sao chép (replication)</b> lưu nhiều bản dữ liệu. <b>Phân mảnh (sharding)</b> chia dữ liệu thành nhiều phần, ví dụ chia theo vùng giao hàng. <b>Chia tải</b> chọn nơi xử lý yêu cầu. Đây là ba công việc khác nhau.</p></details>
 <details><summary>Nếu đơn đã tạo nhưng mạng đứt trước khi trả lời?</summary>
 <p>Máy khách chưa biết thao tác có thành công hay không. Gửi lại POST có thể tạo hai đơn. Một thiết kế phổ biến là dùng một mã duy nhất cho cùng ý định đặt hàng và lưu kết quả theo mã đó ở máy chủ. Hãy bấm POST hai lần trong mô phỏng để thấy hai id khác nhau khi chưa có cơ chế này.</p></details>
 <details><summary>Máy vật lý, máy ảo, container và serverless</summary>
 <p><b>Máy vật lý</b> là phần cứng như trong ${link('do','ảnh tủ máy chủ')}. <b>Máy ảo</b> chạy hệ điều hành khách trên phần cứng ảo hóa. <b>Container</b> cô lập ứng dụng và thường chia sẻ nhân hệ điều hành của máy chủ. <b>Serverless</b> để nhà cung cấp quản lý hạ tầng và việc chạy mã theo yêu cầu.</p>
 <p>Trong thí nghiệm này, bốn HTTP server thật lắng nghe trên bốn cổng của cùng một máy, trong một tiến trình Python. Cho nút nghỉ chỉ loại nó khỏi danh sách chia tải. Đây là cách thực hành định tuyến, chưa thể hiện độ trễ mạng liên vùng, sao chép hay khả năng chịu lỗi phần cứng.</p></details>
 ${liveInstructions()}</div>`;
}
function role(i){
 markPressed('roleKeys',i);
 const [,title,body,line]=roles[i];
 $('roleText').innerHTML=`<h3>${title}</h3><p>${body}</p><p class="notice">${line}</p>`;
}
let primaryCups=1,secondaryCups=1;
function replicate(action){
 let message;
 if(action==='reset'){
  primaryCups=secondaryCups=1;
  message='Cả hai nơi đang giữ cùng một phiên bản. Hãy thêm một ly ở Hà Nội.';
 }else if(action==='write'){
  primaryCups++;
  message='Bản chính đã xác nhận thay đổi. Nếu Đà Nẵng trả lời ngay lúc này, bạn sẽ thấy bao nhiêu ly?';
 }else if(action==='sync'){
  secondaryCups=primaryCups;
  message='Bản sao đã nhận các thay đổi. Hãy đọc lại đơn 12 từ Đà Nẵng.';
 }else{
  message=`GET /api/don/12 → 200 OK · ${secondaryCups} ly. ${primaryCups===secondaryCups?'Kết quả khớp bản chính.':'Yêu cầu đọc thành công nhưng kết quả đã cũ. Mã 200 không cho biết bản sao có mới nhất hay chưa.'}`;
 }
 $('primaryCups').textContent=primaryCups+' ly';
 $('secondaryCups').textContent=secondaryCups+' ly';
 $('repLag').textContent=primaryCups===secondaryCups?'Đã khớp':'Chậm '+(primaryCups-secondaryCups)+' lần ghi';
 $('repInfo').textContent=message;
}
