/**
 * 友情链接
 */
export interface FriendLink {
  name: string;
  url: string;
  avatar?: string;
  motif?: 'columns' | 'moon';
  description: string;
}

export const friends: FriendLink[] = [
  {
    name: 'Dragon',
    motif: 'columns',
    url: 'https://cjl20050909.github.io/acade-site/',
    description: '政府与市场经济学、政企关系、财税政策',
  },
  {
    name: 'Xiaoyi',
    motif: 'moon',
    url: 'http://sis.bobhuang.cn/',
    description: 'Sister',
  }
];

export const myLinkCard = {
  name: 'Bob 的小站',
  url: 'https://blog.bobhuang.cn/',
  description: 'Bob Huang 的技术笔记、项目复盘和生活随笔。',
  avatar: '/static/img/avatar.jpg',
};
