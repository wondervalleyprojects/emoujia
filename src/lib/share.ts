// The phone's share menu, with the picture in it. Where that is not supported, or is
// refused, the picture downloads. The file is made at once, not awaited: a phone only
// opens the menu straight from the tap.
function fileFrom(dataUrl: string, name: string): File {
  const raw = atob(dataUrl.split(',')[1]);
  const bytes = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
  return new File([bytes], name, { type: 'image/jpeg' });
}

export async function shareOrSave(dataUrl: string, name: string): Promise<'shared' | 'closed' | 'saved'> {
  const file = fileFrom(dataUrl, name);
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); return 'shared'; }
    catch (err: any) { if (err?.name === 'AbortError') return 'closed'; }
  }
  const a = document.createElement('a');
  a.href = dataUrl; a.download = name;
  document.body.append(a); a.click(); a.remove();
  return 'saved';
}
