// Share card: a 1080×1080 image of the shift result for WhatsApp, LinkedIn, etc.
export async function shareCard(o: { nickname: string; title: string; difficulty: string; score: number; stars: number; recovery: number; gold: number }) {
  const c = document.createElement('canvas'); c.width = c.height = 1080; const x = c.getContext('2d')!;
  const g = x.createLinearGradient(0, 0, 0, 1080); g.addColorStop(0, '#1d1b16'); g.addColorStop(1, '#0d0d0c'); x.fillStyle = g; x.fillRect(0, 0, 1080, 1080);
  x.strokeStyle = '#8A6410'; x.lineWidth = 6; x.strokeRect(40, 40, 1000, 1000);
  x.textAlign = 'center'; x.fillStyle = '#E8B23A'; x.font = '700 110px Georgia, serif'; x.fillText('AURIK X', 540, 220);
  x.fillStyle = '#C9C3B4'; x.font = '500 40px Inter, Arial, sans-serif'; x.fillText(`${o.title} · ${o.difficulty}`, 540, 290);
  x.fillStyle = '#F5F1E6'; x.font = '800 260px Inter, Arial, sans-serif'; x.fillText(String(o.score), 540, 580);
  x.fillStyle = '#C9C3B4'; x.font = '500 44px Inter, Arial, sans-serif'; x.fillText('shift score', 540, 640);
  x.fillStyle = '#E8B23A'; x.font = '90px Arial, sans-serif'; x.fillText('★'.repeat(o.stars) + '☆'.repeat(3 - o.stars), 540, 760);
  x.fillStyle = '#F5F1E6'; x.font = '600 44px Inter, Arial, sans-serif'; x.fillText(`Recovery ${Math.round(o.recovery * 100)}%  ·  Gold ${o.gold.toFixed(1)} g`, 540, 850);
  x.fillStyle = '#C9C3B4'; x.font = '500 38px Inter, Arial, sans-serif'; x.fillText(`${o.nickname} · aurikprime.com`, 540, 960);
  const blob: Blob = await new Promise((r) => c.toBlob((b) => r(b!), 'image/png'));
  const file = new File([blob], 'aurik-x-shift.png', { type: 'image/png' }); const text = `I scored ${o.score} on an Aurik X leach plant shift. aurikprime.com/aurik-x`;
  if ((navigator as any).canShare?.({ files: [file] })) { try { await navigator.share({ files: [file], text, title: 'Aurik X' }); return 'shared'; } catch { return 'cancelled'; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'aurik-x-shift.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); return 'downloaded';
}
