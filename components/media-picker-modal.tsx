"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Cropper, { type Area } from "react-easy-crop";
import { Image as ImageIcon, Link as LinkIcon, Palette, Upload, X } from "lucide-react";
import { BANNER_PRESETS } from "@/lib/banner";
import { Button } from "./ui/primitives";

type Mode = "avatar" | "banner";
type Tab = "upload" | "url" | "gradient";

interface Props {
  open: boolean;
  mode: Mode;
  initial?: string;
  onClose: () => void;
  onSave: (value: string | undefined) => void;
}

const MAX_AVATAR_BYTES = 2 * 1024 * 1024;
const MAX_BANNER_BYTES = 4 * 1024 * 1024;

export function MediaPickerModal({ open, mode, initial, onClose, onSave }: Props) {
  const [tab, setTab] = useState<Tab>("upload");
  const [src, setSrc] = useState<string | null>(null); // image src to crop (data URL or remote URL)
  const [isGif, setIsGif] = useState(false);
  const [urlInput, setUrlInput] = useState("");
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedArea, setCroppedArea] = useState<Area | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  // Reset on open.
  useEffect(() => {
    if (!open) return;
    setTab(mode === "banner" && initial?.startsWith("gradient:") ? "gradient" : "upload");
    setSrc(null);
    setIsGif(false);
    setUrlInput(initial && !initial.startsWith("gradient:") && !initial.startsWith("data:") ? initial : "");
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setCroppedArea(null);
    setError(null);
  }, [open, initial, mode]);

  if (!open) return null;

  function pickFile(files: FileList | null) {
    const file = files?.[0];
    if (!file) return;
    const max = mode === "avatar" ? MAX_AVATAR_BYTES : MAX_BANNER_BYTES;
    if (file.size > max) {
      setError(`Image must be under ${Math.round(max / 1024 / 1024)} MB.`);
      return;
    }
    setError(null);
    const gif = file.type === "image/gif";
    setIsGif(gif);
    const reader = new FileReader();
    reader.onload = () => setSrc(reader.result as string);
    reader.readAsDataURL(file);
  }

  async function commitUpload() {
    if (!src) return;
    // GIFs / animated images skip cropping so animation is preserved.
    if (isGif) {
      onSave(src);
      onClose();
      return;
    }
    if (!croppedArea) {
      onSave(src);
      onClose();
      return;
    }
    try {
      const cropped = await cropToDataUrl(src, croppedArea, mode);
      onSave(cropped);
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not crop image.");
    }
  }

  function commitUrl() {
    const v = urlInput.trim();
    if (!v) {
      setError("Paste an image URL.");
      return;
    }
    if (!/^https?:\/\//.test(v)) {
      setError("URL must start with http:// or https://");
      return;
    }
    onSave(v);
    onClose();
  }

  function commitGradient(key: string) {
    onSave(`gradient:${key}`);
    onClose();
  }

  const aspect = mode === "avatar" ? 1 : 3.5;
  const tabs: { id: Tab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: "upload", label: "Upload", icon: Upload },
    { id: "url", label: "URL", icon: LinkIcon },
  ];
  if (mode === "banner") tabs.push({ id: "gradient", label: "Gradient", icon: Palette });

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-xl border border-line bg-bg-elevated shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-line-subtle px-4 py-3">
          <div className="text-sm font-medium text-ink-primary">
            {mode === "avatar" ? "Profile picture" : "Banner"}
          </div>
          <button onClick={onClose} className="text-ink-tertiary hover:text-ink-primary">
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-line-subtle bg-bg-base/40 px-2">
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => {
                  setTab(t.id);
                  setError(null);
                }}
                className={`flex items-center gap-1.5 border-b-2 px-3 py-2 text-xs transition ${
                  active
                    ? "border-accent text-ink-primary"
                    : "border-transparent text-ink-tertiary hover:text-ink-secondary"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="p-4">
          {tab === "upload" && (
            <div>
              {!src ? (
                <button
                  onClick={() => fileRef.current?.click()}
                  className="grid w-full place-items-center gap-2 rounded-lg border border-dashed border-line-subtle bg-bg-base/30 py-10 text-ink-tertiary transition hover:border-accent/50 hover:text-ink-secondary"
                >
                  <ImageIcon className="h-6 w-6" />
                  <div className="text-xs">Click to choose an image or GIF</div>
                  <div className="text-[10px] text-ink-muted">
                    PNG, JPG, GIF, WebP · max {mode === "avatar" ? "2" : "4"} MB
                  </div>
                </button>
              ) : (
                <div>
                  {isGif ? (
                    <div className="grid place-items-center rounded-lg border border-line-subtle bg-bg-base/30 p-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={src}
                        alt="GIF preview"
                        className={`max-h-72 ${mode === "avatar" ? "w-44 rounded-full object-cover" : "w-full rounded-md"}`}
                      />
                      <div className="mt-2 text-[10px] text-ink-tertiary">
                        Animated — cropping disabled to preserve animation.
                      </div>
                    </div>
                  ) : (
                    <div>
                      <div
                        className="relative overflow-hidden rounded-lg border border-line-subtle bg-black/40"
                        style={{ height: 260 }}
                      >
                        <Cropper
                          image={src}
                          crop={crop}
                          zoom={zoom}
                          aspect={aspect}
                          cropShape={mode === "avatar" ? "round" : "rect"}
                          showGrid={false}
                          onCropChange={setCrop}
                          onZoomChange={setZoom}
                          onCropComplete={(_a, areaPx) => setCroppedArea(areaPx)}
                        />
                      </div>
                      <div className="mt-3 flex items-center gap-2">
                        <span className="font-mono text-[10px] uppercase tracking-wider text-ink-tertiary">
                          Zoom
                        </span>
                        <input
                          type="range"
                          min={1}
                          max={3}
                          step={0.01}
                          value={zoom}
                          onChange={(e) => setZoom(Number(e.target.value))}
                          className="flex-1 accent-accent"
                        />
                      </div>
                    </div>
                  )}
                  <div className="mt-3 flex justify-between">
                    <button
                      onClick={() => {
                        setSrc(null);
                        setIsGif(false);
                        if (fileRef.current) fileRef.current.value = "";
                      }}
                      className="text-xs text-ink-tertiary hover:text-ink-primary"
                    >
                      Choose a different image
                    </button>
                  </div>
                </div>
              )}
              <input
                ref={fileRef}
                type="file"
                accept="image/png,image/jpeg,image/gif,image/webp"
                className="hidden"
                onChange={(e) => pickFile(e.target.files)}
              />
            </div>
          )}

          {tab === "url" && (
            <div className="space-y-3">
              <div>
                <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-ink-tertiary">
                  Image or GIF URL
                </label>
                <input
                  value={urlInput}
                  onChange={(e) => {
                    setUrlInput(e.target.value);
                    setError(null);
                  }}
                  placeholder="https://…"
                  className="w-full rounded-lg border border-line bg-bg-base px-3 py-2 text-sm text-ink-primary placeholder:text-ink-muted focus:border-accent/60 focus:outline-none focus:ring-1 focus:ring-accent/30"
                />
              </div>
              {urlInput && /^https?:\/\//.test(urlInput) && (
                <div className="grid place-items-center rounded-lg border border-line-subtle bg-bg-base/30 p-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={urlInput}
                    alt="URL preview"
                    className={`max-h-60 ${
                      mode === "avatar" ? "h-32 w-32 rounded-full object-cover" : "w-full rounded-md"
                    }`}
                    onError={() => setError("Could not load that URL.")}
                  />
                </div>
              )}
              <div className="text-[10px] text-ink-muted">
                URLs are stored as-is; no cropping. Animated GIFs work fine.
              </div>
            </div>
          )}

          {tab === "gradient" && mode === "banner" && (
            <div>
              <div className="mb-2 font-mono text-[10px] uppercase tracking-wider text-ink-tertiary">
                Pick a gradient
              </div>
              <div className="grid grid-cols-3 gap-2">
                {Object.entries(BANNER_PRESETS).map(([key, css]) => {
                  const active = initial === `gradient:${key}`;
                  return (
                    <button
                      key={key}
                      onClick={() => commitGradient(key)}
                      className={`h-16 w-full rounded-md border transition ${
                        active ? "border-accent ring-1 ring-accent/50" : "border-line hover:border-ink-muted"
                      }`}
                      style={{ backgroundImage: css }}
                      aria-label={`${key} banner`}
                      title={key}
                    />
                  );
                })}
              </div>
            </div>
          )}

          {error && <div className="mt-2 text-[11px] text-danger">{error}</div>}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-line-subtle px-4 py-3">
          {initial ? (
            <button
              onClick={() => {
                onSave(undefined);
                onClose();
              }}
              className="text-xs text-danger hover:underline"
            >
              Remove
            </button>
          ) : (
            <span />
          )}
          <div className="flex gap-2">
            <Button onClick={onClose} variant="ghost">Cancel</Button>
            {tab === "upload" && (
              <Button onClick={commitUpload} variant="primary" disabled={!src}>
                Save
              </Button>
            )}
            {tab === "url" && (
              <Button onClick={commitUrl} variant="primary">
                Save
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Crop helpers ---------------- */

async function cropToDataUrl(src: string, area: Area, mode: Mode): Promise<string> {
  const img = await loadImage(src);
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(area.width));
  canvas.height = Math.max(1, Math.round(area.height));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");
  ctx.drawImage(
    img,
    area.x,
    area.y,
    area.width,
    area.height,
    0,
    0,
    canvas.width,
    canvas.height
  );
  // Avatars stay small to fit in localStorage.
  if (mode === "avatar" && (canvas.width > 512 || canvas.height > 512)) {
    const out = document.createElement("canvas");
    const scale = 512 / Math.max(canvas.width, canvas.height);
    out.width = Math.round(canvas.width * scale);
    out.height = Math.round(canvas.height * scale);
    const octx = out.getContext("2d");
    if (!octx) throw new Error("Canvas unavailable");
    octx.drawImage(canvas, 0, 0, out.width, out.height);
    return out.toDataURL("image/jpeg", 0.92);
  }
  return canvas.toDataURL("image/jpeg", 0.92);
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not load image"));
    img.src = src;
  });
}
