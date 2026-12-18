import { parse as e } from "vue/compiler-sfc";
import t from "node:path";
// index.ts
function n(n = "src/views") {
	let r = t.resolve(process.cwd(), n).replace(/\\/g, "/");
	return {
		name: "vite-plugin-vue-inject-name",
		enforce: "pre",
		transform(n, i) {
			if (!i.startsWith(`${r}/`) || !i.endsWith(".vue")) return;
			let a = t.relative(r, i).replace(/\\/g, "/");
			if (a.split("/").includes("components")) return;
			let { descriptor: o } = e(n, { ignoreEmpty: !1 });
			if (!o.scriptSetup) return;
			let s = `Page-${a.slice(0, -4)}`, { content: c } = o.scriptSetup;
			if (c.includes("defineOptions")) {
				let e = c.replace(/defineOptions\((\{[\s\S]*?\})\)/, (e, t) => {
					let n = t.replace(/(name\s*:\s*)(['"][^'"]*['"]|[\w\.]+)/, `$1${JSON.stringify(s)}`);
					return n.includes("name:") ? `defineOptions(${n})` : `defineOptions({
              ${t.trim().slice(1, -1)},
              name: ${JSON.stringify(s)},
            })`;
				});
				return {
					code: n.replace(c, e),
					map: null
				};
			}
			{
				let e = n.match(/<script[\s\S]*?setup[\s\S]*?>/g);
				if (!e) throw Error("script setup 标签匹配错误");
				return {
					code: n.replace(/<script[\s\S]*?setup[\s\S]*?>([\s\S]*?)<\/script>/, `${e[0]}
          ${c}
defineOptions({
  name: ${JSON.stringify(s)},
});
<\/script>`),
					map: null
				};
			}
		}
	};
}
export { n as injectFolderNamePlugin };
