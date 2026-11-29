import { Edit3, List, MapPin, School } from 'lucide-react';
import { useEffect, useState } from 'react';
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

  const [isCustom, setIsCustom] = useState<boolean>(() => {
    return Boolean(school && schools.length > 0 && !schools.includes(school));
  });

  useEffect(() => {
    if (school && schools.length > 0 && !schools.includes(school)) {
      setIsCustom(true);
    }
  }, [school, schools]);

  const handleRegionChange = (nextRegion: string) => {
    const nextCities = getCitiesForRegion(nextRegion);
    const nextCity = nextCities.includes(city) ? city : '';
    const nextSchools = nextCity ? getSchoolsForCity(nextRegion, nextCity) : [];
    const nextSchool = nextSchools.includes(school) ? school : isCustom ? school : '';
    onChange({
      region: nextRegion,
      city: nextCity,
      school: nextSchool,
    });
  };

  const handleCityChange = (nextCity: string) => {
    const nextSchools = getSchoolsForCity(region, nextCity);
    const nextSchool = nextSchools.includes(school) ? school : isCustom ? school : '';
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
          className="h-9 max-w-[130px] rounded-lg border border-slate-200 bg-white px-2 text-xs font-semibold text-slate-800 focus:border-teal-600 focus:outline-none disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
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
          className="h-9 max-w-[130px] rounded-lg border border-slate-200 bg-white px-2 text-xs font-semibold text-slate-800 focus:border-teal-600 focus:outline-none disabled:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
        >
          <option value="">{uz ? 'Tuman/shahar...' : 'City/district...'}</option>
          {cities.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        {isCustom ? (
          <div className="flex items-center gap-1">
            <input
              type="text"
              id={`${idPrefix}_school`}
              aria-label={uz ? 'Maktab nomini yozing' : 'Type school name'}
              disabled={disabled || !region || !city}
              value={school}
              maxLength={80}
              placeholder={uz ? 'Maktabni yozing...' : 'School name...'}
              onChange={(e) => handleSchoolChange(e.target.value)}
              className="h-9 max-w-[160px] rounded-lg border border-teal-300 bg-teal-50/40 px-2 text-xs font-semibold text-slate-900 focus:border-teal-600 focus:bg-white focus:outline-none disabled:bg-slate-50 disabled:opacity-60 dark:border-teal-700 dark:bg-slate-800 dark:text-slate-100"
            />
            <button
              type="button"
              disabled={disabled || !region || !city}
              onClick={() => setIsCustom(false)}
              title={uz ? 'Ro‘yxatdan tanlashga qaytish' : 'Pick from list'}
              aria-label={uz ? 'Ro‘yxatdan tanlashga qaytish' : 'Pick from list'}
              className="inline-flex h-9 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 hover:text-teal-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
            >
              <List className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-1">
            <select
              id={`${idPrefix}_school`}
              aria-label={uz ? 'Maktab' : 'School'}
              disabled={disabled || !region || !city}
              value={schools.includes(school) ? school : ''}
              onChange={(e) => {
                if (e.target.value === '__custom__') {
                  setIsCustom(true);
                  handleSchoolChange('');
                } else {
                  handleSchoolChange(e.target.value);
                }
              }}
              className="h-9 max-w-[160px] rounded-lg border border-slate-200 bg-white px-2 text-xs font-semibold text-slate-800 focus:border-teal-600 focus:outline-none disabled:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              <option value="">{uz ? 'Maktab...' : 'School...'}</option>
              {schools.map((s) => (
                <option key={s} value={s}>
                  {getSchoolDisplayLabel(s, lang)}
                </option>
              ))}
              <option value="__custom__">
                {uz ? '✍️ Qo‘lda yozish...' : '✍️ Type custom...'}
              </option>
            </select>
            <button
              type="button"
              disabled={disabled || !region || !city}
              onClick={() => setIsCustom(true)}
              title={uz ? 'Maktab nomini qo‘lda yozish' : 'Type school name manually'}
              aria-label={uz ? 'Maktab nomini qo‘lda yozish' : 'Type school name manually'}
              className="inline-flex h-9 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 hover:text-teal-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
            >
              <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    );
  }

  const selectClass =
    variant === 'auth'
      ? 'lamp-input !pl-10 appearance-none cursor-pointer disabled:cursor-not-allowed disabled:opacity-60'
      : 'h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm font-medium text-slate-900 focus:border-teal-700 focus:bg-white focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100';

  const inputClass =
    variant === 'auth'
      ? 'lamp-input !pl-10 !pr-28'
      : 'h-11 w-full rounded-xl border border-teal-300 bg-teal-50/30 pl-9 pr-28 text-sm font-medium text-slate-900 focus:border-teal-700 focus:bg-white focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 dark:border-teal-700 dark:bg-slate-800 dark:text-slate-100';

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

        {isCustom ? (
          <div className="relative">
            <input
              type="text"
              id={`${idPrefix}_school`}
              aria-label={uz ? 'Maktabingiz nomini yozing' : 'Type school name'}
              disabled={disabled || !region || !city}
              value={school}
              maxLength={80}
              placeholder={
                city
                  ? uz
                    ? 'Maktab nomini yozing (masalan: 12-maktab)'
                    : 'Type school name (e.g. School 12)...'
                  : uz
                    ? 'Avval viloyat va tumanni tanlang'
                    : 'Select region and city first'
              }
              onChange={(e) => handleSchoolChange(e.target.value)}
              className={inputClass}
            />
            <button
              type="button"
              disabled={disabled || !region || !city}
              onClick={() => setIsCustom(false)}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 shadow-2xs transition-colors hover:bg-slate-50 hover:text-teal-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              {uz ? 'Ro‘yxat' : 'List'}
            </button>
          </div>
        ) : (
          <div className="relative">
            <select
              id={`${idPrefix}_school`}
              aria-label={uz ? 'Maktabni tanlang' : 'Select school'}
              disabled={disabled || !region || !city}
              value={schools.includes(school) ? school : ''}
              onChange={(e) => {
                if (e.target.value === '__custom__') {
                  setIsCustom(true);
                  handleSchoolChange('');
                } else {
                  handleSchoolChange(e.target.value);
                }
              }}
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
              <option value="__custom__">
                {uz ? '✍️ Boshqa maktab (qo‘lda yozish)...' : '✍️ Other school (type manually)...'}
              </option>
            </select>
            {city && (
              <button
                type="button"
                disabled={disabled}
                onClick={() => setIsCustom(true)}
                title={uz ? 'Maktab nomini qo‘lda yozish' : 'Type school manually'}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-xs font-medium text-teal-700 hover:text-teal-800 dark:text-teal-400"
              >
                {uz ? 'Qo‘lda yozish' : 'Custom'}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
