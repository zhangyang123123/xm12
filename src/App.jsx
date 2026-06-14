import React, { useState, useEffect, useRef, useMemo } from 'react';
import * as echarts from 'echarts';
import ReactECharts from 'echarts-for-react';
import worldGeo from './data/world.json';
import Sidebar from './Sidebar';
import {
  INDICATORS, INDICATOR_KEYS, YEARS,
  getYearValues, getSeries, getValueRange,
  getCountryByGeoName
} from './data/utils';

echarts.registerMap('world', worldGeo);

export default function App() {
  const [indicator, setIndicator] = useState('gdp');
  const [yearIdx, setYearIdx] = useState(YEARS.length - 1);
  const [viewMode, setViewMode] = useState('map');
  const [selectedCode, setSelectedCode] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const playTimer = useRef(null);
  const miniChartsRef = useRef(new Map());
  const lastTooltipKeyRef = useRef(null);

  const ind = INDICATORS[indicator];
  const year = YEARS[yearIdx];

  const valueRange = useMemo(() => getValueRange(indicator), [indicator]);
  const curYearData = useMemo(() => getYearValues(indicator, yearIdx), [indicator, yearIdx]);
  const sortedData = useMemo(() => [...curYearData].sort((a, b) => b.value - a.value), [curYearData]);

  useEffect(() => {
    if (isPlaying) {
      playTimer.current = setInterval(() => {
        setYearIdx(prev => {
          if (prev >= YEARS.length - 1) {
            setIsPlaying(false);
            return 0;
          }
          return prev + 1;
        });
      }, 600);
    } else {
      if (playTimer.current) clearInterval(playTimer.current);
    }
    return () => { if (playTimer.current) clearInterval(playTimer.current); };
  }, [isPlaying]);

  useEffect(() => {
    return () => {
      miniChartsRef.current.forEach(chart => {
        try { chart.dispose(); } catch (e) {}
      });
      miniChartsRef.current.clear();
    };
  }, []);

  const disposeLastMiniChart = () => {
    if (lastTooltipKeyRef.current && miniChartsRef.current.has(lastTooltipKeyRef.current)) {
      try {
        miniChartsRef.current.get(lastTooltipKeyRef.current).dispose();
      } catch (e) {}
      miniChartsRef.current.delete(lastTooltipKeyRef.current);
    }
    lastTooltipKeyRef.current = null;
  };

  const renderMiniChart = (cacheKey, countryCode, indicatorKey) => {
    disposeLastMiniChart();
    lastTooltipKeyRef.current = cacheKey;

    if (miniChartsRef.current.has(cacheKey)) return;

    setTimeout(() => {
      const el = document.getElementById('mini_' + cacheKey);
      if (el) {
        try {
          const years = YEARS.slice(-10);
          const series = getSeries(countryCode, indicatorKey, years);
          const i = INDICATORS[indicatorKey];
          const chart = echarts.init(el);
          chart.setOption({
            backgroundColor: 'transparent',
            grid: { left: 2, right: 2, top: 5, bottom: 2 },
            xAxis: { type: 'category', show: false, data: years },
            yAxis: { type: 'value', show: false, min: 'dataMin' },
            tooltip: { show: false },
            series: [{
              type: 'line',
              data: series,
              smooth: true,
              symbol: 'none',
              lineStyle: { color: i.colorRange[4], width: 2 },
              areaStyle: {
                color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                  { offset: 0, color: i.colorRange[3] + 'aa' },
                  { offset: 1, color: i.colorRange[1] + '00' }
                ])
              }
            }]
          });
          miniChartsRef.current.set(cacheKey, chart);
        } catch (e) {}
      }
    }, 10);
  };

  const mapOption = useMemo(() => ({
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(10,20,40,0.95)',
      borderColor: ind.colorRange[3],
      borderWidth: 1,
      padding: 0,
      textStyle: { color: '#e2e8f0' },
      enterable: true,
      extraCssText: 'backdrop-filter: blur(8px);box-shadow: 0 10px 40px rgba(0,0,0,0.5);border-radius:10px;overflow:hidden;',
      formatter: (params) => {
        if (params.value == null || isNaN(params.value)) {
          return `<div style="padding:12px 16px;font-size:13px;color:#94a3b8"><strong style="color:#e2e8f0">${params.name}</strong><br/>暂无数据</div>`;
        }
        const country = getCountryByGeoName(params.name);
        const countryCode = country ? country.code : null;
        const nameCn = country ? country.nameCn : params.name;
        const cacheKey = countryCode + '_' + indicator + '_' + yearIdx;
        renderMiniChart(cacheKey, countryCode, indicator);
        return `
          <div style="padding:16px 18px;min-width:280px">
            <div style="font-size:16px;font-weight:700;margin-bottom:6px;color:${ind.colorRange[4]}">
              ${country ? country.flag + ' ' : ''}${nameCn}
            </div>
            <div style="font-size:11px;color:#64748b;margin-bottom:10px">${params.name}</div>
            <div style="padding:10px 14px;background:linear-gradient(135deg, ${ind.colorRange[1]}33, ${ind.colorRange[2]}22);border-left:3px solid ${ind.colorRange[3]};border-radius:6px;margin:8px 0">
              <div style="font-size:11px;color:#94a3b8;letter-spacing:0.5px">${ind.label} · ${year}年</div>
              <div style="font-size:24px;font-weight:800;color:#fff;margin-top:4px">${ind.formatter(params.value)}</div>
              <div style="font-size:10px;color:#64748b;margin-top:2px">单位：${ind.unit}</div>
            </div>
            <div style="margin-top:12px;border-top:1px solid rgba(51,65,85,0.5);padding-top:10px">
              <div style="font-size:10px;color:#64748b;letter-spacing:1px;margin-bottom:4px">近 10 年趋势</div>
              <div id="mini_${cacheKey}" style="width:100%;height:60px"></div>
            </div>
          </div>
        `;
      }
    },
    visualMap: {
      show: true,
      orient: 'horizontal',
      left: 'center',
      bottom: 30,
      width: 520,
      min: valueRange.min,
      max: valueRange.max,
      text: ['高', '低'],
      textStyle: { color: '#94a3b8', fontSize: 11 },
      inRange: { color: ind.colorRange },
      calculable: true,
      itemWidth: 16,
      itemHeight: 180,
      borderWidth: 0,
      formatter: (v) => {
        if (v >= 1e8) return (v / 1e8).toFixed(1) + '亿';
        if (v >= 1e4) return (v / 1e4).toFixed(1) + '万';
        if (v >= 1e3) return (v / 1e3).toFixed(1) + 'k';
        return Math.round(v);
      }
    },
    geo: {
      map: 'world',
      roam: true,
      zoom: 1.2,
      center: [40, 25],
      scaleLimit: { min: 0.8, max: 6 },
      emphasis: {
        itemStyle: { areaColor: null, borderColor: ind.colorRange[4], borderWidth: 1.5, shadowBlur: 10, shadowColor: ind.colorRange[3] + '66' },
        label: { show: true, color: '#fff', fontSize: 11, fontWeight: 'bold' }
      },
      itemStyle: {
        areaColor: '#0b1426',
        borderColor: '#1e3a5f',
        borderWidth: 0.5
      },
      label: { show: false },
      select: {
        itemStyle: { areaColor: ind.colorRange[4], borderColor: '#fff', borderWidth: 2, shadowBlur: 20, shadowColor: ind.colorRange[3] },
        label: { show: true, color: '#fff' }
      }
    },
    series: [{
      name: ind.label,
      type: 'map',
      map: 'world',
      geoIndex: 0,
      data: curYearData
    }]
  }), [ind, valueRange, curYearData, year, indicator]);

  const rankingOption = useMemo(() => {
    const top20 = sortedData.slice(0, 20);
    return {
      backgroundColor: 'transparent',
      grid: { left: 180, right: 120, top: 40, bottom: 80 },
      tooltip: {
        trigger: 'axis',
        backgroundColor: 'rgba(10,20,40,0.95)',
        borderColor: ind.colorRange[3],
        textStyle: { color: '#e2e8f0' },
        axisPointer: { type: 'shadow', label: { backgroundColor: ind.colorRange[2] } },
        extraCssText: 'backdrop-filter: blur(8px);border-radius:8px;',
        formatter: (params) => {
          const p = params[0];
          const country = getCountryByGeoName(p.name);
          const rank = p.dataIndex + 1;
          return `<div style="padding:8px 12px">
            <div style="font-size:14px;font-weight:700;color:${ind.colorRange[4]}">
              ${country ? country.flag + ' ' : ''}${country ? country.nameCn : p.name}
            </div>
            <div style="color:#94a3b8;font-size:11px">全球排名 #${rank}</div>
            <div style="margin-top:4px">${ind.label}: <strong style="color:#fff">${ind.formatter(p.value)}</strong></div>
          </div>`;
        }
      },
      xAxis: {
        type: 'value',
        axisLine: { lineStyle: { color: '#334155' } },
        axisLabel: {
          color: '#94a3b8', fontSize: 11,
          formatter: (v) => {
            if (v >= 1e8) return (v / 1e8).toFixed(1) + '亿';
            if (v >= 1e4) return (v / 1e4).toFixed(1) + '万';
            if (v >= 1e3) return (v / 1e3).toFixed(1) + 'k';
            return v;
          }
        },
        splitLine: { lineStyle: { color: 'rgba(51,65,85,0.3)', type: 'dashed' } }
      },
      yAxis: {
        type: 'category',
        inverse: true,
        data: top20.map(d => {
          const c = getCountryByGeoName(d.name);
          return (c ? c.flag + '  ' : '') + (c ? c.nameCn : d.name);
        }),
        axisLine: { lineStyle: { color: '#334155' } },
        axisLabel: { color: '#e2e8f0', fontSize: 13, fontWeight: 500, interval: 0 },
        axisTick: { show: false }
      },
      series: [{
        type: 'bar',
        barWidth: '65%',
        data: top20.map((d, idx) => ({
          value: d.value,
          code: d.code,
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
              { offset: 0, color: ind.colorRange[idx < 3 ? 3 : 2] },
              { offset: 1, color: ind.colorRange[4] }
            ]),
            borderRadius: [0, 6, 6, 0],
            shadowBlur: idx < 3 ? 14 : 0,
            shadowColor: ind.colorRange[3]
          }
        })),
        label: {
          show: true,
          position: 'right',
          color: '#f1f5f9',
          fontSize: 12,
          fontWeight: 600,
          formatter: (p) => ind.formatter(p.value)
        }
      }]
    };
  }, [sortedData, ind]);

  const handleChartClick = (params) => {
    if (viewMode === 'map') {
      if (!params.name) return;
      const country = getCountryByGeoName(params.name);
      if (country) setSelectedCode(country.code);
    } else {
      const top20 = sortedData.slice(0, 20);
      const item = top20[params.dataIndex];
      if (item) setSelectedCode(item.code);
    }
  };

  const avgValue = curYearData.length ? (curYearData.reduce((s, d) => s + (d.value || 0), 0) / curYearData.length) : 0;

  return (
    <div className="app-container">
      <div className="bg-grid"></div>
      <div className="bg-glow glow-1"></div>
      <div className="bg-glow glow-2"></div>

      <header className="app-header">
        <div className="header-left">
          <h1 className="app-title">
            <span className="title-icon">🌍</span>
            <span>全球数据交互地图</span>
            <span className="title-sub">Global Data Visualization</span>
          </h1>
          <div className="header-year-display">
            <span className="year-label">当前年份</span>
            <span className="year-value" style={{ color: ind.colorRange[4] }}>{year}</span>
          </div>
        </div>
        <div className="header-stats">
          <div className="stat-chip">
            <span className="stat-label">国家数</span>
            <span className="stat-value" style={{ color: ind.colorRange[3] }}>{curYearData.length}</span>
          </div>
          <div className="stat-chip">
            <span className="stat-label">平均值</span>
            <span className="stat-value" style={{ color: ind.colorRange[4] }}>{ind.formatter(avgValue)}</span>
          </div>
        </div>
      </header>

      <div className="controls-panel">
        <div className="control-group">
          <label className="control-label">📊 指标选择</label>
          <div className="indicator-tabs">
            {INDICATOR_KEYS.map(k => (
              <button
                key={k}
                className={`ind-tab ${indicator === k ? 'active' : ''}`}
                style={indicator === k ? {
                  background: `linear-gradient(135deg, ${INDICATORS[k].colorRange[1]}, ${INDICATORS[k].colorRange[3]})`,
                  borderColor: INDICATORS[k].colorRange[4],
                  color: '#fff',
                  boxShadow: `0 0 24px ${INDICATORS[k].colorRange[3]}55`
                } : {}}
                onClick={() => setIndicator(k)}
              >
                {INDICATORS[k].label}
              </button>
            ))}
          </div>
        </div>

        <div className="control-group">
          <label className="control-label">🎯 视图模式</label>
          <div className="mode-switch">
            <button
              className={`mode-btn ${viewMode === 'map' ? 'active' : ''}`}
              onClick={() => setViewMode('map')}
            >
              🗺️ 地图
            </button>
            <button
              className={`mode-btn ${viewMode === 'rank' ? 'active' : ''}`}
              onClick={() => setViewMode('rank')}
            >
              📊 排行榜
            </button>
          </div>
        </div>
      </div>

      <div className="chart-container">
        {viewMode === 'map' ? (
          <ReactECharts
            option={mapOption}
            style={{ height: '100%', width: '100%' }}
            onEvents={{ click: handleChartClick }}
            opts={{ renderer: 'canvas' }}
            notMerge={true}
            lazyUpdate={false}
          />
        ) : (
          <ReactECharts
            option={rankingOption}
            style={{ height: '100%', width: '100%' }}
            onEvents={{ click: handleChartClick }}
            opts={{ renderer: 'canvas' }}
            notMerge={true}
          />
        )}
      </div>

      <div className="timeline-panel">
        <div className="timeline-play">
          <button
            className={`play-btn ${isPlaying ? 'playing' : ''}`}
            onClick={() => setIsPlaying(!isPlaying)}
            style={isPlaying ? { background: ind.colorRange[3], boxShadow: `0 0 16px ${ind.colorRange[3]}88` } : {}}
          >
            {isPlaying ? '⏸' : '▶'}
          </button>
          <div className="slider-wrapper">
            <input
              type="range"
              min="0"
              max={YEARS.length - 1}
              value={yearIdx}
              onChange={(e) => {
                setYearIdx(parseInt(e.target.value));
                if (isPlaying) setIsPlaying(false);
              }}
              className="year-slider"
              style={{
                background: `linear-gradient(to right, ${ind.colorRange[3]} 0%, ${ind.colorRange[3]} ${(yearIdx / (YEARS.length - 1)) * 100}%, #1e293b ${(yearIdx / (YEARS.length - 1)) * 100}%, #1e293b 100%)`
              }}
            />
            <div className="year-ticks">
              {YEARS.filter((_, i) => i % 4 === 0).map((y) => (
                <span
                  key={y}
                  className="year-tick"
                  style={{ left: `${(YEARS.indexOf(y) / (YEARS.length - 1)) * 100}%` }}
                >{y}</span>
              ))}
            </div>
          </div>
          <button
            className="play-btn"
            onClick={() => {
              setYearIdx(0);
              setIsPlaying(true);
            }}
            title="重置并播放"
          >
            ⟲
          </button>
        </div>
        <div className="timeline-info">
          <span className="tl-info-label">拖动滑块切换年份 · 当前指标：</span>
          <strong className="tl-info-value" style={{ color: ind.colorRange[4] }}>{ind.label}</strong>
          <span className="tl-info-divider">·</span>
          <span className="tl-info-label">Top1：</span>
          <span className="tl-info-top">
            {sortedData[0] ? (() => {
              const c = getCountryByGeoName(sortedData[0].name);
              return `${c ? c.flag + ' ' + c.nameCn : sortedData[0].name} ${ind.formatter(sortedData[0].value)}`;
            })() : '-'}
          </span>
        </div>
      </div>

      {selectedCode && (
        <Sidebar
          countryCode={selectedCode}
          indicator={indicator}
          yearIdx={yearIdx}
          onClose={() => setSelectedCode(null)}
        />
      )}
    </div>
  );
}
