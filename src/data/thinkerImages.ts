// 由公开网络图片检索整理；版权归原作者或原机构所有，仅作科普示意。
export interface ThinkerImage {
  src: string;
  credit: string;
  sourceUrl: string;
}

export const thinkerImages: Record<string, ThinkerImage> = {
  'sunzi': { src: '/images/thinkers/sunzi.webp', credit: "百家号", sourceUrl: "http://baijiahao.baidu.com/s?id=1808098212320622519&wfr=spider&for=pc" },
  'clausewitz': { src: '/images/thinkers/clausewitz.webp', credit: "公开网络资料", sourceUrl: "" },
  'jomini': { src: '/images/thinkers/jomini.webp', credit: "公开网络资料", sourceUrl: "" },
  'mahan': { src: '/images/thinkers/mahan.webp', credit: "百家号", sourceUrl: "http://baijiahao.baidu.com/s?id=1842855694980139365&wfr=spider&for=pc" },
};
