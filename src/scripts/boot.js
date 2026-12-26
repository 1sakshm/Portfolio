// Runs while the page is still being read, right after the sky: sets the time of day before anything is drawn.
{
  const now = new Date(),
    h = now.getHours() + now.getMinutes() / 60,
    t = h >= 5 && h < 8 ? 'morning' : h >= 8 && h < 17 ? 'day' : h >= 17 && h < 19.5 ? 'evening' : 'night',
    root = document.querySelector('.hm_root');
  if (t !== 'day') {
    root.classList.replace('nt_day', 'nt_' + t);
    root.querySelector('.sk_ph_day').classList.remove('sk_now');
    root.querySelector('.sk_ph_' + t).classList.add('sk_now');
  }
  if (t === 'night') {
    root.classList.add('hm_night');
    root.querySelector('.hm_dn').setAttribute('aria-checked', 'true');
    if (!root.classList.contains('hm_in')) root.querySelector('.hm_hd').style.color = '#fff3df';
  }
}
