import debug from "./maps/debug.ts";
import { capabilities } from "./maps/common/common.ts";
import { cap as shipxy } from "./maps/shipxy.ts";
import { cap as beijing } from "./maps/tianditu/beijing/beijing_outdate.ts";
import { cap as gggis } from "./maps/gggis.ts";
import { cap as jl } from "./maps/tianditu/jilin.ts";
import { cap as yandex } from "./maps/yandex.ts";
import { collection } from "./maps/collection.ts";
import { collection as tianditu_province } from "./maps/tianditu/collection.ts";

export const maps = {
  debug,
  google: capabilities.google,
  shipxy,
  amap: capabilities.amap,
  beijing,
  esri: capabilities.esri,
  gggis,
  jl,
  yandex,
  tianditu_province,
  collection,
};
