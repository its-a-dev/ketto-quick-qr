// Ketto Quick QR — form filler. Runs on a ketto.org fundraiser page.
// Expects a global object D = {amt, name, email, mobile, address, pincode, auto}
// (the setup page bakes D into the bookmarklet, so the details live only on the user's phone).
(async (D) => {
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const vis = (e) => e && e.offsetParent !== null;
  const $$ = (s) => [...document.querySelectorAll(s)].filter(vis);
  const toast = (msg, bad) => {
    let t = document.getElementById('kqqr-toast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'kqqr-toast';
      t.style.cssText = 'position:fixed;left:12px;right:12px;top:12px;z-index:2147483647;padding:12px 14px;border-radius:12px;font:600 14px/1.35 system-ui,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.25)';
      document.body.appendChild(t);
    }
    t.style.background = bad ? '#b3261e' : '#1b5e20';
    t.style.color = '#fff';
    t.textContent = 'Quick QR: ' + msg;
  };
  const waitFor = async (fn, ms = 10000) => {
    const end = Date.now() + ms;
    while (Date.now() < end) {
      const v = fn();
      if (v) return v;
      await sleep(150);
    }
    return null;
  };
  const setVal = (el, v) => {
    if (!el) return false;
    const proto = Object.getPrototypeOf(el);
    const setter = Object.getOwnPropertyDescriptor(proto, 'value').set;
    el.focus();
    setter.call(el, String(v));
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
    el.dispatchEvent(new Event('blur', { bubbles: true }));
    return true;
  };
  const byPh = (ph) => $$('input[data-placeholder]').find((e) => e.dataset.placeholder.trim().toLowerCase() === ph);
  const fieldByLabel = (re) => {
    for (const f of $$('mat-form-field')) {
      const l = f.querySelector('label, mat-label');
      if (l && re.test(l.textContent)) return f.querySelector('input');
    }
    return null;
  };
  const btnText = (re) => $$('button').find((b) => re.test(b.innerText.replace(/\s+/g, ' ')));

  if (!/ketto\.org$/.test(location.hostname)) {
    toast('open a Ketto fundraiser page first, then tap this bookmark.', true);
    return;
  }
  const fromHash = (location.hash.match(/kqqr=(\d+)/) || [])[1];
  const amt = Math.round(Number(D.amt || fromHash || prompt('Amount in ₹?', '500')));
  if (!(amt > 0)) return toast('no amount given.', true);

  toast('filling the form…');

  // 1. Open the contribution form if it is not open yet.
  if (!btnText(/^Other Amount$/)) {
    const c = btnText(/Contribute Now/i);
    if (c) c.click();
  }
  const other = await waitFor(() => btnText(/^Other Amount$/));
  if (!other) return toast('could not open the contribution form.', true);

  // 2. Amount.
  other.click();
  const amtIn = await waitFor(() => $$('input[formcontrolname="amount"]')[0]);
  if (!amtIn) return toast('amount box not found.', true);
  setVal(amtIn, amt);
  await sleep(400);

  // 3. Tip → Other → 0.
  const tipSel = $$('mat-select').find((s) => /%|Other|INR/.test(s.textContent));
  if (tipSel) {
    tipSel.click();
    const opt = await waitFor(() => $$('mat-option').find((o) => o.textContent.trim() === 'Other'));
    if (opt) opt.click();
    await sleep(300);
    const tipIn = await waitFor(() => {
      const f = $$('mat-form-field').find((x) => /Tip Amount/i.test(x.parentElement.textContent) && x.querySelector('input[type="number"]'));
      return f && f.querySelector('input[type="number"]');
    }, 4000);
    if (tipIn) setVal(tipIn, 0);
    await sleep(400);
  }

  // 4. Donor details.
  setVal(byPh('name'), D.name);
  setVal(byPh('email id'), D.email);
  setVal(fieldByLabel(/Mobile/i), D.mobile);
  setVal(byPh('address'), D.address);
  setVal(byPh('pincode'), D.pincode);

  // 5. Anonymous + Indian citizen.
  const anon = $$('mat-checkbox').find((c) => /anonymous/i.test(c.textContent));
  if (anon && !anon.querySelector('input').checked) anon.querySelector('label').click();
  const indian = $$('mat-radio-button').find((r) => /Indian citizen/i.test(r.textContent));
  if (indian && !indian.querySelector('input').checked) indian.querySelector('label').click();
  await sleep(500);

  // 6. Check before going on.
  const anonOk = anon && anon.querySelector('input').checked;
  const totalTxt = (document.body.innerText.match(/Total Amount:\s*INR\s*([\d,]+)/i) || [])[1];
  const total = totalTxt ? Number(totalTxt.replace(/,/g, '')) : NaN;
  const pan = byPh('pancard');
  const proceed = btnText(/Proceed To Contribute/i);

  if (!anonOk) return toast('could not tick "anonymous". Please tick it yourself.', true);
  if (total !== amt) return toast('total shows INR ' + totalTxt + ', not ' + amt + '. Check the tip.', true);
  if (pan && !pan.value) {
    pan.scrollIntoView({ block: 'center' });
    return toast('Ketto needs a PAN for this amount. Type it, then press Proceed.', true);
  }
  if (!proceed) return toast('Proceed button not found.', true);
  if (D.auto) {
    toast('₹' + amt + ', tip ₹0, anonymous. Opening the QR…');
    proceed.click();
  } else {
    proceed.scrollIntoView({ block: 'center' });
    toast('₹' + amt + ', tip ₹0, anonymous. Press Proceed.');
  }
})(window.__KQQR || {});
