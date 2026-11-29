import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as d3 from 'd3';
import { AttemptRecord, SUBJECTS, SUBJECT_MAP, pickText } from '../data/subjects';
import { SubjectId, UILanguage } from '../types/quiz';
import { SUBJECT_THEMES } from '../utils/subjectTheme';
import { TrendingUp, Calendar, Award } from 'lucide-react';

interface SubjectGradeChartProps {
  lang: UILanguage;
  history: AttemptRecord[];
}

export function SubjectGradeChart({ lang, history }: SubjectGradeChartProps) {
  const uz = lang === 'uz';
  const containerRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const [selectedSubjectId, setSelectedSubjectId] = useState<SubjectId | 'all'>('all');
  const [metric, setMetric] = useState<'percentage' | 'grade'>('percentage');

  // Filter out cheated attempts and sort chronologically per subject
  const chartData = useMemo(() => {
    const validAttempts = history
      .filter((h) => !h.cheated && h.completedAt)
      .map((h) => ({
        ...h,
        dateObj: new Date(h.completedAt),
      }))
      .filter((h) => !Number.isNaN(h.dateObj.getTime()))
      .sort((a, b) => a.dateObj.getTime() - b.dateObj.getTime());

    const map = new Map<SubjectId, typeof validAttempts>();
    SUBJECTS.forEach((s) => map.set(s.id, []));

    validAttempts.forEach((item) => {
      const list = map.get(item.subjectId) ?? [];
      list.push(item);
      map.set(item.subjectId, list);
    });

    return map;
  }, [history]);

  const activeSubjects = useMemo(() => {
    if (selectedSubjectId !== 'all') {
      const s = SUBJECTS.find((sub) => sub.id === selectedSubjectId);
      return s ? [s] : [];
    }
    return SUBJECTS.filter((s) => (chartData.get(s.id)?.length ?? 0) > 0);
  }, [selectedSubjectId, chartData]);

  const hasAnyData = useMemo(() => {
    return SUBJECTS.some((s) => (chartData.get(s.id)?.length ?? 0) > 0);
  }, [chartData]);

  useEffect(() => {
    if (!svgRef.current || !containerRef.current) return;
    const container = containerRef.current;
    const width = container.clientWidth || 700;
    const height = 320;
    const margin = { top: 30, right: 30, bottom: 45, left: 55 };
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    if (!hasAnyData) return;

    const g = svg
      .attr('width', width)
      .attr('height', height)
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // Gather all relevant data points for domains
    const targetSubjects = selectedSubjectId === 'all'
      ? SUBJECTS.filter((s) => (chartData.get(s.id)?.length ?? 0) > 0)
      : SUBJECTS.filter((s) => s.id === selectedSubjectId);

    const allPoints = targetSubjects.flatMap((s) => chartData.get(s.id) ?? []);
    if (allPoints.length === 0) return;

    const timeExtent = d3.extent(allPoints, (d) => d.dateObj) as [Date, Date];
    // Add small padding if extent is single point
    if (timeExtent[0] && timeExtent[1] && timeExtent[0].getTime() === timeExtent[1].getTime()) {
      timeExtent[0] = new Date(timeExtent[0].getTime() - 86400000);
      timeExtent[1] = new Date(timeExtent[1].getTime() + 86400000);
    }

    const xScale = d3
      .scaleTime()
      .domain(timeExtent)
      .range([0, innerWidth]);

    const yScale = metric === 'percentage'
      ? d3.scaleLinear().domain([0, 100]).range([innerHeight, 0]).nice()
      : d3.scaleLinear().domain([2, 5]).range([innerHeight, 0]); // Grades 2, 3, 4, 5

    // Gridlines
    g.append('g')
      .attr('class', 'grid')
      .attr('opacity', 0.15)
      .call(
        d3.axisLeft(yScale)
          .ticks(metric === 'percentage' ? 5 : 4)
          .tickSize(-innerWidth)
          .tickFormat('' as unknown as (domainValue: number | { valueOf(): number }, index: number) => string)
      );

    // X Axis
    g.append('g')
      .attr('transform', `translate(0,${innerHeight})`)
      .call(
        d3.axisBottom(xScale)
          .ticks(width < 500 ? 4 : 8)
          .tickFormat(d3.timeFormat('%b %d') as unknown as (domainValue: Date | { valueOf(): number }, index: number) => string)
      )
      .selectAll('text')
      .attr('fill', '#64748b')
      .attr('font-size', '11px');

    // Y Axis
    g.append('g')
      .call(
        d3.axisLeft(yScale)
          .ticks(metric === 'percentage' ? 5 : 4)
          .tickFormat((d) => (metric === 'percentage' ? `${d}%` : `Grade ${d}`))
      )
      .selectAll('text')
      .attr('fill', '#64748b')
      .attr('font-size', '11px');

    // Tooltip div
    const tooltip = d3
      .select(container)
      .selectAll('.chart-tooltip')
      .data([null])
      .join('div')
      .attr('class', 'chart-tooltip')
      .style('position', 'absolute')
      .style('visibility', 'hidden')
      .style('background', '#1e293b')
      .style('color', '#fff')
      .style('padding', '8px 12px')
      .style('border-radius', '8px')
      .style('font-size', '12px')
      .style('pointer-events', 'none')
      .style('box-shadow', '0 10px 15px -3px rgb(0 0 0 / 0.2)')
      .style('z-index', '50');

    // Draw lines & points for each subject
    targetSubjects.forEach((subj) => {
      const points = chartData.get(subj.id) ?? [];
      if (points.length === 0) return;

      const theme = SUBJECT_THEMES[subj.id];
      const strokeColor = theme?.barFill || '#0d9488';

      const lineGen = d3
        .line<typeof points[0]>()
        .defined((d) => !Number.isNaN(d.dateObj.getTime()))
        .x((d) => xScale(d.dateObj))
        .y((d) => yScale(metric === 'percentage' ? d.percentage : d.grade))
        .curve(d3.curveMonotoneX);

      // Line path
      g.append('path')
        .datum(points)
        .attr('fill', 'none')
        .attr('stroke', strokeColor)
        .attr('stroke-width', 2.5)
        .attr('d', lineGen);

      // Data points
      g.selectAll(`.dot-${subj.id}`)
        .data(points)
        .enter()
        .append('circle')
        .attr('class', `dot-${subj.id}`)
        .attr('cx', (d) => xScale(d.dateObj))
        .attr('cy', (d) => yScale(metric === 'percentage' ? d.percentage : d.grade))
        .attr('r', 4.5)
        .attr('fill', '#ffffff')
        .attr('stroke', strokeColor)
        .attr('stroke-width', 2)
        .style('cursor', 'pointer')
        .on('mouseover', (event, d) => {
          const subName = pickText(subj.shortLabel, lang);
          const dateStr = new Date(d.completedAt).toLocaleDateString([], {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          });
          tooltip
            .style('visibility', 'visible')
            .html(`
              <div style="font-weight:700;margin-bottom:2px;color:#38bdf8">${subName}</div>
              <div>${dateStr}</div>
              <div>${d.variant} · ${d.mode === 'exam' ? (uz ? 'Imtihon' : 'Exam') : (uz ? 'Mashq' : 'Practice')}</div>
              <div style="margin-top:2px;font-weight:600">${uz ? 'Natija' : 'Score'}: ${d.score}/${d.total} (${d.percentage}%) · Grade ${d.grade}</div>
            `);
        })
        .on('mousemove', (event) => {
          const [mx, my] = d3.pointer(event, container);
          tooltip
            .style('left', `${mx + 15}px`)
            .style('top', `${my - 30}px`);
        })
        .on('mouseout', () => {
          tooltip.style('visibility', 'hidden');
        });
    });

  }, [chartData, hasAnyData, metric, lang, selectedSubjectId]);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs print:hidden">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
            <TrendingUp className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-display text-base font-bold text-slate-900">
              {uz ? 'Fanlar bo‘yicha O‘zlashtirish Dinamikasi (D3 Line Chart)' : 'Grade & Score Progression Over Time'}
            </h2>
            <p className="text-xs text-slate-500">
              {uz
                ? 'Har bir fan bo‘yicha test natijalarining vaqt o‘tishi bilan o‘zgarish grafigi'
                : 'Interactive D3 progression chart plotting performance trends across subjects'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Metric Selector */}
          <div className="inline-flex rounded-lg bg-slate-100 p-0.5 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setMetric('percentage')}
              className={`rounded-md px-3 py-1.5 transition-colors ${
                metric === 'percentage'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {uz ? 'Foiz (%)' : 'Percentage (%)'}
            </button>
            <button
              type="button"
              onClick={() => setMetric('grade')}
              className={`rounded-md px-3 py-1.5 transition-colors ${
                metric === 'grade'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {uz ? 'Baho (2-5)' : 'Grade (2-5)'}
            </button>
          </div>

          {/* Subject Filter Dropdown */}
          <select
            aria-label={uz ? 'Fan bo‘yicha filtrlash' : 'Filter by subject'}
            value={selectedSubjectId}
            onChange={(e) => setSelectedSubjectId(e.target.value as SubjectId | 'all')}
            className="min-h-[36px] rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 shadow-xs focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
          >
            <option value="all">{uz ? 'Barcha fanlar' : 'All Subjects'}</option>
            {SUBJECTS.map((s) => (
              <option key={s.id} value={s.id}>
                {pickText(s.shortLabel, lang)}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div ref={containerRef} className="relative mt-4 w-full">
        {!hasAnyData ? (
          <div className="flex flex-col items-center justify-center py-16 text-center text-slate-400">
            <Calendar className="h-10 w-10 text-slate-300" aria-hidden="true" />
            <p className="mt-2 text-sm font-semibold text-slate-700">
              {uz ? 'Hali grafik uchun yetarli test natijalari yo‘q' : 'No quiz submission history to plot yet'}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {uz ? 'Testlarni yakunlang va o‘zlashtirishingiz grafigini kuzating.' : 'Complete quizzes to visualize your learning curve over time.'}
            </p>
          </div>
        ) : (
          <>
            <svg ref={svgRef} className="overflow-visible" />

            {/* Subject Legend */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-4 border-t border-slate-100 pt-3">
              {activeSubjects.map((s) => {
                const count = chartData.get(s.id)?.length ?? 0;
                if (count === 0 && selectedSubjectId === 'all') return null;
                const theme = SUBJECT_THEMES[s.id];
                return (
                  <div key={s.id} className="flex items-center gap-2 text-xs font-medium text-slate-700">
                    <span
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: theme?.barFill || '#0d9488' }}
                    />
                    <span>{pickText(s.shortLabel, lang)}</span>
                    <span className="font-mono-num text-slate-400">({count})</span>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
