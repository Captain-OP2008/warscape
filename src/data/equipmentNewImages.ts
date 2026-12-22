// 新增装备家族主图映射：由图片抓取与人工筛选脚本生成；版权归原作者或原机构所有，仅作科普示意。
export interface EquipmentImage {
  src: string;
  credit: string;
  sourceUrl: string;
}

export const equipmentNewImages: Record<string, EquipmentImage> = {
  'a10': { src: '/images/equipment/new/a10.webp', credit: "知乎", sourceUrl: "http://www.zhihu.com/pin/1844751864056393729" },
  'bismarck': { src: '/images/equipment/new/bismarck.webp', credit: "百度资讯", sourceUrl: "https://mbd.baidu.com/newspage/data/dtlandingsuper?nid=dt_5381596861874334054" },
  'df26': { src: '/images/equipment/new/df26.webp', credit: "搜狐", sourceUrl: "http://www.sohu.com/a/344626005_114988" },
  'df5': { src: '/images/equipment/new/df5.webp', credit: "搜狐", sourceUrl: "http://mt.sohu.com/a/938867442_121970634" },
  'dingyuan': { src: '/images/equipment/new/dingyuan.webp', credit: "百家号", sourceUrl: "http://baijiahao.baidu.com/s?id=1872576854615635739&wfr=spider&for=pc" },
  'early-warning': { src: '/images/equipment/new/early-warning.webp', credit: "公开资料示意图", sourceUrl: "http://h5detail.yiyouliao.com/rivers/newsfeed/1536235174142947329/ID3G4PY4XV51IHT.html" },
  'exocet': { src: '/images/equipment/new/exocet.webp', credit: "搜狐", sourceUrl: "http://www.sohu.com/a/856309744_122180910" },
  'f117': { src: '/images/equipment/new/f117.webp', credit: "搜狐军事", sourceUrl: "http://mil.sohu.com/a/758955091_403246" },
  'f35': { src: '/images/equipment/new/f35.webp', credit: "搜狐", sourceUrl: "http://roll.sohu.com/a/982924581_122157667" },
  'fal': { src: '/images/equipment/new/fal.webp', credit: "百度百科", sourceUrl: "http://baike.baidu.com/item/FAL%E7%AA%81%E5%87%BB%E6%AD%A5%E6%9E%AA/10394770" },
  'flak88': { src: '/images/equipment/new/flak88.webp', credit: "百度百科", sourceUrl: "http://baike.baidu.com/item/%E7%BA%B3%E7%B2%B9%E5%BE%B7%E5%9B%BD88%E6%AF%AB%E7%B1%B3%E9%AB%98%E5%B0%84%E7%82%AE/3800823" },
  'ford-class': { src: '/images/equipment/new/ford-class.webp', credit: "百度百科", sourceUrl: "http://baike.baidu.com/item/%E6%9D%B0%E6%8B%89%E5%B0%94%E5%BE%B7%C2%B7R%C2%B7%E7%A6%8F%E7%89%B9%E5%8F%B7%E8%88%AA%E7%A9%BA%E6%AF%8D%E8%88%B0/17651423" },
  'galleon': { src: '/images/equipment/new/galleon.webp', credit: "百家号", sourceUrl: "http://baijiahao.baidu.com/s?id=1838057795027982075&wfr=spider&for=pc" },
  'hydrogen-bomb': { src: '/images/equipment/new/hydrogen-bomb.webp', credit: "搜狐新闻", sourceUrl: "http://news.sohu.com/a/995071433_121715452" },
  'iowa': { src: '/images/equipment/new/iowa.webp', credit: "知乎", sourceUrl: "http://www.zhihu.com/question/1984185622609564125/answer/1985308381192409229" },
  'iron-dome': { src: '/images/equipment/new/iron-dome.webp', credit: "搜狐", sourceUrl: "http://www.sohu.com/na/726984827_162522" },
  'is2': { src: '/images/equipment/new/is2.webp', credit: "百度资讯", sourceUrl: "http://mbd.baidu.com/newspage/data/dtlandingsuper?nid=dt_4086273087839850294" },
  'ju87': { src: '/images/equipment/new/ju87.webp', credit: "百度百科", sourceUrl: "http://baike.baidu.com/item/%E6%96%AF%E5%9B%BE%E5%8D%A1/1333673" },
  'kj500': { src: '/images/equipment/new/kj500.webp', credit: "百家号", sourceUrl: "http://baijiahao.baidu.com/s?id=1832180195344741736&wfr=spider&for=pc" },
  'lee-enfield': { src: '/images/equipment/new/lee-enfield.webp', credit: "百度百科", sourceUrl: "http://baike.baidu.com/item/%E6%81%A9%E8%8F%B2%E5%B0%94%E5%BE%B7M1917/515900" },
  'm2-bradley': { src: '/images/equipment/new/m2-bradley.webp', credit: "百度资讯", sourceUrl: "" },
  'matchlock': { src: '/images/equipment/new/matchlock.webp', credit: "搜狐", sourceUrl: "http://www.sohu.com/a/469641662_99993079" },
  'merkava': { src: '/images/equipment/new/merkava.webp', credit: "知乎专栏", sourceUrl: "http://zhuanlan.zhihu.com/p/636997541" },
  'mg42': { src: '/images/equipment/new/mg42.webp', credit: "百家号", sourceUrl: "http://baijiahao.baidu.com/s?id=1853466760258354125&wfr=spider&for=pc" },
  'p51': { src: '/images/equipment/new/p51.webp', credit: "百度百科", sourceUrl: "http://baike.baidu.com/item/F-51D%E2%80%9C%E9%87%8E%E9%A9%AC%E2%80%9DMK2%E8%BD%B0%E7%82%B8%E6%9C%BA/54144339" },
  'ppsh41': { src: '/images/equipment/new/ppsh41.webp', credit: "百度百科", sourceUrl: "http://baike.baidu.com/item/PPSh41%E5%86%B2%E9%94%8B%E6%9E%AA/7348544" },
  'pzh2000': { src: '/images/equipment/new/pzh2000.webp', credit: "搜狐", sourceUrl: "http://mt.sohu.com/a/584306471_484352" },
  'recon-satellite': { src: '/images/equipment/new/recon-satellite.webp', credit: "搜狐", sourceUrl: "http://roll.sohu.com/a/887636749_100145375" },
  'roman-legion': { src: '/images/equipment/new/roman-legion.webp', credit: "百家号", sourceUrl: "http://baijiahao.baidu.com/s?id=1856310388838972634&wfr=spider&for=pc" },
  'sm6': { src: '/images/equipment/new/sm6.webp', credit: "搜狐", sourceUrl: "http://www.sohu.com/a/965936981_100056250" },
  'stg44': { src: '/images/equipment/new/stg44.webp', credit: "搜狐新闻", sourceUrl: "http://news.sohu.com/a/462495717_607689" },
  't90m': { src: '/images/equipment/new/t90m.webp', credit: "搜狐", sourceUrl: "http://www.sohu.com/a/799375299_100189626" },
  'tb2': { src: '/images/equipment/new/tb2.webp', credit: "百家号", sourceUrl: "http://baijiahao.baidu.com/s?id=1873924648492463737&wfr=spider&for=pc" },
  'topol-m': { src: '/images/equipment/new/topol-m.webp', credit: "搜狐", sourceUrl: "http://www.sohu.com/a/1026486204_121980921" },
  'trident-ii': { src: '/images/equipment/new/trident-ii.webp', credit: "搜狐", sourceUrl: "http://www.sohu.com/a/944873935_121981662" },
  'tu160': { src: '/images/equipment/new/tu160.webp', credit: "百家号", sourceUrl: "http://baijiahao.baidu.com/s?id=1852300532685741651&wfr=spider&for=pc" },
  'typhoon': { src: '/images/equipment/new/typhoon.webp', credit: "百家号", sourceUrl: "http://baijiahao.baidu.com/s?id=1855551997391092611&wfr=spider&for=pc" },
  'war-elephant': { src: '/images/equipment/new/war-elephant.webp', credit: "百家号", sourceUrl: "http://baijiahao.baidu.com/s?id=1861868533329808893&wfr=spider&for=pc" },
  'zircon': { src: '/images/equipment/new/zircon.webp', credit: "百家号", sourceUrl: "http://baijiahao.baidu.com/s?id=1843746423027371007&wfr=spider&for=pc" },
};
