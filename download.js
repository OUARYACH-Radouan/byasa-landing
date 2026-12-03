(() => {
  let running=false,readyUrl=null;
  const buttons=[...document.querySelectorAll('[data-download]')];
  const views=buttons.map(button=>{
    const status=document.createElement('p');status.className='download-status';status.setAttribute('role','status');
    const progress=document.createElement('progress');progress.hidden=true;progress.max=100;progress.setAttribute('aria-label','Préparation du fichier APK');
    button.after(progress,status);return {button,status,progress};
  });
  function state(label,message,percent=null){
    views.forEach(({button,status,progress})=>{
      button.textContent=label;status.textContent=message;
      progress.hidden=percent===null;if(percent!==null)progress.value=percent;
      button.toggleAttribute('aria-disabled',running);if(running)button.setAttribute('aria-disabled','true');
      button.setAttribute('aria-busy',String(running));
    });
  }
  async function digest(bytes){return [...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(b=>b.toString(16).padStart(2,'0')).join('');}
  buttons.forEach(button=>button.addEventListener('click',async event=>{
    if(!isAndroidPhone(navigator)){event.preventDefault();state('Android uniquement','Ouvrez cette page sur un téléphone Android.');return;}
    if(readyUrl)return;
    event.preventDefault();if(running)return;
    running=true;state('Préparation de l’APK…','Gardez cette page ouverte pendant la préparation.',0);
    try{
      const response=await fetch('download-manifest.json');if(!response.ok)throw Error('Manifest');
      const manifest=await response.json();const chunks=[];let loaded=0;
      if(!Number.isSafeInteger(manifest.size)||manifest.size<=0||!Array.isArray(manifest.parts)||!manifest.parts.length)throw Error('Manifest');
      for(const part of manifest.parts){
        const response=await fetch(part.url);if(!response.ok)throw Error('Réseau');
        const bytes=await response.arrayBuffer();
        if(bytes.byteLength!==part.size||await digest(bytes)!==part.sha256)throw Error('Intégrité');
        chunks.push(bytes);loaded+=bytes.byteLength;
        const percent=Math.round(loaded/manifest.size*100);
        state(`Préparation : ${percent} %`,'Vérification du fichier en cours…',percent);
      }
      if(loaded!==manifest.size)throw Error('Taille');
      readyUrl=URL.createObjectURL(new Blob(chunks,{type:'application/vnd.android.package-archive'}));
      buttons.forEach(button=>{button.href=readyUrl;button.download=manifest.filename;});
      running=false;state('Enregistrer l’APK','Fichier prêt. Appuyez sur « Enregistrer l’APK », puis ouvrez-le depuis vos téléchargements.');
    }catch(error){running=false;state('Réessayer le téléchargement','La préparation a échoué. Vérifiez votre connexion et réessayez.');}
  }));
  window.addEventListener('pagehide',event=>{if(readyUrl&&!event.persisted)URL.revokeObjectURL(readyUrl);});
})();
