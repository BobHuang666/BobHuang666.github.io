const titleParts = ['多无人机通感一体化中的', '波束成形与', '事件触发式', '鲁棒功率控制'];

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
  summary: '为降低多无人机通感一体化网络的信令开销，本文提出基于图神经网络的波束成形与事件触发式鲁棒功率控制方法。该方法利用本地信道估计与空间位置信息确定波束方向和初始功率，仅在约束未满足时触发跨机信道信息交换，并通过鲁棒线性规划重新分配功率。在 15 架无人机服务 30 名用户的仿真中，理想触发条件下仅有 6.7% 的时隙需要交换跨机信道信息，系统平均总速率接近 400 Mbps。',
};
