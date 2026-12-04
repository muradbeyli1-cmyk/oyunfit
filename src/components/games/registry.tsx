"use client";
import type { ReactNode } from "react";
import type { EngineProps } from "./utils";
import McqEngine from "./mcq";
import * as G from "./generators";
import { CardsEngine, SeqEngine, PatternEngine, FindEngine } from "./engines";
import { TrackEngine, CountEngine, BirdsEngine } from "./moving";
import { HanoiEngine, MastermindEngine, TangramEngine } from "./puzzles";

type Eng = (p: EngineProps) => ReactNode;
const mcq =
  (make: G.GenFactory, rounds = 10): Eng =>
  (p) => <McqEngine {...p} make={make} rounds={rounds} />;

export const ENGINES: Record<string, Eng> = {
  // Diqqət
  "gozumden-qacmaz": mcq(G.gozumdenQacmaz),
  "deve-cuce": mcq(G.deveCuce, 14),
  "reng-qarisigi": mcq(G.rengQarisigi, 12),
  "pes-pese": mcq(G.pesPese, 14),
  "tek-cut": mcq(G.tekCut, 14),
  "dagin-otaq": (p) => <FindEngine {...p} mode="room" />,
  "ucan-quslar": (p) => <BirdsEngine {...p} />,
  izle: (p) => <TrackEngine {...p} />,
  "eyni-tap": mcq(G.eyniTap),
  "cutu-yoxdur": mcq(G.cutuYoxdur),
  "ededleri-sirala": (p) => <FindEngine {...p} mode="order" />,
  // Yaddaş
  "yaddas-kartlari": (p) => <CardsEngine {...p} />,
  "yuz-tanima": mcq(G.gordumGormedim("faces"), 12),
  "renkli-lampalar": (p) => <SeqEngine {...p} kind="lamps" />,
  aletlerim: (p) => <SeqEngine {...p} kind="instruments" />,
  "qus-sesleri": (p) => <SeqEngine {...p} kind="birds" />,
  "sesli-reqemler": mcq(G.reqemleriXatirla("speech"), 6),
  "reqemleri-xatirla": mcq(G.reqemleriXatirla("digits"), 8),
  "herfleri-xatirla": mcq(G.reqemleriXatirla("letters"), 8),
  "soz-yaddasi": mcq(G.sozYaddasi, 8),
  "gorsel-xatirlama": mcq(G.gorselXatirlama, 6),
  "gordum-gormedim": mcq(G.gordumGormedim("items"), 12),
  "sekiller-ve-reng": mcq(G.sekillerVeReng, 8),
  "naxis-xatirlama": (p) => <PatternEngine {...p} mode="pattern" />,
  "xerite-xatirlama": (p) => <PatternEngine {...p} mode="map" />,
  "ciz-gorek": (p) => <PatternEngine {...p} mode="path" />,
  "coxlu-is": mcq(G.coxluIs, 8),
  "sekil-tanima": mcq(G.sekilTanima, 8),
  // Məntiq
  "mentiq-toplari": (p) => <MastermindEngine {...p} />,
  kuleler: (p) => <HanoiEngine {...p} />,
  "kub-sayi": mcq(G.kubSayi),
  "muqayise-operatorlari": mcq(G.muqayise, 12),
  "hereketli-toplar": (p) => <CountEngine {...p} />,
  "serti-ifadeler": mcq(G.sertliIfadeler, 14),
  "reng-coxlugu": mcq(G.rengCoxlugu),
  "emeliyyati-dogrula": mcq(G.emeliyyatiDogrula, 14),
  "riyaziyyat-oyunu": mcq(G.riyaziyyatOyunu, 12),
  "onu-tap": (p) => <FindEngine {...p} mode="ten" />,
  "interaktiv-zeka": mcq(G.interaktivZeka),
  // Vizual
  tangram: (p) => <TangramEngine {...p} />,
  aynalama: mcq(G.aynalama),
  "cevir-tap": mcq(G.cevirTap),
  "sag-el-sol-el": mcq(G.sagElSolEl, 12),
  "murekkeb-fiqurlar": mcq(G.murekkebFiqurlar),
  "kolgeni-tap": mcq(G.kolgeniTap),
  "ferqli-sekli-tap": mcq(G.ferqliSekliTap),
  "eksik-hisseni-tap": mcq(G.eksikHisse),
  // Sözlü
  adlandirma: mcq(G.adlandirma),
  "eyni-zidd-menali": mcq(G.eyniZidd),
  "sozu-tamamla": mcq(G.sozuTamamla),
  "gizli-sozu-tap": mcq(G.gizliSoz),
  tesnifat: mcq(G.tesnifat),
  "elaqeni-tap": mcq(G.elaqeniTap),
  "vizual-tesvir": mcq(G.vizualTesvir),
  "tap-gorek": mcq(G.tapGorek),
};

export function timeLimitOf(gameId: string, cat: string): number {
  if (["kuleler", "mentiq-toplari", "tangram", "xerite-xatirlama"].includes(gameId)) return 240;
  if (["izle", "hereketli-toplar", "ucan-quslar"].includes(gameId)) return 120;
  if (cat === "yaddas") return 180;
  return 120;
}
