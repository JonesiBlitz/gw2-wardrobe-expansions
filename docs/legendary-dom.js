export function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children.filter((c) => c !== null && c !== undefined && c !== false));
  return node;
}

export const wikiLink = (name, text = name) =>
  el("a", { href: "https://wiki.guildwars2.com/wiki/" + encodeURIComponent(name.replace(/ /g, "_")), target: "_blank", rel: "noopener", textContent: text });
