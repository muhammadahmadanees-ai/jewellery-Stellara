"use client";
import {useDialog} from './useDialog';
import StoreImage from './StoreImage';

import { useRef, useState, useEffect, useCallback } from "react";

const Lightbox = ({ img, images = [], name="Jewellery", onClose }) => {
  const panel=useRef(null);
  useDialog(panel,true,onClose);
  const allImgs = images.length > 0 ? images : (img ? [img] : []);
  const startIdx = allImgs.indexOf(img);
  const [idx, setIdx] = useState(startIdx >= 0 ? startIdx : 0);

  const current = allImgs[idx] || img;
  const hasMultiple = allImgs.length > 1;

  const goPrev = useCallback(() => setIdx(i => (i - 1 + allImgs.length) % allImgs.length), [allImgs.length]);
  const goNext = useCallback(() => setIdx(i => (i + 1) % allImgs.length), [allImgs.length]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "ArrowLeft")  goPrev();
      if (e.key === "ArrowRight") goNext();

    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [goPrev, goNext, onClose]);

  const arrowBtn = (side, handler, label, char) => (
    <button
      aria-label={label}
      onClick={(e) => { e.stopPropagation(); handler(); }}
      style={{
        position: "fixed",
        [side]: "20px",
        top: "50%",
        transform: "translateY(-50%)",
        background: "rgba(0,0,0,0.55)",
        color: "#fff",
        border: "none",
        borderRadius: "50%",
        width: "52px",
        height: "52px",
        fontSize: "1.8rem",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: "pointer",
        zIndex: 3100,
        backdropFilter: "blur(6px)",
        transition: "background 0.18s, transform 0.18s",
        lineHeight: 1,
        userSelect: "none",
      }}
      onMouseEnter={e => { e.currentTarget.style.background = "rgba(139,26,26,0.85)"; e.currentTarget.style.transform = "translateY(-50%) scale(1.1)"; }}
      onMouseLeave={e => { e.currentTarget.style.background = "rgba(0,0,0,0.55)"; e.currentTarget.style.transform = "translateY(-50%) scale(1)"; }}
    >{char}</button>
  );

  return (
    <div
      ref={panel} className="modal show" role="dialog" aria-modal="true" aria-label="Jewellery gallery"
      style={{ zIndex: 3000, alignItems: "center", justifyContent: "center", padding: 0 }}
      onClick={onClose}
    >
      <button type="button" aria-label="Close gallery"
        onClick={onClose}
        style={{
          background:"transparent",border:0,position: "fixed", top: "20px", right: "30px",
          fontSize: "40px", color: "#fff", cursor: "pointer",
          zIndex: 3100, textShadow: "0 0 10px rgba(0,0,0,0.6)",
          lineHeight: 1, userSelect: "none",
        }}
      >&times;</button>

      {hasMultiple && arrowBtn("left",  goPrev, "Previous image", "\u2039")}

      <StoreImage slot={1920}
        src={current}
        alt={name+" view "+(idx+1)} loading="eager"
        style={{ maxWidth: "90vw", maxHeight: "90vh", objectFit: "contain", cursor: "zoom-out", zIndex: 3050, position: "relative" }}
        onClick={(e) => e.stopPropagation()}
      />

      {hasMultiple && arrowBtn("right", goNext, "Next image", "\u203a")}

      {hasMultiple && (
        <div style={{
          position: "fixed", bottom: "28px", left: "50%", transform: "translateX(-50%)",
          display: "flex", flexDirection: "column", alignItems: "center", gap: "10px",
          zIndex: 3100,
        }}>
          <div style={{ display: "flex", gap: "2px", maxWidth:"90vw", overflowX:"auto", padding:"7px" }}>
            {allImgs.map((_, i) => (
              <button type="button" aria-label={"Show image "+(i+1)} aria-pressed={idx===i} key={i}
                onClick={(e) => { e.stopPropagation(); setIdx(i); }}
                style={{
                  border:"8px solid transparent", backgroundClip:"padding-box", flexShrink:0, padding:0, width: i === idx ? "38px" : "24px",
                  height: "24px",
                  borderRadius: "4px",
                  backgroundColor: i === idx ? "#8B1A1A" : "rgba(255,255,255,0.55)",
                  cursor: "pointer",
                  transition: "all 0.25s ease",
                  display: "inline-block",
                  boxShadow: "0 1px 4px rgba(0,0,0,0.4)",
                }}
              />
            ))}
          </div>
          <span aria-live="polite" style={{
            background: "rgba(0,0,0,0.5)", color: "#fff",
            fontSize: "0.75rem", fontWeight: "600",
            padding: "4px 12px", borderRadius: "20px",
            backdropFilter: "blur(4px)", letterSpacing: "1px",
          }}>
            {idx + 1} / {allImgs.length}
          </span>
        </div>
      )}
    </div>
  );
};

export default Lightbox;
