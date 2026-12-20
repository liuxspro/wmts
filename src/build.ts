import { maps } from "./maps.ts";
import { get_jiangsu_config } from "./maps/tianditu/jiangsu/get_config.ts";
import { get_config as get_beijing_config } from "./maps/tianditu/beijing/get_config.ts";
import { getConfig as get_hunan_config } from "./maps/tianditu/hunan/get_config.ts";
import { getConfig as get_zhejiang_config } from "./maps/tianditu/zhejiang/get_config.ts";
import { getConfig as get_henan_config } from "./maps/tianditu/henan/get_config.ts";
import { getConfig as get_jiangxi_config } from "./maps/tianditu/jiangxi/get_config.ts";
import { getConfig as get_xinjiang_config } from "./maps/tianditu/xinjiang/get_config.ts";
import { getConfig as get_hainan_config } from "./maps/tianditu/hainan/get_config.ts";
import { getConfig as get_liaoning_config } from "./maps/tianditu/liaoning/get_config.ts";
import { getConfig as get_guizhou_config } from "./maps/tianditu/guizhou/get_config.ts";
import { getConfig as get_gansu_config } from "./maps/tianditu/gansu/get_config.ts";

async function create_dist_dir() {
  try {
    await Deno.mkdir("dist", { recursive: true });
  } catch (err) {
    if (err instanceof Deno.errors.AlreadyExists) {
      console.log("dist 文件夹已存在");
    } else {
      console.error("发生错误:", err);
    }
  }
}

async function main() {
  try {
    console.log("Getting jiangsu maps...");
    const jiangsu_maps = await get_jiangsu_config();
    await Deno.writeTextFile(
      `./src/maps/tianditu/jiangsu/jiangsu.json`,
      JSON.stringify(jiangsu_maps, null, 2),
    );
  } catch (err) {
    console.error("获取江苏配置失败，跳过:", err);
  }

  try {
    console.log("Getting beijing maps...");
    const beijing_maps = await get_beijing_config();
    await Deno.writeTextFile(
      `./src/maps/tianditu/beijing/beijing.json`,
      JSON.stringify(beijing_maps, null, 2),
    );
  } catch (err) {
    console.error("获取北京配置失败，跳过:", err);
  }

  try {
    console.log("Getting hunan maps...");
    const hunan_maps = await get_hunan_config();
    await Deno.writeTextFile(
      `./src/maps/tianditu/hunan/hunan.json`,
      JSON.stringify(hunan_maps, null, 2),
    );
  } catch (err) {
    console.error("获取湖南配置失败，跳过:", err);
  }

  try {
    console.log("Getting zhejiang maps...");
    const zhejiang_maps = await get_zhejiang_config();
    if (zhejiang_maps.status == "OK") {
      const items = zhejiang_maps.data.data.map(
        (item: Record<string, unknown>) => {
          delete item.thumb;
          delete item.applyCount;
          return (["access", "metaData"] as const).reduce(
            (acc, key) => ({
              ...acc,
              [key]: typeof item[key] === "string"
                ? JSON.parse(item[key] as string)
                : item[key],
            }),
            item,
          );
        },
      );
      await Deno.writeTextFile(
        `./src/maps/tianditu/zhejiang/zhejiang.json`,
        JSON.stringify(items, null, 2),
      );
    } else {
      console.error("获取浙江配置失败，跳过:", zhejiang_maps);
    }
  } catch (err) {
    console.error("获取浙江配置失败，跳过:", err);
  }

  try {
    console.log("Getting henan maps...");
    const henan_maps = await get_henan_config();
    await Deno.writeTextFile(
      `./src/maps/tianditu/henan/henan.json`,
      JSON.stringify(henan_maps, null, 2),
    );
  } catch (err) {
    console.error("获取河南配置失败，跳过:", err);
  }

  try {
    console.log("Getting jiangxi maps...");
    const jiangxi_maps = await get_jiangxi_config();
    await Deno.writeTextFile(
      `./src/maps/tianditu/jiangxi/jiangxi.json`,
      JSON.stringify(jiangxi_maps, null, 2),
    );
  } catch (err) {
    console.error("获取江西配置失败，跳过:", err);
  }

  try {
    console.log("Getting xinjiang maps...");
    const xinjiang_maps = await get_xinjiang_config();
    await Deno.writeTextFile(
      `./src/maps/tianditu/xinjiang/xinjiang.json`,
      JSON.stringify(xinjiang_maps, null, 2),
    );
  } catch (err) {
    console.error("获取新疆配置失败，跳过:", err);
  }

  try {
    console.log("Getting hainan maps...");
    const hainan_maps = await get_hainan_config();
    await Deno.writeTextFile(
      `./src/maps/tianditu/hainan/hainan.json`,
      JSON.stringify(hainan_maps, null, 2),
    );
  } catch (err) {
    console.error("获取海南配置失败，跳过:", err);
  }

  try {
    console.log("Getting liaoning maps...");
    const liaoning_maps = await get_liaoning_config();
    await Deno.writeTextFile(
      `./src/maps/tianditu/liaoning/liaoning.json`,
      JSON.stringify(liaoning_maps, null, 2),
    );
  } catch (err) {
    console.error("获取辽宁配置失败，跳过:", err);
  }

  try {
    console.log("Getting guizhou maps...");
    const guizhou_maps = await get_guizhou_config();
    await Deno.writeTextFile(
      `./src/maps/tianditu/guizhou/guizhou.json`,
      JSON.stringify(guizhou_maps, null, 2),
    );
  } catch (err) {
    console.error("获取贵州配置失败，跳过:", err);
  }

  try {
    console.log("Getting gansu maps...");
    const gansu_maps = await get_gansu_config();
    await Deno.writeTextFile(
      `./src/maps/tianditu/gansu/gansu.json`,
      JSON.stringify(gansu_maps, null, 2),
    );
  } catch (err) {
    console.error("获取甘肃配置失败，跳过:", err);
  }

  await create_dist_dir();
  for (const [key, value] of Object.entries(maps)) {
    try {
      await Deno.writeTextFile(`./dist/${key}.xml`, value);
    } catch (err) {
      console.error(`写入 ${key}.xml 失败，跳过:`, err);
    }
  }

  console.log("Done!");
}

main();
