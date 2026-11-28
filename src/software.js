import leafIcon from '../assets/leaf.ico?url';

// 软件目录。以后增加软件时，在数组里新增一项，slug 用不重复的英文短名。
// icon 是软件图标地址。列表和详情共用同一份名称、简介和开发状态。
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
];
