import { Capabilities, Service } from "@liuxspro/capgen";

import { layers as osm } from "../maps/osm.ts";
import { layers_by_provider } from "./common/common.ts";
import { layers as haitu } from "../maps/shipxy.ts";
import { layers as bing } from "../maps/bing.ts";
import { tianditu_layers } from "./tianditu/main.ts";

// import { gggis } from "../maps/gggis.ts";
import { layers as yandex } from "../maps/yandex.ts";
import { layers as geoq } from "../maps/geoq.ts";
import { layers as emodnet } from "../maps/emodnet.ts";

const tianditu = tianditu_layers.filter((layer) => layer.id.includes("_w")).map(
  (layer) => {
    layer.set_token("tk", "4267820f43926eaf808d61dc07269beb"); // Key from Geoscene
    return layer;
  },
);

export const service: Service = {
  title: "Collection of Basemaps",
  abstract:
    "本服务提供常用 XYZ 格式地图瓦片合集，通过标准 WMTS 接口发布，支持各类 GIS 平台调用。by liuxspro@gmail.com",
  keywords: ["XYZ", "basemaps"],
};

export const collection = new Capabilities(service, [
  ...osm,
  ...layers_by_provider.google,
  ...layers_by_provider.amap,
  ...haitu,
  ...bing,
  ...tianditu,
  ...layers_by_provider.esri,
  // ...gggis,
  ...yandex,
  ...geoq,
  ...emodnet,
]).xml;
