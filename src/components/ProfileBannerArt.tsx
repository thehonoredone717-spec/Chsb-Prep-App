import { Sparkles } from 'lucide-react';
import { STORE_BANNER_MAP, StoreBannerItem } from '../utils/xpAndStore';

interface ProfileBannerArtProps {
  bannerId?: string;
  className?: string;
  interactive?: boolean;
}

interface BannerVisualConfig {
  src: string;
  isDirect: boolean;
  flipX?: boolean;
  filterClass?: string;
  positionClass?: string;
  blendClass?: string;
}

const RASTER_BANNER_IMAGES: Record<string, string> = {
  banner_jjk_malevolent_shrine: '/src/assets/images/pure_malevolent_shrine_1796114374352.jpg',
  banner_jjk_lapse_blue: '/src/assets/images/pure_lapse_blue_1796114335049.jpg',
  banner_jjk_reversal_red: '/src/assets/images/pure_reversal_red_1796114352614.jpg',
  banner_jjk_divine_flame: '/src/assets/images/single_fuga_arrow_1796180554369.jpg',
  banner_jjk_black_flash: '/src/assets/images/pure_black_flash_1796114402294.jpg',
  banner_jjk_hollow_purple: '/src/assets/images/hollow_purple_sun_1796180289786.jpg',
  banner_jjk_hollow_purple_fusion: '/src/assets/images/hollow_purple_sun_1796180289786.jpg',
  banner_jjk_infinite_void: '/src/assets/images/infinite_void_banner_1796144131460.jpg',
  banner_jjk_chimera_garden: '/src/assets/images/chimera_shadow_banner_1796144130429.jpg',
  banner_jjk_authentic_love: '/src/assets/images/authentic_love_banner_1796144130932.jpg',
  banner_jjk_deadly_sentencing: '/src/assets/images/deadly_sentencing_banner_1796144130730.jpg',
  banner_jjk_mahoraga_wheel: '/src/assets/images/mahoraga_dharma_wheel_1796180290982.jpg',
  banner_jjk_idle_death_gamble: '/src/assets/images/idle_death_gamble_1796180290566.jpg',
  banner_jjk_shibuya_incident: '/src/assets/images/shibuya_midnight_veil_1796180554748.jpg',
  banner_jjk_star_rage_gravity: '/src/assets/images/cosmic_singularity_nebula_1796180555907.jpg',
  banner_nebula_odyssey: '/src/assets/images/cosmic_singularity_nebula_1796180555907.jpg',
  banner_jade_dragon: '/src/assets/images/imperial_dragon_phoenix_1796180556587.jpg',
  banner_golden_phoenix: '/src/assets/images/imperial_dragon_phoenix_1796180556587.jpg',
  banner_sakura_night: '/src/assets/images/sakura_torii_shrine_1796180557773.jpg',
  banner_sakura_temple: '/src/assets/images/sakura_torii_shrine_1796180557773.jpg',
  banner_uz_registan_dawn: '/src/assets/images/registan_samarkand_dawn_1796180557832.jpg',
  banner_samarkand_tile: '/src/assets/images/samarkand_tile_banner_1796144131899.jpg',
  banner_celestial_crown: '/src/assets/images/celestial_crown_banner_1796144131525.jpg',
  banner_solar_eclipse: '/src/assets/images/solar_eclipse_corona_1796180291469.jpg',
  banner_shadow_monarch: '/src/assets/images/shadow_monarch_abyss_1796180291958.jpg',
  banner_uz_observatory_stars: '/src/assets/images/ulugbek_star_chart_1796180292415.jpg',
};

const HUE_VARIANTS = [
  'hue-rotate-0',
  'hue-rotate-30',
  'hue-rotate-60',
  'hue-rotate-90',
  '-hue-rotate-30',
  '-hue-rotate-60',
] as const;

const POSITION_VARIANTS = [
  'object-center',
  'object-top',
  'object-bottom',
  'object-left',
  'object-right',
] as const;

function hashBannerId(id: string): number {
  let h = 2166136261;
  for (let i = 0; i < id.length; i += 1) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function resolveThemedBannerVisual(banner: StoreBannerItem): BannerVisualConfig {
  const directSrc = RASTER_BANNER_IMAGES[banner.id];
  if (directSrc) {
    return {
      src: directSrc,
      isDirect: true,
      flipX: banner.id === 'banner_jjk_divine_flame',
      positionClass: 'object-center',
    };
  }

  const id = banner.id;
  const motif = banner.artMotif;
  const seed = hashBannerId(id);
  const flipX = seed % 3 === 0;
  const positionClass = POSITION_VARIANTS[seed % POSITION_VARIANTS.length];
  const hueClass = HUE_VARIANTS[seed % HUE_VARIANTS.length];

  if (id.includes('uz_') || motif === 'samarkand_dome') {
    return {
      src: id.includes('bukhara')
        ? '/src/assets/images/samarkand_tile_banner_1796144131899.jpg'
        : '/src/assets/images/registan_samarkand_dawn_1796180557832.jpg',
      isDirect: false,
      flipX,
      positionClass,
      filterClass: `${hueClass} saturate-125 contrast-105`,
      blendClass: 'opacity-85',
    };
  }

  if (
    id.includes('cyber') ||
    id.includes('matrix') ||
    id.includes('python') ||
    id.includes('tokyo') ||
    id.includes('circuit') ||
    id.includes('midnight_grid') ||
    motif === 'cyber_circuit'
  ) {
    return {
      src:
        seed % 2 === 0
          ? '/src/assets/images/shibuya_midnight_veil_1796180554748.jpg'
          : '/src/assets/images/idle_death_gamble_1796180290566.jpg',
      isDirect: false,
      flipX,
      positionClass,
      filterClass: `${hueClass} saturate-150 contrast-110`,
      blendClass: 'opacity-80 mix-blend-luminosity',
    };
  }

  if (
    id.includes('katana') ||
    id.includes('zenin') ||
    id.includes('samurai') ||
    id.includes('treasury') ||
    motif === 'katana_field'
  ) {
    return {
      src: '/src/assets/images/authentic_love_banner_1796144130932.jpg',
      isDirect: false,
      flipX,
      positionClass,
      filterClass: `${hueClass} saturate-125 contrast-110`,
      blendClass: 'opacity-85 mix-blend-hard-light',
    };
  }

  if (
    id.includes('dragon') ||
    id.includes('phoenix') ||
    id.includes('volcano') ||
    id.includes('inferno') ||
    id.includes('iron_coffin') ||
    id.includes('crimson_valor') ||
    id.includes('golden_dynasty') ||
    motif === 'dragon_scales' ||
    motif === 'inferno_embers'
  ) {
    return {
      src: '/src/assets/images/imperial_dragon_phoenix_1796180556587.jpg',
      isDirect: false,
      flipX,
      positionClass,
      filterClass: `${hueClass} saturate-125 contrast-110`,
      blendClass: 'opacity-85 mix-blend-lighten',
    };
  }

  if (
    id.includes('shrine') ||
    id.includes('womb_profusion') ||
    id.includes('sakura') ||
    id.includes('lotus') ||
    id.includes('forest') ||
    id.includes('meadow') ||
    id.includes('bamboo') ||
    id.includes('autumn') ||
    id.includes('lavender') ||
    motif === 'shrine_gate' ||
    motif === 'sakura_breeze'
  ) {
    return {
      src:
        id.includes('womb') || id.includes('crimson')
          ? '/src/assets/images/pure_malevolent_shrine_1796114374352.jpg'
          : '/src/assets/images/sakura_torii_shrine_1796180557773.jpg',
      isDirect: false,
      flipX,
      positionClass,
      filterClass: `${hueClass} saturate-125`,
      blendClass: 'opacity-85 mix-blend-luminosity',
    };
  }

  if (
    id.includes('thunder') ||
    id.includes('lightning') ||
    id.includes('cursed_speech') ||
    id.includes('boogie') ||
    motif === 'lightning_storm'
  ) {
    return {
      src: '/src/assets/images/pure_black_flash_1796114402294.jpg',
      isDirect: false,
      flipX,
      positionClass,
      filterClass: `${hueClass} saturate-150 contrast-110`,
      blendClass: 'opacity-85 mix-blend-screen',
    };
  }

  if (
    id.includes('blood') ||
    id.includes('crimson_moon') ||
    id.includes('crimson_eclipse') ||
    motif === 'crimson_moon'
  ) {
    return {
      src: '/src/assets/images/pure_reversal_red_1796114352614.jpg',
      isDirect: false,
      flipX,
      positionClass,
      filterClass: `${hueClass} saturate-125 contrast-110`,
      blendClass: 'opacity-90',
    };
  }

  if (
    id.includes('shadow') ||
    id.includes('self_embodiment') ||
    id.includes('chimera') ||
    motif === 'shadow_spikes'
  ) {
    return {
      src:
        seed % 2 === 0
          ? '/src/assets/images/shadow_monarch_abyss_1796180291958.jpg'
          : '/src/assets/images/chimera_shadow_banner_1796144130429.jpg',
      isDirect: false,
      flipX,
      positionClass,
      filterClass: `${hueClass} contrast-110`,
      blendClass: 'opacity-85 mix-blend-luminosity',
    };
  }

  if (
    id.includes('void') ||
    id.includes('event_horizon') ||
    id.includes('infinite') ||
    id.includes('plum_nebula') ||
    id.includes('starlight') ||
    id.includes('quantum') ||
    id.includes('chrono') ||
    motif === 'cosmic_vortex' ||
    motif === 'quantum_orbit'
  ) {
    return {
      src:
        seed % 2 === 0
          ? '/src/assets/images/cosmic_singularity_nebula_1796180555907.jpg'
          : '/src/assets/images/infinite_void_banner_1796144131460.jpg',
      isDirect: false,
      flipX,
      positionClass,
      filterClass: `${hueClass} saturate-125`,
      blendClass: 'opacity-85 mix-blend-luminosity',
    };
  }

  if (
    id.includes('math') ||
    id.includes('alchemist') ||
    id.includes('dna') ||
    id.includes('prism') ||
    id.includes('deadly') ||
    motif === 'math_sacred_geo' ||
    motif === 'dna_lab'
  ) {
    return {
      src:
        seed % 2 === 0
          ? '/src/assets/images/ulugbek_star_chart_1796180292415.jpg'
          : '/src/assets/images/mahoraga_dharma_wheel_1796180290982.jpg',
      isDirect: false,
      flipX,
      positionClass,
      filterClass: `${hueClass} saturate-125`,
      blendClass: 'opacity-85 mix-blend-luminosity',
    };
  }

  if (
    id.includes('supernova') ||
    id.includes('ratio') ||
    id.includes('amber') ||
    id.includes('sand') ||
    id.includes('copper') ||
    id.includes('coral') ||
    id.includes('apex') ||
    motif === 'solar_corona'
  ) {
    return {
      src: '/src/assets/images/solar_eclipse_corona_1796180291469.jpg',
      isDirect: false,
      flipX,
      positionClass,
      filterClass: `${hueClass} saturate-125`,
      blendClass: 'opacity-85 mix-blend-luminosity',
    };
  }

  if (
    id.includes('valkyrie') ||
    id.includes('astral') ||
    id.includes('aether') ||
    id.includes('hidden_inventory') ||
    id.includes('pastel') ||
    id.includes('sky') ||
    motif === 'angel_wings'
  ) {
    return {
      src: '/src/assets/images/celestial_crown_banner_1796144131525.jpg',
      isDirect: false,
      flipX,
      positionClass,
      filterClass: `${hueClass} saturate-125`,
      blendClass: 'opacity-85 mix-blend-luminosity',
    };
  }

  if (
    id.includes('frost') ||
    id.includes('glacier') ||
    id.includes('arctic') ||
    id.includes('winter') ||
    id.includes('aurora') ||
    id.includes('ocean') ||
    id.includes('skanda') ||
    id.includes('tempest') ||
    id.includes('mint') ||
    id.includes('indigo') ||
    motif === 'frost_crystal' ||
    motif === 'aurora_peaks' ||
    motif === 'ocean_abyss'
  ) {
    return {
      src:
        seed % 2 === 0
          ? '/src/assets/images/pure_lapse_blue_1796114335049.jpg'
          : '/src/assets/images/sakura_torii_shrine_1796180557773.jpg',
      isDirect: false,
      flipX,
      positionClass,
      filterClass: `${hueClass} saturate-125`,
      blendClass: 'opacity-80 mix-blend-luminosity',
    };
  }

  return {
    src: '/src/assets/images/cosmic_singularity_nebula_1796180555907.jpg',
    isDirect: false,
    flipX,
    positionClass,
    filterClass: `${hueClass} saturate-125`,
    blendClass: 'opacity-80 mix-blend-luminosity',
  };
}

export function ProfileBannerArt({
  bannerId,
  className = 'h-32 w-full',
  interactive = false,
}: ProfileBannerArtProps) {
  const banner = bannerId ? STORE_BANNER_MAP[bannerId] : undefined;

  if (!banner) {
    return (
      <div
        aria-hidden="true"
        className={`relative overflow-hidden bg-gradient-to-r from-slate-900 via-teal-900 to-indigo-950 ${className}`}
      >
        <div className="banner-pattern-stars absolute inset-0 opacity-60" />
        <div className="absolute inset-0 flex items-center justify-center">
          <Sparkles className="h-8 w-8 animate-pulse text-teal-400/35" />
        </div>
      </div>
    );
  }

  const visual = resolveThemedBannerVisual(banner);

  return (
    <div
      aria-hidden="true"
      className={`group/banner relative overflow-hidden ${banner.bgClass} ${
        interactive ? 'cursor-pointer transition-transform duration-300' : ''
      } ${className}`}
    >
      <img
        src={visual.src}
        alt={banner.id}
        referrerPolicy="no-referrer"
        className={`animate-fade-in absolute inset-0 h-full w-full object-cover transition-transform duration-500 ${
          visual.positionClass ?? 'object-center'
        } ${
          visual.flipX
            ? '-scale-x-100 group-hover/banner:-scale-x-105 group-hover/banner:scale-y-105'
            : 'group-hover/banner:scale-105'
        } ${visual.filterClass ?? ''} ${visual.blendClass ?? ''}`}
      />
      {!visual.isDirect && banner.accentGlowClass && (
        <div
          className={`pointer-events-none absolute inset-0 bg-gradient-to-br opacity-55 ${banner.accentGlowClass}`}
        />
      )}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/50 via-transparent to-slate-950/20" />
    </div>
  );
}
