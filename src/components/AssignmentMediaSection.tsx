import React, { useState } from 'react';
import {
  Image as ImageIcon,
  Video,
  Link2,
  ExternalLink,
  Upload,
  Plus,
  Trash2,
  AlertCircle,
  Paperclip,
} from 'lucide-react';
import {
  type AssignmentMediaItem,
  type AssignmentMediaType,
  MAX_ASSIGNMENT_MEDIA_ITEMS,
  MAX_ASSIGNMENT_MEDIA_TOTAL_BYTES,
  estimateAssignmentMediaDataBytes,
  getYouTubeEmbedUrl,
  isDirectVideoUrl,
  summarizeAssignmentMedia,
  validateAssignmentMediaItem,
} from '../utils/simsLogic';

async function compressTeacherImageFile(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  let { width, height } = bitmap;
  const maxDim = 1280;
  if (width > maxDim || height > maxDim) {
    const scale = maxDim / Math.max(width, height);
    width = Math.round(width * scale);
    height = Math.round(height * scale);
  }
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx?.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  return canvas.toDataURL('image/jpeg', 0.78);
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result);
      else reject(new Error('Invalid file data'));
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

export const AssignmentMediaBadges: React.FC<{ media?: AssignmentMediaItem[] }> = ({ media }) => {
  const summary = summarizeAssignmentMedia(media);
  if (summary.total === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-1.5 mt-1">
      {summary.images > 0 && (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-500/15 text-blue-300 border border-blue-500/30 text-[11px] font-medium">
          <ImageIcon className="w-3 h-3 shrink-0" />
          <span>{summary.images} Gambar</span>
        </span>
      )}
      {summary.videos > 0 && (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-purple-500/15 text-purple-300 border border-purple-500/30 text-[11px] font-medium">
          <Video className="w-3 h-3 shrink-0" />
          <span>{summary.videos} Video</span>
        </span>
      )}
      {summary.links > 0 && (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-[11px] font-medium">
          <Link2 className="w-3 h-3 shrink-0" />
          <span>{summary.links} Link</span>
        </span>
      )}
    </div>
  );
};

export const AssignmentMediaGallery: React.FC<{ media?: AssignmentMediaItem[] }> = ({ media }) => {
  if (!media || media.length === 0) {
    return null;
  }

  return (
    <div className="space-y-3">
      <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
        <Paperclip className="w-3.5 h-3.5 text-blue-400" />
        <span>Media &amp; Lampiran Tugas ({media.length})</span>
      </div>

      <div className="space-y-3">
        {media.map((item) => {
          if (item.type === 'image') {
            return (
              <div
                key={item.id}
                className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden"
              >
                <div className="bg-slate-950 flex items-center justify-center max-h-72 overflow-hidden">
                  <img
                    src={item.url}
                    alt={item.label || 'Lampiran gambar tugas'}
                    className="max-h-72 w-auto max-w-full object-contain"
                  />
                </div>
                <div className="px-3.5 py-2.5 border-t border-slate-800/80 flex items-center justify-between gap-2 text-xs">
                  <span className="text-slate-200 font-medium truncate">
                    {item.label || 'Gambar Lampiran Guru'}
                  </span>
                  {!item.url.startsWith('data:') && (
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-400 hover:text-blue-300 inline-flex items-center gap-1 shrink-0 font-semibold"
                    >
                      <span>Buka Gambar</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>
            );
          }

          if (item.type === 'video') {
            const ytEmbed = getYouTubeEmbedUrl(item.url);
            const directVideo = isDirectVideoUrl(item.url);

            return (
              <div
                key={item.id}
                className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden"
              >
                {ytEmbed ? (
                  <div className="aspect-video w-full bg-black">
                    <iframe
                      src={ytEmbed}
                      title={item.label || 'Video Materi Tugas'}
                      className="w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                ) : directVideo ? (
                  <div className="bg-black flex items-center justify-center max-h-72">
                    <video
                      src={item.url}
                      controls
                      playsInline
                      preload="metadata"
                      className="w-full max-h-72"
                    />
                  </div>
                ) : null}

                <div className="p-3.5 flex items-center justify-between gap-3 border-t border-slate-800/80">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-purple-500/15 text-purple-300 flex items-center justify-center shrink-0">
                      <Video className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-white truncate">
                        {item.label || 'Video Materi Tugas'}
                      </div>
                      {!item.url.startsWith('data:') && (
                        <div className="text-[11px] text-slate-400 truncate">{item.url}</div>
                      )}
                    </div>
                  </div>
                  {!item.url.startsWith('data:') && (
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 bg-purple-600/20 hover:bg-purple-600/30 text-purple-200 border border-purple-500/30 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 transition"
                    >
                      <span>Buka Video</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>
            );
          }

          return (
            <a
              key={item.id}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between gap-3 bg-slate-950 hover:bg-slate-900 border border-slate-800 hover:border-emerald-500/40 rounded-xl p-3.5 transition group"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/15 text-emerald-300 flex items-center justify-center shrink-0">
                  <Link2 className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-white group-hover:text-emerald-300 transition truncate">
                    {item.label || 'Tautan Materi Tugas'}
                  </div>
                  <div className="text-[11px] text-slate-400 truncate">{item.url}</div>
                </div>
              </div>
              <span className="px-2.5 py-1 bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 rounded-lg text-xs font-semibold inline-flex items-center gap-1 shrink-0">
                <span>Buka Link</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </span>
            </a>
          );
        })}
      </div>
    </div>
  );
};

export const AssignmentMediaEditor: React.FC<{
  media: AssignmentMediaItem[];
  onChange: (nextMedia: AssignmentMediaItem[]) => void;
}> = ({ media, onChange }) => {
  const [activeType, setActiveType] = useState<AssignmentMediaType>('image');
  const [urlInput, setUrlInput] = useState('');
  const [labelInput, setLabelInput] = useState('');
  const [mediaError, setMediaError] = useState('');
  const [isProcessingFile, setIsProcessingFile] = useState(false);

  const usedDataBytes = estimateAssignmentMediaDataBytes(media);
  const remainingDataBytes = Math.max(0, MAX_ASSIGNMENT_MEDIA_TOTAL_BYTES - usedDataBytes);
  const reachedLimit = media.length >= MAX_ASSIGNMENT_MEDIA_ITEMS;

  const appendItem = (type: AssignmentMediaType, url: string, label: string) => {
    setMediaError('');
    if (reachedLimit) {
      setMediaError(`Maksimal ${MAX_ASSIGNMENT_MEDIA_ITEMS} lampiran media per tugas.`);
      return false;
    }
    const res = validateAssignmentMediaItem({
      type,
      url,
      label,
      maxDataUrlBytes: remainingDataBytes,
    });
    if (!res.ok) {
      setMediaError(res.error);
      return false;
    }
    onChange([...media, res.item]);
    setUrlInput('');
    setLabelInput('');
    return true;
  };

  const handleImageFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setMediaError('');
    setIsProcessingFile(true);
    try {
      const compressed = await compressTeacherImageFile(file);
      const fallbackLabel = labelInput.trim() || file.name.replace(/\.[^.]+$/, '');
      appendItem('image', compressed, fallbackLabel);
    } catch {
      setMediaError('Gagal memproses gambar. Pastikan file berupa JPG, PNG, atau WebP.');
    } finally {
      setIsProcessingFile(false);
    }
  };

  const handleVideoFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setMediaError('');
    if (file.size > 480_000) {
      setMediaError(
        'Ukuran video melebihi batas penyimpanan langsung (~480 KB). Silakan unggah ke YouTube / Google Drive lalu tempel link videonya di bawah.'
      );
      return;
    }
    setIsProcessingFile(true);
    try {
      const dataUrl = await readFileAsDataUrl(file);
      const fallbackLabel = labelInput.trim() || file.name.replace(/\.[^.]+$/, '');
      appendItem('video', dataUrl, fallbackLabel);
    } catch {
      setMediaError('Gagal membaca file video.');
    } finally {
      setIsProcessingFile(false);
    }
  };

  return (
    <div className="space-y-3 bg-slate-950/60 border border-slate-800 rounded-xl p-3.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
          <Paperclip className="w-3.5 h-3.5 text-blue-400" />
          <span>Media Tugas (Gambar / Video / Link)</span>
        </span>
        <span className="text-[11px] text-slate-400">
          {media.length}/{MAX_ASSIGNMENT_MEDIA_ITEMS} lampiran
        </span>
      </div>

      {/* Selector Tab Jenis Media */}
      <div className="grid grid-cols-3 gap-2" role="group" aria-label="Pilih Jenis Media Tugas">
        {(
          [
            { type: 'image', label: 'Gambar', icon: ImageIcon },
            { type: 'video', label: 'Video', icon: Video },
            { type: 'link', label: 'Link', icon: Link2 },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeType === tab.type;
          return (
            <button
              key={tab.type}
              type="button"
              onClick={() => {
                setActiveType(tab.type);
                setMediaError('');
              }}
              className={`py-2 px-2.5 rounded-xl text-xs font-semibold border transition flex items-center justify-center gap-1.5 ${
                active
                  ? 'bg-blue-600/20 text-blue-200 border-blue-500/50'
                  : 'bg-slate-900 hover:bg-slate-800 text-slate-300 border-slate-800'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Optional caption */}
      <input
        type="text"
        maxLength={120}
        value={labelInput}
        onChange={(e) => setLabelInput(e.target.value)}
        placeholder={
          activeType === 'image'
            ? 'Judul / keterangan gambar (opsional)'
            : activeType === 'video'
            ? 'Judul video materi (opsional)'
            : 'Judul tautan, misal: Modul PDF / Kuis (opsional)'
        }
        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-blue-500 placeholder:text-slate-500"
      />

      {/* Upload + URL Input */}
      <div className="space-y-2">
        {(activeType === 'image' || activeType === 'video') && (
          <label
            className={`w-full py-2.5 px-3 bg-slate-900 hover:bg-slate-800 border border-dashed border-slate-700 hover:border-blue-500/60 rounded-xl text-xs font-semibold text-slate-200 flex items-center justify-center gap-2 transition ${
              reachedLimit || isProcessingFile ? 'opacity-50 pointer-events-none' : 'cursor-pointer'
            }`}
          >
            <Upload className="w-4 h-4 text-blue-400 shrink-0" />
            <span>
              {isProcessingFile
                ? 'Memproses media...'
                : activeType === 'image'
                ? 'Unggah Gambar dari Perangkat'
                : 'Unggah Video Pendek (Maks. 480 KB)'}
            </span>
            <input
              type="file"
              accept={activeType === 'image' ? 'image/*' : 'video/mp4,video/webm,video/*'}
              onChange={activeType === 'image' ? handleImageFile : handleVideoFile}
              hidden
            />
          </label>
        )}

        <div className="flex gap-2">
          <input
            type="text"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder={
              activeType === 'image'
                ? 'Atau tempel URL gambar (https://...)'
                : activeType === 'video'
                ? 'Atau tempel link YouTube / Google Drive / MP4'
                : 'Tempel tautan URL (misal: https://drive.google.com/...)'
            }
            className="flex-1 min-w-0 bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-blue-500 placeholder:text-slate-500"
          />
          <button
            type="button"
            disabled={reachedLimit || isProcessingFile}
            onClick={() => appendItem(activeType, urlInput, labelInput)}
            className="px-3 py-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white rounded-xl text-xs font-semibold flex items-center gap-1 shrink-0 transition"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Tambah</span>
          </button>
        </div>
      </div>

      {mediaError && (
        <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{mediaError}</span>
        </div>
      )}

      {/* List attached media */}
      {media.length > 0 && (
        <div className="space-y-2 pt-1">
          {media.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-2.5 bg-slate-900 border border-slate-800 rounded-xl p-2.5"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                {item.type === 'image' ? (
                  <img
                    src={item.url}
                    alt={item.label || 'Preview'}
                    className="w-9 h-9 rounded-lg object-cover border border-slate-700 shrink-0 bg-slate-950"
                  />
                ) : item.type === 'video' ? (
                  <div className="w-9 h-9 rounded-lg bg-purple-500/15 text-purple-300 flex items-center justify-center shrink-0">
                    <Video className="w-4 h-4" />
                  </div>
                ) : (
                  <div className="w-9 h-9 rounded-lg bg-emerald-500/15 text-emerald-300 flex items-center justify-center shrink-0">
                    <Link2 className="w-4 h-4" />
                  </div>
                )}
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-white truncate">
                    {item.label ||
                      (item.type === 'image'
                        ? 'Gambar Tugas'
                        : item.type === 'video'
                        ? 'Video Tugas'
                        : 'Link Tugas')}
                  </div>
                  <div className="text-[11px] text-slate-400 truncate">
                    {item.url.startsWith('data:')
                      ? `File terunggah (${Math.round(item.url.length / 1024)} KB)`
                      : item.url}
                  </div>
                </div>
              </div>
              <button
                type="button"
                aria-label={`Hapus media ${item.label || item.type}`}
                onClick={() => onChange(media.filter((m) => m.id !== item.id))}
                className="p-1.5 text-rose-400 hover:bg-rose-500/15 rounded-lg transition shrink-0"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
