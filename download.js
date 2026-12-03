(() => {
  let running = false, readyUrl = null;
  const buttons = [...document.querySelectorAll('[data-download]')];
  async function digest(bytes) {
    return [...new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))].map(b => b.toString(16).padStart(2,'0')).join('');
  }
  buttons.forEach(button => {
    const status = document.createElement('p');status.className='note';status.setAttribute('role','status');
    const progress=document.createElement('progress');progress.hidden=true;progress.max=100;progress.setAttribute('aria-label','Préparation du fichier APK');
    button.after(progress,status);
    button.addEventListener('click', async event => {
      if (!isAndroidPhone(navigator)) {event.preventDefault();status.textContent='Téléchargement réservé au téléphone Android.';return;}
      if (readyUrl) return;
      event.preventDefault();if(running)return;running=true;
      buttons.forEach(b => {b.setAttribute('aria-disabled','true');b.textContent='Préparation de l’APK…';});
      progress.hidden=false;status.textContent='Gardez cette page ouverte pendant la préparation (124 Mo).';
      try {
        const response=await fetch('download-manifest.json');if(!response.ok)throw Error('Manifest');
        const manifest=await response.json();const chunks=[];let loaded=0;
        for(const part of manifest.parts) {
          const res=await fetch(part.url);if(!res.ok)throw Error('Réseau');
          const buffer=await res.arrayBuffer();
          if(buffer.byteLength!==part.size || await digest(buffer)!==part.sha256)throw Error('Intégrité');
          chunks.push(buffer);loaded+=buffer.byteLength;progress.value=loaded/manifest.size*100;
          status.textContent=`Préparation : ${Math.round(loaded/manifest.size*100)} %`;
        }
        if(loaded!==manifest.size)throw Error('Taille');
        readyUrl=URL.createObjectURL(new Blob(chunks,{type:'application/vnd.android.package-archive'}));
        buttons.forEach(b=>{b.href=readyUrl;b.download=manifest.filename;b.removeAttribute('aria-disabled');b.textContent='Enregistrer l’APK';});
        status.textContent='Fichier vérifié. Appuyez sur « Enregistrer l’APK », puis ouvrez-le depuis vos téléchargements.';
      } catch(error) {
        buttons.forEach(b=>{b.removeAttribute('aria-disabled');b.textContent='Réessayer le téléchargement';});
        status.textContent='La préparation a échoué. Vérifiez la connexion et réessayez.';
      } finally {running=false;progress.hidden=true;}
    });
  });
  window.addEventListener('pagehide',()=>{if(readyUrl)URL.revokeObjectURL(readyUrl);});
})();
