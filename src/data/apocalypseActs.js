import act1Flag from "@/assets/scenes/apocalypse-act-1.webp";
import act2Flag from "@/assets/scenes/apocalypse-act-2.webp";
import act3Flag from "@/assets/scenes/apocalypse-act-3.webp";
import act4Flag from "@/assets/scenes/apocalypse-act-4.webp";

/**
 * Temas visuales de los cuatro actos de Apocalipsis.
 *
 * Cada acto agrupa sus escenas en el menu de Escenas y ademas viste el panel
 * y la ficha del jinete correspondiente con su bandera.
 */
export const APOCALYPSE_ACT_THEMES = {
  1: {
    id: 1,
    groupKey: "apocalypse_act_1",
    flag: act1Flag,
    nameKey: "sceneGroupApocAct1",
    nameEn: "Act 1 – Pestilence",
    bossIds: ["plague_horsemen", "plague_horsemen_final"],
    accent: "#22c55e",
    glow: "rgba(34, 197, 94, 0.45)",
    bannerGradient: "linear-gradient(180deg, rgba(21, 128, 61, 0.55), rgba(2, 6, 23, 0.94))",
    modalGradient: "linear-gradient(180deg, rgba(21, 128, 61, 0.62), rgba(2, 6, 23, 0.93))",
    portraitGradient: "linear-gradient(180deg, rgba(21, 128, 61, 0.2) 0%, rgba(2, 6, 23, 0.36) 54%, rgba(2, 6, 23, 0.84) 100%)",
    portraitPosition: "center 35%",
    sceneTheme: {
      header: "border-emerald-700/60 bg-emerald-950/40 text-emerald-100",
      card: "border-emerald-800/60 bg-emerald-950/30",
      title: "text-emerald-100",
      description: "text-emerald-100/75",
      button: "bg-emerald-700 hover:bg-emerald-600 focus-visible:ring-emerald-300",
    },
  },
  2: {
    id: 2,
    groupKey: "apocalypse_act_2",
    flag: act2Flag,
    nameKey: "sceneGroupApocAct2",
    nameEn: "Act 2 – War",
    bossIds: ["war_horsemen", "war_horsemen_final"],
    accent: "#f97316",
    glow: "rgba(249, 115, 22, 0.45)",
    bannerGradient: "linear-gradient(180deg, rgba(154, 52, 18, 0.58), rgba(2, 6, 23, 0.94))",
    modalGradient: "linear-gradient(180deg, rgba(154, 52, 18, 0.64), rgba(2, 6, 23, 0.93))",
    portraitGradient: "linear-gradient(180deg, rgba(154, 52, 18, 0.22) 0%, rgba(2, 6, 23, 0.4) 54%, rgba(2, 6, 23, 0.86) 100%)",
    portraitPosition: "center 36%",
    sceneTheme: {
      header: "border-orange-700/60 bg-orange-950/40 text-orange-100",
      card: "border-orange-800/60 bg-orange-950/30",
      title: "text-orange-100",
      description: "text-orange-100/75",
      button: "bg-orange-700 hover:bg-orange-600 focus-visible:ring-orange-300",
    },
  },
  3: {
    id: 3,
    groupKey: "apocalypse_act_3",
    flag: act3Flag,
    nameKey: "sceneGroupApocAct3",
    nameEn: "Act 3 – Famine",
    bossIds: ["famine_horsemen", "famine_horsemen_final", "famine_horsemen_rematch"],
    accent: "#38bdf8",
    glow: "rgba(56, 189, 248, 0.45)",
    bannerGradient: "linear-gradient(180deg, rgba(12, 74, 110, 0.58), rgba(2, 6, 23, 0.94))",
    modalGradient: "linear-gradient(180deg, rgba(12, 74, 110, 0.64), rgba(2, 6, 23, 0.93))",
    portraitGradient: "linear-gradient(180deg, rgba(12, 74, 110, 0.22) 0%, rgba(2, 6, 23, 0.4) 54%, rgba(2, 6, 23, 0.86) 100%)",
    portraitPosition: "center 34%",
    sceneTheme: {
      header: "border-sky-700/60 bg-sky-950/40 text-sky-100",
      card: "border-sky-800/60 bg-sky-950/30",
      title: "text-sky-100",
      description: "text-sky-100/75",
      button: "bg-sky-700 hover:bg-sky-600 focus-visible:ring-sky-300",
    },
  },
  4: {
    id: 4,
    groupKey: "apocalypse_act_4",
    flag: act4Flag,
    nameKey: "sceneGroupApocAct4",
    nameEn: "Act 4 – Death",
    bossIds: ["death_horsemen_final"],
    accent: "#94a3b8",
    glow: "rgba(148, 163, 184, 0.45)",
    bannerGradient: "linear-gradient(180deg, rgba(51, 65, 85, 0.58), rgba(2, 6, 23, 0.94))",
    modalGradient: "linear-gradient(180deg, rgba(51, 65, 85, 0.64), rgba(2, 6, 23, 0.93))",
    portraitGradient: "linear-gradient(180deg, rgba(51, 65, 85, 0.24) 0%, rgba(2, 6, 23, 0.42) 54%, rgba(2, 6, 23, 0.86) 100%)",
    portraitPosition: "center 30%",
    sceneTheme: {
      header: "border-slate-600/70 bg-slate-900/60 text-slate-100",
      card: "border-slate-700/70 bg-slate-900/40",
      title: "text-slate-100",
      description: "text-slate-300/80",
      button: "bg-slate-700 hover:bg-slate-600 focus-visible:ring-slate-300",
    },
  },
};

export function getApocalypseActTheme(act) {
  return APOCALYPSE_ACT_THEMES[Number(act)] || null;
}

export function getApocalypseActThemeByGroupKey(groupKey) {
  return Object.values(APOCALYPSE_ACT_THEMES)
    .find((theme) => theme.groupKey === groupKey) || null;
}

export function getApocalypseBossTheme(enemyId) {
  return Object.values(APOCALYPSE_ACT_THEMES)
    .find((theme) => theme.bossIds.includes(enemyId)) || null;
}
