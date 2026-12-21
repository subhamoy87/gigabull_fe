import React, { useMemo, useState } from 'react';
import { geoNaturalEarth1, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import worldData from 'world-atlas/countries-110m.json';
import { ArrowRight, Globe2 } from 'lucide-react';
import { Link } from 'react-router-dom';

const MAP_WIDTH = 920;
const MAP_HEIGHT = 470;

// Export origin: Kolkata, India
const ORIGIN = {
  label: 'Kolkata, India',
  coords: [88.3639, 22.5726],
};

const EXPORT_REGIONS = [
  {
    id: 'middle-east',
    name: 'Middle East',
    markets: ['Dubai', 'Jordan', 'Oman', 'Bahrain', 'Saudi Arabia'],
    countriesText: 'Dubai / Jordan / Oman / Bahrain / Saudi Arabia',
    countryCodes: ['784', '400', '512', '048', '682'],
    pinCoords: [55.2708, 25.2048], // Dubai
    pinLabel: 'Dubai · Middle East',
  },
  {
    id: 'asia',
    name: 'Asia',
    markets: ['Japan', 'Sri Lanka'],
    countriesText: 'Japan / Sri Lanka',
    countryCodes: ['392', '144'],
    pinCoords: [139.6917, 35.6895], // Tokyo
    secondaryPinCoords: [79.8612, 6.9271], // Sri Lanka
    pinLabel: 'Japan & Sri Lanka',
  },
  {
    id: 'europe',
    name: 'Europe',
    markets: [
      'UK',
      'Germany',
      'France',
      'Italy',
      'Belgium',
      'Turkey',
      'Poland',
      'Spain',
      'Switzerland',
      'Czech Republic',
      'Ireland',
    ],
    countriesText:
      'UK / Germany / France / Italy / Belgium / Turkey / Poland / Spain / Switzerland / Czech Republic / Ireland',
    countryCodes: [
      '826',
      '276',
      '250',
      '380',
      '056',
      '792',
      '616',
      '724',
      '756',
      '203',
      '372',
    ],
    pinCoords: [10.4515, 51.1657], // Central Europe
    pinLabel: 'Europe · 11 Markets',
  },
  {
    id: 'americas-oceania',
    name: 'USA / Australia',
    markets: ['United States', 'Australia'],
    countriesText: 'United States / Australia',
    countryCodes: ['840', '036'],
    pinCoords: [-98.5795, 39.8283], // USA
    secondaryPinCoords: [133.7751, -25.2744], // Australia
    pinLabel: 'USA & Australia',
  },
];

const ALL_EXPORT_CODES = new Set(
  EXPORT_REGIONS.flatMap((region) => region.countryCodes)
);

const CODE_TO_REGION = EXPORT_REGIONS.reduce((acc, region) => {
  region.countryCodes.forEach((code) => {
    acc[code] = region.id;
  });
  return acc;
}, {});

function buildArcPath(from, to) {
  const [x1, y1] = from;
  const [x2, y2] = to;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const dist = Math.hypot(dx, dy);
  const cx = (x1 + x2) / 2;
  const cy = (y1 + y2) / 2 - Math.min(95, dist * 0.28);
  return `M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(
    1
  )} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}

export default function HomeClientele() {
  const [activeRegionId, setActiveRegionId] = useState(null);

  const { countries, projection } = useMemo(() => {
    const geo = feature(worldData, worldData.objects.countries);
    const filteredFeatures = geo.features.filter((f) => f.id !== '010'); // Exclude Antarctica
    const filteredCollection = {
      type: 'FeatureCollection',
      features: filteredFeatures,
    };

    const proj = geoNaturalEarth1().fitExtent(
      [
        [14, 18],
        [MAP_WIDTH - 14, MAP_HEIGHT - 12],
      ],
      filteredCollection
    );

    const pathGen = geoPath(proj);

    return {
      countries: filteredFeatures.map((f, idx) => {
        const isoId = f.id != null ? String(f.id).padStart(3, '0') : null;
        return {
          key: isoId || f.properties?.name || `territory-${idx}`,
          id: isoId,
          d: pathGen(f) || '',
        };
      }),
      projection: proj,
    };
  }, []);

  const originXY = projection(ORIGIN.coords) || [0, 0];

  const pins = useMemo(() => {
    return EXPORT_REGIONS.flatMap((region) => {
      const primary = projection(region.pinCoords);
      const list = [];
      if (primary) {
        list.push({
          key: `${region.id}-primary`,
          regionId: region.id,
          label: region.pinLabel,
          xy: primary,
        });
      }
      if (region.secondaryPinCoords) {
        const secondary = projection(region.secondaryPinCoords);
        if (secondary) {
          list.push({
            key: `${region.id}-secondary`,
            regionId: region.id,
            label: region.id === 'asia' ? 'Sri Lanka' : 'Australia',
            xy: secondary,
          });
        }
      }
      return list;
    });
  }, [projection]);

  const activeRegion = EXPORT_REGIONS.find((r) => r.id === activeRegionId);

  const handleToggleRegion = (regionId) => {
    setActiveRegionId((prev) => (prev === regionId ? null : regionId));
  };

  return (
    <section
      aria-labelledby='clientele-heading'
      className='bg-white border-t border-[#ece4d5] py-12 sm:py-16'
    >
      <div className='max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8'>
        <div className='grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch'>
          {/* Left Column: Editorial Narrative + Interactive Regional Breakdown */}
          <div className='lg:col-span-5 flex flex-col justify-center'>
            <p className='text-[11px] sm:text-xs font-semibold tracking-[0.16em] uppercase text-[#8a6518] mb-2'>
              Global Export Reach
            </p>

            <h2
              id='clientele-heading'
              className='font-heading font-bold text-2xl sm:text-3xl lg:text-[2rem] tracking-tight text-[#171412] [text-wrap:balance] mb-3'
            >
              Our Clientele
            </h2>

            <p className='text-sm sm:text-[15px] text-[#4e463a] leading-[1.7] mb-6'>
              As one of the trusted{' '}
              <strong className='font-semibold text-[#171412]'>
                Leather Goods Exporters in India
              </strong>
              , our commitment to genuine quality has earned lasting trust from buyers worldwide. Skilled craftsmanship and timeless finishing help us serve international retailers across every major market.
            </p>

            {/* Interactive Export Regions List */}
            <div className='space-y-2.5'>
              {EXPORT_REGIONS.map((region) => {
                const isSelected = activeRegionId === region.id;
                return (
                  <button
                    key={region.id}
                    type='button'
                    onMouseEnter={() => setActiveRegionId(region.id)}
                    onMouseLeave={() => setActiveRegionId(null)}
                    onFocus={() => setActiveRegionId(region.id)}
                    onBlur={() => setActiveRegionId(null)}
                    onClick={() => handleToggleRegion(region.id)}
                    aria-pressed={isSelected}
                    className={`w-full text-left rounded-xl px-4 py-3 border transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                      isSelected
                        ? 'bg-[#f5efe4] border-[#171412]/35'
                        : 'bg-[#faf8f3] border-[#e8e1d3] hover:bg-[#f5efe4]/70 hover:border-[#c9ba9c]'
                    }`}
                  >
                    <div className='flex items-baseline justify-between gap-2 mb-0.5'>
                      <span className='font-heading font-semibold text-sm text-[#171412]'>
                        {region.name}
                      </span>
                      <span className='text-[11px] font-medium text-[#8a6518] tabular-nums shrink-0'>
                        {region.markets.length}{' '}
                        {region.markets.length === 1 ? 'market' : 'markets'}
                      </span>
                    </div>
                    <p className='text-xs sm:text-[13px] text-[#595043] leading-relaxed'>
                      {region.countriesText}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Clean Unboxed Export Summary Strip */}
            <div className='mt-6 pt-5 border-t border-[#ece4d5] grid grid-cols-3 gap-4'>
              <div>
                <p className='font-heading font-bold text-xl sm:text-2xl text-[#171412] tabular-nums leading-none'>
                  20+
                </p>
                <p className='text-[11px] sm:text-xs text-[#615748] mt-1'>
                  Export Markets
                </p>
              </div>
              <div>
                <p className='font-heading font-bold text-xl sm:text-2xl text-[#171412] tabular-nums leading-none'>
                  4
                </p>
                <p className='text-[11px] sm:text-xs text-[#615748] mt-1'>
                  Global Regions
                </p>
              </div>
              <div>
                <p className='font-heading font-bold text-xl sm:text-2xl text-[#171412] tabular-nums leading-none'>
                  100%
                </p>
                <p className='text-[11px] sm:text-xs text-[#615748] mt-1'>
                  Export Focused
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Dark Obsidian Interactive World Export Map */}
          <div className='lg:col-span-7 flex'>
            <div className='w-full rounded-2xl bg-[#12100d] border border-[#2a241d] shadow-[0_24px_50px_-24px_rgba(18,16,13,0.45)] overflow-hidden flex flex-col justify-between'>
              {/* Map Header */}
              <div className='px-5 sm:px-6 pt-5 pb-3 flex flex-wrap items-center justify-between gap-2 border-b border-white/10'>
                <div className='flex items-center gap-2 text-xs text-stone-300'>
                  <Globe2 className='w-4 h-4 text-primary shrink-0' />
                  <span className='font-semibold text-white'>
                    International Export Network
                  </span>
                  <span aria-hidden='true' className='text-stone-600'>
                    ·
                  </span>
                  <span className='text-stone-400'>Origin: Kolkata, India</span>
                </div>

                {activeRegionId ? (
                  <button
                    type='button'
                    onClick={() => setActiveRegionId(null)}
                    className='text-[11px] font-semibold text-primary hover:underline cursor-pointer whitespace-nowrap'
                  >
                    Show All Regions
                  </button>
                ) : (
                  <span className='text-[11px] text-stone-400 whitespace-nowrap'>
                    Hover or tap a region to highlight
                  </span>
                )}
              </div>

              {/* Accurate Natural Earth Vector Map */}
              <div className='relative flex-1 flex items-center justify-center px-2 sm:px-4 py-3 sm:py-4'>
                <svg
                  viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
                  role='img'
                  aria-label='World map highlighting Gigabull leather export markets across Middle East, Asia, Europe, USA, and Australia'
                  className='w-full h-auto max-h-[410px] select-none'
                >
                  {/* Countries */}
                  <g>
                    {countries.map(({ key, id, d }) => {
                      if (!d) return null;
                      const isOrigin = id === '356';
                      const regionId = id ? CODE_TO_REGION[id] : undefined;
                      const isExportMarket = Boolean(id && ALL_EXPORT_CODES.has(id));
                      const isHighlighted =
                        activeRegionId && regionId === activeRegionId;

                      let fill = '#2c2722';
                      if (isOrigin) {
                        fill = '#d9b14b';
                      } else if (isHighlighted) {
                        fill = '#ffd15c';
                      } else if (isExportMarket) {
                        fill = activeRegionId ? '#5e4c21' : '#8a6b24';
                      }

                      return (
                        <path
                          key={key}
                          d={d}
                          fill={fill}
                          stroke='#12100d'
                          strokeWidth='0.65'
                          className='transition-colors duration-200'
                          onMouseEnter={() => {
                            if (regionId) setActiveRegionId(regionId);
                          }}
                          onMouseLeave={() => {
                            if (regionId) setActiveRegionId(null);
                          }}
                        />
                      );
                    })}
                  </g>

                  {/* Curved Export Route Arcs from Kolkata, India */}
                  <g fill='none' pointerEvents='none'>
                    {pins.map((pin) => {
                      const isDimmed =
                        activeRegionId && pin.regionId !== activeRegionId;
                      const isHighlighted =
                        activeRegionId && pin.regionId === activeRegionId;
                      return (
                        <path
                          key={`arc-${pin.key}`}
                          d={buildArcPath(originXY, pin.xy)}
                          stroke={isHighlighted ? '#ffd15c' : '#e6be58'}
                          strokeWidth={isHighlighted ? '1.8' : '1.15'}
                          strokeDasharray='4 4'
                          strokeOpacity={isDimmed ? 0.14 : isHighlighted ? 0.95 : 0.48}
                          className='transition-opacity duration-200'
                        />
                      );
                    })}
                  </g>

                  {/* Destination Pins */}
                  <g>
                    {pins.map((pin) => {
                      const [px, py] = pin.xy;
                      const isDimmed =
                        activeRegionId && pin.regionId !== activeRegionId;
                      const isHighlighted =
                        activeRegionId && pin.regionId === activeRegionId;

                      return (
                        <g
                          key={pin.key}
                          transform={`translate(${px}, ${py})`}
                          className='cursor-pointer transition-opacity duration-200'
                          opacity={isDimmed ? 0.35 : 1}
                          onMouseEnter={() => setActiveRegionId(pin.regionId)}
                          onMouseLeave={() => setActiveRegionId(null)}
                          onClick={() => handleToggleRegion(pin.regionId)}
                        >
                          <title>{pin.label}</title>
                          <circle
                            r={isHighlighted ? 12 : 8.5}
                            fill='#ffd15c'
                            fillOpacity={isHighlighted ? 0.28 : 0.16}
                          />
                          <circle
                            r={isHighlighted ? 5.2 : 4}
                            fill='#ffd15c'
                            stroke='#12100d'
                            strokeWidth='1.5'
                          />
                        </g>
                      );
                    })}

                    {/* Origin Hub Pin: Kolkata, India */}
                    <g
                      transform={`translate(${originXY[0]}, ${originXY[1]})`}
                      pointerEvents='none'
                    >
                      <circle r='10' fill='#ffffff' fillOpacity='0.14' />
                      <circle
                        r='4.6'
                        fill='#ffffff'
                        stroke='#12100d'
                        strokeWidth='1.6'
                      />
                      <circle r='2' fill='#ffd15c' />
                    </g>
                  </g>
                </svg>
              </div>

              {/* Bottom Map Status / CTA Footer Strip */}
              <div className='px-5 sm:px-6 py-4 border-t border-white/10 bg-[#171412] flex flex-wrap items-center justify-between gap-3'>
                <div className='min-w-0'>
                  {activeRegion ? (
                    <>
                      <p className='text-[11px] font-semibold tracking-[0.12em] uppercase text-primary'>
                        {activeRegion.name}
                      </p>
                      <p className='text-xs text-stone-200 truncate max-w-md'>
                        {activeRegion.countriesText}
                      </p>
                    </>
                  ) : (
                    <>
                      <p className='text-[11px] font-semibold tracking-[0.12em] uppercase text-primary'>
                        Exporting Worldwide
                      </p>
                      <p className='text-xs text-stone-300'>
                        Serving retail partners across Middle East, Asia, Europe, USA &amp; Australia.
                      </p>
                    </>
                  )}
                </div>

                <Link
                  to='/contact'
                  className='inline-flex items-center gap-1.5 text-xs font-semibold text-[#171412] bg-primary hover:bg-secondary px-4 py-2 rounded-lg whitespace-nowrap shrink-0 transition-colors'
                >
                  Partner With Us
                  <ArrowRight className='w-3.5 h-3.5' />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
