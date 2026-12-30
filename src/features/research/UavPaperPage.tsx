import { DetailBackLink } from '@/shared/components/ui/DetailBackLink';
import { usePageState } from '@/hooks/usePageMemory';
import { uavPaper as paper } from '@/data/papers';
import { usePageMeta } from '@/hooks/usePageMeta';
import './paper.css';

function Airspace() {
  return <svg className="uav-scene" viewBox="0 0 440 320" aria-hidden="true">
    <defs>
      <pattern id="air-grid" width="28" height="28" patternUnits="userSpaceOnUse" patternTransform="matrix(1 .42 -1 .42 220 150)">
        <path d="M28 0H0V28" stroke="#beb5fa" strokeOpacity=".24" fill="none" />
        <circle r="2.3" fill="#d9d2ff" opacity=".53" />
      </pattern>
      <linearGradient id="air-beam" x2="0" y2="1">
        <stop stopColor="#ecebff" stopOpacity=".84" />
        <stop offset="1" stopColor="#a3deff" stopOpacity=".08" />
      </linearGradient>
      <g id="air-drone" stroke="#eae7ff" strokeLinecap="round">
        <path d="M-25 -11L25 10M25 -11L-25 10" strokeWidth="5" />
        {[-25,25].map(x => <g key={x}>
          {[-11,10].map(y => <g key={y} transform={'translate(' + x + ' ' + y + ')'}>
            <path d="M0 0V-6" strokeWidth="4"/>
            <ellipse cy="-7" rx="14" ry="4.5" strokeWidth="1.6" fill="#b0a2ff" fillOpacity=".25"/>
          </g>)}
        </g>)}
        <path d="M-13 -3L0 -9L13 -3V4L0 11L-13 4Z" fill="#9184dd" />
        <path d="M-13 -3L0 -9L13 -3L0 4Z" fill="#fff" />
        <circle cy="9" r="3" fill="#ffce88" stroke="none" />
      </g>
    </defs>
    <path d="M2 217L220 123L438 217L220 311Z" fill="url(#air-grid)" stroke="#ffffff30"/>
    <path d="M88 101Q147 9 227 58Q333 28 347 132Q205 57 88 101Z" fill="none" stroke="#ffdaa1" strokeWidth="1.6" strokeDasharray="4 6" />
    {[[227,58,199,184],[88,101,123,233],[347,132,289,254]].map(([x,y,u,v]) =>
      <g key={x}>
        <path d={'M' + x + ' ' + y + 'L' + (u-42) + ' ' + v + 'q42 36 84 0Z'} fill="url(#air-beam)" />
        <ellipse cx={u} cy={v} rx="42" ry="17" fill="#acdbff24" stroke="#a4e4ff" />
        <ellipse cx={u} cy={v} rx="21" ry="9" fill="none" stroke="#a4e4ff" />
        <circle cx={u} cy={v} r="4" fill="#fff" />
        <use href="#air-drone" x={x} y={y}/>
      </g>)}
  </svg>;
}

// 表 II、V。时龄指跨机信道信息滞后的采样间隔数，与执行延迟分开考察。
const results = [
  { age: 1, rate: 400.06, pass: 99.72, baselineRate: 351.97, baselinePass: 98.68, noisy: 99.12, late: 90.64 },
  { age: 2, rate: 397.72, pass: 99.33, baselineRate: 343.43, baselinePass: 96.30, noisy: 98.24, late: 89.98 },
];

function Findings() {
  return <section className="uav-section" aria-labelledby="uav-finding">
    <span className="uav-number">01 / 核心发现</span>
    <div>
      <h2 id="uav-finding">跨机信道信息，何时需要交换？</h2>
      <p>在通感一体化（ISAC）网络中，无人机利用同一波形向用户传输数据并照射感知目标。多机共用频谱时，抑制干扰需要了解其他链路的信道状态。在 15 架无人机、30 名用户的仿真中，全网每交换一次跨机信道信息，就涉及 420 个信道向量。</p>
      <p>研究将逐时隙交换改为按需触发。在理想触发条件下，<strong>约 93% 的时隙无需交换跨机信道信息</strong>，系统平均总速率仍接近 400 Mbps。将理想判定替换为带噪单比特反馈后，仍有约八成时隙无需交换。</p>
      <figure className="uav-chart">
        <figcaption>无需交换跨机信道信息的时隙占比</figcaption>
        {[['理想触发', 93.3], ['带噪反馈', 79.2]].map(([label, value]) =>
          <div key={label}>
            <span>{label}</span>
            <span className="uav-bar" aria-hidden="true"><span style={{width: value + '%'}} /></span>
            <strong>{value}%</strong>
          </div>)}
      </figure>
    </div>
  </section>;
}

function Method() {
  return <section className="uav-section" aria-labelledby="uav-method">
    <span className="uav-number">02 / 方法</span>
    <div>
      <h2 id="uav-method">本地预测波束，按需协同调整功率</h2>
      <h3>利用空间几何估计干扰</h3>
      <p>图神经网络根据本地信道估计及无人机、用户和目标的位置，学习各条干扰链路的相对权重。可微的虚拟信泄噪比（VSLNR）输出层据此计算波束方向，功率预测分支同步分配初始功率。这一步无需获取其他无人机的瞬时信道信息。</p>
      <h3>仅在约束未满足时启动功率调整</h3>
      <p>系统逐项检查用户通信质量、目标照射强度和单机功率预算。若有一项未达标，控制器才请求跨机信道信息。固定波束方向后，三类约束均可写成功率的线性不等式。鲁棒线性规划据此重新分配功率，并为本地估计误差和信道老化预留裕量。</p>
    </div>
  </section>;
}

function Simulation() {
  const [index, select] = usePageState('age', 0);
  const row = results[index];
  return <section className="uav-section" aria-labelledby="uav-eval">
    <span className="uav-number">03 / 仿真验证</span>
    <div>
      <h2 id="uav-eval">从 10 架扩展至 15 架，无需重新训练</h2>
      <p>训练场景包含 3、6 或 10 架无人机。将模型直接用于 15 架无人机的测试场景，并将跨机信道信息的时龄设为 1 或 2 个时隙。两种条件下，理想触发时的联合达标率均超过 99.3%。</p>
      <div className="uav-panel">
        <div className="uav-controls">
          <h3>跨机信道信息时龄</h3>
          <div role="group" aria-label="选择跨机信道信息时龄">
            {results.map((r, i) => <button type="button" key={r.age} aria-pressed={index === i}
              onClick={() => select(i)}>{r.age} 个时隙</button>)}
          </div>
        </div>
        <div aria-live="polite" aria-atomic="true" className="uav-results">
          <p>使用 {row.age} 个时隙前的信道信息时，相较于直接预测波束的 GNN，VSLNR-GNN 的平均总速率提高 <strong>{(row.rate-row.baselineRate).toFixed(2)} Mbps</strong>。</p>
          <table>
            <caption className="sr-only">15 架无人机在理想触发条件下的性能比较</caption>
            <thead><tr><th scope="col">指标</th><th scope="col">VSLNR-GNN</th><th scope="col">直接预测波束</th></tr></thead>
            <tbody>
              <tr><th scope="row">总速率 <small>(Mbps)</small></th><td>{row.rate.toFixed(2)}</td><td>{row.baselineRate.toFixed(2)}</td></tr>
              <tr><th scope="row">联合达标率</th><td>{row.pass.toFixed(2)}%</td><td>{row.baselinePass.toFixed(2)}%</td></tr>
              <tr><th scope="row">触发率</th><td>6.7%</td><td>13.3%</td></tr>
            </tbody>
          </table>
          <p className="uav-note">联合达标率为同时满足三类约束的时隙占比。触发率为请求跨机信道信息的时隙占比。</p>
          <h3>执行时效仍是关键限制</h3>
          <p>采用带噪单比特反馈时，联合达标率为 <b>{row.noisy.toFixed(2)}%</b>。若将算出的波束和功率推迟一个时隙再应用，联合达标率降至 <b>{row.late.toFixed(2)}%</b>。</p>
        </div>
      </div>
      <p className="uav-note">数据来自初投稿表 II、表 V。主实验覆盖 20 个独立测试场景，每个场景连续 100 个时隙，采用 5 个随机种子。交换频率的降幅不能直接等同于总信令开销的降幅。</p>
    </div>
  </section>;
}

export default function UavPaperPage() {
  usePageMeta(paper.title, paper.summary);
  return <article className="site-container uav-page">
    <DetailBackLink className="uav-link" to="/profile?tab=research" label="返回科研档案" />
    <header className="uav-cover">
      <div>
        <span>学术论文 / {paper.month} · {paper.status}</span>
        <h1>{paper.titleParts.map(part => <span key={part}>{part}</span>)}</h1>
        <p lang="en">{paper.englishTitle}</p>
        <em lang="en">{paper.venue}</em>
      </div>
      <Airspace />
    </header>
    <div className="uav-body">
      <ul className="uav-authors" aria-label="论文署名">
        {paper.authors.map(name => <li key={name}>
          {name === 'Zibo Huang' ? <strong>{name} · {paper.role}</strong> : name}
          {name === 'Zhiqing Tang' && <small> · 通讯作者</small>}
        </li>)}
      </ul>
      <Findings />
      <Method />
      <Simulation />
    </div>
  </article>;
}
