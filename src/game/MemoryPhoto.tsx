import { useEffect, useRef, useState } from "react";
import { Camera, LoaderCircle, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { prepareAlbumPhoto, readAlbumPhoto, removeAlbumPhoto, saveAlbumPhoto } from "./albumPhotos";
import { albumPhotoText } from "./content";

const PHOTO_CHANGED = "nh-album-photo-changed";

export function MemoryPhoto({
  id,
  title,
  fallback,
  compact = false,
}: {
  id: string;
  title: string;
  fallback?: string | undefined;
  compact?: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [photo, setPhoto] = useState<Blob | null>(null);
  const [url, setUrl] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    let sequence = 0;
    const refresh = async () => {
      const current = ++sequence;
      try {
        const next = await readAlbumPhoto(id);
        if (active && current === sequence) setPhoto(next);
      } catch {
        if (active) setMessage(albumPhotoText.loadError);
      }
    };
    const changed = (event: Event) => {
      if ((event as CustomEvent<string>).detail === id) void refresh();
    };
    void refresh();
    window.addEventListener(PHOTO_CHANGED, changed);
    return () => {
      active = false;
      window.removeEventListener(PHOTO_CHANGED, changed);
    };
  }, [id]);

  useEffect(() => {
    if (!photo) {
      setUrl(null);
      return;
    }
    const objectUrl = URL.createObjectURL(photo);
    setUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [photo]);

  const upload = async (file: File) => {
    setBusy(true);
    setMessage("");
    setConfirmRemove(false);
    try {
      const blob = await prepareAlbumPhoto(file);
      await saveAlbumPhoto(id, blob);
      window.dispatchEvent(new CustomEvent(PHOTO_CHANGED, { detail: id }));
      setMessage(albumPhotoText.saved);
    } catch (error) {
      setMessage(error instanceof Error && error.message.startsWith("Escolha") ? error.message : albumPhotoText.error);
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    setBusy(true);
    try {
      await removeAlbumPhoto(id);
      window.dispatchEvent(new CustomEvent(PHOTO_CHANGED, { detail: id }));
      setConfirmRemove(false);
      setMessage(albumPhotoText.removed);
    } catch {
      setMessage(albumPhotoText.error);
    } finally {
      setBusy(false);
    }
  };

  const image = url || fallback;
  if (compact) {
    if (!image) return null;
    return (
      <div className="relative w-full mb-3">
        <img src={image} alt={url ? `Foto pessoal — ${title}` : "Foto da aventura na montanha-russa"} className="w-full aspect-video object-cover rounded-lg bg-night" />
        <span className="absolute top-2 right-2 text-[10px] px-2 py-0.5 rounded-full bg-night/80 text-gold border border-gold/40 font-semibold">
          {url ? "📸 Foto real" : "🎢 Aventura"}
        </span>
      </div>
    );
  }
  return (
    <div className="w-full text-left" aria-label={`Foto de ${title}`}>
      {image && <img src={image} alt={url ? `Foto pessoal — ${title}` : "Foto da aventura na montanha-russa"} className="w-full aspect-video object-contain rounded-md bg-night mb-3" />}
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" aria-label={`Escolher foto para ${title}`} onChange={(event) => {
        const file = event.currentTarget.files?.[0];
        event.currentTarget.value = "";
        if (file) void upload(file);
      }} />
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" variant="outline" disabled={busy} onClick={() => input.current?.click()} title={photo ? albumPhotoText.replace : albumPhotoText.add}>
          {busy ? <LoaderCircle className="motion-safe:animate-spin" /> : <Camera />}
          {busy ? albumPhotoText.saving : photo ? albumPhotoText.replace : albumPhotoText.add}
        </Button>
        {photo && <Button size="icon" variant="ghost" disabled={busy} aria-label={albumPhotoText.remove} title={albumPhotoText.remove} onClick={() => setConfirmRemove(true)}><Trash2 /></Button>}
      </div>
      {confirmRemove && <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
        <span>{albumPhotoText.confirm}</span>
        <Button size="sm" variant="destructive" disabled={busy} onClick={() => void remove()}><Trash2 />Remover</Button>
        <Button size="sm" variant="ghost" disabled={busy} onClick={() => setConfirmRemove(false)}>{albumPhotoText.cancel}</Button>
      </div>}
      <p role="status" className="text-xs text-muted-foreground mt-1 min-h-4">{message}</p>
    </div>
  );
}