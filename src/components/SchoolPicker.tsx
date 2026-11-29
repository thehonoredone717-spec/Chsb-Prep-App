import { MapPin, School } from 'lucide-react';
import {
  UZ_REGIONS,
  getCitiesForRegion,
  getSchoolDisplayLabel,
  getSchoolsForCity,
} from '../data/schools';
import { UILanguage } from '../types/quiz';

interface SchoolPickerProps {
  lang: UILanguage;
  region: string;
  city: string;
  school: string;
  onChange: (next: { region: string; city: string; school: string }) => void;
  disabled?: boolean;
  variant?: 'auth' | 'modal' | 'compact';
  idPrefix?: string;
}

export function SchoolPicker({
  lang,
  region,
  city,
  school,
  onChange,
  disabled = false,
  variant = 'modal',
  idPrefix = 'school_picker',
}: SchoolPickerProps) {
  const uz = lang === 'uz';
  const cities = getCitiesForRegion(region);
  const schools = getSchoolsForCity(region, city);

  const handleRegionChange = (nextRegion: string) => {
    const nextCities = getCitiesForRegion(nextRegion);
    const nextCity = nextCities.includes(city) ? city : '';
    const nextSchools = nextCity ? getSchoolsForCity(nextRegion, nextCity) : [];
    const nextSchool = nextSchools.includes(school) ? school : '';
    onChange({
      region: nextRegion,
      city: nextCity,
      school: nextSchool,
    });
  };

  const handleCityChange = (nextCity: string) => {
    const nextSchools = getSchoolsForCity(region, nextCity);
    const nextSchool = nextSchools.includes(school) ? school : '';
    onChange({
      region,
      city: nextCity,
      school: nextSchool,
    });
  };

  const handleSchoolChange = (nextSchool: string) => {
    onChange({
      region,
      city,
      school: nextSchool,
    });
  };

  if (variant === 'compact') {
    return (
      <div className="flex flex-wrap items-center gap-1.5">
        <select
          id={`${idPrefix}_region`}
          aria-label={uz ? 'Viloyat / Shahar' : 'Region'}
          disabled={disabled}
          value={region}
          onChange={(e) => handleRegionChange(e.target.value)}
          className="h-9 max-w-[145px] rounded-lg border border-slate-200 bg-white px-2 text-xs font-semibold text-slate-800 focus:border-teal-600 focus:outline-none disabled:opacity-60"
        >
          <option value="">{uz ? 'Viloyat...' : 'Region...'}</option>
          {UZ_REGIONS.map((r) => (
            <option key={r.id} value={r.name}>
              {r.name}
            </option>
          ))}
        </select>

        <select
          id={`${idPrefix}_city`}
          aria-label={uz ? 'Tuman / Shahar' : 'City / District'}
          disabled={disabled || !region}
          value={city}
          onChange={(e) => handleCityChange(e.target.value)}
          className="h-9 max-w-[145px] rounded-lg border border-slate-200 bg-white px-2 text-xs font-semibold text-slate-800 focus:border-teal-600 focus:outline-none disabled:bg-slate-50 disabled:opacity-60"
        >
          <option value="">{uz ? 'Tuman/shahar...' : 'City/district...'}</option>
          {cities.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select
          id={`${idPrefix}_school`}
          aria-label={uz ? 'Maktab' : 'School'}
          disabled={disabled || !region || !city}
          value={school}
          onChange={(e) => handleSchoolChange(e.target.value)}
          className="h-9 max-w-[175px] rounded-lg border border-slate-200 bg-white px-2 text-xs font-semibold text-slate-800 focus:border-teal-600 focus:outline-none disabled:bg-slate-50 disabled:opacity-60"
        >
          <option value="">{uz ? 'Maktab...' : 'School...'}</option>
          {schools.map((s) => (
            <option key={s} value={s}>
              {getSchoolDisplayLabel(s, lang)}
            </option>
          ))}
        </select>
      </div>
    );
  }

  const selectClass =
    variant === 'auth'
      ? 'lamp-input !pl-10 appearance-none cursor-pointer disabled:cursor-not-allowed disabled:opacity-60'
      : 'h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm font-medium text-slate-900 focus:border-teal-700 focus:bg-white focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100';

  return (
    <div className="space-y-2.5">
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <div className="relative">
          <MapPin
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <select
            id={`${idPrefix}_region`}
            aria-label={uz ? 'Viloyatni tanlang' : 'Select region'}
            disabled={disabled}
            value={region}
            onChange={(e) => handleRegionChange(e.target.value)}
            className={selectClass}
          >
            <option value="">{uz ? 'Viloyatni tanlang...' : 'Select region...'}</option>
            {UZ_REGIONS.map((r) => (
              <option key={r.id} value={r.name}>
                {r.name}
              </option>
            ))}
          </select>
        </div>

        <div className="relative">
          <MapPin
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <select
            id={`${idPrefix}_city`}
            aria-label={uz ? 'Tuman yoki shaharni tanlang' : 'Select city or district'}
            disabled={disabled || !region}
            value={city}
            onChange={(e) => handleCityChange(e.target.value)}
            className={selectClass}
          >
            <option value="">
              {region
                ? uz
                  ? 'Tuman / shaharni tanlang...'
                  : 'Select city / district...'
                : uz
                  ? 'Avval viloyatni tanlang'
                  : 'Select region first'}
            </option>
            {cities.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="relative">
        <School
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        />
        <select
          id={`${idPrefix}_school`}
          aria-label={uz ? 'Maktabni tanlang' : 'Select school'}
          disabled={disabled || !region || !city}
          value={school}
          onChange={(e) => handleSchoolChange(e.target.value)}
          className={selectClass}
        >
          <option value="">
            {city
              ? uz
                ? 'Maktabni tanlang...'
                : 'Select school...'
              : uz
                ? 'Avval tuman / shaharni tanlang'
                : 'Select city / district first'}
          </option>
          {schools.map((s) => (
            <option key={s} value={s}>
              {getSchoolDisplayLabel(s, lang)}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
