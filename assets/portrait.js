const viewer=document.querySelector('#viewer');
document.querySelector('.portrait-link').addEventListener('click',e=>{
if(!viewer.showModal||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
e.preventDefault();viewer.showModal();
});
viewer.querySelector('button').onclick=()=>viewer.close();
viewer.onclick=e=>{if(e.target===viewer)viewer.close()};
