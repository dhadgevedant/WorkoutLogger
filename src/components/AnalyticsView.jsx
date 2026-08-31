import { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { format, subDays, eachDayOfInterval } from 'date-fns';

const STATUS_COLORS = {
  Excellet: '#22c55e', // green-500
  Good: '#3b82f6', // blue-500
  Avg: '#eab308', // yellow-500
  Bad: '#ef4444' // red-500
};

const STATUS_KEYS = ['Excellet', 'Good', 'Avg', 'Bad'];

export default function AnalyticsView({ workouts, date }) {
  const chartRef = useRef(null);
  
  // Calculate the past 7 days based on the passed 'date'
  const startDate = subDays(date, 6);
  const weekDays = eachDayOfInterval({ start: startDate, end: date });
  
  // Prepare data for D3 and the table
  const chartData = weekDays.map(d => {
    const dateStr = format(d, 'yyyy-MM-dd');
    const dayData = {
      date: format(d, 'EEE (MM/dd)'),
      dateStr: dateStr,
      Excellet: 0,
      Good: 0,
      Avg: 0,
      Bad: 0,
      total: 0
    };
    
    const workoutPhaseWorkouts = workouts.filter(w => w.Phase === 'Workout');
    
    workoutPhaseWorkouts.forEach(w => {
      const status = w[dateStr];
      if (STATUS_KEYS.includes(status)) {
        dayData[status]++;
        dayData.total++;
      }
    });
    
    return dayData;
  });

  useEffect(() => {
    if (!chartRef.current || chartData.length === 0) return;

    // Clear previous chart
    d3.select(chartRef.current).selectAll("*").remove();

    const margin = { top: 20, right: 30, bottom: 40, left: 40 };
    const width = chartRef.current.clientWidth - margin.left - margin.right;
    const height = 300 - margin.top - margin.bottom;

    const svg = d3.select(chartRef.current)
      .append("svg")
      .attr("width", width + margin.left + margin.right)
      .attr("height", height + margin.top + margin.bottom)
      .append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    // Stack the data
    const stack = d3.stack().keys(STATUS_KEYS);
    const stackedData = stack(chartData);

    // X axis
    const x = d3.scaleBand()
      .domain(chartData.map(d => d.date))
      .range([0, width])
      .padding(0.2);

    svg.append("g")
      .attr("transform", `translate(0,${height})`)
      .call(d3.axisBottom(x).tickSizeOuter(0))
      .selectAll("text")
      .attr("class", "text-xs fill-muted-foreground font-medium")
      .style("text-anchor", "middle");

    // Y axis
    const yMax = d3.max(chartData, d => d.total) || 10; // Ensure at least 10 for scale
    const y = d3.scaleLinear()
      .domain([0, yMax])
      .range([height, 0]);

    svg.append("g")
      .call(d3.axisLeft(y).ticks(5).tickFormat(d3.format("d")))
      .selectAll("text")
      .attr("class", "text-xs fill-muted-foreground");

    // Remove domain lines for cleaner look
    svg.selectAll(".domain").remove();
    svg.selectAll(".tick line").attr("stroke", "var(--color-border)").attr("stroke-dasharray", "2,2");

    // Color scale
    const color = d3.scaleOrdinal()
      .domain(STATUS_KEYS)
      .range(STATUS_KEYS.map(key => STATUS_COLORS[key]));

    // Tooltip
    const tooltip = d3.select(chartRef.current)
      .append("div")
      .attr("class", "absolute hidden bg-card border border-border p-2 rounded shadow-lg text-sm z-10 pointer-events-none")
      .style("opacity", 0);

    // Bars
    svg.append("g")
      .selectAll("g")
      .data(stackedData)
      .join("g")
      .attr("fill", d => color(d.key))
      .selectAll("rect")
      .data(d => d)
      .join("rect")
      .attr("x", d => x(d.data.date))
      .attr("y", d => y(d[1]))
      .attr("height", d => y(d[0]) - y(d[1]))
      .attr("width", x.bandwidth())
      .attr("rx", 2)
      .on("mouseover", function(event, d) {
        const key = d3.select(this.parentNode).datum().key;
        const val = d[1] - d[0];
        
        d3.select(this).attr("opacity", 0.8);
        
        tooltip.transition().duration(200).style("opacity", 1).style("display", "block");
        tooltip.html(`<div class="font-bold mb-1">${d.data.date}</div><div><span class="inline-block w-3 h-3 rounded-full mr-1" style="background:${STATUS_COLORS[key]}"></span>${key}: ${val}</div>`)
          .style("left", (event.pageX + 10) + "px")
          .style("top", (event.pageY - 28) + "px");
      })
      .on("mouseout", function() {
        d3.select(this).attr("opacity", 1);
        tooltip.transition().duration(500).style("opacity", 0).on("end", function() {
          d3.select(this).style("display", "none");
        });
      });

  }, [chartData]);

  return (
    <div className="space-y-6">
      <div className="bg-card rounded-xl border border-border p-6">
        <h2 className="text-xl font-bold mb-6">Performance Trend (Last 7 Days)</h2>
        
        {/* Legend */}
        <div className="flex flex-wrap gap-4 mb-4">
          {STATUS_KEYS.map(key => (
            <div key={key} className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
              <span className="w-3 h-3 rounded-full" style={{ backgroundColor: STATUS_COLORS[key] }}></span>
              {key}
            </div>
          ))}
        </div>
        
        {/* Chart Container */}
        <div className="relative w-full h-[300px]" ref={chartRef}></div>
      </div>

      <div className="bg-card rounded-xl border border-border overflow-hidden">
        <div className="p-4 border-b border-border bg-accent/50">
          <h3 className="font-semibold">Numerical Breakdown</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-muted-foreground uppercase bg-background border-b border-border">
              <tr>
                <th className="px-6 py-3">Date</th>
                <th className="px-6 py-3">Excellent</th>
                <th className="px-6 py-3">Good</th>
                <th className="px-6 py-3">Avg</th>
                <th className="px-6 py-3">Bad</th>
                <th className="px-6 py-3 font-bold">Total Tracked</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {chartData.map((row, i) => (
                <tr key={i} className="hover:bg-accent/30 transition-colors">
                  <td className="px-6 py-4 font-medium">{row.date}</td>
                  <td className="px-6 py-4 text-green-600 font-medium">{row.Excellet}</td>
                  <td className="px-6 py-4 text-blue-600 font-medium">{row.Good}</td>
                  <td className="px-6 py-4 text-yellow-600 font-medium">{row.Avg}</td>
                  <td className="px-6 py-4 text-red-600 font-medium">{row.Bad}</td>
                  <td className="px-6 py-4 font-bold">{row.total}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <MonthlyHeatmap workouts={workouts} date={date} />
    </div>
  );
}

function MonthlyHeatmap({ workouts, date }) {
  const monthStart = d3.timeMonth.floor(date);
  const monthEnd = d3.timeMonth.ceil(date);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: subDays(monthEnd, 1) });
  
  const workoutPhaseWorkouts = workouts.filter(w => w.Phase === 'Workout');

  return (
    <div className="bg-card rounded-xl border border-border overflow-hidden mt-6">
      <div className="p-4 border-b border-border bg-accent/50">
        <h3 className="font-semibold">Monthly Tracker (By Exercise)</h3>
      </div>
      <div className="overflow-x-auto p-4">
        <table className="w-full text-sm text-left border-collapse">
          <thead>
            <tr>
              <th className="p-2 font-medium text-muted-foreground border-b border-border min-w-[150px] sticky left-0 bg-card z-10 shadow-[1px_0_0_var(--color-border)]">Exercise</th>
              {daysInMonth.map(d => (
                <th key={d.toString()} className="p-1 font-medium text-muted-foreground text-center text-xs border-b border-border min-w-[24px]">
                  {format(d, 'd')}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {workoutPhaseWorkouts.map(exercise => (
              <tr key={exercise.ID} className="hover:bg-accent/30">
                <td className="p-2 font-medium text-xs truncate max-w-[150px] border-b border-border sticky left-0 bg-card z-10 shadow-[1px_0_0_var(--color-border)]" title={exercise['Exercise Name']}>
                  {exercise['Exercise Name']}
                </td>
                {daysInMonth.map(d => {
                  const dateStr = format(d, 'yyyy-MM-dd');
                  const status = exercise[dateStr];
                  let bgColor = 'bg-accent/50';
                  if (status === 'Excellet') bgColor = 'bg-green-500';
                  else if (status === 'Good') bgColor = 'bg-blue-500';
                  else if (status === 'Avg') bgColor = 'bg-yellow-500';
                  else if (status === 'Bad') bgColor = 'bg-red-500';
                  
                  return (
                    <td key={d.toString()} className="p-1 border-b border-border text-center">
                      <div className={`w-4 h-4 mx-auto rounded-sm ${bgColor}`} title={`${format(d, 'MMM d')}: ${status || 'No data'}`}></div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
