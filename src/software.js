import leafIcon from '../assets/leaf.ico?url';
import christmasImage from '../preview/christmas/christmas-night.jpg';

// 这两个名称同时用于精选作品的入口、对应页面标题和浏览器标签。
export const softwareTitle = '我开发的软件，网站，游戏';
export const booksTitle = '我推荐的书籍';

// 开发作品目录。新增项目时，slug 用不重复的英文短名。
// icon 是普通项目的图标。cover 用于整张卡片有主题背景的项目。
export const softwareList = [
  {
    slug: 'leaf',
    name: 'Leaf',
    icon: leafIcon,
    summary: '本地离线划线翻译。选中英文或中文，在阅读时直接查看译文。',
    platform: 'Windows · macOS',
    status: '持续开发中',
    storyHeading: '为什么做 Leaf',
    story: [
      '备考雅思的时候，我一直想找到一款适合自己、断网也能用的本地划线翻译软件。读到生词或者卡在长句里时，我希望看一眼译文就接着往下读。',
      '读一段、切出去翻译、再回到原文，这几个动作反复出现，注意力很容易被打断。我想把查译这一步留在原来的阅读场景里，让翻译跟着选中的文字走。Leaf 就是从这个想法开始的。',
    ],
  },
  {
    slug: 'christmas',
    name: '圣诞节快乐',
    cover: christmasImage,
    summary: '雪夜围炉，召唤圣诞老人飞过夜空。',
  },
];
