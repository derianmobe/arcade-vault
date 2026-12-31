"use client";

import Link from "next/link";
import type { MouseEvent } from "react";
import type { Game } from "@/lib/games";

const BUTTON_VARIANT: Partial<Record<Game["color"], string>> = {
  magenta: "magenta",
  yellow: "yellow",
};

function tilt(e: MouseEvent<HTMLAnchorElement>) {
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  const px = (e.clientX - r.left) / r.width - 0.5;
  const py = (e.clientY - r.top) / r.height - 0.5;
  el.style.transform = `translateY(-6px) rotateX(${-py * 6}deg) rotateY(${px * 8}deg)`;
}

function resetTilt(e: MouseEvent<HTMLAnchorElement>) {
  e.currentTarget.style.transform = "";
}

export function GameCard({ game }: { game: Game }) {
  return (
    <Link
      href={`/juegos/${game.id}`}
      className="card"
      onMouseMove={tilt}
      onMouseLeave={resetTilt}
      // A hidden route keeps its DOM, so drop the tilt before navigating.
      onClick={resetTilt}
    >
      <div className="cover">
        <div className={`cover-bg ${game.cover}`} />
        <div className="label">{game.cat}</div>
      </div>
      <div className="meta">
        <div className="title">{game.title}</div>
        <div className="desc">{game.short}</div>
        <div className="row">
          <div className="score-badge">
            <span>MEJOR PUNTUACIÓN</span>
            <b>{game.best.toLocaleString("es-ES")}</b>
          </div>
          {/* The whole card is the link; this only looks like a button. */}
          <span className={`btn ${BUTTON_VARIANT[game.color] ?? ""}`}>
            JUGAR
          </span>
        </div>
      </div>
    </Link>
  );
}
