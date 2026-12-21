"use client"

import { useState, type ReactNode } from "react"
import {
  Dialog,
  DialogClose,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { XIcon } from "lucide-react"
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"
import { cn } from "@/lib/utils"

/** Click-to-enlarge wrapper for site illustrations (portraits, places, covers). */
export function ZoomableImage({
  src,
  alt,
  className,
  imgClassName,
  width,
  height,
  loading = "lazy",
  decoding = "async",
  caption,
  fallback,
}: {
  src: string
  alt: string
  className?: string
  imgClassName?: string
  width?: number
  height?: number
  loading?: "lazy" | "eager"
  decoding?: "async" | "auto" | "sync"
  caption?: string
  fallback?: ReactNode
}) {
  const [open, setOpen] = useState(false)
  const [failedSrc, setFailedSrc] = useState<string>()
  const label = alt || caption || "Увеличить изображение"

  if (fallback && src === failedSrc) return fallback

  return (
    <>
      <button
        type="button"
        className={cn("zoomable-image-trigger", className)}
        onClick={() => setOpen(true)}
        aria-label={label}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={alt}
          width={width}
          height={height}
          loading={loading}
          decoding={decoding}
          draggable={false}
          className={imgClassName}
          onError={fallback ? () => { setOpen(false); setFailedSrc(src) } : undefined}
        />
        <span className="zoomable-image-hint" aria-hidden="true">
          Увеличить
        </span>
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogPortal>
          <DialogOverlay className="z-[100] bg-black/80 supports-backdrop-filter:backdrop-blur-sm" />
          <DialogPrimitive.Popup
            data-slot="dialog-content"
            className="zoomable-image-dialog fixed top-1/2 left-1/2 z-[110] w-full max-w-[min(96vw,920px)] -translate-x-1/2 -translate-y-1/2 border-0 bg-transparent p-3 outline-none"
          >
            <DialogTitle className="sr-only">{label}</DialogTitle>
            <DialogDescription className="sr-only">
              Увеличенное изображение. Закройте окно, чтобы вернуться.
            </DialogDescription>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={src}
              alt={alt}
              className="zoomable-image-full"
              decoding="async"
              draggable={false}
            />
            {caption ? <p className="zoomable-image-caption">{caption}</p> : null}
            <DialogClose
              render={
                <Button
                  variant="ghost"
                  className="absolute top-2 right-2 text-[#f7efd8] hover:bg-[#10281fcc]"
                  size="icon-sm"
                />
              }
            >
              <XIcon />
              <span className="sr-only">Закрыть</span>
            </DialogClose>
          </DialogPrimitive.Popup>
        </DialogPortal>
      </Dialog>
    </>
  )
}
