// The guide is an illustration. It never opens system settings or changes permissions.
(() => {
  const trigger = document.querySelector(".install-link");
  if (!trigger || !window.HTMLDialogElement) return;
  const copy = {
  "zh-Hans": [
    "应用程序",
    "系统设置",
    "隐私与安全性",
    "安全性",
    "仍要打开",
    "打开",
    "关闭",
    "上一步",
    "下一步",
    "播放",
    "暂停",
    "重播",
    "Apple 打开应用指南",
    "安装自签名版",
    "双击官网下载的 DMG，把 EZVideoRepair 拖到「应用程序」，等复制完成后推出磁盘映像。",
    "先尝试打开应用",
    "从「应用程序」打开 EZVideoRepair。能正常启动就安装好了，后两步可以跳过。",
    "仅在提示无法验证开发者时",
    "确认下载来自本官网且文件可信，再前往「系统设置」→「隐私与安全性」，向下滚动到「安全性」。",
    "仅允许这个应用",
    "核对应用名，点「打开」（如有），再点「仍要打开」，按提示验证身份。按钮通常在尝试打开后约一小时内可用。",
    "若提示应用已损坏或含恶意软件，请停止安装。无需关闭系统安全保护。"
  ],
  "zh-Hant": [
    "應用程式",
    "系統設定",
    "隱私權與安全性",
    "安全性",
    "強制打開",
    "打開",
    "關閉",
    "上一步",
    "下一步",
    "播放",
    "暫停",
    "重播",
    "Apple 開啟 App 指南",
    "安裝官網自簽版",
    "按兩下從官網下載的 DMG，將 EZVideoRepair 拖到「應用程式」。複製完成後退出磁碟映像檔。",
    "先試著打開 App",
    "從「應用程式」打開 EZVideoRepair。如果能正常啟動，就已安裝完成，可略過後兩步。",
    "僅在無法驗證開發者時",
    "確認檔案來自本官網且值得信任，再前往「系統設定」→「隱私權與安全性」，向下捲動至「安全性」。",
    "只允許這個 App",
    "核對 App 名稱，按一下「打開」（如有），再按「強制打開」，並依提示驗證身分。按鈕通常會在嘗試打開後顯示約一小時。",
    "若系統指出 App 已損壞或含有惡意軟體，請停止安裝。不必關閉系統安全防護。"
  ],
  "en": [
    "Applications",
    "System Settings",
    "Privacy & Security",
    "Security",
    "Open Anyway",
    "Open",
    "Close",
    "Previous",
    "Next",
    "Play",
    "Pause",
    "Replay",
    "Apple’s guide to opening apps",
    "Install the self-signed edition",
    "Double-click the DMG from this site. Drag EZVideoRepair to Applications, wait for the copy to finish, then eject the disk image.",
    "Try opening the app first",
    "Open EZVideoRepair from Applications. If it launches normally, you’re done. Skip the next two steps.",
    "Only if macOS can’t verify the developer",
    "Confirm you trust the file and got it from this site. Go to System Settings → Privacy & Security and scroll down to Security.",
    "Allow just this app",
    "Check the name. Click Open if shown, then Open Anyway and authenticate when prompted. The option is usually available for about an hour after you try to open the app.",
    "Stop if macOS reports damage or malware. Leave system security protections enabled."
  ],
  "es-ES": [
    "Aplicaciones",
    "Ajustes del Sistema",
    "Privacidad y seguridad",
    "Seguridad",
    "Abrir igualmente",
    "Abrir",
    "Cerrar",
    "Anterior",
    "Siguiente",
    "Reproducir",
    "Pausar",
    "Repetir",
    "Guía de Apple para abrir apps",
    "Instala la versión autofirmada",
    "Haz doble clic en el DMG de esta web. Arrastra EZVideoRepair a Aplicaciones. Cuando termine la copia, expulsa la imagen de disco.",
    "Prueba a abrir la app",
    "Abre EZVideoRepair desde Aplicaciones. Si se abre con normalidad, ya has terminado. Omite los dos pasos siguientes.",
    "Solo si macOS no puede verificar al desarrollador",
    "Comprueba que has descargado el archivo de este sitio y que es de confianza. Ve a Ajustes del Sistema → Privacidad y seguridad y baja hasta Seguridad.",
    "Autoriza solo esta app",
    "Comprueba el nombre. Pulsa «Abrir» si aparece y luego «Abrir igualmente». Identifícate si se te pide. La opción suele estar disponible una hora tras intentar abrir la app.",
    "Si macOS avisa de daños o software malicioso, detén la instalación. Mantén activas las protecciones del sistema."
  ],
  "fr": [
    "Applications",
    "Réglages Système",
    "Confidentialité et sécurité",
    "Sécurité",
    "Ouvrir quand même",
    "Ouvrir",
    "Fermer",
    "Précédent",
    "Suivant",
    "Lire",
    "Pause",
    "Revoir",
    "Guide Apple sur l’ouverture des apps",
    "Installer la version autosignée",
    "Double-cliquez sur le DMG téléchargé ici. Faites glisser EZVideoRepair dans Applications. Une fois la copie terminée, éjectez l’image disque.",
    "Essayez d’ouvrir l’app",
    "Lancez EZVideoRepair depuis Applications. Si l’app s’ouvre, l’installation est terminée. Ignorez les deux étapes suivantes.",
    "Si macOS ne peut pas vérifier le développeur",
    "Vérifiez que le fichier vient de ce site et que vous lui faites confiance. Ouvrez Réglages Système → Confidentialité et sécurité et descendez jusqu’à Sécurité.",
    "Autorisez uniquement cette app",
    "Vérifiez le nom. Cliquez sur « Ouvrir » si ce bouton apparaît, puis sur « Ouvrir quand même ». Authentifiez-vous si nécessaire. L’option reste généralement visible une heure après la tentative d’ouverture.",
    "En cas d’alerte de fichier endommagé ou de logiciel malveillant, arrêtez l’installation. Gardez les protections du système activées."
  ],
  "ar": [
    "التطبيقات",
    "إعدادات النظام",
    "الخصوصية والأمن",
    "الأمن",
    "فتح على أية حال",
    "فتح",
    "إغلاق",
    "السابق",
    "التالي",
    "تشغيل",
    "إيقاف مؤقت",
    "إعادة العرض",
    "دليل Apple لفتح التطبيقات",
    "تثبيت النسخة الموقّعة ذاتيًا",
    "انقر مرتين على ملف DMG الذي نزّلته من هذا الموقع. اسحب EZVideoRepair إلى مجلد التطبيقات وانتظر انتهاء النسخ ثم أخرج صورة القرص.",
    "جرّب فتح التطبيق أولًا",
    "افتح EZVideoRepair من مجلد التطبيقات. إذا فتح بشكل طبيعي فقد اكتمل التثبيت ويمكنك تخطي الخطوتين التاليتين.",
    "فقط إذا تعذّر على macOS التحقق من المطوّر",
    "تأكّد من أنك تثق بالملف وأنك نزّلته من هذا الموقع. انتقل إلى إعدادات النظام ثم الخصوصية والأمن ومرّر لأسفل إلى قسم الأمن.",
    "السماح لهذا التطبيق فقط",
    "تحقّق من اسم التطبيق. انقر على «فتح» إن ظهر، ثم «فتح على أية حال» وأكّد هويتك عند الطلب. يتوفر الخيار عادةً لمدة ساعة تقريبًا بعد محاولة الفتح.",
    "أوقف التثبيت إذا ظهر تحذير من تلف التطبيق أو وجود برامج ضارة. أبقِ وسائل حماية النظام مفعّلة."
  ],
  "ja": [
    "アプリケーション",
    "システム設定",
    "プライバシーとセキュリティ",
    "セキュリティ",
    "このまま開く",
    "開く",
    "閉じる",
    "前へ",
    "次へ",
    "再生",
    "一時停止",
    "もう一度見る",
    "Apple のアプリを開く手順",
    "自己署名版をインストール",
    "このサイトからダウンロードした DMG をダブルクリックします。EZVideoRepair を「アプリケーション」にドラッグし、コピーが完了したらディスクイメージを取り出します。",
    "まずアプリを開く",
    "「アプリケーション」から EZVideoRepair を開きます。正常に起動できればインストールは完了です。残りの手順は不要です。",
    "開発元を確認できない場合のみ",
    "このサイトから入手した信頼できるファイルか確認します。「システム設定」→「プライバシーとセキュリティ」で「セキュリティ」までスクロールします。",
    "このアプリだけを許可",
    "アプリ名を確認します。「開く」が表示されたらクリックし、「このまま開く」を選択して認証します。通常、起動を試してから約 1 時間この操作ができます。",
    "破損やマルウェアの警告が出たらインストールを中止してください。システムの保護機能はオンのままにします。"
  ],
  "de": [
    "Programme",
    "Systemeinstellungen",
    "Datenschutz & Sicherheit",
    "Sicherheit",
    "Dennoch öffnen",
    "Öffnen",
    "Schließen",
    "Zurück",
    "Weiter",
    "Abspielen",
    "Pause",
    "Wiederholen",
    "Apple-Anleitung zum Öffnen von Apps",
    "Selbst signierte Version installieren",
    "Doppelklicken Sie auf die DMG-Datei von dieser Website. Ziehen Sie EZVideoRepair in den Ordner „Programme“. Warten Sie, bis der Kopiervorgang abgeschlossen ist, und werfen Sie das Image aus.",
    "Öffnen Sie zunächst die App",
    "Öffnen Sie EZVideoRepair im Ordner „Programme“. Startet die App normal, ist die Installation abgeschlossen. Die nächsten beiden Schritte entfallen.",
    "Nur bei nicht verifiziertem Entwickler",
    "Prüfen Sie, ob die Datei von dieser Website stammt und Sie ihr vertrauen. Öffnen Sie „Systemeinstellungen“ → „Datenschutz & Sicherheit“ und scrollen Sie zu „Sicherheit“.",
    "Nur diese App erlauben",
    "Prüfen Sie den Namen. Klicken Sie auf „Öffnen“, falls angezeigt, und dann auf „Dennoch öffnen“. Bestätigen Sie Ihre Identität, wenn Sie dazu aufgefordert werden. Die Option ist meist etwa eine Stunde nach dem Öffnungsversuch verfügbar.",
    "Brechen Sie die Installation bei Warnungen vor Schäden oder Schadsoftware ab. Lassen Sie die Schutzfunktionen des Systems eingeschaltet."
  ]
};
  const strings = copy[document.documentElement.lang];
  if (!strings) return;
  const [apps, settings, privacy, security, anyway, open, close, prev, next, play,
    pause, replay, apple, installTitle, install, launchTitle, launch, verifyTitle,
    verify, allowTitle, allow, stop] = strings;
  const icon = '<img class="symbol" src="/assets/products/ezvideorepair/icon.png" alt="">';
  const folder = '<svg class="symbol" viewBox="0 0 80 80"><path fill="#359edb" d="M3 20q0-5 5-5h22l7 6h35q5 0 5 5v37H3Z"/><rect x="3" y="26" width="74" height="40" rx="5" fill="#67c7fb"/><path stroke="#10689f" stroke-width="4" stroke-linecap="round" d="M33 56l11-20m-8 1 12 19m-21-6h26"/></svg>';
  const pointer = '<svg class="pointer" viewBox="0 0 24 30"><path d="M2 2v23l6-6 5 9 4-2-5-9h9z" fill="#171522" stroke="white" stroke-width="1.7"/></svg>';
  const shield = '<svg width="32" height="36" viewBox="0 0 32 36"><path d="M16 1L2 7v10q0 11 14 18 14-7 14-18V7z" fill="#2773dc"/><path d="m9 18 5 5 9-11" stroke="white" stroke-width="3" fill="none"/></svg>';
  const english = text => document.documentElement.lang === "en" ? text : `<span lang="en">${text}</span>`;
  const appName = english("EZVideoRepair");
  const slides = [
    [installTitle, install.replace("EZVideoRepair", appName), english("EZVideoRepair.dmg"), "copy", `
      <div class="drag">${icon}${pointer}</div>
      <div>${icon}${appName}</div><div>${folder}<bdi>${apps}</bdi></div>`],
    [launchTitle, launch.replace("EZVideoRepair", appName), apps, "", `
      <div class="row select">${icon}<bdi>${appName}</bdi>${pointer}</div>`],
    [verifyTitle, verify, settings, "security", `
      <div class="row select">${shield}<b>${privacy}</b>${pointer}</div>
      <div>↓ &nbsp; ${security}</div>`],
    [allowTitle, allow, privacy, "security", `
      <b>${security}</b><div class="row choice"><bdi>${appName}</bdi>
      <span class="consent">${open}</span></div><div style="text-align:center;padding-block:6px">↓ &nbsp; <span class="consent">${anyway}${pointer}</span></div>`]
  ];
  const dialog = document.createElement("dialog");
  dialog.className = "install-demo";
  dialog.setAttribute("aria-labelledby", "install-title");
  dialog.innerHTML = `
    <header><span id="install-title">${trigger.textContent}</span>
      <button class="dismiss" aria-label="${close}" autofocus>×</button></header>
    <div class="guide-body" tabindex="0" role="region" aria-labelledby="install-title">
      <div class="scene" aria-hidden="true"></div>
      <div class="steps" aria-hidden="true"></div>
      <div class="caption" aria-live="polite" aria-atomic="true"></div>
      <p class="warning">${stop} <a href="${trigger.href}" target="_blank" rel="noopener">${apple} ↗</a></p>
    </div>
    <footer>
      <button class="toggle"></button>
      <button class="back">${prev}</button>
      <button class="forward"></button>
    </footer>`;
  document.body.append(dialog);
  const get = selector => dialog.querySelector(selector);
  const last = slides.length - 1;
  let index = 0, timer, playing, opener;
  function setPlayback(value) {
    clearTimeout(timer);
    playing = value && index < last && !document.hidden;
    dialog.classList.toggle("paused", !playing && index < last && !dialog.classList.contains("manual"));
    get(".toggle").textContent = index === last ? replay : playing ? pause : play;
    if (playing) timer = setTimeout(() => show(index + 1, true), 7500);
  }
  function show(step, run) {
    index = step;
    dialog.classList.toggle("manual", !run);
    const [title, description, bar, style, image] = slides[index];
    get(".scene").innerHTML = `<div class="window"><div class="bar">
      <span class="lights" dir="ltr"></span><bdi>${bar}</bdi></div>
      <div class="visual ${style}" ${!index ? 'dir="ltr"' : ""}>${image}</div></div>`;
    get(".steps").innerHTML = slides.map((_, i) => `<i class="${i <= index ? "seen" : ""}"></i>`).join("");
    get(".caption").innerHTML = `<h3><bdi>${index+1}/${slides.length}</bdi> · ${title}</h3><p>${description}</p>`;
    if (!run || index === 0) get(".guide-body").scrollTop = 0;
    get(".back").disabled = !index;
    get(".forward").textContent = index === last ? close : next;
    setPlayback(run);
  }
  function openGuide(event) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    opener = event.currentTarget;
    dialog.showModal();
    show(0, !matchMedia("(prefers-reduced-motion: reduce)").matches);
  }
  trigger.addEventListener("click", openGuide);
  document.querySelector(".install-again")?.addEventListener("click", openGuide);
  get(".dismiss").onclick = () => dialog.close();
  get(".forward").onclick = () => index === last ? dialog.close() : show(index + 1, false);
  get(".back").onclick = () => show(index - 1, false);
  get(".toggle").onclick = () => {
    dialog.classList.remove("manual");
    index === last ? show(0, true) : setPlayback(!playing);
  };
  dialog.addEventListener("close", () => {
    setPlayback(false);
    // The mobile menu collapses when its guide link is activated.
    const target = opener?.getClientRects().length ? opener : document.querySelector(".menu-toggle");
    target?.focus({preventScroll:true});
    opener = null;
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && dialog.open) setPlayback(false);
  });
})();
