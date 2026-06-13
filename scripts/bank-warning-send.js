(function(){
function ensure(){
 if(document.getElementById('bankWarningBackdrop')) return;
 var d=document.createElement('div');
 d.id='bankWarningBackdrop';
 d.className='bank-warning-backdrop';
 d.innerHTML='<div class="bank-warning"><div class="row"><div class="icon">⚠️</div><h3>Account Under Review</h3></div><p>Your bank account is currently under review. Please contact customer service for clarification.</p><div class="actions"><button class="btn ghost" id="bwClose">Close</button><button class="btn primary" id="bwContact">Contact Support</button></div></div>';
 document.body.appendChild(d);
 d.addEventListener('click',function(e){if(e.target===d) hide();});
 document.getElementById('bwClose').onclick=hide;
 document.getElementById('bwContact').onclick=function(){window.location.href='contact.html';};
}
function show(){ensure();document.getElementById('bankWarningBackdrop').style.display='flex';}
function hide(){document.getElementById('bankWarningBackdrop').style.display='none';}
document.addEventListener('DOMContentLoaded',function(){
 var f=document.getElementById('sendMoneyForm');
 if(!f) return;
 f.addEventListener('submit',function(e){e.preventDefault();show();});
});
})();
