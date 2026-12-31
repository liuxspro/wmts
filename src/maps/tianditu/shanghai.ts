/**
 * 影像上海：https://shanghai.tianditu.gov.cn/theme-image/
 * 瓦片URL：https://map4.shanghai-map.net:6443/geoscene/rest/services/shyx2023/MapServer/tile/11/335/1711
 * 瓦片坐标系 EPSG:4490
 */

import { Capabilities, MapLayer, Service } from "@liuxspro/capgen";
import { cgcs2000_quad } from "@liuxspro/capgen/default";
import type { BBox } from "@liuxspro/geo";

const host = "https://map4.shanghai-map.net:6443";
const sh_bbox: BBox = [
  [120.8524133429014000, 30.6803683617105207],
  [122.1167143514860811, 31.8750219724860386],
];

const sh_1948_bbox: BBox = [
  [121.325321, 31.101205],
  [121.676016, 31.388179],
];

const sh_1979_bbox: BBox = [
  [121.072564, 30.932959],
  [122.012573, 31.907315],
];
const sh_1987_bbox: BBox = [
  [121.28833897, 30.69930702],
  [121.96546363, 31.25947379],
];

const sh_1995_bbox: BBox = [
  [121.43730639, 31.11173750],
  [121.85219914, 31.39736099],
];

type ShMap = { name: string; id: string; bbox?: BBox };

const sh_maps: ShMap[] = [
  { name: "2026年", id: "shyx2026" },
  { name: "2025年", id: "shyx2025" },
  { name: "2024年", id: "shyx2024" },
  { name: "2023年", id: "shyx2023" },
  { name: "2022年", id: "shyx2022" },
  { name: "2021年", id: "shyx2021" },
  { name: "2020年", id: "shyx2020" },
  { name: "2019年", id: "shyx2019" },
  { name: "2018年", id: "shyx2018" },
  { name: "2017年", id: "shyx2017" },
  { name: "2015年", id: "shyx2015" },
  { name: "2012年", id: "shyx2012" },
  { name: "1999年", id: "shyx1999" },
  { name: "1995年", id: "shyx1995", bbox: sh_1995_bbox },
  { name: "1987年", id: "shyx1987", bbox: sh_1987_bbox },
  { name: "1979年", id: "shyx1979", bbox: sh_1979_bbox },
  { name: "1948年", id: "shyx1948", bbox: sh_1948_bbox },
];

export const sh_layers = sh_maps.map((map) => {
  return new MapLayer(
    `上海 ${map.name}影像`,
    `${map.name}`,
    map.id,
    map.bbox ?? sh_bbox,
    cgcs2000_quad,
    `${host}/geoscene/rest/services/${map.id}/MapServer/tile/{z}/{y}/{x}`,
    "image/jpeg",
  );
});

export const service: Service = {
  title: "天地图 上海",
  abstract: "天地图 上海 历史影像",
  keywords: ["天地图", "上海", "历史影像"],
};

const cap = new Capabilities(service, sh_layers).xml;
export default cap;
