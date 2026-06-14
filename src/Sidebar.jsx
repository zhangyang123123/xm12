import React, { useEffect, useRef } from 'react';
import ReactECharts from 'echarts-for-react';
import * as echarts from 'echarts';
import {
  INDICATORS, YEARS, getSeries, getRawValue, getRank,
  getCountryByCode
} from './data/utils';

export default function Sidebar({ countryCode, indicator, yearIdx, onClose }) {
  const chartRef = useRef(null);
  const country = countryCode ? getCountryByCode(countryCode) : null;

  if (!country) return null;

  const ind = INDICATORS[indicator];
  const curValue = getRawValue(countryCode, indicator, yearIdx);
  const rank = getRank(countryCode, indicator, yearIdx);
  const allSeries = getSeries(countryCode, indicator);

  const popCur = getRawValue(countryCode, 'population', yearIdx);
  const gdpCur = getRawValue(countryCode, 'gdp', yearIdx);
  const densityCur = getRawValue(countryCode, 'density', yearIdx);
  const gdpPerCur = getRawValue(countryCode, 'gdpPerCapita', yearIdx);
  const lifeCur = getRawValue(countryCode, 'lifeExpectancy', yearIdx);

  const curYear = YEARS[yearIdx];

  const chartOption = {
    backgroundColor: 'transparent',
    grid: { left: 50, right: 20, top: 30, bottom: 40 },
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(10,20,40,0.95)',
      borderColor: ind.colorRange[3],
      textStyle: { color: '#e2e8f0' },
      formatter: (params) => {
        const p = params[0];
        return `${p.axisValue}年<br/>${ind.label}: ${ind.formatter(p.data)}`;
      }
    },
    xAxis: {
      type: 'category',
      data: YEARS,
      axisLine: { lineStyle: { color: '#334155' } },
      axisLabel: { color: '#94a3b8', fontSize: 10, interval: 3 },
      axisTick: { show: false }
    },
    yAxis: {
      type: 'value',
      axisLine: { show: false },
      axisLabel: {
        color: '#94a3b8', fontSize: 10,
        formatter: (v) => {
          if (v >= 1e8) return (v / 1e8).toFixed(1) + '亿';
          if (v >= 1e4) return (v / 1e4).toFixed(1) + '万';
          if (v >= 1e3) return (v / 1e3).toFixed(1) + 'k';
          return v;
        }
      },
      splitLine: { lineStyle: { color: 'rgba(51,65,85,0.5)', type: 'dashed' } }
    },
    series: [{
      type: 'line',
      data: allSeries,
      smooth: true,
      symbol: 'circle',
      symbolSize: 5,
      showSymbol: false,
      lineStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
          { offset: 0, color: ind.colorRange[2] },
          { offset: 1, color: ind.colorRange[4] }
        ]),
        width: 3,
        shadowColor: ind.colorRange[3],
        shadowBlur: 10
      },
      itemStyle: {
        color: ind.colorRange[4],
        borderColor: '#0f172a',
        borderWidth: 2
      },
      areaStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: ind.colorRange[3] + '66' },
          { offset: 1, color: ind.colorRange[1] + '00' }
        ])
      },
      markPoint: {
        symbol: 'pin',
        symbolSize: 50,
        itemStyle: { color: ind.colorRange[4] },
        label: { color: '#0f172a', fontSize: 10, fontWeight: 'bold' },
        data: [
          { type: 'max', name: '最高' },
          { type: 'min', name: '最低' }
        ]
      },
      markLine: {
        silent: true,
        symbol: 'none',
        lineStyle: { color: '#fbbf24', type: 'dashed', width: 2 },
        label: {
          formatter: curYear + ' 当前',
          color: '#fbbf24',
          fontSize: 11,
          fontWeight: 'bold',
          position: 'end'
        },
        data: [{ xAxis: curYear }]
      }
    }]
  };

  const infoRows = [
    { label: '人口总量', value: popCur != null ? (popCur >= 10000 ? (popCur/10000).toFixed(2)+'亿' : popCur.toLocaleString()+'万') : '-' },
    { label: '人口密度', value: densityCur != null ? densityCur.toFixed(2)+' 人/km²' : '-' },
    { label: 'GDP 总量', value: gdpCur != null ? (gdpCur >= 10000 ? (gdpCur/10000).toFixed(2)+'万亿$' : gdpCur.toLocaleString()+'亿$') : '-' },
    { label: '人均 GDP', value: gdpPerCur != null ? '$'+gdpPerCur.toLocaleString() : '-' },
    { label: '预期寿命', value: lifeCur != null ? lifeCur.toFixed(1)+' 岁' : '-' },
    { label: '国土面积', value: country.area.toLocaleString()+' km²' }
  ];

  return (
    <div className="sidebar-overlay" onClick={onClose}>
      <div className="sidebar-panel" onClick={(e) => e.stopPropagation()}>
        <button className="sidebar-close" onClick={onClose}>✕</button>

        <div className="sidebar-header">
          <span className="sidebar-flag">{country.flag}</span>
          <div>
            <h2 className="sidebar-name">{country.nameCn}</h2>
            <p className="sidebar-name-en">{country.name}</p>
            <p className="sidebar-capital">首都：{country.capital}</p>
          </div>
        </div>

        <div className="sidebar-kpi-card">
          <div className="sidebar-kpi-label">{ind.label} · {curYear}年</div>
          <div className="sidebar-kpi-value">{curValue != null ? ind.formatter(curValue) : '-'}</div>
          <div className="sidebar-kpi-rank">
            🌍 全球排名 <strong>#{rank}</strong>
          </div>
        </div>

        <div className="sidebar-chart-title">
          <span className="title-dot" style={{background: ind.colorRange[3]}}></span>
          近 24 年 {ind.label} 趋势
        </div>
        <div style={{ height: 220 }}>
          <ReactECharts
            ref={chartRef}
            option={chartOption}
            style={{ height: '100%', width: '100%' }}
            opts={{ renderer: 'canvas' }}
          />
        </div>

        <div className="sidebar-chart-title">
          <span className="title-dot" style={{background: '#64748b'}}></span>
          基础信息 · {curYear}年
        </div>
        <div className="sidebar-info-table">
          {infoRows.map(r => (
            <div className="sidebar-info-row" key={r.label}>
              <span className="sidebar-info-label">{r.label}</span>
              <span className="sidebar-info-value">{r.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
