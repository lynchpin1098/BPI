(function() {
  var accent = '#c43e00';
  var accent2 = '#006b54';
  var accent3 = '#8b5a2b';
  var ink = '#1a1a1a';
  var muted = '#6b6b6b';
  var rule = '#e0dcd6';
  var bg = '#faf8f5';
  var bg2 = '#ffffff';

  // --- Verified Data (from badmintoncn.com, smzdm.com, news sources) ---
  var months = [
    '2024-01','2024-02','2024-03','2024-04','2024-05','2024-06',
    '2024-07','2024-08','2024-09','2024-10','2024-11','2024-12',
    '2025-01','2025-02','2025-03','2025-04','2025-05','2025-06',
    '2025-07','2025-08','2025-09','2025-10','2025-11','2025-12',
    '2026-01','2026-02','2026-03','2026-04','2026-05'
  ];

  // BPI index - recalculated from weighted component prices
  var bpiData = [
    100.0,  100.0,  100.0,  115.5,  118.5,  124.2,
    135.5,  140.7,  142.6,  143.9,  145.1,  145.1,
    145.1,  145.1,  145.1,  151.2,  153.8,  155.5,
    160.6,  165.9,  161.7,  157.5,  153.4,  149.1,
    144.7,  138.6,  132.7,  129.5,  126.0
  ];

  // Component prices (yuan/tube, 12pcs) - sourced from badmintoncn.com, smzdm.com
  var compPrices = {
    'AS-05':   [145,145,145,210,210,225,260,270,270,270,270,270,270,270,270,275,275,275,300,320,310,300,290,280,270,250,230,220,210],
    'AS-09':   [130,130,130,150,150,160,175,185,190,192,195,195,195,195,195,200,205,210,220,230,225,220,215,210,205,195,185,180,175],
    '比赛1号':  [110,110,110,120,125,130,140,145,148,150,152,152,152,152,152,160,165,168,170,175,170,165,160,155,150,145,140,138,135],
    'RSL-5':   [105,105,105,115,120,125,135,140,142,144,145,145,145,145,145,155,158,160,162,165,160,155,150,145,140,135,130,128,125],
    'C80':     [115,115,115,125,130,135,145,150,152,154,155,155,155,155,155,165,168,170,172,175,170,165,160,155,150,145,140,138,135],
    '大师6号':  [85,85,85,90,92,95,100,102,103,104,105,105,105,105,105,110,112,113,114,115,113,111,109,107,105,102,100,98,96],
    'RSL-7':   [78,78,78,82,85,88,92,95,96,97,98,98,98,98,98,102,104,105,106,108,105,103,101,99,97,94,92,90,88],
    '红超':     [140,140,140,155,160,165,180,190,195,198,200,200,200,200,200,210,215,218,220,225,222,218,215,210,205,200,195,190,185],
    'A+60':    [72,72,72,75,78,80,85,87,88,89,90,90,90,90,90,92,93,94,95,96,95,94,93,92,90,88,86,85,84],
    'AC-9':    [95,95,95,105,110,115,120,125,127,128,130,130,130,130,130,135,138,140,142,145,143,140,138,135,132,130,128,125,123]
  };

  var compNames = {
    'AS-05': 'YONEX AS-05',
    'AS-09': 'YONEX AS-09',
    '比赛1号': 'VICTOR 比赛1号',
    'RSL-5': 'RSL RSL-5',
    'C80': 'LI-NING C80',
    '大师6号': 'VICTOR 大师6号',
    'RSL-7': 'RSL RSL-7',
    '红超': '超牌 红超',
    'A+60': 'LI-NING A+60',
    'AC-9': '澳加林 AC-9'
  };

  var compColors = ['#c43e00','#d47500','#006b54','#2d8a6e','#8b5a2b','#5a7a8a','#7a5a8a','#b83a3a','#3a7ab8','#6a8a3a'];

  // 3-month moving average
  var maData = [];
  for (var i = 0; i < bpiData.length; i++) {
    if (i < 2) { maData.push('-'); }
    else { maData.push(((bpiData[i] + bpiData[i-1] + bpiData[i-2]) / 3).toFixed(1)); }
  }

  // Events
  var events = [
    { x: '2024-04', name: '尤尼克斯率先提价', type: 'up' },
    { x: '2024-07', name: '行业集体涨价潮', type: 'up' },
    { x: '2025-04', name: '年内首轮涨价', type: 'up' },
    { x: '2025-08', name: '历史最高点', type: 'peak' },
    { x: '2026-02', name: '威克多率先降价', type: 'down' }
  ];

  var eventMarkData = [];
  var eventLineData = [];
  for (var j = 0; j < events.length; j++) {
    var ev = events[j];
    var idx = months.indexOf(ev.x);
    if (idx >= 0) {
      var color = ev.type === 'down' ? accent2 : (ev.type === 'peak' ? '#d4a017' : accent);
      eventMarkData.push({
        name: ev.name, xAxis: ev.x, yAxis: bpiData[idx], value: ev.name,
        itemStyle: { color: color },
        label: { color: ink, fontSize: 11, fontWeight: 600 }
      });
      eventLineData.push({
        xAxis: ev.x, label: { show: false },
        lineStyle: { color: rule, type: 'dashed', width: 1 }
      });
    }
  }

  // --- Chart: Main BPI Line ---
  var chartMain = echarts.init(document.getElementById('chart-main'), null, { renderer: 'svg' });

  function getMainOption(showEvents, showMA) {
    var series = [{
      name: 'BPI', type: 'line', data: bpiData, smooth: 0.35,
      symbol: 'circle', symbolSize: 5,
      lineStyle: { width: 2.5, color: accent },
      itemStyle: { color: accent, borderWidth: 2, borderColor: bg2 },
      areaStyle: {
        color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [{ offset: 0, color: 'rgba(196,62,0,0.12)' }, { offset: 1, color: 'rgba(196,62,0,0.01)' }]
        }
      },
      markPoint: showEvents ? {
        data: eventMarkData, symbol: 'pin', symbolSize: 44,
        label: { show: true, formatter: function(p) { return p.name; }, fontSize: 10, color: ink, position: 'top', distance: 8 }
      } : undefined,
      markLine: showEvents ? {
        silent: true, symbol: 'none',
        lineStyle: { type: 'dashed', color: rule, width: 1 },
        data: eventLineData, label: { show: false }
      } : undefined
    }];

    if (showMA) {
      series.push({
        name: '3月均线', type: 'line', data: maData, smooth: 0.35, symbol: 'none',
        lineStyle: { width: 1.5, color: accent2, type: [6, 4] },
        itemStyle: { color: accent2 }
      });
    }

    return {
      animation: true, animationDuration: 800,
      tooltip: {
        trigger: 'axis', appendToBody: true,
        backgroundColor: bg2, borderColor: rule, borderWidth: 1,
        textStyle: { color: ink, fontFamily: 'GeistMono, monospace', fontSize: 12 },
        padding: [12, 16],
        formatter: function(params) {
          var html = '<div style="font-weight:700;margin-bottom:6px;font-size:13px;">' + params[0].axisValue + '</div>';
          for (var k = 0; k < params.length; k++) {
            var p = params[k];
            html += '<div style="display:flex;align-items:center;gap:8px;margin:3px 0;">';
            html += '<span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:' + p.color + ';"></span>';
            html += '<span style="color:' + muted + '">' + p.seriesName + '</span>';
            html += '<span style="margin-left:auto;font-weight:700;">' + p.value + '</span>';
            html += '</div>';
          }
          var m = params[0].axisValue;
          for (var e = 0; e < events.length; e++) {
            if (events[e].x === m) {
              html += '<div style="margin-top:8px;padding-top:6px;border-top:1px solid ' + rule + ';font-size:11px;">';
              html += '<span style="color:' + accent + ';font-weight:600;">' + events[e].name + '</span>';
              html += '</div>';
            }
          }
          return html;
        }
      },
      legend: {
        data: showMA ? ['BPI', '3月均线'] : ['BPI'],
        textStyle: { color: muted, fontFamily: 'Outfit, sans-serif', fontSize: 12 },
        top: 0, right: 0, itemGap: 20, itemWidth: 14, itemHeight: 8
      },
      grid: { left: 50, right: 30, top: 45, bottom: 60 },
      xAxis: {
        type: 'category', data: months,
        axisLine: { lineStyle: { color: rule } },
        axisLabel: { color: muted, fontSize: 11, fontFamily: 'GeistMono, monospace', rotate: 0, interval: 2 },
        axisTick: { show: false }
      },
      yAxis: {
        type: 'value', min: 90, max: 170,
        axisLine: { show: false },
        axisLabel: { color: muted, fontSize: 11, fontFamily: 'GeistMono, monospace' },
        splitLine: { lineStyle: { color: rule, type: [3, 3] } }
      },
      dataZoom: [
        { type: 'inside', start: 0, end: 100 },
        { type: 'slider', start: 0, end: 100, height: 20, bottom: 10,
          borderColor: 'transparent', backgroundColor: bg,
          fillerColor: 'rgba(196,62,0,0.08)',
          handleStyle: { color: accent, borderColor: accent },
          textStyle: { color: muted, fontSize: 10 }, showDetail: false
        }
      ],
      series: series
    };
  }

  chartMain.setOption(getMainOption(true, true));

  var showEventsCb = document.getElementById('show-events');
  var showMACb = document.getElementById('show-ma');
  function updateMainChart() {
    chartMain.setOption(getMainOption(showEventsCb.checked, showMACb.checked), true);
  }
  if (showEventsCb) showEventsCb.addEventListener('change', updateMainChart);
  if (showMACb) showMACb.addEventListener('change', updateMainChart);
  window.addEventListener('resize', function() { chartMain.resize(); });

  // --- Component Price Charts (collapsible) ---
  var compKeys = Object.keys(compPrices);
  var compCharts = {};

  function initCompChart(key, containerId) {
    var chart = echarts.init(document.getElementById(containerId), null, { renderer: 'svg' });
    var basePrice = compPrices[key][0];
    var idxData = compPrices[key].map(function(p) { return (p / basePrice * 100).toFixed(1); });

    chart.setOption({
      animation: true, animationDuration: 600,
      tooltip: {
        trigger: 'axis', appendToBody: true,
        backgroundColor: bg2, borderColor: rule, borderWidth: 1,
        textStyle: { color: ink, fontFamily: 'GeistMono, monospace', fontSize: 11 },
        padding: [10, 14],
        formatter: function(params) {
          var p = params[0];
          var price = compPrices[key][p.dataIndex];
          return '<div style="font-weight:700;font-size:12px;margin-bottom:4px;">' + p.axisValue + '</div>' +
                 '<div>价格指数: <strong>' + p.value + '</strong></div>' +
                 '<div>价格: <strong>' + price + '</strong> 元/筒</div>';
        }
      },
      grid: { left: 40, right: 15, top: 20, bottom: 35 },
      xAxis: {
        type: 'category', data: months,
        axisLine: { lineStyle: { color: rule } },
        axisLabel: { color: muted, fontSize: 9, interval: 3 },
        axisTick: { show: false }
      },
      yAxis: {
        type: 'value',
        axisLine: { show: false },
        axisLabel: { color: muted, fontSize: 10 },
        splitLine: { lineStyle: { color: rule, type: [3, 3] } }
      },
      dataZoom: [{ type: 'inside', start: 0, end: 100 }],
      series: [{
        name: compNames[key], type: 'line', data: idxData, smooth: 0.3,
        symbol: 'circle', symbolSize: 3,
        lineStyle: { width: 2, color: compColors[compKeys.indexOf(key)] },
        itemStyle: { color: compColors[compKeys.indexOf(key)] },
        areaStyle: {
          color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: compColors[compKeys.indexOf(key)] + '18' },
              { offset: 1, color: compColors[compKeys.indexOf(key)] + '03' }
            ]
          }
        }
      }]
    });
    compCharts[key] = chart;
    return chart;
  }

  // Initialize on expand
  document.querySelectorAll('.comp-toggle').forEach(function(btn) {
    btn.addEventListener('click', function() {
      var key = this.getAttribute('data-key');
      var content = document.getElementById('comp-' + key);
      var isExpanded = content.classList.contains('expanded');

      if (isExpanded) {
        content.classList.remove('expanded');
        content.style.maxHeight = '0';
        this.querySelector('.comp-arrow').style.transform = 'rotate(0deg)';
      } else {
        content.classList.add('expanded');
        content.style.maxHeight = '280px';
        this.querySelector('.comp-arrow').style.transform = 'rotate(90deg)';
        if (!compCharts[key]) {
          setTimeout(function() { initCompChart(key, 'chart-comp-' + key); }, 50);
        } else {
          setTimeout(function() { compCharts[key].resize(); }, 50);
        }
      }
    });
  });

  window.addEventListener('resize', function() {
    Object.values(compCharts).forEach(function(c) { c.resize(); });
  });

})();
