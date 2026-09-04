import { useMemo } from 'react';

// Generates a 365-day activity heatmap that fills full container width
export default function ActivityHeatmap({ activity = [] }) {
  const { weeks, maxCount } = useMemo(() => {
    const actMap = {};
    activity.forEach(({ day, count }) => { actMap[day] = count; });

    const days = [];
    const today = new Date();
    
    const getLocalYYYYMMDD = (d) => {
      const offset = d.getTimezoneOffset() * 60000;
      return new Date(d.getTime() - offset).toISOString().split('T')[0];
    };

    for (let i = 364; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const key = getLocalYYYYMMDD(d);
      days.push({ date: key, count: actMap[key] || 0, dayOfWeek: d.getDay() });
    }

    // Group into columns (weeks), Sunday=0
    const weeks = [];
    let week = [];
    // Pad start so first day lands on correct row
    const firstDayOfWeek = days[0].dayOfWeek;
    for (let p = 0; p < firstDayOfWeek; p++) week.push(null);

    for (const d of days) {
      week.push(d);
      if (week.length === 7) { weeks.push(week); week = []; }
    }
    if (week.length > 0) {
      while (week.length < 7) week.push(null);
      weeks.push(week);
    }

    const maxCount = Math.max(...days.map(d => d.count), 1);
    return { weeks, maxCount };
  }, [activity]);

  const getColor = (count) => {
    if (!count) return '#ffffff0d';       // white/5
    const intensity = count / maxCount;
    if (intensity < 0.25) return '#052e16cc'; // emerald-900
    if (intensity < 0.5)  return '#15803db2'; // emerald-700
    if (intensity < 0.75) return '#22c55ecc'; // emerald-500
    return '#4ade80';                          // emerald-400 full
  };

  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const dayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  // SVG sizing
  const CELL    = 13;   // cell size px
  const GAP     = 2;    // gap px
  const STEP    = CELL + GAP;
  const LEFT_W  = 28;   // width reserved for day labels
  const TOP_H   = 18;   // height reserved for month labels
  const numWeeks = weeks.length;
  const svgW    = LEFT_W + numWeeks * STEP;
  const svgH    = TOP_H + 7 * STEP;

  // Month label positions
  const monthLabels = [];
  weeks.forEach((week, wi) => {
    const firstReal = week.find(d => d !== null);
    if (!firstReal) return;
    const date = new Date(firstReal.date);
    if (date.getDate() <= 7) {
      monthLabels.push({ wi, label: months[date.getMonth()] });
    }
  });

  return (
    <div className="w-full space-y-2">
      <svg
        viewBox={`0 0 ${svgW} ${svgH}`}
        className="w-full"
        style={{ height: 'auto', display: 'block' }}
      >
        {/* Month labels */}
        {monthLabels.map(({ wi, label }) => (
          <text
            key={wi}
            x={LEFT_W + wi * STEP}
            y={TOP_H - 4}
            fill="#6b7280"
            fontSize="9"
            fontFamily="Inter, sans-serif"
          >
            {label}
          </text>
        ))}

        {/* Day-of-week labels */}
        {dayLabels.map((label, di) => (
          <text
            key={di}
            x={LEFT_W - 4}
            y={TOP_H + di * STEP + CELL / 2 + 3}
            fill="#6b7280"
            fontSize="8"
            fontFamily="Inter, sans-serif"
            textAnchor="end"
          >
            {label}
          </text>
        ))}

        {/* Cells */}
        {weeks.map((week, wi) =>
          week.map((cell, di) => {
            const x = LEFT_W + wi * STEP;
            const y = TOP_H + di * STEP;
            if (!cell) {
              // empty padding cell — subtle outline
              return (
                <rect
                  key={`${wi}-${di}`}
                  x={x} y={y}
                  width={CELL} height={CELL}
                  rx={2}
                  fill="transparent"
                />
              );
            }
            return (
              <rect
                key={`${wi}-${di}`}
                x={x} y={y}
                width={CELL} height={CELL}
                rx={2}
                fill={getColor(cell.count)}
                opacity={cell.count ? 1 : 0.25}
                className="cursor-default transition-opacity hover:opacity-80"
              >
                <title>{cell.date}: {cell.count} entr{cell.count === 1 ? 'y' : 'ies'}</title>
              </rect>
            );
          })
        )}
      </svg>

      {/* Legend */}
      <div className="flex items-center gap-1.5 justify-end">
        <span className="text-[10px] text-gray-500">Less</span>
        {['#ffffff0d', '#052e16cc', '#15803db2', '#22c55ecc', '#4ade80'].map((c, i) => (
          <div
            key={i}
            className="w-3 h-3 rounded-sm border border-white/5"
            style={{ backgroundColor: c }}
          />
        ))}
        <span className="text-[10px] text-gray-500">More</span>
      </div>
    </div>
  );
}
