// Addon da FJR para o Lyra: busca e toca músicas pelo YouTube Music.
// Protocolo esperado pelo Lyra: GET /manifest.json, GET /search?q=, GET /stream/:id
// (app/src/addons/models.ts e client.ts descrevem o formato das respostas).
import express from 'express';
import { Innertube } from 'youtubei.js';

const PORT = process.env.PORT || 8787;
const app = express();

let ytPromise;
function yt() {
  // Uma sessão só, reaproveitada por todos os pedidos.
  return (ytPromise ??= Innertube.create({ generate_session_locally: true }));
}

app.get('/manifest.json', (_req, res) => {
  res.json({
    id: 'fjr',
    name: 'FJR',
    version: '1.0.0',
    resources: ['search', 'stream'],
    settings: [],
    allowDownloads: true,
    // Servidor próprio, sem autenticação do BitChord.
    bitchordAuth: false,
  });
});

function toTrack(item) {
  const id = item?.id ?? item?.video_id;
  if (!id) return null;
  const artists = (item?.artists ?? []).map((a) => a?.name).filter(Boolean);
  const thumb = item?.thumbnail?.[item.thumbnail.length - 1]?.url ?? null;
  return {
    id,
    title: item?.title ?? '',
    artist: artists.join(', '),
    album: item?.album?.name ?? '',
    duration: item?.duration?.seconds ?? null,
    artworkURL: thumb,
  };
}

app.get('/search', async (req, res) => {
  const q = String(req.query.q ?? '').trim();
  if (!q) return res.json({ tracks: [] });
  try {
    const music = await yt();
    const result = await music.music.search(q, { type: 'song' });
    const items = (result?.songs?.contents ?? result?.contents ?? []).slice(0, 25);
    const tracks = items.map(toTrack).filter(Boolean);
    res.json({ tracks });
  } catch (error) {
    console.error('busca falhou:', error);
    res.status(502).json({ tracks: [] });
  }
});

app.get('/stream/:id', async (req, res) => {
  const id = req.params.id;
  try {
    const music = await yt();
    const info = await music.getInfo(id);
    // A melhor faixa só de áudio que o YouTube oferecer.
    const best = info.chooseFormat({ type: 'audio', quality: 'best' });
    if (!best?.url) {
      const direct = await info.getStreamingInfo?.(); // reserva, nem sempre existe
      if (!direct) return res.json({ error: 'Nenhum áudio disponível para esta faixa' });
    }
    res.json({
      url: best.url,
      format: best.mime_type?.split(';')[0] ?? 'audio',
      quality: best.audio_quality ?? best.quality_label ?? '',
      bitrate: best.bitrate ? Math.round(best.bitrate / 1000) : null,
      sampleRate: best.sample_rate ?? null,
    });
  } catch (error) {
    console.error('stream falhou:', error);
    res.status(502).json({ error: 'Não foi possível obter o áudio desta faixa' });
  }
});

app.listen(PORT, () => console.log(`Addon FJR ouvindo em http://localhost:${PORT}`));
