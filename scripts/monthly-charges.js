(function(){
 var months=['Jan 2025', 'Feb 2025', 'Mar 2025', 'Apr 2025', 'May 2025', 'Jun 2025', 'Jul 2025', 'Aug 2025', 'Sep 2025', 'Oct 2025', 'Nov 2025', 'Dec 2025', 'Jan 2026'];
 var amount=-54;
 function inject(){
  var list=document.querySelector('#transactions,.transactions,[data-transactions]');
  if(!list) return;
  months.forEach(function(m){
    var r=document.createElement('div');
    r.className='transaction';
    r.innerHTML='<div><strong>Monthly Service Fee</strong><div style="font-size:12px;color:#777">'+m+'</div></div>'+
               '<div style="color:#b00020">$'+amount+'</div>';
    list.appendChild(r);
  });
 }
 document.addEventListener('DOMContentLoaded',inject);
})();
