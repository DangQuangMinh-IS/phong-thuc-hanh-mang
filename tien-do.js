'use strict';
// Mỗi thao tác chỉ ghi một khóa. Giữ thay đổi trong tab nếu trình duyệt chặn lưu.
const TienDo=(()=>{
 const temporary=new Map();
 let available=true;
 function read(key){
  if(temporary.has(key))return temporary.get(key);
  try{return localStorage.getItem(key)}
  catch{available=false;return null}
 }
 function write(key,value){
  try{localStorage.setItem(key,value);temporary.delete(key)}
  catch{available=false;temporary.set(key,value)}
 }
 function watch(prefix,refresh){
  // Đọc lại dữ liệu hiện tại thay vì áp dụng sự kiện có thể đã cũ.
  window.addEventListener('storage',e=>{
   if(e.key===null||e.key.startsWith(prefix))refresh();
  });
  window.addEventListener('pageshow',refresh);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
 }
 return {read,write,watch,get available(){return available}};
})();
