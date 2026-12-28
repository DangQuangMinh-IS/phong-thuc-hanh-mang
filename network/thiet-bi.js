function networkDevice(i,success=false){
 const pad='<ellipse cx="0" cy="34" rx="56" ry="9" fill="#cce4db"/>';
 const leds=Array.from({length:4},(_,n)=>`<circle cx="${-29+8*n}" cy="24" r="1.9" fill="#7ff4bb" stroke="none"/>`).join('');
 const outline=s=>pad+'<g stroke="#143d44" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">'+s+'</g>';
 if(i===0)return outline(`<path d="M-43 19v-55q0-4 4-4h78q4 0 4 4v55" fill="#244950"/>
 <rect x="-38" y="-35" width="76" height="50" rx="2" fill="#e2f7f8"/>
 <rect x="-30" y="-28" width="60" height="36" rx="3" fill="#fff" stroke-width="1"/>
 <path d="M-29-20H29" stroke-width="1"/><circle cx="-25" cy="-24" r="1" fill="#fca765" stroke="none"/><circle cx="-21" cy="-24" r="1" fill="#2fb79d" stroke="none"/>
 ${success?'<path d="m-12-6 8 7 15-15" stroke="#168270" fill="none" stroke-width="4"/>':'<path d="M-20-12H4M-20-6H18M-20 0H10" stroke="#269383" stroke-width="3"/>'}
 <path d="M-43 19h86l12 11H-55Z" fill="#d1e6ea"/><path d="M-55 30H55l-3 4H-52Z" fill="#82b0b7"/>
 <path d="M-31 23H31M-9 27H9" stroke-width="1.5"/>`);
 if(i===1)return outline(`<path d="M-37 4l-7-50M37 4l7-50" stroke-width="6"/><path d="M-37 4l-7-50M37 4l7-50" stroke="#699995" stroke-width="2"/>
 <path d="M-38-2H38L49 14H-49Z" fill="#f7fffb"/><rect x="-49" y="14" width="98" height="18" rx="5" fill="#195458"/>
 ${leds}<rect x="17" y="20" width="20" height="7" rx="1" fill="#8dc0b5"/>
 <path d="M-21-29Q0-47 21-29M-14-22Q0-34 14-22M-7-15Q0-21 7-15" stroke="#068679" stroke-width="4" fill="none"/><circle cy="-8" r="2" fill="#068679" stroke="none"/>`);
 if(i===2)return outline(`<path d="M-40-8V13C-40 38 40 38 40 13V-8" fill="#5096a3"/>
 <ellipse cy="-8" rx="40" ry="20" fill="#c7eef2"/><path d="M-25-8H-9l-5-4m5 4-5 4M25-8H9l5-4m-5 4 5 4M0-11v-12l-5 4m5-4 5 4M0-4V7l-5-4m5 4 5-4" fill="none" stroke-width="2.6"/>
 <path d="M-22 17l7 2m5 1 7 1m5 0 7-1m5-1 7-2" stroke="#dbf7fa" stroke-width="3"/>`);
 return outline(`<path d="M-37-36l14-10h57l6 8v64l-12 9h-65Z" fill="#94b8c4"/>
 <path d="M28-36l9-6" fill="none"/>
 ${[0,1,2].map(n=>`<g transform="translate(0 ${n*24})"><rect x="-37" y="-37" width="66" height="23" rx="4" fill="#f7fcfd"/><rect x="-31" y="-31" width="36" height="11" rx="1" fill="#27545d"/><path d="M-24-28v5m6-5v5m6-5v5m6-5v5" stroke="#8eb5bc"/><circle cx="17" cy="-25" r="3.4" fill="#59d29e" stroke-width="1"/></g>`).join('')}`);
}
