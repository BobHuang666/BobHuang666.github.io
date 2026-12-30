// 中文译名按语义分段，长标题可在术语之间换行。
const titleParts = ['多无人机通感一体化中的', '波束成形与', '事件触发式', '鲁棒功率控制'];

/** 论文元信息取自投稿稿件。稿件月份只用于归档，不代表发表时间。 */
export const uavPaper = {
  id: 'multi-uav-isac',
  path: '/research/multi-uav-isac',
  title: titleParts.join(''),
  titleParts,
  englishTitle: 'GNN-Based Beamforming and Event-Triggered Robust Power Control for Multi-UAV ISAC',
  authors: ['Xiaoying Chen', 'Zibo Huang', 'Zhiqing Tang', 'Yongwei Tang', 'Tian Wang', 'Weijia Jia'],
  venue: 'IEEE Internet of Things Journal',
  month: '2026.12',
  status: '初投稿',
  role: '第二作者',
  keywords: ['科研', '论文', '无人机', 'GNN', 'ISAC', '通感一体化', '波束成形', '功率控制', 'UAV'],
  summary: '利用图神经网络预测波束方向和初始功率，只有约束检查未通过时，才交换跨无人机信道信息并调整功率。',
};
