/*
Obsidianzi — тренажёр письма по китайским иероглифам.
Собрано из src/. Не редактируйте main.js вручную.
*/
"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to2, from2, except, desc) => {
  if (from2 && typeof from2 === "object" || typeof from2 === "function") {
    for (let key of __getOwnPropNames(from2))
      if (!__hasOwnProp.call(to2, key) && key !== except)
        __defProp(to2, key, { get: () => from2[key], enumerable: !(desc = __getOwnPropDesc(from2, key)) || desc.enumerable });
  }
  return to2;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/main.ts
var main_exports = {};
__export(main_exports, {
  default: () => ObsidianziPlugin
});
module.exports = __toCommonJS(main_exports);
var import_obsidian4 = require("obsidian");

// src/char-data.ts
var import_obsidian = require("obsidian");
var CDN_URL = "https://cdn.jsdelivr.net/npm/hanzi-writer-data@2.0.1";
var FALLBACK_DIR = ".obsidian/plugins/obsidianzi";
function isCharData(value) {
  if (!value || typeof value !== "object") return false;
  const data = value;
  return Array.isArray(data.strokes) && Array.isArray(data.medians) && data.strokes.length > 0;
}
var CharDataStore = class {
  constructor(adapter, pluginDir) {
    this.adapter = adapter;
    this.bundled = null;
    this.bundledLoading = null;
    this.cache = null;
    this.cacheLoading = null;
    this.saveTimer = null;
    const dir = (0, import_obsidian.normalizePath)(pluginDir || FALLBACK_DIR);
    this.bundledPath = `${dir}/char-data.json`;
    this.cachePath = `${dir}/char-cache.json`;
  }
  async get(char) {
    var _a, _b, _c;
    await this.ensureBundled();
    const fromBundle = (_a = this.bundled) == null ? void 0 : _a[char];
    if (fromBundle) return fromBundle;
    await this.ensureCache();
    const cached = (_b = this.cache) == null ? void 0 : _b[char];
    if (cached) return cached;
    const data = await this.fetchChar(char);
    this.cache = { ...(_c = this.cache) != null ? _c : {}, [char]: data };
    this.scheduleCacheSave();
    return data;
  }
  hasBundled(char) {
    var _a;
    return Boolean((_a = this.bundled) == null ? void 0 : _a[char]);
  }
  flush() {
    if (this.saveTimer !== null) {
      window.clearTimeout(this.saveTimer);
      this.saveTimer = null;
    }
    return this.saveCache();
  }
  async ensureBundled() {
    if (this.bundled) return;
    if (!this.bundledLoading) {
      this.bundledLoading = this.readJsonFile(this.bundledPath).then((data) => {
        this.bundled = data != null ? data : {};
        this.bundledLoading = null;
      });
    }
    await this.bundledLoading;
  }
  async ensureCache() {
    if (this.cache) return;
    if (!this.cacheLoading) {
      this.cacheLoading = this.readJsonFile(this.cachePath).then((data) => {
        this.cache = data != null ? data : {};
        this.cacheLoading = null;
      });
    }
    await this.cacheLoading;
  }
  async readJsonFile(path) {
    try {
      if (!await this.adapter.exists(path)) return null;
      const raw = await this.adapter.read(path);
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        return parsed;
      }
    } catch (error) {
      console.warn(`Obsidianzi: \u043D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u043F\u0440\u043E\u0447\u0438\u0442\u0430\u0442\u044C ${path}`, error);
    }
    return null;
  }
  async fetchChar(char) {
    const url = `${CDN_URL}/${encodeURIComponent(char)}.json`;
    const response = await (0, import_obsidian.requestUrl)({ url, method: "GET", throw: false });
    if (response.status !== 200) {
      throw new Error(`HTTP ${response.status} \u0434\u043B\u044F \xAB${char}\xBB`);
    }
    const data = response.json;
    if (!isCharData(data)) {
      throw new Error(`\u041D\u0435\u043A\u043E\u0440\u0440\u0435\u043A\u0442\u043D\u044B\u0435 \u0434\u0430\u043D\u043D\u044B\u0435 \u0448\u0442\u0440\u0438\u0445\u043E\u0432 \u0434\u043B\u044F \xAB${char}\xBB`);
    }
    return data;
  }
  scheduleCacheSave() {
    if (this.saveTimer !== null) window.clearTimeout(this.saveTimer);
    this.saveTimer = window.setTimeout(() => {
      this.saveTimer = null;
      void this.saveCache();
    }, 500);
  }
  async saveCache() {
    if (!this.cache) return;
    try {
      await this.adapter.write(this.cachePath, JSON.stringify(this.cache));
    } catch (error) {
      console.warn("Obsidianzi: \u043D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0441\u043E\u0445\u0440\u0430\u043D\u0438\u0442\u044C \u043A\u044D\u0448 \u0448\u0442\u0440\u0438\u0445\u043E\u0432", error);
    }
  }
};

// src/parser.ts
var CJK_RE = /[\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF]/;
var CJK_GLOBAL_RE = /[\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF]/g;
var CYRILLIC_RE = /[\u0400-\u04FF]/;
var LATIN_RE = /[A-Za-z\u00C0-\u024F\u1E00-\u1EFF]/;
var FENCE_RE = /^\s*(`{3,}|~{3,})/;
var FENCE_CLOSE_RE = /^\s*(`{3,}|~{3,})\s*$/;
var CARD_LINE_RE = /^(.*?)(:{2,3})(.*)$/;
function uniqueChars(text) {
  const seen = /* @__PURE__ */ new Set();
  const result = [];
  const matches = text.match(CJK_GLOBAL_RE);
  if (!matches) return result;
  for (const char of matches) {
    if (seen.has(char)) continue;
    seen.add(char);
    result.push(char);
  }
  return result;
}
function cleanFront(text) {
  let value = text.trim();
  value = value.replace(/^(?:>\s?)+/, "");
  value = value.replace(/^#{1,6}\s+/, "");
  value = value.replace(/^(?:[-*+]|\d+[.)])\s+(?:\[[ xX]\]\s+)?/, "");
  value = value.replace(/^(?:\*\*|__)(.*)(?:\*\*|__)$/, "$1");
  return value.trim();
}
function splitPinyinTranslation(raw) {
  const text = raw.trim();
  if (!text) return null;
  const parenthesized = text.match(/^(.+?)\s*[\(（]\s*(.*?)\s*[\)）]\s*$/);
  if (parenthesized) {
    return { pinyin: parenthesized[1].trim(), translation: parenthesized[2].trim() };
  }
  const bracketed = text.match(/^(.+?)\s*\[(.+?)\]\s*$/);
  if (bracketed) {
    return { pinyin: bracketed[1].trim(), translation: bracketed[2].trim() };
  }
  const comma = text.search(/[,，]/);
  if (comma > 0) {
    return {
      pinyin: text.slice(0, comma).trim(),
      translation: text.slice(comma + 1).trim()
    };
  }
  const dashed = text.match(/^(.+?)\s+(?:—|–|-)\s+(.+)$/);
  if (dashed) {
    return { pinyin: dashed[1].trim(), translation: dashed[2].trim() };
  }
  return null;
}
function singleField(text) {
  const value = text.trim();
  if (!value) return { pinyin: "", translation: "", example: "" };
  const hasLatin = LATIN_RE.test(value);
  const hasCyrillic = CYRILLIC_RE.test(value);
  if (hasLatin && hasCyrillic) {
    const index = value.search(/[\u0400-\u04FF]/);
    if (index > 0) {
      return {
        pinyin: value.slice(0, index).trim(),
        translation: value.slice(index).trim(),
        example: ""
      };
    }
  }
  if (hasLatin && !hasCyrillic) return { pinyin: value, translation: "", example: "" };
  if (hasCyrillic && !hasLatin) return { pinyin: "", translation: value, example: "" };
  return { pinyin: "", translation: value, example: "" };
}
function parseChineseAnswer(raw) {
  const parts = raw.split(/::+/).map((part) => part.trim()).filter((part) => part.length > 0);
  if (parts.length === 0) return { pinyin: "", translation: "", example: "" };
  const first = parts[0];
  const rest = parts.slice(1);
  if (rest.length === 0) {
    const split = splitPinyinTranslation(first);
    if (split) return { ...split, example: "" };
    return singleField(first);
  }
  const splitFirst = splitPinyinTranslation(first);
  if (splitFirst) {
    return { ...splitFirst, example: rest.join(" ") };
  }
  if (CJK_RE.test(rest[0])) {
    return { pinyin: first, translation: "", example: rest.join(" ") };
  }
  const translation = rest[0];
  const example = rest.slice(1).join(" ").trim();
  if (!translation) return singleField(first);
  return { pinyin: first, translation, example };
}
function parseChineseLine(line, sourcePath, lineNumber) {
  const match = line.match(CARD_LINE_RE);
  if (!match) return null;
  const front = cleanFront(match[1]);
  if (!front) return null;
  const chars = uniqueChars(front);
  if (chars.length === 0) return null;
  const back = parseChineseAnswer(match[3]);
  return {
    word: front,
    hanzi: chars.join(""),
    pinyin: back.pinyin,
    translation: back.translation,
    example: back.example,
    sourcePath,
    line: lineNumber
  };
}
function parseChineseNote(markdown, sourcePath) {
  const lines = markdown.split(/\r?\n/);
  const byChar = /* @__PURE__ */ new Map();
  const seenWords = /* @__PURE__ */ new Set();
  let fenceChar = "";
  let fenceLength = 0;
  let inFence = false;
  let inFrontmatter = false;
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (i === 0 && line.trim() === "---") {
      inFrontmatter = true;
      continue;
    }
    if (inFrontmatter) {
      if (line.trim() === "---") inFrontmatter = false;
      continue;
    }
    if (inFence) {
      const closing = line.match(FENCE_CLOSE_RE);
      if (closing && closing[1][0] === fenceChar && closing[1].length >= fenceLength) {
        inFence = false;
      }
      continue;
    }
    const opening = line.match(FENCE_RE);
    if (opening) {
      inFence = true;
      fenceChar = opening[1][0];
      fenceLength = opening[1].length;
      continue;
    }
    const entry = parseChineseLine(line, sourcePath, i + 1);
    if (!entry) continue;
    for (const char of entry.hanzi) {
      let charEntry = byChar.get(char);
      if (!charEntry) {
        charEntry = { char, words: [] };
        byChar.set(char, charEntry);
      }
      const wordKey = `${char}\0${entry.word}\0${entry.pinyin}\0${entry.translation}`;
      if (seenWords.has(wordKey)) continue;
      seenWords.add(wordKey);
      charEntry.words.push(entry);
    }
  }
  return [...byChar.values()];
}
function mergeCharEntries(...lists) {
  const byChar = /* @__PURE__ */ new Map();
  const seenWords = /* @__PURE__ */ new Set();
  for (const list of lists) {
    for (const entry of list) {
      let target = byChar.get(entry.char);
      if (!target) {
        target = { char: entry.char, words: [] };
        byChar.set(entry.char, target);
      }
      for (const word of entry.words) {
        const key = `${entry.char}\0${word.word}\0${word.pinyin}\0${word.translation}`;
        if (seenWords.has(key)) continue;
        seenWords.add(key);
        target.words.push(word);
      }
    }
  }
  return [...byChar.values()];
}

// src/settings.ts
var DEFAULT_SETTINGS = {
  source: "\u041A\u0438\u0442\u0430\u0439\u0441\u043A\u0438\u0439/\u041A\u0438\u0442\u0430\u0439\u0441\u043A\u0438\u0435 \u043A\u0430\u0440\u0442\u043E\u0447\u043A\u0438",
  sessionSize: 10,
  practiceMode: "guided",
  showOutline: true,
  hintAfterMisses: 2,
  scratchPrompt: "pinyin-translation",
  scratchHintAfterMisses: 5,
  language: "auto"
};
function normalizeFolder(folder) {
  return folder.trim().replace(/\\/g, "/").replace(/^\/+|\/+$/g, "");
}
function isInFolder(path, folder) {
  const normalized = normalizeFolder(folder);
  if (!normalized) return true;
  return path === normalized || path === `${normalized}.md` || path.startsWith(`${normalized}/`);
}
function createProgress() {
  return {
    completed: 0,
    skipped: 0,
    mistakes: 0,
    lastSeen: null,
    lastCompleted: null
  };
}
function normalizeSettings(partial) {
  const raw = partial != null ? partial : {};
  const size = Number(raw.sessionSize);
  const sessionSize = Number.isFinite(size) ? Math.max(0, Math.min(200, Math.round(size))) : DEFAULT_SETTINGS.sessionSize;
  const hint = Number(raw.hintAfterMisses);
  const hintAfterMisses = Number.isFinite(hint) ? Math.max(0, Math.min(15, Math.round(hint))) : DEFAULT_SETTINGS.hintAfterMisses;
  const scratchHint = Number(raw.scratchHintAfterMisses);
  const scratchHintAfterMisses = Number.isFinite(scratchHint) ? Math.max(0, Math.min(15, Math.round(scratchHint))) : DEFAULT_SETTINGS.scratchHintAfterMisses;
  const practiceMode = raw.practiceMode === "scratch" ? "scratch" : "guided";
  const scratchPrompt = raw.scratchPrompt === "pinyin-only" ? "pinyin-only" : "pinyin-translation";
  return {
    source: typeof raw.source === "string" ? normalizeFolder(raw.source) : DEFAULT_SETTINGS.source,
    sessionSize,
    practiceMode,
    showOutline: raw.showOutline !== false,
    hintAfterMisses,
    scratchPrompt,
    scratchHintAfterMisses,
    language: raw.language === "ru" || raw.language === "en" ? raw.language : "auto"
  };
}

// src/settings-tab.ts
var import_obsidian3 = require("obsidian");

// src/ui.ts
var import_obsidian2 = require("obsidian");

// node_modules/hanzi-writer/dist/index.esm.js
var _globalObj$requestAni;
var _globalObj$cancelAnim;
var _globalObj$navigator;
var globalObj = typeof window === "undefined" ? global : window;
var performanceNow = globalObj.performance && (() => globalObj.performance.now()) || (() => Date.now());
var requestAnimationFrame = ((_globalObj$requestAni = globalObj.requestAnimationFrame) === null || _globalObj$requestAni === void 0 ? void 0 : _globalObj$requestAni.bind(globalObj)) || ((callback) => setTimeout(() => callback(performanceNow()), 1e3 / 60));
var cancelAnimationFrame = ((_globalObj$cancelAnim = globalObj.cancelAnimationFrame) === null || _globalObj$cancelAnim === void 0 ? void 0 : _globalObj$cancelAnim.bind(globalObj)) || clearTimeout;
function arrLast(arr) {
  return arr[arr.length - 1];
}
var fixIndex = (index, length2) => {
  if (index < 0) {
    return length2 + index;
  }
  return index;
};
var selectIndex = (arr, index) => {
  return arr[fixIndex(index, arr.length)];
};
function copyAndMergeDeep(base, override) {
  const output = {
    ...base
  };
  for (const key in override) {
    const baseVal = base[key];
    const overrideVal = override[key];
    if (baseVal === overrideVal) {
      continue;
    }
    if (baseVal && overrideVal && typeof baseVal === "object" && typeof overrideVal === "object" && !Array.isArray(overrideVal)) {
      output[key] = copyAndMergeDeep(baseVal, overrideVal);
    } else {
      output[key] = overrideVal;
    }
  }
  return output;
}
function inflate(scope, obj) {
  const parts = scope.split(".");
  const final = {};
  let current2 = final;
  for (let i = 0; i < parts.length; i++) {
    const cap = i === parts.length - 1 ? obj : {};
    current2[parts[i]] = cap;
    current2 = cap;
  }
  return final;
}
var count = 0;
function counter() {
  count++;
  return count;
}
function average(arr) {
  const sum = arr.reduce((acc, val) => val + acc, 0);
  return sum / arr.length;
}
function colorStringToVals(colorString) {
  const normalizedColor = colorString.toUpperCase().trim();
  if (/^#([A-F0-9]{3}){1,2}$/.test(normalizedColor)) {
    let hexParts = normalizedColor.substring(1).split("");
    if (hexParts.length === 3) {
      hexParts = [hexParts[0], hexParts[0], hexParts[1], hexParts[1], hexParts[2], hexParts[2]];
    }
    const hexStr = `${hexParts.join("")}`;
    return {
      r: parseInt(hexStr.slice(0, 2), 16),
      g: parseInt(hexStr.slice(2, 4), 16),
      b: parseInt(hexStr.slice(4, 6), 16),
      a: 1
    };
  }
  const rgbMatch = normalizedColor.match(/^RGBA?\((\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*(\d*\.?\d+))?\)$/);
  if (rgbMatch) {
    return {
      r: parseInt(rgbMatch[1], 10),
      g: parseInt(rgbMatch[2], 10),
      b: parseInt(rgbMatch[3], 10),
      // @ts-expect-error ts-migrate(2554) FIXME: Expected 1 arguments, but got 2.
      a: parseFloat(rgbMatch[4] || 1, 10)
    };
  }
  throw new Error(`Invalid color: ${colorString}`);
}
var trim = (string) => string.replace(/^\s+/, "").replace(/\s+$/, "");
function objRepeat(item, times) {
  const obj = {};
  for (let i = 0; i < times; i++) {
    obj[i] = item;
  }
  return obj;
}
function objRepeatCb(times, cb) {
  const obj = {};
  for (let i = 0; i < times; i++) {
    obj[i] = cb(i);
  }
  return obj;
}
var ua = ((_globalObj$navigator = globalObj.navigator) === null || _globalObj$navigator === void 0 ? void 0 : _globalObj$navigator.userAgent) || "";
var isMsBrowser = ua.indexOf("MSIE ") > 0 || ua.indexOf("Trident/") > 0 || ua.indexOf("Edge/") > 0;
var noop = () => {
};
var RenderState = class {
  constructor(character, options, onStateChange = noop) {
    this._mutationChains = [];
    this._onStateChange = onStateChange;
    this.state = {
      options: {
        drawingFadeDuration: options.drawingFadeDuration,
        drawingWidth: options.drawingWidth,
        drawingColor: colorStringToVals(options.drawingColor),
        strokeColor: colorStringToVals(options.strokeColor),
        outlineColor: colorStringToVals(options.outlineColor),
        radicalColor: colorStringToVals(options.radicalColor || options.strokeColor),
        highlightColor: colorStringToVals(options.highlightColor)
      },
      character: {
        main: {
          opacity: options.showCharacter ? 1 : 0,
          strokes: {}
        },
        outline: {
          opacity: options.showOutline ? 1 : 0,
          strokes: {}
        },
        highlight: {
          opacity: 1,
          strokes: {}
        }
      },
      userStrokes: null
    };
    for (let i = 0; i < character.strokes.length; i++) {
      this.state.character.main.strokes[i] = {
        opacity: 1,
        displayPortion: 1
      };
      this.state.character.outline.strokes[i] = {
        opacity: 1,
        displayPortion: 1
      };
      this.state.character.highlight.strokes[i] = {
        opacity: 0,
        displayPortion: 1
      };
    }
  }
  overwriteOnStateChange(onStateChange) {
    this._onStateChange = onStateChange;
  }
  updateState(stateChanges) {
    const nextState = copyAndMergeDeep(this.state, stateChanges);
    this._onStateChange(nextState, this.state);
    this.state = nextState;
  }
  run(mutations, options = {}) {
    const scopes = mutations.map((mut) => mut.scope);
    this.cancelMutations(scopes);
    return new Promise((resolve) => {
      const mutationChain = {
        _isActive: true,
        _index: 0,
        _resolve: resolve,
        _mutations: mutations,
        _loop: options.loop,
        _scopes: scopes
      };
      this._mutationChains.push(mutationChain);
      this._run(mutationChain);
    });
  }
  _run(mutationChain) {
    if (!mutationChain._isActive) {
      return;
    }
    const mutations = mutationChain._mutations;
    if (mutationChain._index >= mutations.length) {
      if (mutationChain._loop) {
        mutationChain._index = 0;
      } else {
        mutationChain._isActive = false;
        this._mutationChains = this._mutationChains.filter((chain) => chain !== mutationChain);
        mutationChain._resolve({
          canceled: false
        });
        return;
      }
    }
    const activeMutation = mutationChain._mutations[mutationChain._index];
    activeMutation.run(this).then(() => {
      if (mutationChain._isActive) {
        mutationChain._index++;
        this._run(mutationChain);
      }
    });
  }
  _getActiveMutations() {
    return this._mutationChains.map((chain) => chain._mutations[chain._index]);
  }
  pauseAll() {
    this._getActiveMutations().forEach((mutation) => mutation.pause());
  }
  resumeAll() {
    this._getActiveMutations().forEach((mutation) => mutation.resume());
  }
  cancelMutations(scopesToCancel) {
    for (const chain of this._mutationChains) {
      for (const chainId of chain._scopes) {
        for (const scopeToCancel of scopesToCancel) {
          if (chainId.startsWith(scopeToCancel) || scopeToCancel.startsWith(chainId)) {
            this._cancelMutationChain(chain);
          }
        }
      }
    }
  }
  cancelAll() {
    this.cancelMutations([""]);
  }
  _cancelMutationChain(mutationChain) {
    var _mutationChain$_resol;
    mutationChain._isActive = false;
    for (let i = mutationChain._index; i < mutationChain._mutations.length; i++) {
      mutationChain._mutations[i].cancel(this);
    }
    (_mutationChain$_resol = mutationChain._resolve) === null || _mutationChain$_resol === void 0 ? void 0 : _mutationChain$_resol.call(mutationChain, {
      canceled: true
    });
    this._mutationChains = this._mutationChains.filter((chain) => chain !== mutationChain);
  }
};
var subtract = (p1, p2) => ({
  x: p1.x - p2.x,
  y: p1.y - p2.y
});
var magnitude = (point) => Math.sqrt(Math.pow(point.x, 2) + Math.pow(point.y, 2));
var distance = (point1, point2) => magnitude(subtract(point1, point2));
var equals = (point1, point2) => point1.x === point2.x && point1.y === point2.y;
var round = (point, precision = 1) => {
  const multiplier = precision * 10;
  return {
    x: Math.round(multiplier * point.x) / multiplier,
    y: Math.round(multiplier * point.y) / multiplier
  };
};
var length = (points) => {
  let lastPoint = points[0];
  const pointsSansFirst = points.slice(1);
  return pointsSansFirst.reduce((acc, point) => {
    const dist = distance(point, lastPoint);
    lastPoint = point;
    return acc + dist;
  }, 0);
};
var cosineSimilarity = (point1, point2) => {
  const rawDotProduct = point1.x * point2.x + point1.y * point2.y;
  return rawDotProduct / magnitude(point1) / magnitude(point2);
};
var _extendPointOnLine = (p1, p2, dist) => {
  const vect = subtract(p2, p1);
  const norm = dist / magnitude(vect);
  return {
    x: p2.x + norm * vect.x,
    y: p2.y + norm * vect.y
  };
};
var frechetDist = (curve1, curve2) => {
  const longCurve = curve1.length >= curve2.length ? curve1 : curve2;
  const shortCurve = curve1.length >= curve2.length ? curve2 : curve1;
  const calcVal = (i, j, prevResultsCol2, curResultsCol) => {
    if (i === 0 && j === 0) {
      return distance(longCurve[0], shortCurve[0]);
    }
    if (i > 0 && j === 0) {
      return Math.max(prevResultsCol2[0], distance(longCurve[i], shortCurve[0]));
    }
    const lastResult = curResultsCol[curResultsCol.length - 1];
    if (i === 0 && j > 0) {
      return Math.max(lastResult, distance(longCurve[0], shortCurve[j]));
    }
    return Math.max(Math.min(prevResultsCol2[j], prevResultsCol2[j - 1], lastResult), distance(longCurve[i], shortCurve[j]));
  };
  let prevResultsCol = [];
  for (let i = 0; i < longCurve.length; i++) {
    const curResultsCol = [];
    for (let j = 0; j < shortCurve.length; j++) {
      curResultsCol.push(calcVal(i, j, prevResultsCol, curResultsCol));
    }
    prevResultsCol = curResultsCol;
  }
  return prevResultsCol[shortCurve.length - 1];
};
var subdivideCurve = (curve, maxLen = 0.05) => {
  const newCurve = curve.slice(0, 1);
  for (const point of curve.slice(1)) {
    const prevPoint = newCurve[newCurve.length - 1];
    const segLen = distance(point, prevPoint);
    if (segLen > maxLen) {
      const numNewPoints = Math.ceil(segLen / maxLen);
      const newSegLen = segLen / numNewPoints;
      for (let i = 0; i < numNewPoints; i++) {
        newCurve.push(_extendPointOnLine(point, prevPoint, -1 * newSegLen * (i + 1)));
      }
    } else {
      newCurve.push(point);
    }
  }
  return newCurve;
};
var outlineCurve = (curve, numPoints = 30) => {
  const curveLen = length(curve);
  const segmentLen = curveLen / (numPoints - 1);
  const outlinePoints = [curve[0]];
  const endPoint = arrLast(curve);
  const remainingCurvePoints = curve.slice(1);
  for (let i = 0; i < numPoints - 2; i++) {
    let lastPoint = arrLast(outlinePoints);
    let remainingDist = segmentLen;
    let outlinePointFound = false;
    while (!outlinePointFound) {
      const nextPointDist = distance(lastPoint, remainingCurvePoints[0]);
      if (nextPointDist < remainingDist) {
        remainingDist -= nextPointDist;
        lastPoint = remainingCurvePoints.shift();
      } else {
        const nextPoint = _extendPointOnLine(lastPoint, remainingCurvePoints[0], remainingDist - nextPointDist);
        outlinePoints.push(nextPoint);
        outlinePointFound = true;
      }
    }
  }
  outlinePoints.push(endPoint);
  return outlinePoints;
};
var normalizeCurve = (curve) => {
  const outlinedCurve = outlineCurve(curve);
  const meanX = average(outlinedCurve.map((point) => point.x));
  const meanY = average(outlinedCurve.map((point) => point.y));
  const mean = {
    x: meanX,
    y: meanY
  };
  const translatedCurve = outlinedCurve.map((point) => subtract(point, mean));
  const scale = Math.sqrt(average([Math.pow(translatedCurve[0].x, 2) + Math.pow(translatedCurve[0].y, 2), Math.pow(arrLast(translatedCurve).x, 2) + Math.pow(arrLast(translatedCurve).y, 2)]));
  const scaledCurve = translatedCurve.map((point) => ({
    x: point.x / scale,
    y: point.y / scale
  }));
  return subdivideCurve(scaledCurve);
};
var rotate = (curve, theta) => {
  return curve.map((point) => ({
    x: Math.cos(theta) * point.x - Math.sin(theta) * point.y,
    y: Math.sin(theta) * point.x + Math.cos(theta) * point.y
  }));
};
var _filterParallelPoints = (points) => {
  if (points.length < 3) return points;
  const filteredPoints = [points[0], points[1]];
  points.slice(2).forEach((point) => {
    const numFilteredPoints = filteredPoints.length;
    const curVect = subtract(point, filteredPoints[numFilteredPoints - 1]);
    const prevVect = subtract(filteredPoints[numFilteredPoints - 1], filteredPoints[numFilteredPoints - 2]);
    const isParallel = curVect.y * prevVect.x - curVect.x * prevVect.y === 0;
    if (isParallel) {
      filteredPoints.pop();
    }
    filteredPoints.push(point);
  });
  return filteredPoints;
};
function getPathString(points, close = false) {
  const start = round(points[0]);
  const remainingPoints = points.slice(1);
  let pathString = `M ${start.x} ${start.y}`;
  remainingPoints.forEach((point) => {
    const roundedPoint = round(point);
    pathString += ` L ${roundedPoint.x} ${roundedPoint.y}`;
  });
  if (close) {
    pathString += "Z";
  }
  return pathString;
}
var extendStart = (points, dist) => {
  const filteredPoints = _filterParallelPoints(points);
  if (filteredPoints.length < 2) return filteredPoints;
  const p1 = filteredPoints[1];
  const p2 = filteredPoints[0];
  const newStart = _extendPointOnLine(p1, p2, dist);
  const extendedPoints = filteredPoints.slice(1);
  extendedPoints.unshift(newStart);
  return extendedPoints;
};
var Stroke = class {
  constructor(path, points, strokeNum, isInRadical = false) {
    this.path = path;
    this.points = points;
    this.strokeNum = strokeNum;
    this.isInRadical = isInRadical;
  }
  getStartingPoint() {
    return this.points[0];
  }
  getEndingPoint() {
    return this.points[this.points.length - 1];
  }
  getLength() {
    return length(this.points);
  }
  getVectors() {
    let lastPoint = this.points[0];
    const pointsSansFirst = this.points.slice(1);
    return pointsSansFirst.map((point) => {
      const vector = subtract(point, lastPoint);
      lastPoint = point;
      return vector;
    });
  }
  getDistance(point) {
    const distances = this.points.map((strokePoint) => distance(strokePoint, point));
    return Math.min(...distances);
  }
  getAverageDistance(points) {
    const totalDist = points.reduce((acc, point) => acc + this.getDistance(point), 0);
    return totalDist / points.length;
  }
};
var Character = class {
  constructor(symbol, strokes) {
    this.symbol = symbol;
    this.strokes = strokes;
  }
};
function generateStrokes({
  radStrokes,
  strokes,
  medians
}) {
  const isInRadical = (strokeNum) => {
    var _radStrokes$indexOf;
    return ((_radStrokes$indexOf = radStrokes === null || radStrokes === void 0 ? void 0 : radStrokes.indexOf(strokeNum)) !== null && _radStrokes$indexOf !== void 0 ? _radStrokes$indexOf : -1) >= 0;
  };
  return strokes.map((path, index) => {
    const points = medians[index].map((pointData) => {
      const [x, y] = pointData;
      return {
        x,
        y
      };
    });
    return new Stroke(path, points, index, isInRadical(index));
  });
}
function parseCharData(symbol, charJson) {
  const strokes = generateStrokes(charJson);
  return new Character(symbol, strokes);
}
var CHARACTER_BOUNDS = [{
  x: 0,
  y: -124
}, {
  x: 1024,
  y: 900
}];
var [from, to] = CHARACTER_BOUNDS;
var preScaledWidth = to.x - from.x;
var preScaledHeight = to.y - from.y;
var Positioner = class {
  constructor(options) {
    const {
      padding,
      width,
      height
    } = options;
    this.padding = padding;
    this.width = width;
    this.height = height;
    const effectiveWidth = width - 2 * padding;
    const effectiveHeight = height - 2 * padding;
    const scaleX = effectiveWidth / preScaledWidth;
    const scaleY = effectiveHeight / preScaledHeight;
    this.scale = Math.min(scaleX, scaleY);
    const xCenteringBuffer = padding + (effectiveWidth - this.scale * preScaledWidth) / 2;
    const yCenteringBuffer = padding + (effectiveHeight - this.scale * preScaledHeight) / 2;
    this.xOffset = -1 * from.x * this.scale + xCenteringBuffer;
    this.yOffset = -1 * from.y * this.scale + yCenteringBuffer;
  }
  convertExternalPoint(point) {
    const x = (point.x - this.xOffset) / this.scale;
    const y = (this.height - this.yOffset - point.y) / this.scale;
    return {
      x,
      y
    };
  }
};
var COSINE_SIMILARITY_THRESHOLD = 0;
var START_AND_END_DIST_THRESHOLD = 250;
var FRECHET_THRESHOLD = 0.4;
var MIN_LEN_THRESHOLD = 0.35;
function strokeMatches(userStroke, character, strokeNum, options = {}) {
  const strokes = character.strokes;
  const points = stripDuplicates(userStroke.points);
  if (points.length < 2) {
    return {
      isMatch: false,
      meta: {
        isStrokeBackwards: false
      }
    };
  }
  const {
    isMatch,
    meta,
    avgDist
  } = getMatchData(points, strokes[strokeNum], options);
  if (!isMatch) {
    return {
      isMatch,
      meta
    };
  }
  const laterStrokes = strokes.slice(strokeNum + 1);
  let closestMatchDist = avgDist;
  for (let i = 0; i < laterStrokes.length; i++) {
    const {
      isMatch: isMatch2,
      avgDist: avgDist2
    } = getMatchData(points, laterStrokes[i], {
      ...options,
      checkBackwards: false
    });
    if (isMatch2 && avgDist2 < closestMatchDist) {
      closestMatchDist = avgDist2;
    }
  }
  if (closestMatchDist < avgDist) {
    const leniencyAdjustment = 0.6 * (closestMatchDist + avgDist) / (2 * avgDist);
    const {
      isMatch: isMatch2,
      meta: meta2
    } = getMatchData(points, strokes[strokeNum], {
      ...options,
      leniency: (options.leniency || 1) * leniencyAdjustment
    });
    return {
      isMatch: isMatch2,
      meta: meta2
    };
  }
  return {
    isMatch,
    meta
  };
}
var startAndEndMatches = (points, closestStroke, leniency) => {
  const startingDist = distance(closestStroke.getStartingPoint(), points[0]);
  const endingDist = distance(closestStroke.getEndingPoint(), points[points.length - 1]);
  return startingDist <= START_AND_END_DIST_THRESHOLD * leniency && endingDist <= START_AND_END_DIST_THRESHOLD * leniency;
};
var getEdgeVectors = (points) => {
  const vectors = [];
  let lastPoint = points[0];
  points.slice(1).forEach((point) => {
    vectors.push(subtract(point, lastPoint));
    lastPoint = point;
  });
  return vectors;
};
var directionMatches = (points, stroke) => {
  const edgeVectors = getEdgeVectors(points);
  const strokeVectors = stroke.getVectors();
  const similarities = edgeVectors.map((edgeVector) => {
    const strokeSimilarities = strokeVectors.map((strokeVector) => cosineSimilarity(strokeVector, edgeVector));
    return Math.max(...strokeSimilarities);
  });
  const avgSimilarity = average(similarities);
  return avgSimilarity > COSINE_SIMILARITY_THRESHOLD;
};
var lengthMatches = (points, stroke, leniency) => {
  return leniency * (length(points) + 25) / (stroke.getLength() + 25) >= MIN_LEN_THRESHOLD;
};
var stripDuplicates = (points) => {
  if (points.length < 2) return points;
  const [firstPoint, ...rest] = points;
  const dedupedPoints = [firstPoint];
  for (const point of rest) {
    if (!equals(point, dedupedPoints[dedupedPoints.length - 1])) {
      dedupedPoints.push(point);
    }
  }
  return dedupedPoints;
};
var SHAPE_FIT_ROTATIONS = [Math.PI / 16, Math.PI / 32, 0, -1 * Math.PI / 32, -1 * Math.PI / 16];
var shapeFit = (curve1, curve2, leniency) => {
  const normCurve1 = normalizeCurve(curve1);
  const normCurve2 = normalizeCurve(curve2);
  let minDist = Infinity;
  SHAPE_FIT_ROTATIONS.forEach((theta) => {
    const dist = frechetDist(normCurve1, rotate(normCurve2, theta));
    if (dist < minDist) {
      minDist = dist;
    }
  });
  return minDist <= FRECHET_THRESHOLD * leniency;
};
var getMatchData = (points, stroke, options) => {
  const {
    leniency = 1,
    isOutlineVisible = false,
    checkBackwards = true,
    averageDistanceThreshold = 350
  } = options;
  const avgDist = stroke.getAverageDistance(points);
  const distMod = isOutlineVisible || stroke.strokeNum > 0 ? 0.5 : 1;
  const withinDistThresh = avgDist <= averageDistanceThreshold * distMod * leniency;
  if (!withinDistThresh) {
    return {
      isMatch: false,
      avgDist,
      meta: {
        isStrokeBackwards: false
      }
    };
  }
  const startAndEndMatch = startAndEndMatches(points, stroke, leniency);
  const directionMatch = directionMatches(points, stroke);
  const shapeMatch = shapeFit(points, stroke.points, leniency);
  const lengthMatch = lengthMatches(points, stroke, leniency);
  const isMatch = withinDistThresh && startAndEndMatch && directionMatch && shapeMatch && lengthMatch;
  if (checkBackwards && !isMatch) {
    const backwardsMatchData = getMatchData([...points].reverse(), stroke, {
      ...options,
      checkBackwards: false
    });
    if (backwardsMatchData.isMatch) {
      return {
        isMatch,
        avgDist,
        meta: {
          isStrokeBackwards: true
        }
      };
    }
  }
  return {
    isMatch,
    avgDist,
    meta: {
      isStrokeBackwards: false
    }
  };
};
var UserStroke = class {
  constructor(id, startingPoint, startingExternalPoint) {
    this.id = id;
    this.points = [startingPoint];
    this.externalPoints = [startingExternalPoint];
  }
  appendPoint(point, externalPoint) {
    this.points.push(point);
    this.externalPoints.push(externalPoint);
  }
};
var Delay = class {
  constructor(duration) {
    this._duration = duration;
    this._startTime = null;
    this._paused = false;
    this.scope = `delay.${duration}`;
  }
  run() {
    this._startTime = performanceNow();
    this._runningPromise = new Promise((resolve) => {
      this._resolve = resolve;
      this._timeout = setTimeout(() => this.cancel(), this._duration);
    });
    return this._runningPromise;
  }
  pause() {
    if (this._paused) return;
    const elapsedDelay = performance.now() - (this._startTime || 0);
    this._duration = Math.max(0, this._duration - elapsedDelay);
    clearTimeout(this._timeout);
    this._paused = true;
  }
  resume() {
    if (!this._paused) return;
    this._startTime = performance.now();
    this._timeout = setTimeout(() => this.cancel(), this._duration);
    this._paused = false;
  }
  cancel() {
    clearTimeout(this._timeout);
    if (this._resolve) {
      this._resolve();
    }
    this._resolve = void 0;
  }
};
var Mutation = class {
  /**
   *
   * @param scope a string representation of what fields this mutation affects from the state. This is used to cancel conflicting mutations
   * @param valuesOrCallable a thunk containing the value to set, or a callback which will return those values
   */
  constructor(scope, valuesOrCallable, options = {}) {
    this._tick = (timing) => {
      if (this._startPauseTime !== null) {
        return;
      }
      const progress = Math.min(1, (timing - this._startTime - this._pausedDuration) / this._duration);
      if (progress === 1) {
        this._renderState.updateState(this._values);
        this._frameHandle = void 0;
        this.cancel(this._renderState);
      } else {
        const easedProgress = ease(progress);
        const stateChanges = getPartialValues(this._startState, this._values, easedProgress);
        this._renderState.updateState(stateChanges);
        this._frameHandle = requestAnimationFrame(this._tick);
      }
    };
    this.scope = scope;
    this._valuesOrCallable = valuesOrCallable;
    this._duration = options.duration || 0;
    this._force = options.force;
    this._pausedDuration = 0;
    this._startPauseTime = null;
  }
  run(renderState) {
    if (!this._values) this._inflateValues(renderState);
    if (this._duration === 0) renderState.updateState(this._values);
    if (this._duration === 0 || isAlreadyAtEnd(renderState.state, this._values)) {
      return Promise.resolve();
    }
    this._renderState = renderState;
    this._startState = renderState.state;
    this._startTime = performance.now();
    this._frameHandle = requestAnimationFrame(this._tick);
    return new Promise((resolve) => {
      this._resolve = resolve;
    });
  }
  _inflateValues(renderState) {
    let values = this._valuesOrCallable;
    if (typeof this._valuesOrCallable === "function") {
      values = this._valuesOrCallable(renderState.state);
    }
    this._values = inflate(this.scope, values);
  }
  pause() {
    if (this._startPauseTime !== null) {
      return;
    }
    if (this._frameHandle) {
      cancelAnimationFrame(this._frameHandle);
    }
    this._startPauseTime = performance.now();
  }
  resume() {
    if (this._startPauseTime === null) {
      return;
    }
    this._frameHandle = requestAnimationFrame(this._tick);
    this._pausedDuration += performance.now() - this._startPauseTime;
    this._startPauseTime = null;
  }
  cancel(renderState) {
    var _this$_resolve;
    (_this$_resolve = this._resolve) === null || _this$_resolve === void 0 ? void 0 : _this$_resolve.call(this);
    this._resolve = void 0;
    cancelAnimationFrame(this._frameHandle || -1);
    this._frameHandle = void 0;
    if (this._force) {
      if (!this._values) this._inflateValues(renderState);
      renderState.updateState(this._values);
    }
  }
};
Mutation.Delay = Delay;
function getPartialValues(startValues, endValues, progress) {
  const target = {};
  for (const key in endValues) {
    const endValue = endValues[key];
    const startValue = startValues === null || startValues === void 0 ? void 0 : startValues[key];
    if (typeof startValue === "number" && typeof endValue === "number" && endValue >= 0) {
      target[key] = progress * (endValue - startValue) + startValue;
    } else {
      target[key] = getPartialValues(startValue, endValue, progress);
    }
  }
  return target;
}
function isAlreadyAtEnd(startValues, endValues) {
  for (const key in endValues) {
    const endValue = endValues[key];
    const startValue = startValues === null || startValues === void 0 ? void 0 : startValues[key];
    if (endValue >= 0) {
      if (endValue !== startValue) {
        return false;
      }
    } else if (!isAlreadyAtEnd(startValue, endValue)) {
      return false;
    }
  }
  return true;
}
var ease = (x) => -Math.cos(x * Math.PI) / 2 + 0.5;
var showStrokes = (charName, character, duration) => {
  return [new Mutation(`character.${charName}.strokes`, objRepeat({
    opacity: 1,
    displayPortion: 1
  }, character.strokes.length), {
    duration,
    force: true
  })];
};
var showCharacter = (charName, character, duration) => {
  return [new Mutation(`character.${charName}`, {
    opacity: 1,
    strokes: objRepeat({
      opacity: 1,
      displayPortion: 1
    }, character.strokes.length)
  }, {
    duration,
    force: true
  })];
};
var hideCharacter = (charName, character, duration) => {
  return [new Mutation(`character.${charName}.opacity`, 0, {
    duration,
    force: true
  }), ...showStrokes(charName, character, 0)];
};
var updateColor = (colorName, colorVal, duration) => {
  return [new Mutation(`options.${colorName}`, colorVal, {
    duration
  })];
};
var highlightStroke = (stroke, color, speed) => {
  const strokeNum = stroke.strokeNum;
  const duration = (stroke.getLength() + 600) / (3 * speed);
  return [new Mutation("options.highlightColor", color), new Mutation("character.highlight", {
    opacity: 1,
    strokes: {
      [strokeNum]: {
        displayPortion: 0,
        opacity: 0
      }
    }
  }), new Mutation(`character.highlight.strokes.${strokeNum}`, {
    displayPortion: 1,
    opacity: 1
  }, {
    duration
  }), new Mutation(`character.highlight.strokes.${strokeNum}.opacity`, 0, {
    duration,
    force: true
  })];
};
var animateStroke = (charName, stroke, speed) => {
  const strokeNum = stroke.strokeNum;
  const duration = (stroke.getLength() + 600) / (3 * speed);
  return [new Mutation(`character.${charName}`, {
    opacity: 1,
    strokes: {
      [strokeNum]: {
        displayPortion: 0,
        opacity: 1
      }
    }
  }), new Mutation(`character.${charName}.strokes.${strokeNum}.displayPortion`, 1, {
    duration
  })];
};
var animateSingleStroke = (charName, character, strokeNum, speed) => {
  const mutationStateFunc = (state) => {
    const curCharState = state.character[charName];
    const mutationState = {
      opacity: 1,
      strokes: {}
    };
    for (let i = 0; i < character.strokes.length; i++) {
      mutationState.strokes[i] = {
        opacity: curCharState.opacity * curCharState.strokes[i].opacity
      };
    }
    return mutationState;
  };
  const stroke = character.strokes[strokeNum];
  return [new Mutation(`character.${charName}`, mutationStateFunc), ...animateStroke(charName, stroke, speed)];
};
var showStroke = (charName, strokeNum, duration) => {
  return [new Mutation(`character.${charName}.strokes.${strokeNum}`, {
    displayPortion: 1,
    opacity: 1
  }, {
    duration,
    force: true
  })];
};
var animateCharacter = (charName, character, fadeDuration, speed, delayBetweenStrokes) => {
  let mutations = hideCharacter(charName, character, fadeDuration);
  mutations = mutations.concat(showStrokes(charName, character, 0));
  mutations.push(new Mutation(`character.${charName}`, {
    opacity: 1,
    strokes: objRepeat({
      opacity: 0
    }, character.strokes.length)
  }, {
    force: true
  }));
  character.strokes.forEach((stroke, i) => {
    if (i > 0) mutations.push(new Mutation.Delay(delayBetweenStrokes));
    mutations = mutations.concat(animateStroke(charName, stroke, speed));
  });
  return mutations;
};
var animateCharacterLoop = (charName, character, fadeDuration, speed, delayBetweenStrokes, delayBetweenLoops) => {
  const mutations = animateCharacter(charName, character, fadeDuration, speed, delayBetweenStrokes);
  mutations.push(new Mutation.Delay(delayBetweenLoops));
  return mutations;
};
var startQuiz = (character, fadeDuration, startStrokeNum) => {
  return [...hideCharacter("main", character, fadeDuration), new Mutation("character.highlight", {
    opacity: 1,
    strokes: objRepeat({
      opacity: 0
    }, character.strokes.length)
  }, {
    force: true
  }), new Mutation("character.main", {
    opacity: 1,
    strokes: objRepeatCb(character.strokes.length, (i) => ({
      opacity: i < startStrokeNum ? 1 : 0
    }))
  }, {
    force: true
  })];
};
var startUserStroke = (id, point) => {
  return [new Mutation("quiz.activeUserStrokeId", id, {
    force: true
  }), new Mutation(`userStrokes.${id}`, {
    points: [point],
    opacity: 1
  }, {
    force: true
  })];
};
var updateUserStroke = (userStrokeId, points) => {
  return [new Mutation(`userStrokes.${userStrokeId}.points`, points, {
    force: true
  })];
};
var hideUserStroke = (userStrokeId, duration) => {
  return [new Mutation(`userStrokes.${userStrokeId}.opacity`, 0, {
    duration
  })];
};
var removeAllUserStrokes = (userStrokeIds) => {
  return (userStrokeIds === null || userStrokeIds === void 0 ? void 0 : userStrokeIds.map((userStrokeId) => new Mutation(`userStrokes.${userStrokeId}`, null, {
    force: true
  }))) || [];
};
var highlightCompleteChar = (character, color, duration) => {
  return [new Mutation("options.highlightColor", color), ...hideCharacter("highlight", character), ...showCharacter("highlight", character, duration / 2), ...hideCharacter("highlight", character, duration / 2)];
};
var getDrawnPath = (userStroke) => ({
  pathString: getPathString(userStroke.externalPoints),
  points: userStroke.points.map((point) => round(point))
});
var Quiz = class {
  constructor(character, renderState, positioner) {
    this._currentStrokeIndex = 0;
    this._mistakesOnStroke = 0;
    this._totalMistakes = 0;
    this._character = character;
    this._renderState = renderState;
    this._isActive = false;
    this._positioner = positioner;
  }
  startQuiz(options) {
    if (this._userStrokesIds) {
      this._renderState.run(removeAllUserStrokes(this._userStrokesIds));
    }
    this._userStrokesIds = [];
    this._isActive = true;
    this._options = options;
    const startIndex = fixIndex(options.quizStartStrokeNum, this._character.strokes.length);
    this._currentStrokeIndex = Math.min(startIndex, this._character.strokes.length - 1);
    this._mistakesOnStroke = 0;
    this._totalMistakes = 0;
    return this._renderState.run(startQuiz(this._character, options.strokeFadeDuration, this._currentStrokeIndex));
  }
  startUserStroke(externalPoint) {
    var _this$_userStrokesIds;
    if (!this._isActive) {
      return null;
    }
    if (this._userStroke) {
      return this.endUserStroke();
    }
    const point = this._positioner.convertExternalPoint(externalPoint);
    const strokeId = counter();
    this._userStroke = new UserStroke(strokeId, point, externalPoint);
    (_this$_userStrokesIds = this._userStrokesIds) === null || _this$_userStrokesIds === void 0 ? void 0 : _this$_userStrokesIds.push(strokeId);
    return this._renderState.run(startUserStroke(strokeId, point));
  }
  continueUserStroke(externalPoint) {
    if (!this._userStroke) {
      return Promise.resolve();
    }
    const point = this._positioner.convertExternalPoint(externalPoint);
    this._userStroke.appendPoint(point, externalPoint);
    const nextPoints = this._userStroke.points.slice(0);
    return this._renderState.run(updateUserStroke(this._userStroke.id, nextPoints));
  }
  setPositioner(positioner) {
    this._positioner = positioner;
  }
  endUserStroke() {
    var _this$_options$drawin;
    if (!this._userStroke) return;
    this._renderState.run(hideUserStroke(this._userStroke.id, (_this$_options$drawin = this._options.drawingFadeDuration) !== null && _this$_options$drawin !== void 0 ? _this$_options$drawin : 300));
    if (this._userStroke.points.length === 1) {
      this._userStroke = void 0;
      return;
    }
    const {
      acceptBackwardsStrokes,
      markStrokeCorrectAfterMisses
    } = this._options;
    const currentStroke = this._getCurrentStroke();
    const {
      isMatch,
      meta
    } = strokeMatches(this._userStroke, this._character, this._currentStrokeIndex, {
      isOutlineVisible: this._renderState.state.character.outline.opacity > 0,
      leniency: this._options.leniency,
      averageDistanceThreshold: this._options.averageDistanceThreshold
    });
    const isForceAccepted = markStrokeCorrectAfterMisses && this._mistakesOnStroke + 1 >= markStrokeCorrectAfterMisses;
    const isAccepted = isMatch || isForceAccepted || meta.isStrokeBackwards && acceptBackwardsStrokes;
    if (isAccepted) {
      this._handleSuccess(meta);
    } else {
      this._handleFailure(meta);
      const {
        showHintAfterMisses,
        highlightColor,
        strokeHighlightSpeed
      } = this._options;
      if (showHintAfterMisses !== false && this._mistakesOnStroke >= showHintAfterMisses) {
        this._renderState.run(highlightStroke(currentStroke, colorStringToVals(highlightColor), strokeHighlightSpeed));
      }
    }
    this._userStroke = void 0;
  }
  cancel() {
    this._isActive = false;
    if (this._userStrokesIds) {
      this._renderState.run(removeAllUserStrokes(this._userStrokesIds));
    }
  }
  _getStrokeData({
    isCorrect,
    meta
  }) {
    return {
      character: this._character.symbol,
      strokeNum: this._currentStrokeIndex,
      mistakesOnStroke: this._mistakesOnStroke,
      totalMistakes: this._totalMistakes,
      strokesRemaining: this._character.strokes.length - this._currentStrokeIndex - (isCorrect ? 1 : 0),
      drawnPath: getDrawnPath(this._userStroke),
      isBackwards: meta.isStrokeBackwards
    };
  }
  nextStroke() {
    if (!this._options) return;
    const {
      strokes,
      symbol
    } = this._character;
    const {
      onComplete,
      highlightOnComplete,
      strokeFadeDuration,
      highlightCompleteColor,
      highlightColor,
      strokeHighlightDuration
    } = this._options;
    let animation = showStroke("main", this._currentStrokeIndex, strokeFadeDuration);
    this._mistakesOnStroke = 0;
    this._currentStrokeIndex += 1;
    const isComplete = this._currentStrokeIndex === strokes.length;
    if (isComplete) {
      this._isActive = false;
      onComplete === null || onComplete === void 0 ? void 0 : onComplete({
        character: symbol,
        totalMistakes: this._totalMistakes
      });
      if (highlightOnComplete) {
        animation = animation.concat(highlightCompleteChar(this._character, colorStringToVals(highlightCompleteColor || highlightColor), (strokeHighlightDuration || 0) * 2));
      }
    }
    this._renderState.run(animation);
  }
  _handleSuccess(meta) {
    if (!this._options) return;
    const {
      onCorrectStroke
    } = this._options;
    onCorrectStroke === null || onCorrectStroke === void 0 ? void 0 : onCorrectStroke({
      ...this._getStrokeData({
        isCorrect: true,
        meta
      })
    });
    this.nextStroke();
  }
  _handleFailure(meta) {
    var _this$_options$onMist, _this$_options;
    this._mistakesOnStroke += 1;
    this._totalMistakes += 1;
    (_this$_options$onMist = (_this$_options = this._options).onMistake) === null || _this$_options$onMist === void 0 ? void 0 : _this$_options$onMist.call(_this$_options, this._getStrokeData({
      isCorrect: false,
      meta
    }));
  }
  _getCurrentStroke() {
    return this._character.strokes[this._currentStrokeIndex];
  }
};
function createElm(elmType) {
  return document.createElementNS("http://www.w3.org/2000/svg", elmType);
}
function attr(elm, name, value) {
  elm.setAttributeNS(null, name, value);
}
function attrs(elm, attrsMap) {
  Object.keys(attrsMap).forEach((attrName) => attr(elm, attrName, attrsMap[attrName]));
}
function urlIdRef(id) {
  let prefix = "";
  if (window.location && window.location.href) {
    prefix = window.location.href.replace(/#[^#]*$/, "").replace(/"/gi, "%22");
  }
  return `url("${prefix}#${id}")`;
}
function removeElm(elm) {
  var _elm$parentNode;
  elm === null || elm === void 0 ? void 0 : (_elm$parentNode = elm.parentNode) === null || _elm$parentNode === void 0 ? void 0 : _elm$parentNode.removeChild(elm);
}
var StrokeRendererBase = class _StrokeRendererBase {
  constructor(stroke) {
    this.stroke = stroke;
    this._pathLength = stroke.getLength() + _StrokeRendererBase.STROKE_WIDTH / 2;
  }
  _getStrokeDashoffset(displayPortion) {
    return this._pathLength * 0.999 * (1 - displayPortion);
  }
  _getColor({
    strokeColor,
    radicalColor
  }) {
    return radicalColor && this.stroke.isInRadical ? radicalColor : strokeColor;
  }
};
StrokeRendererBase.STROKE_WIDTH = 200;
var STROKE_WIDTH = 200;
var StrokeRenderer = class extends StrokeRendererBase {
  constructor(stroke) {
    super(stroke);
    this._oldProps = void 0;
  }
  mount(target) {
    this._animationPath = createElm("path");
    this._clip = createElm("clipPath");
    this._strokePath = createElm("path");
    const maskId = `mask-${counter()}`;
    attr(this._clip, "id", maskId);
    attr(this._strokePath, "d", this.stroke.path);
    this._animationPath.style.opacity = "0";
    attr(this._animationPath, "clip-path", urlIdRef(maskId));
    const extendedMaskPoints = extendStart(this.stroke.points, STROKE_WIDTH / 2);
    attr(this._animationPath, "d", getPathString(extendedMaskPoints));
    attrs(this._animationPath, {
      stroke: "#FFFFFF",
      "stroke-width": STROKE_WIDTH.toString(),
      fill: "none",
      "stroke-linecap": "round",
      "stroke-linejoin": "miter",
      "stroke-dasharray": `${this._pathLength},${this._pathLength}`
    });
    this._clip.appendChild(this._strokePath);
    target.defs.appendChild(this._clip);
    target.svg.appendChild(this._animationPath);
    return this;
  }
  render(props) {
    var _this$_oldProps, _this$_oldProps2;
    if (props === this._oldProps || !this._animationPath) {
      return;
    }
    if (props.displayPortion !== ((_this$_oldProps = this._oldProps) === null || _this$_oldProps === void 0 ? void 0 : _this$_oldProps.displayPortion)) {
      this._animationPath.style.strokeDashoffset = this._getStrokeDashoffset(props.displayPortion).toString();
    }
    const color = this._getColor(props);
    if (!this._oldProps || color !== this._getColor(this._oldProps)) {
      const {
        r,
        g,
        b,
        a
      } = color;
      attrs(this._animationPath, {
        stroke: `rgba(${r},${g},${b},${a})`
      });
    }
    if (props.opacity !== ((_this$_oldProps2 = this._oldProps) === null || _this$_oldProps2 === void 0 ? void 0 : _this$_oldProps2.opacity)) {
      this._animationPath.style.opacity = props.opacity.toString();
    }
    this._oldProps = props;
  }
};
var CharacterRenderer = class {
  constructor(character) {
    this._oldProps = void 0;
    this._strokeRenderers = character.strokes.map((stroke) => new StrokeRenderer(stroke));
  }
  mount(target) {
    const subTarget = target.createSubRenderTarget();
    this._group = subTarget.svg;
    this._strokeRenderers.forEach((strokeRenderer) => {
      strokeRenderer.mount(subTarget);
    });
  }
  render(props) {
    var _this$_oldProps, _this$_oldProps3;
    if (props === this._oldProps || !this._group) {
      return;
    }
    const {
      opacity,
      strokes,
      strokeColor,
      radicalColor = null
    } = props;
    if (opacity !== ((_this$_oldProps = this._oldProps) === null || _this$_oldProps === void 0 ? void 0 : _this$_oldProps.opacity)) {
      this._group.style.opacity = opacity.toString();
      if (!isMsBrowser) {
        var _this$_oldProps2;
        if (opacity === 0) {
          this._group.style.display = "none";
        } else if (((_this$_oldProps2 = this._oldProps) === null || _this$_oldProps2 === void 0 ? void 0 : _this$_oldProps2.opacity) === 0) {
          this._group.style.removeProperty("display");
        }
      }
    }
    const colorsChanged = !this._oldProps || strokeColor !== this._oldProps.strokeColor || radicalColor !== this._oldProps.radicalColor;
    if (colorsChanged || strokes !== ((_this$_oldProps3 = this._oldProps) === null || _this$_oldProps3 === void 0 ? void 0 : _this$_oldProps3.strokes)) {
      for (let i = 0; i < this._strokeRenderers.length; i++) {
        var _this$_oldProps4;
        if (!colorsChanged && (_this$_oldProps4 = this._oldProps) !== null && _this$_oldProps4 !== void 0 && _this$_oldProps4.strokes && strokes[i] === this._oldProps.strokes[i]) {
          continue;
        }
        this._strokeRenderers[i].render({
          strokeColor,
          radicalColor,
          opacity: strokes[i].opacity,
          displayPortion: strokes[i].displayPortion
        });
      }
    }
    this._oldProps = props;
  }
};
var UserStrokeRenderer = class {
  constructor() {
    this._oldProps = void 0;
  }
  mount(target) {
    this._path = createElm("path");
    target.svg.appendChild(this._path);
  }
  render(props) {
    var _this$_oldProps, _this$_oldProps2, _this$_oldProps3, _this$_oldProps4;
    if (!this._path || props === this._oldProps) {
      return;
    }
    if (props.strokeColor !== ((_this$_oldProps = this._oldProps) === null || _this$_oldProps === void 0 ? void 0 : _this$_oldProps.strokeColor) || props.strokeWidth !== ((_this$_oldProps2 = this._oldProps) === null || _this$_oldProps2 === void 0 ? void 0 : _this$_oldProps2.strokeWidth)) {
      const {
        r,
        g,
        b,
        a
      } = props.strokeColor;
      attrs(this._path, {
        fill: "none",
        stroke: `rgba(${r},${g},${b},${a})`,
        "stroke-width": props.strokeWidth.toString(),
        "stroke-linecap": "round",
        "stroke-linejoin": "round"
      });
    }
    if (props.opacity !== ((_this$_oldProps3 = this._oldProps) === null || _this$_oldProps3 === void 0 ? void 0 : _this$_oldProps3.opacity)) {
      attr(this._path, "opacity", props.opacity.toString());
    }
    if (props.points !== ((_this$_oldProps4 = this._oldProps) === null || _this$_oldProps4 === void 0 ? void 0 : _this$_oldProps4.points)) {
      attr(this._path, "d", getPathString(props.points));
    }
    this._oldProps = props;
  }
  destroy() {
    removeElm(this._path);
  }
};
var HanziWriterRenderer = class {
  constructor(character, positioner) {
    this._character = character;
    this._positioner = positioner;
    this._mainCharRenderer = new CharacterRenderer(character);
    this._outlineCharRenderer = new CharacterRenderer(character);
    this._highlightCharRenderer = new CharacterRenderer(character);
    this._userStrokeRenderers = {};
  }
  mount(target) {
    const positionedTarget = target.createSubRenderTarget();
    const group = positionedTarget.svg;
    const {
      xOffset,
      yOffset,
      height,
      scale
    } = this._positioner;
    attr(group, "transform", `translate(${xOffset}, ${height - yOffset}) scale(${scale}, ${-1 * scale})`);
    this._outlineCharRenderer.mount(positionedTarget);
    this._mainCharRenderer.mount(positionedTarget);
    this._highlightCharRenderer.mount(positionedTarget);
    this._positionedTarget = positionedTarget;
  }
  render(props) {
    const {
      main,
      outline,
      highlight
    } = props.character;
    const {
      outlineColor,
      radicalColor,
      highlightColor,
      strokeColor,
      drawingWidth,
      drawingColor
    } = props.options;
    this._outlineCharRenderer.render({
      opacity: outline.opacity,
      strokes: outline.strokes,
      strokeColor: outlineColor
    });
    this._mainCharRenderer.render({
      opacity: main.opacity,
      strokes: main.strokes,
      strokeColor,
      radicalColor
    });
    this._highlightCharRenderer.render({
      opacity: highlight.opacity,
      strokes: highlight.strokes,
      strokeColor: highlightColor
    });
    const userStrokes = props.userStrokes || {};
    for (const userStrokeId in this._userStrokeRenderers) {
      if (!userStrokes[userStrokeId]) {
        var _this$_userStrokeRend;
        (_this$_userStrokeRend = this._userStrokeRenderers[userStrokeId]) === null || _this$_userStrokeRend === void 0 ? void 0 : _this$_userStrokeRend.destroy();
        delete this._userStrokeRenderers[userStrokeId];
      }
    }
    for (const userStrokeId in userStrokes) {
      const stroke = userStrokes[userStrokeId];
      if (!stroke) {
        continue;
      }
      const userStrokeProps = {
        strokeWidth: drawingWidth,
        strokeColor: drawingColor,
        ...stroke
      };
      const strokeRenderer = (() => {
        if (this._userStrokeRenderers[userStrokeId]) {
          return this._userStrokeRenderers[userStrokeId];
        }
        const newStrokeRenderer = new UserStrokeRenderer();
        newStrokeRenderer.mount(this._positionedTarget);
        this._userStrokeRenderers[userStrokeId] = newStrokeRenderer;
        return newStrokeRenderer;
      })();
      strokeRenderer.render(userStrokeProps);
    }
  }
  destroy() {
    removeElm(this._positionedTarget.svg);
    this._positionedTarget.defs.innerHTML = "";
  }
};
var RenderTargetBase = class {
  constructor(node) {
    this.node = node;
  }
  addPointerStartListener(callback) {
    this.node.addEventListener("mousedown", (evt) => {
      callback(this._eventify(evt, this._getMousePoint));
    });
    this.node.addEventListener("touchstart", (evt) => {
      callback(this._eventify(evt, this._getTouchPoint));
    });
  }
  addPointerMoveListener(callback) {
    this.node.addEventListener("mousemove", (evt) => {
      callback(this._eventify(evt, this._getMousePoint));
    });
    this.node.addEventListener("touchmove", (evt) => {
      callback(this._eventify(evt, this._getTouchPoint));
    });
  }
  addPointerEndListener(callback) {
    document.addEventListener("mouseup", callback);
    document.addEventListener("touchend", callback);
  }
  getBoundingClientRect() {
    return this.node.getBoundingClientRect();
  }
  updateDimensions(width, height) {
    this.node.setAttribute("width", `${width}`);
    this.node.setAttribute("height", `${height}`);
  }
  _eventify(evt, pointFunc) {
    return {
      getPoint: () => pointFunc.call(this, evt),
      preventDefault: () => evt.preventDefault()
    };
  }
  _getMousePoint(evt) {
    const {
      left,
      top
    } = this.getBoundingClientRect();
    const x = evt.clientX - left;
    const y = evt.clientY - top;
    return {
      x,
      y
    };
  }
  _getTouchPoint(evt) {
    const {
      left,
      top
    } = this.getBoundingClientRect();
    const x = evt.touches[0].clientX - left;
    const y = evt.touches[0].clientY - top;
    return {
      x,
      y
    };
  }
};
var RenderTarget = class _RenderTarget extends RenderTargetBase {
  constructor(svg, defs) {
    super(svg);
    this.svg = svg;
    this.defs = defs;
    if ("createSVGPoint" in svg) {
      this._pt = svg.createSVGPoint();
    }
  }
  static init(elmOrId, width = "100%", height = "100%") {
    const element = (() => {
      if (typeof elmOrId === "string") {
        return document.getElementById(elmOrId);
      }
      return elmOrId;
    })();
    if (!element) {
      throw new Error(`HanziWriter target element not found: ${elmOrId}`);
    }
    const nodeType = element.nodeName.toUpperCase();
    const svg = (() => {
      if (nodeType === "SVG" || nodeType === "G") {
        return element;
      } else {
        const svg2 = createElm("svg");
        element.appendChild(svg2);
        return svg2;
      }
    })();
    attrs(svg, {
      width,
      height
    });
    const defs = createElm("defs");
    svg.appendChild(defs);
    return new _RenderTarget(svg, defs);
  }
  createSubRenderTarget() {
    const group = createElm("g");
    this.svg.appendChild(group);
    return new _RenderTarget(group, this.defs);
  }
  _getMousePoint(evt) {
    if (this._pt) {
      this._pt.x = evt.clientX;
      this._pt.y = evt.clientY;
      if ("getScreenCTM" in this.node) {
        var _this$node$getScreenC;
        const localPt = this._pt.matrixTransform((_this$node$getScreenC = this.node.getScreenCTM()) === null || _this$node$getScreenC === void 0 ? void 0 : _this$node$getScreenC.inverse());
        return {
          x: localPt.x,
          y: localPt.y
        };
      }
    }
    return super._getMousePoint.call(this, evt);
  }
  _getTouchPoint(evt) {
    if (this._pt) {
      this._pt.x = evt.touches[0].clientX;
      this._pt.y = evt.touches[0].clientY;
      if ("getScreenCTM" in this.node) {
        var _this$node$getScreenC2;
        const localPt = this._pt.matrixTransform((_this$node$getScreenC2 = this.node.getScreenCTM()) === null || _this$node$getScreenC2 === void 0 ? void 0 : _this$node$getScreenC2.inverse());
        return {
          x: localPt.x,
          y: localPt.y
        };
      }
    }
    return super._getTouchPoint(evt);
  }
};
var svgRenderer = {
  HanziWriterRenderer,
  createRenderTarget: RenderTarget.init
};
var drawPath = (ctx, points) => {
  ctx.beginPath();
  const start = points[0];
  const remainingPoints = points.slice(1);
  ctx.moveTo(start.x, start.y);
  for (const point of remainingPoints) {
    ctx.lineTo(point.x, point.y);
  }
  ctx.stroke();
};
var pathStringToCanvas = (pathString) => {
  const pathParts = pathString.split(/(^|\s+)(?=[A-Z])/).filter((part) => part !== " ");
  const commands = [(ctx) => ctx.beginPath()];
  for (const part of pathParts) {
    const [cmd, ...rawParams] = part.split(/\s+/);
    const params = rawParams.map((param) => parseFloat(param));
    if (cmd === "M") {
      commands.push((ctx) => ctx.moveTo(...params));
    } else if (cmd === "L") {
      commands.push((ctx) => ctx.lineTo(...params));
    } else if (cmd === "C") {
      commands.push((ctx) => ctx.bezierCurveTo(...params));
    } else if (cmd === "Q") {
      commands.push((ctx) => ctx.quadraticCurveTo(...params));
    } else ;
  }
  return (ctx) => commands.forEach((cmd) => cmd(ctx));
};
var StrokeRenderer$1 = class extends StrokeRendererBase {
  constructor(stroke, usePath2D = true) {
    super(stroke);
    if (usePath2D && Path2D) {
      this._path2D = new Path2D(this.stroke.path);
    } else {
      this._pathCmd = pathStringToCanvas(this.stroke.path);
    }
    this._extendedMaskPoints = extendStart(this.stroke.points, StrokeRendererBase.STROKE_WIDTH / 2);
  }
  render(ctx, props) {
    if (props.opacity < 0.05) {
      return;
    }
    ctx.save();
    if (this._path2D) {
      ctx.clip(this._path2D);
    } else {
      var _this$_pathCmd;
      (_this$_pathCmd = this._pathCmd) === null || _this$_pathCmd === void 0 ? void 0 : _this$_pathCmd.call(this, ctx);
      ctx.globalAlpha = 0;
      ctx.stroke();
      ctx.clip();
    }
    const {
      r,
      g,
      b,
      a
    } = this._getColor(props);
    const color = a === 1 ? `rgb(${r},${g},${b})` : `rgb(${r},${g},${b},${a})`;
    const dashOffset = this._getStrokeDashoffset(props.displayPortion);
    ctx.globalAlpha = props.opacity;
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = StrokeRendererBase.STROKE_WIDTH;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.setLineDash([this._pathLength, this._pathLength], dashOffset);
    ctx.lineDashOffset = dashOffset;
    drawPath(ctx, this._extendedMaskPoints);
    ctx.restore();
  }
};
var CharacterRenderer$1 = class {
  constructor(character) {
    this._strokeRenderers = character.strokes.map((stroke) => new StrokeRenderer$1(stroke));
  }
  render(ctx, props) {
    if (props.opacity < 0.05) return;
    const {
      opacity,
      strokeColor,
      radicalColor,
      strokes
    } = props;
    for (let i = 0; i < this._strokeRenderers.length; i++) {
      this._strokeRenderers[i].render(ctx, {
        strokeColor,
        radicalColor,
        opacity: strokes[i].opacity * opacity,
        displayPortion: strokes[i].displayPortion || 0
      });
    }
  }
};
function renderUserStroke(ctx, props) {
  if (props.opacity < 0.05) {
    return;
  }
  const {
    opacity,
    strokeWidth,
    strokeColor,
    points
  } = props;
  const {
    r,
    g,
    b,
    a
  } = strokeColor;
  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.lineWidth = strokeWidth;
  ctx.strokeStyle = `rgba(${r},${g},${b},${a})`;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  drawPath(ctx, points);
  ctx.restore();
}
var HanziWriterRenderer$1 = class {
  constructor(character, positioner) {
    this.destroy = noop;
    this._character = character;
    this._positioner = positioner;
    this._mainCharRenderer = new CharacterRenderer$1(character);
    this._outlineCharRenderer = new CharacterRenderer$1(character);
    this._highlightCharRenderer = new CharacterRenderer$1(character);
  }
  mount(target) {
    this._target = target;
  }
  _animationFrame(cb) {
    const {
      width,
      height,
      scale,
      xOffset,
      yOffset
    } = this._positioner;
    const ctx = this._target.getContext();
    ctx.clearRect(0, 0, width, height);
    ctx.save();
    ctx.translate(xOffset, height - yOffset);
    ctx.transform(1, 0, 0, -1, 0, 0);
    ctx.scale(scale, scale);
    cb(ctx);
    ctx.restore();
    if (ctx.draw) {
      ctx.draw();
    }
  }
  render(props) {
    const {
      outline,
      main,
      highlight
    } = props.character;
    const {
      outlineColor,
      strokeColor,
      radicalColor,
      highlightColor,
      drawingColor,
      drawingWidth
    } = props.options;
    this._animationFrame((ctx) => {
      this._outlineCharRenderer.render(ctx, {
        opacity: outline.opacity,
        strokes: outline.strokes,
        strokeColor: outlineColor
      });
      this._mainCharRenderer.render(ctx, {
        opacity: main.opacity,
        strokes: main.strokes,
        strokeColor,
        radicalColor
      });
      this._highlightCharRenderer.render(ctx, {
        opacity: highlight.opacity,
        strokes: highlight.strokes,
        strokeColor: highlightColor
      });
      const userStrokes = props.userStrokes || {};
      for (const userStrokeId in userStrokes) {
        const userStroke = userStrokes[userStrokeId];
        if (userStroke) {
          const userStrokeProps = {
            strokeWidth: drawingWidth,
            strokeColor: drawingColor,
            ...userStroke
          };
          renderUserStroke(ctx, userStrokeProps);
        }
      }
    });
  }
};
var RenderTarget$1 = class _RenderTarget$1 extends RenderTargetBase {
  constructor(canvas) {
    super(canvas);
  }
  static init(elmOrId, width = "100%", height = "100%") {
    const element = (() => {
      if (typeof elmOrId === "string") {
        return document.getElementById(elmOrId);
      }
      return elmOrId;
    })();
    if (!element) {
      throw new Error(`HanziWriter target element not found: ${elmOrId}`);
    }
    const nodeType = element.nodeName.toUpperCase();
    const canvas = (() => {
      if (nodeType === "CANVAS") {
        return element;
      }
      const canvas2 = document.createElement("canvas");
      element.appendChild(canvas2);
      return canvas2;
    })();
    canvas.setAttribute("width", width);
    canvas.setAttribute("height", height);
    return new _RenderTarget$1(canvas);
  }
  getContext() {
    return this.node.getContext("2d");
  }
};
var canvasRenderer = {
  HanziWriterRenderer: HanziWriterRenderer$1,
  createRenderTarget: RenderTarget$1.init
};
var VERSION = "2.0.1";
var getCharDataUrl = (char) => `https://cdn.jsdelivr.net/npm/hanzi-writer-data@${VERSION}/${char}.json`;
var defaultCharDataLoader = (char, onLoad, onError) => {
  const xhr = new XMLHttpRequest();
  if (xhr.overrideMimeType) {
    xhr.overrideMimeType("application/json");
  }
  xhr.open("GET", getCharDataUrl(char), true);
  xhr.onerror = (event) => {
    onError(xhr, event);
  };
  xhr.onreadystatechange = () => {
    if (xhr.readyState !== 4) return;
    if (xhr.status === 200) {
      onLoad(JSON.parse(xhr.responseText));
    } else if (xhr.status !== 0 && onError) {
      onError(xhr);
    }
  };
  xhr.send(null);
};
var defaultOptions = {
  charDataLoader: defaultCharDataLoader,
  onLoadCharDataError: null,
  onLoadCharDataSuccess: null,
  showOutline: true,
  showCharacter: true,
  renderer: "svg",
  // positioning options
  width: 0,
  height: 0,
  padding: 20,
  // animation options
  strokeAnimationSpeed: 1,
  strokeFadeDuration: 400,
  strokeHighlightDuration: 200,
  strokeHighlightSpeed: 2,
  delayBetweenStrokes: 1e3,
  delayBetweenLoops: 2e3,
  // colors
  strokeColor: "#555",
  radicalColor: null,
  highlightColor: "#AAF",
  outlineColor: "#DDD",
  drawingColor: "#333",
  // quiz options
  leniency: 1,
  showHintAfterMisses: 3,
  highlightOnComplete: true,
  highlightCompleteColor: null,
  markStrokeCorrectAfterMisses: false,
  acceptBackwardsStrokes: false,
  quizStartStrokeNum: 0,
  averageDistanceThreshold: 350,
  // undocumented obscure options
  drawingFadeDuration: 300,
  drawingWidth: 4,
  strokeWidth: 2,
  outlineWidth: 2,
  rendererOverride: {}
};
var LoadingManager = class {
  constructor(options) {
    this._loadCounter = 0;
    this._isLoading = false;
    this.loadingFailed = false;
    this._options = options;
  }
  _debouncedLoad(char, count2) {
    const wrappedResolve = (data) => {
      if (count2 === this._loadCounter) {
        var _this$_resolve;
        (_this$_resolve = this._resolve) === null || _this$_resolve === void 0 ? void 0 : _this$_resolve.call(this, data);
      }
    };
    const wrappedReject = (reason) => {
      if (count2 === this._loadCounter) {
        var _this$_reject;
        (_this$_reject = this._reject) === null || _this$_reject === void 0 ? void 0 : _this$_reject.call(this, reason);
      }
    };
    const returnedData = this._options.charDataLoader(char, wrappedResolve, wrappedReject);
    if (returnedData) {
      if ("then" in returnedData) {
        returnedData.then(wrappedResolve).catch(wrappedReject);
      } else {
        wrappedResolve(returnedData);
      }
    }
  }
  _setupLoadingPromise() {
    return new Promise((resolve, reject) => {
      this._resolve = resolve;
      this._reject = reject;
    }).then((data) => {
      var _this$_options$onLoad, _this$_options;
      this._isLoading = false;
      (_this$_options$onLoad = (_this$_options = this._options).onLoadCharDataSuccess) === null || _this$_options$onLoad === void 0 ? void 0 : _this$_options$onLoad.call(_this$_options, data);
      return data;
    }).catch((reason) => {
      this._isLoading = false;
      this.loadingFailed = true;
      if (this._options.onLoadCharDataError) {
        this._options.onLoadCharDataError(reason);
        return;
      }
      if (reason instanceof Error) {
        throw reason;
      }
      const err = new Error(`Failed to load char data for ${this._loadingChar}`);
      err.reason = reason;
      throw err;
    });
  }
  loadCharData(char) {
    this._loadingChar = char;
    const promise = this._setupLoadingPromise();
    this.loadingFailed = false;
    this._isLoading = true;
    this._loadCounter++;
    this._debouncedLoad(char, this._loadCounter);
    return promise;
  }
};
var HanziWriter = class _HanziWriter {
  constructor(element, options = {}) {
    const {
      HanziWriterRenderer: HanziWriterRenderer2,
      createRenderTarget
    } = options.renderer === "canvas" ? canvasRenderer : svgRenderer;
    const rendererOverride = options.rendererOverride || {};
    this._renderer = {
      HanziWriterRenderer: rendererOverride.HanziWriterRenderer || HanziWriterRenderer2,
      createRenderTarget: rendererOverride.createRenderTarget || createRenderTarget
    };
    this.target = this._renderer.createRenderTarget(element, options.width, options.height);
    this._options = this._assignOptions(options);
    this._loadingManager = new LoadingManager(this._options);
    this._setupListeners();
  }
  /** Main entry point */
  static create(element, character, options) {
    const writer = new _HanziWriter(element, options);
    writer.setCharacter(character);
    return writer;
  }
  static loadCharacterData(character, options = {}) {
    const loadingManager = (() => {
      const {
        _loadingManager,
        _loadingOptions
      } = _HanziWriter;
      if ((_loadingManager === null || _loadingManager === void 0 ? void 0 : _loadingManager._loadingChar) === character && _loadingOptions === options) {
        return _loadingManager;
      }
      return new LoadingManager({
        ...defaultOptions,
        ...options
      });
    })();
    _HanziWriter._loadingManager = loadingManager;
    _HanziWriter._loadingOptions = options;
    return loadingManager.loadCharData(character);
  }
  static getScalingTransform(width, height, padding = 0) {
    const positioner = new Positioner({
      width,
      height,
      padding
    });
    return {
      x: positioner.xOffset,
      y: positioner.yOffset,
      scale: positioner.scale,
      transform: trim(`
        translate(${positioner.xOffset}, ${positioner.height - positioner.yOffset})
        scale(${positioner.scale}, ${-1 * positioner.scale})
      `).replace(/\s+/g, " ")
    };
  }
  showCharacter(options = {}) {
    this._options.showCharacter = true;
    return this._withData(() => {
      var _this$_renderState;
      return (_this$_renderState = this._renderState) === null || _this$_renderState === void 0 ? void 0 : _this$_renderState.run(showCharacter("main", this._character, typeof options.duration === "number" ? options.duration : this._options.strokeFadeDuration)).then((res) => {
        var _options$onComplete;
        (_options$onComplete = options.onComplete) === null || _options$onComplete === void 0 ? void 0 : _options$onComplete.call(options, res);
        return res;
      });
    });
  }
  hideCharacter(options = {}) {
    this._options.showCharacter = false;
    return this._withData(() => {
      var _this$_renderState2;
      return (_this$_renderState2 = this._renderState) === null || _this$_renderState2 === void 0 ? void 0 : _this$_renderState2.run(hideCharacter("main", this._character, typeof options.duration === "number" ? options.duration : this._options.strokeFadeDuration)).then((res) => {
        var _options$onComplete2;
        (_options$onComplete2 = options.onComplete) === null || _options$onComplete2 === void 0 ? void 0 : _options$onComplete2.call(options, res);
        return res;
      });
    });
  }
  animateCharacter(options = {}) {
    this.cancelQuiz();
    return this._withData(() => {
      var _this$_renderState3;
      return (_this$_renderState3 = this._renderState) === null || _this$_renderState3 === void 0 ? void 0 : _this$_renderState3.run(animateCharacter("main", this._character, this._options.strokeFadeDuration, this._options.strokeAnimationSpeed, this._options.delayBetweenStrokes)).then((res) => {
        var _options$onComplete3;
        (_options$onComplete3 = options.onComplete) === null || _options$onComplete3 === void 0 ? void 0 : _options$onComplete3.call(options, res);
        return res;
      });
    });
  }
  animateStroke(strokeNum, options = {}) {
    this.cancelQuiz();
    return this._withData(() => {
      var _this$_renderState4;
      return (_this$_renderState4 = this._renderState) === null || _this$_renderState4 === void 0 ? void 0 : _this$_renderState4.run(animateSingleStroke("main", this._character, fixIndex(strokeNum, this._character.strokes.length), this._options.strokeAnimationSpeed)).then((res) => {
        var _options$onComplete4;
        (_options$onComplete4 = options.onComplete) === null || _options$onComplete4 === void 0 ? void 0 : _options$onComplete4.call(options, res);
        return res;
      });
    });
  }
  highlightStroke(strokeNum, options = {}) {
    const promise = () => {
      if (!this._character || !this._renderState) {
        return;
      }
      return this._renderState.run(highlightStroke(selectIndex(this._character.strokes, strokeNum), colorStringToVals(this._options.highlightColor), this._options.strokeHighlightSpeed)).then((res) => {
        var _options$onComplete5;
        (_options$onComplete5 = options.onComplete) === null || _options$onComplete5 === void 0 ? void 0 : _options$onComplete5.call(options, res);
        return res;
      });
    };
    return this._withData(promise);
  }
  async loopCharacterAnimation() {
    this.cancelQuiz();
    return this._withData(() => this._renderState.run(animateCharacterLoop("main", this._character, this._options.strokeFadeDuration, this._options.strokeAnimationSpeed, this._options.delayBetweenStrokes, this._options.delayBetweenLoops), {
      loop: true
    }));
  }
  pauseAnimation() {
    return this._withData(() => {
      var _this$_renderState5;
      return (_this$_renderState5 = this._renderState) === null || _this$_renderState5 === void 0 ? void 0 : _this$_renderState5.pauseAll();
    });
  }
  resumeAnimation() {
    return this._withData(() => {
      var _this$_renderState6;
      return (_this$_renderState6 = this._renderState) === null || _this$_renderState6 === void 0 ? void 0 : _this$_renderState6.resumeAll();
    });
  }
  showOutline(options = {}) {
    this._options.showOutline = true;
    return this._withData(() => {
      var _this$_renderState7;
      return (_this$_renderState7 = this._renderState) === null || _this$_renderState7 === void 0 ? void 0 : _this$_renderState7.run(showCharacter("outline", this._character, typeof options.duration === "number" ? options.duration : this._options.strokeFadeDuration)).then((res) => {
        var _options$onComplete6;
        (_options$onComplete6 = options.onComplete) === null || _options$onComplete6 === void 0 ? void 0 : _options$onComplete6.call(options, res);
        return res;
      });
    });
  }
  hideOutline(options = {}) {
    this._options.showOutline = false;
    return this._withData(() => {
      var _this$_renderState8;
      return (_this$_renderState8 = this._renderState) === null || _this$_renderState8 === void 0 ? void 0 : _this$_renderState8.run(hideCharacter("outline", this._character, typeof options.duration === "number" ? options.duration : this._options.strokeFadeDuration)).then((res) => {
        var _options$onComplete7;
        (_options$onComplete7 = options.onComplete) === null || _options$onComplete7 === void 0 ? void 0 : _options$onComplete7.call(options, res);
        return res;
      });
    });
  }
  /** Updates the size of the writer instance without resetting render state */
  updateDimensions({
    width,
    height,
    padding
  }) {
    if (width !== void 0) this._options.width = width;
    if (height !== void 0) this._options.height = height;
    if (padding !== void 0) this._options.padding = padding;
    this.target.updateDimensions(this._options.width, this._options.height);
    if (this._character && this._renderState && this._hanziWriterRenderer && this._positioner) {
      this._hanziWriterRenderer.destroy();
      const hanziWriterRenderer = this._initAndMountHanziWriterRenderer(this._character);
      this._renderState.overwriteOnStateChange((nextState) => hanziWriterRenderer.render(nextState));
      hanziWriterRenderer.render(this._renderState.state);
      if (this._quiz) {
        this._quiz.setPositioner(this._positioner);
      }
    }
  }
  updateColor(colorName, colorVal, options = {}) {
    var _options$duration;
    let mutations = [];
    const fixedColorVal = (() => {
      if (colorName === "radicalColor" && !colorVal) {
        return this._options.strokeColor;
      }
      return colorVal;
    })();
    const mappedColor = colorStringToVals(fixedColorVal);
    this._options[colorName] = colorVal;
    const duration = (_options$duration = options.duration) !== null && _options$duration !== void 0 ? _options$duration : this._options.strokeFadeDuration;
    mutations = mutations.concat(updateColor(colorName, mappedColor, duration));
    if (colorName === "radicalColor" && !colorVal) {
      mutations = mutations.concat(updateColor(colorName, null, 0));
    }
    return this._withData(() => {
      var _this$_renderState9;
      return (_this$_renderState9 = this._renderState) === null || _this$_renderState9 === void 0 ? void 0 : _this$_renderState9.run(mutations).then((res) => {
        var _options$onComplete8;
        (_options$onComplete8 = options.onComplete) === null || _options$onComplete8 === void 0 ? void 0 : _options$onComplete8.call(options, res);
        return res;
      });
    });
  }
  quiz(quizOptions = {}) {
    return this._withData(async () => {
      if (this._character && this._renderState && this._positioner) {
        this.cancelQuiz();
        this._quiz = new Quiz(this._character, this._renderState, this._positioner);
        this._options = {
          ...this._options,
          ...quizOptions
        };
        this._quiz.startQuiz(this._options);
      }
    });
  }
  skipQuizStroke() {
    if (this._quiz) {
      this._quiz.nextStroke();
    }
  }
  cancelQuiz() {
    if (this._quiz) {
      this._quiz.cancel();
      this._quiz = void 0;
    }
  }
  setCharacter(char) {
    this.cancelQuiz();
    this._char = char;
    if (this._hanziWriterRenderer) {
      this._hanziWriterRenderer.destroy();
    }
    if (this._renderState) {
      this._renderState.cancelAll();
    }
    this._hanziWriterRenderer = null;
    this._withDataPromise = this._loadingManager.loadCharData(char).then((pathStrings) => {
      if (!pathStrings || this._loadingManager.loadingFailed) {
        return;
      }
      this._character = parseCharData(char, pathStrings);
      this._renderState = new RenderState(this._character, this._options, (nextState) => hanziWriterRenderer.render(nextState));
      const hanziWriterRenderer = this._initAndMountHanziWriterRenderer(this._character);
      hanziWriterRenderer.render(this._renderState.state);
    });
    return this._withDataPromise;
  }
  _initAndMountHanziWriterRenderer(character) {
    const {
      width,
      height,
      padding
    } = this._options;
    this._positioner = new Positioner({
      width,
      height,
      padding
    });
    const hanziWriterRenderer = new this._renderer.HanziWriterRenderer(character, this._positioner);
    hanziWriterRenderer.mount(this.target);
    this._hanziWriterRenderer = hanziWriterRenderer;
    return hanziWriterRenderer;
  }
  async getCharacterData() {
    if (!this._char) {
      throw new Error("setCharacter() must be called before calling getCharacterData()");
    }
    const character = await this._withData(() => this._character);
    return character;
  }
  _assignOptions(options) {
    const mergedOptions = {
      ...defaultOptions,
      ...options
    };
    if (options.strokeAnimationDuration && !options.strokeAnimationSpeed) {
      mergedOptions.strokeAnimationSpeed = 500 / options.strokeAnimationDuration;
    }
    if (options.strokeHighlightDuration && !options.strokeHighlightSpeed) {
      mergedOptions.strokeHighlightSpeed = 500 / mergedOptions.strokeHighlightDuration;
    }
    if (!options.highlightCompleteColor) {
      mergedOptions.highlightCompleteColor = mergedOptions.highlightColor;
    }
    return this._fillWidthAndHeight(mergedOptions);
  }
  /** returns a new options object with width and height filled in if missing */
  _fillWidthAndHeight(options) {
    const filledOpts = {
      ...options
    };
    if (filledOpts.width && !filledOpts.height) {
      filledOpts.height = filledOpts.width;
    } else if (filledOpts.height && !filledOpts.width) {
      filledOpts.width = filledOpts.height;
    } else if (!filledOpts.width && !filledOpts.height) {
      const {
        width,
        height
      } = this.target.getBoundingClientRect();
      const minDim = Math.min(width, height);
      filledOpts.width = minDim;
      filledOpts.height = minDim;
    }
    return filledOpts;
  }
  _withData(func) {
    if (this._loadingManager.loadingFailed) {
      throw Error("Failed to load character data. Call setCharacter and try again.");
    }
    if (this._withDataPromise) {
      return this._withDataPromise.then(() => {
        if (!this._loadingManager.loadingFailed) {
          return func();
        }
      });
    }
    return Promise.resolve().then(func);
  }
  _setupListeners() {
    this.target.addPointerStartListener((evt) => {
      if (this._quiz) {
        evt.preventDefault();
        this._quiz.startUserStroke(evt.getPoint());
      }
    });
    this.target.addPointerMoveListener((evt) => {
      if (this._quiz) {
        evt.preventDefault();
        this._quiz.continueUserStroke(evt.getPoint());
      }
    });
    this.target.addPointerEndListener(() => {
      var _this$_quiz;
      (_this$_quiz = this._quiz) === null || _this$_quiz === void 0 ? void 0 : _this$_quiz.endUserStroke();
    });
  }
};
HanziWriter._loadingManager = null;
HanziWriter._loadingOptions = null;
var index_esm_default = HanziWriter;

// src/pinyin.ts
var CJK_CHAR_RE = /[\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF]/;
var PINYIN_LETTER_RE = /[A-Za-z\u00C0-\u024F\u1E00-\u1EFF]/;
var PINYIN_SYLLABLES = new Set(
  "a ai an ang ao ba bai ban bang bao bei ben beng bi bian biao bie bin bing bo bu ca cai can cang cao ce cen ceng cha chai chan chang chao che chen cheng chi chong chou chu chua chuai chuan chuang chui chun chuo ci cong cou cu cuan cui cun cuo da dai dan dang dao de dei den deng di dia dian diao die ding diu dong dou du duan dui dun duo e ei en eng er fa fan fang fei fen feng fo fou fu ga gai gan gang gao ge gei gen geng gong gou gu gua guai guan guang gui gun guo ha hai han hang hao he hei hen heng hong hou hu hua huai huan huang hui hun huo ji jia jian jiang jiao jie jin jing jiong jiu ju juan jue jun ka kai kan kang kao ke ken keng kong kou ku kua kuai kuan kuang kui kun kuo la lai lan lang lao le lei leng li lia lian liang liao lie lin ling liu lo long lou lu luan lue lun luo ma mai man mang mao me mei men meng mi mian miao mie min ming miu mo mou mu na nai nan nang nao ne nei nen neng ni nian niang niao nie nin ning niu nong nou nu nuan nue nun nuo o ou pa pai pan pang pao pei pen peng pi pian piao pie pin ping po pou pu qi qia qian qiang qiao qie qin qing qiong qiu qu quan que qun ran rang rao re ren reng ri rong rou ru rua ruan rui run ruo sa sai san sang sao se sen seng sha shai shan shang shao she shei shen sheng shi shou shu shua shuai shuan shuang shui shun shuo si song sou su suan sui sun suo ta tai tan tang tao te teng ti tian tiao tie ting tong tou tu tuan tui tun tuo wa wai wan wang wei wen weng wo wu xi xia xian xiang xiao xie xin xing xiong xiu xu xuan xue xun ya yan yang yao ye yi yin ying yo yong you yu yuan yue yun za zai zan zang zao ze zei zen zeng zha zhai zhan zhang zhao zhe zhei zhen zheng zhi zhong zhou zhu zhua zhuai zhuan zhuang zhui zhun zhuo zi zong zou zu zuan zui zun zuo".split(/\s+/)
);
function isPinyinLetter(ch) {
  return PINYIN_LETTER_RE.test(ch);
}
function normalizeLetter(ch) {
  const base = ch.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  if (base === "v" || base === "\xFC") return "u";
  return /^[a-z]$/.test(base) ? base : null;
}
function normalizeToken(token) {
  let result = "";
  for (const ch of token) {
    const letter = normalizeLetter(ch);
    if (!letter) return null;
    result += letter;
  }
  return result;
}
function segmentToken(token) {
  const norm = normalizeToken(token);
  if (!norm) return null;
  const memo = /* @__PURE__ */ new Map();
  const solve = (pos) => {
    const cached = memo.get(pos);
    if (cached) return cached;
    const result2 = /* @__PURE__ */ new Map();
    if (pos === norm.length) {
      result2.set(0, []);
      memo.set(pos, result2);
      return result2;
    }
    for (let len = 1; len <= Math.min(6, norm.length - pos); len += 1) {
      const piece = norm.slice(pos, pos + len);
      if (!PINYIN_SYLLABLES.has(piece)) continue;
      const rest = solve(pos + len);
      for (const [count2, spans] of rest) {
        const total = count2 + 1;
        if (!result2.has(total)) {
          result2.set(total, [{ start: pos, end: pos + len }, ...spans]);
        }
      }
    }
    memo.set(pos, result2);
    return result2;
  };
  const result = solve(0);
  return result.size > 0 ? result : null;
}
function scanTokens(pinyin) {
  const tokens = [];
  let i = 0;
  while (i < pinyin.length) {
    if (isPinyinLetter(pinyin[i])) {
      let j = i + 1;
      while (j < pinyin.length && isPinyinLetter(pinyin[j])) j += 1;
      tokens.push({ start: i, end: j, text: pinyin.slice(i, j) });
      i = j;
    } else {
      i += 1;
    }
  }
  return tokens;
}
function planTokens(tokens, erhua) {
  const plans = [];
  for (let index = 0; index < tokens.length; index += 1) {
    const token = tokens[index];
    const isLast = index === tokens.length - 1;
    if (erhua && isLast && /[rR]$/.test(token.text)) {
      const shortened = token.text.slice(0, -1);
      const options2 = shortened ? segmentToken(shortened) : null;
      if (!options2) return null;
      plans.push({ options: options2, offset: token.start, extend: 1 });
      continue;
    }
    const options = segmentToken(token.text);
    if (!options) return null;
    plans.push({ options, offset: token.start, extend: 0 });
  }
  return plans;
}
function chooseTokenSyllables(plans, expected) {
  const memo = /* @__PURE__ */ new Map();
  const solve = (index, remaining) => {
    var _a;
    if (index === plans.length) return remaining === 0 ? [] : null;
    const key = `${index}:${remaining}`;
    if (memo.has(key)) return (_a = memo.get(key)) != null ? _a : null;
    const plan = plans[index];
    const counts = [...plan.options.keys()].sort((a, b) => a - b);
    for (const count2 of counts) {
      if (count2 > remaining) continue;
      const rest = solve(index + 1, remaining - count2);
      if (!rest) continue;
      const spans = plan.options.get(count2).map((span) => ({
        start: plan.offset + span.start,
        end: plan.offset + span.end
      }));
      if (plan.extend > 0 && spans.length > 0) {
        spans[spans.length - 1].end += plan.extend;
      }
      const result = [...spans, ...rest];
      memo.set(key, result);
      return result;
    }
    memo.set(key, null);
    return null;
  };
  return solve(0, expected);
}
function buildParts(pinyin, spans, hitFlags) {
  const parts = [];
  let pos = 0;
  spans.forEach((span, index) => {
    if (span.start > pos) {
      parts.push({ text: pinyin.slice(pos, span.start), hit: false });
    }
    parts.push({ text: pinyin.slice(span.start, span.end), hit: Boolean(hitFlags[index]) });
    pos = span.end;
  });
  if (pos < pinyin.length) {
    parts.push({ text: pinyin.slice(pos), hit: false });
  }
  return parts;
}
function splitPinyinForChar(pinyin, word, targetChar) {
  if (!pinyin) return [];
  const wordChars = [...word].filter((ch) => CJK_CHAR_RE.test(ch));
  const charCount = wordChars.length;
  if (charCount === 0) return [{ text: pinyin, hit: false }];
  if (charCount === 1) return [{ text: pinyin, hit: true }];
  const tokens = scanTokens(pinyin);
  if (tokens.length === 0) return [{ text: pinyin, hit: false }];
  const hitByCharIndex = (index) => wordChars[index] === targetChar;
  let spans = (() => {
    const plans = planTokens(tokens, false);
    return plans ? chooseTokenSyllables(plans, charCount) : null;
  })();
  if (spans) {
    const flags = spans.map((_span, index) => hitByCharIndex(index));
    return buildParts(pinyin, spans, flags);
  }
  if (wordChars[charCount - 1] === "\u513F" && charCount >= 2) {
    const plans = planTokens(tokens, true);
    spans = plans ? chooseTokenSyllables(plans, charCount - 1) : null;
    if (spans) {
      const syllableCount = spans.length;
      const flags = spans.map((_span, index) => {
        if (index < syllableCount - 1) return hitByCharIndex(index);
        return hitByCharIndex(charCount - 2) || hitByCharIndex(charCount - 1);
      });
      return buildParts(pinyin, spans, flags);
    }
  }
  if (tokens.length === charCount) {
    const fallbackSpans = tokens.map((token) => ({ start: token.start, end: token.end }));
    const flags = tokens.map((_token, index) => hitByCharIndex(index));
    return buildParts(pinyin, fallbackSpans, flags);
  }
  return [{ text: pinyin, hit: false }];
}

// src/i18n.ts
var en = {
  ribbon: "Handwriting practice (Chinese)",
  "cmd.start": "Start handwriting practice",
  "cmd.currentNote": "Practise characters from the current note",
  "notice.readError": "Could not read the notes with cards. See the console for details.",
  "notice.noCardsSource": "No Chinese cards found in \u201C{source}\u201D. Check the path in the Obsidianzi settings.",
  "notice.noCardsVault": "No Chinese cards found in the vault.",
  "notice.noChars": "There are no characters to practise.",
  "notice.openNote": "Open a note with Chinese cards.",
  "notice.progressReset": "Progress reset.",
  "practice.scratchInitial": "Write the character from memory in the grid \u2014 every stroke is checked.",
  "practice.guidedInitial": "Draw the character in the field \u2014 every stroke is checked.",
  remaining: "{count} left",
  written: "Written: {count}",
  "aria.openNote": "Open note: {path}",
  "prompt.scratch": "Write the character from memory",
  "prompt.guided": "Write the character",
  "loading.strokes": "Loading strokes\u2026",
  "words": "Words: {words}",
  "button.strokeOrder": "Stroke order",
  "button.skip": "Skip",
  "button.retry": "Retry",
  "button.again": "Again",
  "button.next": "Next",
  "feedback.hintStroke": "Hint: the next stroke is highlighted.",
  "feedback.wrongStroke": "Wrong stroke \u2014 try again.",
  "feedback.correctLeft": "Correct! {left} strokes left.",
  "feedback.correct": "Correct!",
  "feedback.quizErrorScratch": "Could not start stroke checking. Try again.",
  "feedback.quizErrorGuided": "Could not start stroke checking. Press \u201CStroke order\u201D to try again.",
  "feedback.showingOrder": "Showing the stroke order\u2026",
  "feedback.writeFromMemory": "Now write the character from memory.",
  "feedback.showOrderError": "Could not show the stroke order. Try again.",
  "feedback.doneNoMistakes": "Written correctly! No mistakes.",
  "feedback.doneMistakes": "Written correctly! Mistakes: {count}.",
  "feedback.showingCharacter": "Showing how to write the character\u2026",
  "error.title": "Could not load strokes for \u201C{char}\u201D",
  "error.text": "Check your internet connection and try again. Alternatively, rebuild the plugin to bundle the stroke data into the offline set.",
  "error.feedback": "Without stroke data this character cannot be practised.",
  "done.title": "Done!",
  "done.written": "Characters written: {count}.",
  "done.skipped": "Skipped: {count}.",
  "done.mistakes": "Total mistakes: {count}.",
  close: "Close",
  cancel: "Cancel",
  "settings.language": "Interface language",
  "settings.language.desc": "Language of the practice window, commands, notifications and settings. Some labels update after reloading Obsidian.",
  "settings.auto": "Same as Obsidian",
  "settings.ru": "Russian",
  "settings.en": "English",
  "settings.training": "Practice",
  "settings.source": "Note or folder with cards",
  "settings.source.desc": "For example, \u201CChinese/Chinese cards\u201D or just \u201CChinese\u201D. You can point to a folder \u2014 then cards are searched in all notes inside it. Empty \u2014 the whole vault.",
  "settings.source.placeholder": "Chinese/Chinese cards",
  "settings.sessionSize": "Characters per session",
  "settings.sessionSize.desc": "How many characters to write per session. Skipped ones are not counted: the plugin immediately gives other characters until the required number is written. 0 \u2014 all characters in the source. The order of words and single characters is random (new and skipped first, then review), while the characters of one word go left to right.",
  "settings.mode": "Practice mode",
  "settings.mode.desc": "\u201CGuided\u201D is the normal mode: a faint outline is shown, stroke order and hints after mistakes are available. \u201CFrom scratch\u201D is the hard mode: only the grid and pinyin/translation are shown, you write from memory without the outline or stroke order; after a set number of failed attempts the required stroke is highlighted.",
  "settings.mode.guided": "Guided",
  "settings.mode.scratch": "From scratch (hard)",
  "settings.scratchPrompt": "What to show in hard mode",
  "settings.scratchPrompt.desc": "What is visible above the grid before writing: pinyin and translation, or pinyin only. The word, example and other hints appear after the character is written correctly.",
  "settings.scratchPrompt.pinyinTranslation": "Pinyin and translation",
  "settings.scratchPrompt.pinyinOnly": "Pinyin only",
  "settings.outline": "Show the character outline",
  "settings.outline.desc": "A faint silhouette helps you recall the shape. Turn it off to write entirely from memory.",
  "settings.hint": "Hint after N mistakes",
  "settings.hint.descScratch": "After how many failed attempts at the same stroke to highlight it (N). 0 \u2014 no hints.",
  "settings.hint.descGuided": "After how many failed attempts to highlight the next stroke (N). 0 \u2014 no hints.",
  "settings.syntax": "Syntax",
  "settings.syntax.1": "A card is a character or word on the left, pinyin, translation and example on the right:",
  "settings.syntax.example1": "\u96F6:::l\xEDng, zero:::\u6211\u6709\u96F6\u5757\u94B1\u3002W\u01D2 y\u01D2u l\xEDng ku\xE0i qi\xE1n. \u2014 I have zero yuan.\n\u6211\u4EEC:::w\u01D2men, we:::\u6211\u4EEC\u662F\u4E2D\u56FD\u4EBA\u3002W\u01D2men sh\xEC Zh\u014Dnggu\xF3 r\xE9n. \u2014 We are Chinese.",
  "settings.syntax.2": "Pinyin and translation can be separated by a comma, brackets, a dash or a separate field:",
  "settings.syntax.example2": "\u6211:::w\u01D2, I\n\u6211:::w\u01D2 (I)\n\u6211:::w\u01D2 \u2014 I\n\u6211::w\u01D2::I",
  "settings.syntax.3": "The plugin practises every character from the left part: from \u201C\u6211\u4EEC\u201D both \u6211 and \u4EEC go into the session.",
  "settings.progress": "Progress",
  "settings.summaryLoading": "Counting characters\u2026",
  "settings.summaryNotFound": "Source not found \u2014 check the path to the note or folder with cards.",
  "settings.summaryEmpty": "No Chinese cards found in the source.",
  "settings.summary": "Characters in the source: {total}. Learned (written at least once): {learned}.",
  "settings.reset": "Reset progress",
  "settings.reset.desc": "Delete the handwriting statistics and review order. The cards themselves stay in your notes.",
  "settings.reset.button": "Reset",
  "settings.resetConfirm.title": "Reset progress?",
  "settings.resetConfirm.message": "All practice statistics will be deleted. The cards in your notes will not change.",
  "settings.resetConfirm.confirm": "Reset"
};
var ru = {
  ribbon: "\u0422\u0440\u0435\u043D\u0438\u0440\u043E\u0432\u043A\u0430 \u043F\u0438\u0441\u044C\u043C\u0430 (\u043A\u0438\u0442\u0430\u0439\u0441\u043A\u0438\u0439)",
  "cmd.start": "\u041D\u0430\u0447\u0430\u0442\u044C \u0442\u0440\u0435\u043D\u0438\u0440\u043E\u0432\u043A\u0443 \u043F\u0438\u0441\u044C\u043C\u0430",
  "cmd.currentNote": "\u0422\u0440\u0435\u043D\u0438\u0440\u043E\u0432\u0430\u0442\u044C \u0438\u0435\u0440\u043E\u0433\u043B\u0438\u0444\u044B \u0438\u0437 \u0442\u0435\u043A\u0443\u0449\u0435\u0439 \u0437\u0430\u043C\u0435\u0442\u043A\u0438",
  "notice.readError": "\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u043F\u0440\u043E\u0447\u0438\u0442\u0430\u0442\u044C \u0437\u0430\u043C\u0435\u0442\u043A\u0438 \u0441 \u043A\u0430\u0440\u0442\u043E\u0447\u043A\u0430\u043C\u0438. \u041F\u043E\u0434\u0440\u043E\u0431\u043D\u043E\u0441\u0442\u0438 \u0432 \u043A\u043E\u043D\u0441\u043E\u043B\u0438.",
  "notice.noCardsSource": "\u0412 \u0438\u0441\u0442\u043E\u0447\u043D\u0438\u043A\u0435 \xAB{source}\xBB \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D\u043E \u043A\u0438\u0442\u0430\u0439\u0441\u043A\u0438\u0445 \u043A\u0430\u0440\u0442\u043E\u0447\u0435\u043A. \u041F\u0440\u043E\u0432\u0435\u0440\u044C\u0442\u0435 \u043F\u0443\u0442\u044C \u0432 \u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0430\u0445 Obsidianzi.",
  "notice.noCardsVault": "\u0412 \u0445\u0440\u0430\u043D\u0438\u043B\u0438\u0449\u0435 \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D\u043E \u043A\u0438\u0442\u0430\u0439\u0441\u043A\u0438\u0445 \u043A\u0430\u0440\u0442\u043E\u0447\u0435\u043A.",
  "notice.noChars": "\u041D\u0435\u0442 \u0438\u0435\u0440\u043E\u0433\u043B\u0438\u0444\u043E\u0432 \u0434\u043B\u044F \u0442\u0440\u0435\u043D\u0438\u0440\u043E\u0432\u043A\u0438.",
  "notice.openNote": "\u041E\u0442\u043A\u0440\u043E\u0439\u0442\u0435 \u0437\u0430\u043C\u0435\u0442\u043A\u0443 \u0441 \u043A\u0438\u0442\u0430\u0439\u0441\u043A\u0438\u043C\u0438 \u043A\u0430\u0440\u0442\u043E\u0447\u043A\u0430\u043C\u0438.",
  "notice.progressReset": "\u041F\u0440\u043E\u0433\u0440\u0435\u0441\u0441 \u0441\u0431\u0440\u043E\u0448\u0435\u043D.",
  "practice.scratchInitial": "\u041D\u0430\u043F\u0438\u0448\u0438\u0442\u0435 \u0438\u0435\u0440\u043E\u0433\u043B\u0438\u0444 \u043F\u043E \u043F\u0430\u043C\u044F\u0442\u0438 \u0432 \u043A\u043B\u0435\u0442\u043E\u0447\u043A\u0435 \u2014 \u043A\u0430\u0436\u0434\u044B\u0439 \u0448\u0442\u0440\u0438\u0445 \u043F\u0440\u043E\u0432\u0435\u0440\u044F\u0435\u0442\u0441\u044F.",
  "practice.guidedInitial": "\u041D\u0430\u0440\u0438\u0441\u0443\u0439\u0442\u0435 \u0438\u0435\u0440\u043E\u0433\u043B\u0438\u0444 \u0432 \u043F\u043E\u043B\u0435 \u2014 \u043A\u0430\u0436\u0434\u044B\u0439 \u0448\u0442\u0440\u0438\u0445 \u043F\u0440\u043E\u0432\u0435\u0440\u044F\u0435\u0442\u0441\u044F.",
  remaining: "\u041E\u0441\u0442\u0430\u043B\u043E\u0441\u044C: {count}",
  written: "\u041D\u0430\u043F\u0438\u0441\u0430\u043D\u043E: {count}",
  "aria.openNote": "\u041E\u0442\u043A\u0440\u044B\u0442\u044C \u0437\u0430\u043C\u0435\u0442\u043A\u0443: {path}",
  "prompt.scratch": "\u041D\u0430\u043F\u0438\u0448\u0438\u0442\u0435 \u0438\u0435\u0440\u043E\u0433\u043B\u0438\u0444 \u043F\u043E \u043F\u0430\u043C\u044F\u0442\u0438",
  "prompt.guided": "\u041D\u0430\u043F\u0438\u0448\u0438\u0442\u0435 \u0438\u0435\u0440\u043E\u0433\u043B\u0438\u0444",
  "loading.strokes": "\u0417\u0430\u0433\u0440\u0443\u0437\u043A\u0430 \u0448\u0442\u0440\u0438\u0445\u043E\u0432\u2026",
  "words": "\u0421\u043B\u043E\u0432\u0430: {words}",
  "button.strokeOrder": "\u041F\u043E\u0440\u044F\u0434\u043E\u043A \u0448\u0442\u0440\u0438\u0445\u043E\u0432",
  "button.skip": "\u041F\u0440\u043E\u043F\u0443\u0441\u0442\u0438\u0442\u044C",
  "button.retry": "\u041F\u043E\u0432\u0442\u043E\u0440\u0438\u0442\u044C",
  "button.again": "\u0415\u0449\u0451 \u0440\u0430\u0437",
  "button.next": "\u0414\u0430\u043B\u044C\u0448\u0435",
  "feedback.hintStroke": "\u041F\u043E\u0434\u0441\u043A\u0430\u0437\u043A\u0430: \u0432\u044B\u0434\u0435\u043B\u0435\u043D \u0441\u043B\u0435\u0434\u0443\u044E\u0449\u0438\u0439 \u0448\u0442\u0440\u0438\u0445.",
  "feedback.wrongStroke": "\u041D\u0435 \u0442\u043E\u0442 \u0448\u0442\u0440\u0438\u0445 \u2014 \u043F\u043E\u043F\u0440\u043E\u0431\u0443\u0439\u0442\u0435 \u0435\u0449\u0451 \u0440\u0430\u0437.",
  "feedback.correctLeft": "\u0412\u0435\u0440\u043D\u043E! \u041E\u0441\u0442\u0430\u043B\u043E\u0441\u044C \u0448\u0442\u0440\u0438\u0445\u043E\u0432: {left}.",
  "feedback.correct": "\u0412\u0435\u0440\u043D\u043E!",
  "feedback.quizErrorScratch": "\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0437\u0430\u043F\u0443\u0441\u0442\u0438\u0442\u044C \u043F\u0440\u043E\u0432\u0435\u0440\u043A\u0443 \u0448\u0442\u0440\u0438\u0445\u043E\u0432. \u041F\u043E\u043F\u0440\u043E\u0431\u0443\u0439\u0442\u0435 \u0435\u0449\u0451 \u0440\u0430\u0437.",
  "feedback.quizErrorGuided": "\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0437\u0430\u043F\u0443\u0441\u0442\u0438\u0442\u044C \u043F\u0440\u043E\u0432\u0435\u0440\u043A\u0443 \u0448\u0442\u0440\u0438\u0445\u043E\u0432. \u041D\u0430\u0436\u043C\u0438\u0442\u0435 \xAB\u041F\u043E\u0440\u044F\u0434\u043E\u043A \u0448\u0442\u0440\u0438\u0445\u043E\u0432\xBB, \u0447\u0442\u043E\u0431\u044B \u043F\u043E\u043F\u0440\u043E\u0431\u043E\u0432\u0430\u0442\u044C \u0441\u043D\u043E\u0432\u0430.",
  "feedback.showingOrder": "\u041F\u043E\u043A\u0430\u0437\u044B\u0432\u0430\u044E \u043F\u043E\u0440\u044F\u0434\u043E\u043A \u0448\u0442\u0440\u0438\u0445\u043E\u0432\u2026",
  "feedback.writeFromMemory": "\u0422\u0435\u043F\u0435\u0440\u044C \u043D\u0430\u043F\u0438\u0448\u0438\u0442\u0435 \u0438\u0435\u0440\u043E\u0433\u043B\u0438\u0444 \u043F\u043E \u043F\u0430\u043C\u044F\u0442\u0438.",
  "feedback.showOrderError": "\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u043F\u043E\u043A\u0430\u0437\u0430\u0442\u044C \u043F\u043E\u0440\u044F\u0434\u043E\u043A \u0448\u0442\u0440\u0438\u0445\u043E\u0432. \u041F\u043E\u043F\u0440\u043E\u0431\u0443\u0439\u0442\u0435 \u0435\u0449\u0451 \u0440\u0430\u0437.",
  "feedback.doneNoMistakes": "\u041D\u0430\u043F\u0438\u0441\u0430\u043D\u043E \u0432\u0435\u0440\u043D\u043E! \u0411\u0435\u0437 \u043E\u0448\u0438\u0431\u043E\u043A.",
  "feedback.doneMistakes": "\u041D\u0430\u043F\u0438\u0441\u0430\u043D\u043E \u0432\u0435\u0440\u043D\u043E! \u041E\u0448\u0438\u0431\u043E\u043A: {count}.",
  "feedback.showingCharacter": "\u041F\u043E\u043A\u0430\u0437\u044B\u0432\u0430\u044E, \u043A\u0430\u043A \u043F\u0438\u0448\u0435\u0442\u0441\u044F \u0438\u0435\u0440\u043E\u0433\u043B\u0438\u0444\u2026",
  "error.title": "\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0437\u0430\u0433\u0440\u0443\u0437\u0438\u0442\u044C \u0448\u0442\u0440\u0438\u0445\u0438 \u0434\u043B\u044F \xAB{char}\xBB",
  "error.text": "\u041F\u0440\u043E\u0432\u0435\u0440\u044C\u0442\u0435 \u043F\u043E\u0434\u043A\u043B\u044E\u0447\u0435\u043D\u0438\u0435 \u043A \u0438\u043D\u0442\u0435\u0440\u043D\u0435\u0442\u0443 \u0438 \u043F\u043E\u043F\u0440\u043E\u0431\u0443\u0439\u0442\u0435 \u0435\u0449\u0451 \u0440\u0430\u0437. \u041B\u0438\u0431\u043E \u043F\u0435\u0440\u0435\u0441\u043E\u0431\u0435\u0440\u0438\u0442\u0435 \u043F\u043B\u0430\u0433\u0438\u043D, \u0447\u0442\u043E\u0431\u044B \u0432\u0441\u0442\u0440\u043E\u0438\u0442\u044C \u0434\u0430\u043D\u043D\u044B\u0435 \u0448\u0442\u0440\u0438\u0445\u043E\u0432 \u0432 \u043E\u0444\u043B\u0430\u0439\u043D-\u043D\u0430\u0431\u043E\u0440.",
  "error.feedback": "\u0411\u0435\u0437 \u0434\u0430\u043D\u043D\u044B\u0445 \u0448\u0442\u0440\u0438\u0445\u043E\u0432 \u0442\u0440\u0435\u043D\u0438\u0440\u043E\u0432\u043A\u0430 \u044D\u0442\u043E\u0433\u043E \u0438\u0435\u0440\u043E\u0433\u043B\u0438\u0444\u0430 \u043D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u043D\u0430.",
  "done.title": "\u0413\u043E\u0442\u043E\u0432\u043E!",
  "done.written": "\u041D\u0430\u043F\u0438\u0441\u0430\u043D\u043E \u0438\u0435\u0440\u043E\u0433\u043B\u0438\u0444\u043E\u0432: {count}.",
  "done.skipped": "\u041F\u0440\u043E\u043F\u0443\u0449\u0435\u043D\u043E: {count}.",
  "done.mistakes": "\u0412\u0441\u0435\u0433\u043E \u043E\u0448\u0438\u0431\u043E\u043A: {count}.",
  close: "\u0417\u0430\u043A\u0440\u044B\u0442\u044C",
  cancel: "\u041E\u0442\u043C\u0435\u043D\u0430",
  "settings.language": "\u042F\u0437\u044B\u043A \u0438\u043D\u0442\u0435\u0440\u0444\u0435\u0439\u0441\u0430",
  "settings.language.desc": "\u042F\u0437\u044B\u043A \u043E\u043A\u043D\u0430 \u0442\u0440\u0435\u043D\u0438\u0440\u043E\u0432\u043A\u0438, \u043A\u043E\u043C\u0430\u043D\u0434, \u0443\u0432\u0435\u0434\u043E\u043C\u043B\u0435\u043D\u0438\u0439 \u0438 \u043D\u0430\u0441\u0442\u0440\u043E\u0435\u043A. \u0427\u0430\u0441\u0442\u044C \u043F\u043E\u0434\u043F\u0438\u0441\u0435\u0439 \u043E\u0431\u043D\u043E\u0432\u0438\u0442\u0441\u044F \u043F\u043E\u0441\u043B\u0435 \u043F\u0435\u0440\u0435\u0437\u0430\u0433\u0440\u0443\u0437\u043A\u0438 Obsidian.",
  "settings.auto": "\u041A\u0430\u043A \u0432 Obsidian",
  "settings.ru": "\u0420\u0443\u0441\u0441\u043A\u0438\u0439",
  "settings.en": "\u0410\u043D\u0433\u043B\u0438\u0439\u0441\u043A\u0438\u0439",
  "settings.training": "\u0422\u0440\u0435\u043D\u0438\u0440\u043E\u0432\u043A\u0430",
  "settings.source": "\u0417\u0430\u043C\u0435\u0442\u043A\u0430 \u0438\u043B\u0438 \u043F\u0430\u043F\u043A\u0430 \u0441 \u043A\u0430\u0440\u0442\u043E\u0447\u043A\u0430\u043C\u0438",
  "settings.source.desc": "\u041D\u0430\u043F\u0440\u0438\u043C\u0435\u0440, \xAB\u041A\u0438\u0442\u0430\u0439\u0441\u043A\u0438\u0439/\u041A\u0438\u0442\u0430\u0439\u0441\u043A\u0438\u0435 \u043A\u0430\u0440\u0442\u043E\u0447\u043A\u0438\xBB \u0438\u043B\u0438 \u043F\u0440\u043E\u0441\u0442\u043E \xAB\u041A\u0438\u0442\u0430\u0439\u0441\u043A\u0438\u0439\xBB. \u041C\u043E\u0436\u043D\u043E \u0443\u043A\u0430\u0437\u0430\u0442\u044C \u043F\u0430\u043F\u043A\u0443 \u2014 \u0442\u043E\u0433\u0434\u0430 \u043A\u0430\u0440\u0442\u043E\u0447\u043A\u0438 \u0438\u0449\u0443\u0442\u0441\u044F \u0432\u043E \u0432\u0441\u0435\u0445 \u0437\u0430\u043C\u0435\u0442\u043A\u0430\u0445 \u0432\u043D\u0443\u0442\u0440\u0438 \u043D\u0435\u0451. \u041F\u0443\u0441\u0442\u043E \u2014 \u0432\u043E \u0432\u0441\u0451\u043C \u0445\u0440\u0430\u043D\u0438\u043B\u0438\u0449\u0435.",
  "settings.source.placeholder": "\u041A\u0438\u0442\u0430\u0439\u0441\u043A\u0438\u0439/\u041A\u0438\u0442\u0430\u0439\u0441\u043A\u0438\u0435 \u043A\u0430\u0440\u0442\u043E\u0447\u043A\u0438",
  "settings.sessionSize": "\u0418\u0435\u0440\u043E\u0433\u043B\u0438\u0444\u043E\u0432 \u0437\u0430 \u0441\u0435\u0441\u0441\u0438\u044E",
  "settings.sessionSize.desc": "\u0421\u043A\u043E\u043B\u044C\u043A\u043E \u0438\u0435\u0440\u043E\u0433\u043B\u0438\u0444\u043E\u0432 \u043D\u0443\u0436\u043D\u043E \u043D\u0430\u043F\u0438\u0441\u0430\u0442\u044C \u0437\u0430 \u043E\u0434\u0438\u043D \u0437\u0430\u043F\u0443\u0441\u043A. \u041F\u0440\u043E\u043F\u0443\u0449\u0435\u043D\u043D\u044B\u0435 \u043D\u0435 \u0437\u0430\u0441\u0447\u0438\u0442\u044B\u0432\u0430\u044E\u0442\u0441\u044F: \u0432\u043C\u0435\u0441\u0442\u043E \u043D\u0438\u0445 \u043F\u043B\u0430\u0433\u0438\u043D \u0441\u0440\u0430\u0437\u0443 \u0434\u0430\u0451\u0442 \u0434\u0440\u0443\u0433\u0438\u0435, \u043F\u043E\u043A\u0430 \u043D\u0435 \u0431\u0443\u0434\u0435\u0442 \u043D\u0430\u043F\u0438\u0441\u0430\u043D\u043E \u043D\u0443\u0436\u043D\u043E\u0435 \u043A\u043E\u043B\u0438\u0447\u0435\u0441\u0442\u0432\u043E. 0 \u2014 \u0432\u0441\u0435 \u0438\u0435\u0440\u043E\u0433\u043B\u0438\u0444\u044B \u0438\u0441\u0442\u043E\u0447\u043D\u0438\u043A\u0430. \u041F\u043E\u0440\u044F\u0434\u043E\u043A \u0441\u043B\u043E\u0432 \u0438 \u043E\u0434\u0438\u043D\u043E\u0447\u043D\u044B\u0445 \u0438\u0435\u0440\u043E\u0433\u043B\u0438\u0444\u043E\u0432 \u0441\u043B\u0443\u0447\u0430\u0439\u043D\u044B\u0439 (\u0441\u043D\u0430\u0447\u0430\u043B\u0430 \u043D\u043E\u0432\u044B\u0435 \u0438 \u043F\u0440\u043E\u043F\u0443\u0449\u0435\u043D\u043D\u044B\u0435, \u0437\u0430\u0442\u0435\u043C \u043F\u043E\u0432\u0442\u043E\u0440\u0435\u043D\u0438\u0435), \u0430 \u0438\u0435\u0440\u043E\u0433\u043B\u0438\u0444\u044B \u043E\u0434\u043D\u043E\u0433\u043E \u0441\u043B\u043E\u0432\u0430 \u0438\u0434\u0443\u0442 \u043F\u043E\u0434\u0440\u044F\u0434 \u0441\u043B\u0435\u0432\u0430 \u043D\u0430\u043F\u0440\u0430\u0432\u043E.",
  "settings.mode": "\u0420\u0435\u0436\u0438\u043C \u0442\u0440\u0435\u043D\u0438\u0440\u043E\u0432\u043A\u0438",
  "settings.mode.desc": "\xAB\u041F\u043E \u043A\u043E\u043D\u0442\u0443\u0440\u0443\xBB \u2014 \u043E\u0431\u044B\u0447\u043D\u044B\u0439 \u0440\u0435\u0436\u0438\u043C: \u0432\u0438\u0434\u0435\u043D \u0431\u043B\u0435\u0434\u043D\u044B\u0439 \u043A\u043E\u043D\u0442\u0443\u0440, \u0434\u043E\u0441\u0442\u0443\u043F\u043D\u044B \u043F\u043E\u0440\u044F\u0434\u043E\u043A \u0448\u0442\u0440\u0438\u0445\u043E\u0432 \u0438 \u043F\u043E\u0434\u0441\u043A\u0430\u0437\u043A\u0430 \u043F\u043E\u0441\u043B\u0435 \u043E\u0448\u0438\u0431\u043E\u043A. \xAB\u0421 \u043D\u0443\u043B\u044F\xBB \u2014 \u0441\u043B\u043E\u0436\u043D\u044B\u0439 \u0440\u0435\u0436\u0438\u043C: \u0442\u043E\u043B\u044C\u043A\u043E \u043A\u043B\u0435\u0442\u043E\u0447\u043A\u0430 \u0438 \u043F\u0438\u043D\u044C\u0438\u043D\u044C/\u043F\u0435\u0440\u0435\u0432\u043E\u0434, \u0438\u0435\u0440\u043E\u0433\u043B\u0438\u0444 \u043D\u0443\u0436\u043D\u043E \u043D\u0430\u043F\u0438\u0441\u0430\u0442\u044C \u043F\u043E \u043F\u0430\u043C\u044F\u0442\u0438, \u0431\u0435\u0437 \u043A\u043E\u043D\u0442\u0443\u0440\u0430 \u0438 \u043F\u043E\u0440\u044F\u0434\u043A\u0430 \u0448\u0442\u0440\u0438\u0445\u043E\u0432; \u043F\u043E\u0441\u043B\u0435 \u0437\u0430\u0434\u0430\u043D\u043D\u043E\u0433\u043E \u0447\u0438\u0441\u043B\u0430 \u043D\u0435\u0443\u0434\u0430\u0447\u043D\u044B\u0445 \u043F\u043E\u043F\u044B\u0442\u043E\u043A \u043D\u0443\u0436\u043D\u044B\u0439 \u0448\u0442\u0440\u0438\u0445 \u043F\u043E\u0434\u0441\u0432\u0435\u0447\u0438\u0432\u0430\u0435\u0442\u0441\u044F.",
  "settings.mode.guided": "\u041F\u043E \u043A\u043E\u043D\u0442\u0443\u0440\u0443",
  "settings.mode.scratch": "\u0421 \u043D\u0443\u043B\u044F (\u0441\u043B\u043E\u0436\u043D\u044B\u0439)",
  "settings.scratchPrompt": "\u0427\u0442\u043E \u043F\u043E\u043A\u0430\u0437\u044B\u0432\u0430\u0442\u044C \u0432 \u0441\u043B\u043E\u0436\u043D\u043E\u043C \u0440\u0435\u0436\u0438\u043C\u0435",
  "settings.scratchPrompt.desc": "\u0427\u0442\u043E \u0432\u0438\u0434\u043D\u043E \u043D\u0430\u0434 \u043A\u043B\u0435\u0442\u043E\u0447\u043A\u043E\u0439 \u0434\u043E \u043D\u0430\u043F\u0438\u0441\u0430\u043D\u0438\u044F: \u043F\u0438\u043D\u044C\u0438\u043D\u044C \u0438 \u043F\u0435\u0440\u0435\u0432\u043E\u0434 \u043D\u0430 \u0440\u0443\u0441\u0441\u043A\u0438\u0439 \u0438\u043B\u0438 \u0442\u043E\u043B\u044C\u043A\u043E \u043F\u0438\u043D\u044C\u0438\u043D\u044C. \u0421\u043B\u043E\u0432\u043E, \u043F\u0440\u0438\u043C\u0435\u0440 \u0438 \u043E\u0441\u0442\u0430\u043B\u044C\u043D\u044B\u0435 \u043F\u043E\u0434\u0441\u043A\u0430\u0437\u043A\u0438 \u043F\u043E\u044F\u0432\u044F\u0442\u0441\u044F \u043F\u043E\u0441\u043B\u0435 \u0442\u043E\u0433\u043E, \u043A\u0430\u043A \u0438\u0435\u0440\u043E\u0433\u043B\u0438\u0444 \u043D\u0430\u043F\u0438\u0441\u0430\u043D \u0432\u0435\u0440\u043D\u043E.",
  "settings.scratchPrompt.pinyinTranslation": "\u041F\u0438\u043D\u044C\u0438\u043D\u044C \u0438 \u043F\u0435\u0440\u0435\u0432\u043E\u0434",
  "settings.scratchPrompt.pinyinOnly": "\u0422\u043E\u043B\u044C\u043A\u043E \u043F\u0438\u043D\u044C\u0438\u043D\u044C",
  "settings.outline": "\u041F\u043E\u043A\u0430\u0437\u044B\u0432\u0430\u0442\u044C \u043A\u043E\u043D\u0442\u0443\u0440 \u0438\u0435\u0440\u043E\u0433\u043B\u0438\u0444\u0430",
  "settings.outline.desc": "\u0411\u043B\u0435\u0434\u043D\u044B\u0439 \u0441\u0438\u043B\u0443\u044D\u0442 \u043F\u043E\u043C\u043E\u0433\u0430\u0435\u0442 \u0432\u0441\u043F\u043E\u043C\u043D\u0438\u0442\u044C \u0444\u043E\u0440\u043C\u0443. \u0412\u044B\u043A\u043B\u044E\u0447\u0438\u0442\u0435, \u0447\u0442\u043E\u0431\u044B \u043F\u0438\u0441\u0430\u0442\u044C \u043F\u043E\u043B\u043D\u043E\u0441\u0442\u044C\u044E \u043F\u043E \u043F\u0430\u043C\u044F\u0442\u0438.",
  "settings.hint": "\u041F\u043E\u0434\u0441\u043A\u0430\u0437\u043A\u0430 \u043F\u043E\u0441\u043B\u0435 N \u043E\u0448\u0438\u0431\u043E\u043A",
  "settings.hint.descScratch": "\u0427\u0435\u0440\u0435\u0437 \u0441\u043A\u043E\u043B\u044C\u043A\u043E \u043D\u0435\u0432\u0435\u0440\u043D\u044B\u0445 \u043F\u043E\u043F\u044B\u0442\u043E\u043A \u043D\u0430\u043F\u0438\u0441\u0430\u0442\u044C \u043E\u0434\u0438\u043D \u0438 \u0442\u043E\u0442 \u0436\u0435 \u0448\u0442\u0440\u0438\u0445 \u043F\u043E\u0434\u0441\u0432\u0435\u0442\u0438\u0442\u044C \u0435\u0433\u043E (N). 0 \u2014 \u043D\u0435 \u043F\u043E\u0434\u0441\u043A\u0430\u0437\u044B\u0432\u0430\u0442\u044C.",
  "settings.hint.descGuided": "\u0427\u0435\u0440\u0435\u0437 \u0441\u043A\u043E\u043B\u044C\u043A\u043E \u043D\u0435\u0432\u0435\u0440\u043D\u044B\u0445 \u043F\u043E\u043F\u044B\u0442\u043E\u043A \u043F\u043E\u0434\u0441\u0432\u0435\u0442\u0438\u0442\u044C \u0441\u043B\u0435\u0434\u0443\u044E\u0449\u0438\u0439 \u0448\u0442\u0440\u0438\u0445 (N). 0 \u2014 \u043D\u0435 \u043F\u043E\u0434\u0441\u043A\u0430\u0437\u044B\u0432\u0430\u0442\u044C.",
  "settings.syntax": "\u0421\u0438\u043D\u0442\u0430\u043A\u0441\u0438\u0441",
  "settings.syntax.1": "\u041A\u0430\u0440\u0442\u043E\u0447\u043A\u0430 \u2014 \u0438\u0435\u0440\u043E\u0433\u043B\u0438\u0444 \u0438\u043B\u0438 \u0441\u043B\u043E\u0432\u043E \u0441\u043B\u0435\u0432\u0430, \u043F\u0438\u043D\u044C\u0438\u043D\u044C, \u043F\u0435\u0440\u0435\u0432\u043E\u0434 \u0438 \u043F\u0440\u0438\u043C\u0435\u0440 \u0441\u043F\u0440\u0430\u0432\u0430:",
  "settings.syntax.example1": "\u96F6:::l\xEDng, \u043D\u043E\u043B\u044C:::\u6211\u6709\u96F6\u5757\u94B1\u3002W\u01D2 y\u01D2u l\xEDng ku\xE0i qi\xE1n. \u2014 \u0423 \u043C\u0435\u043D\u044F \u043D\u043E\u043B\u044C \u044E\u0430\u043D\u0435\u0439.\n\u6211\u4EEC:::w\u01D2men, \u043C\u044B:::\u6211\u4EEC\u662F\u4E2D\u56FD\u4EBA\u3002W\u01D2men sh\xEC Zh\u014Dnggu\xF3 r\xE9n. \u2014 \u041C\u044B \u043A\u0438\u0442\u0430\u0439\u0446\u044B.",
  "settings.syntax.2": "\u041F\u0438\u043D\u044C\u0438\u043D\u044C \u0438 \u043F\u0435\u0440\u0435\u0432\u043E\u0434 \u043C\u043E\u0436\u043D\u043E \u0440\u0430\u0437\u0434\u0435\u043B\u0438\u0442\u044C \u0437\u0430\u043F\u044F\u0442\u043E\u0439, \u0441\u043A\u043E\u0431\u043A\u0430\u043C\u0438, \u0442\u0438\u0440\u0435 \u0438\u043B\u0438 \u043E\u0442\u0434\u0435\u043B\u044C\u043D\u044B\u043C \u043F\u043E\u043B\u0435\u043C:",
  "settings.syntax.example2": "\u6211:::w\u01D2, \u044F\n\u6211:::w\u01D2 (\u044F)\n\u6211:::w\u01D2 \u2014 \u044F\n\u6211::w\u01D2::\u044F",
  "settings.syntax.3": "\u041F\u043B\u0430\u0433\u0438\u043D \u0442\u0440\u0435\u043D\u0438\u0440\u0443\u0435\u0442 \u043A\u0430\u0436\u0434\u044B\u0439 \u0438\u0435\u0440\u043E\u0433\u043B\u0438\u0444 \u0438\u0437 \u043B\u0435\u0432\u043E\u0439 \u0447\u0430\u0441\u0442\u0438: \u0438\u0437 \xAB\u6211\u4EEC\xBB \u0432 \u0442\u0440\u0435\u043D\u0438\u0440\u043E\u0432\u043A\u0443 \u043F\u043E\u043F\u0430\u0434\u0443\u0442 \u6211 \u0438 \u4EEC.",
  "settings.progress": "\u041F\u0440\u043E\u0433\u0440\u0435\u0441\u0441",
  "settings.summaryLoading": "\u0421\u0447\u0438\u0442\u0430\u044E \u0438\u0435\u0440\u043E\u0433\u043B\u0438\u0444\u044B\u2026",
  "settings.summaryNotFound": "\u0418\u0441\u0442\u043E\u0447\u043D\u0438\u043A \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D \u2014 \u043F\u0440\u043E\u0432\u0435\u0440\u044C\u0442\u0435 \u043F\u0443\u0442\u044C \u043A \u0437\u0430\u043C\u0435\u0442\u043A\u0435 \u0438\u043B\u0438 \u043F\u0430\u043F\u043A\u0435 \u0441 \u043A\u0430\u0440\u0442\u043E\u0447\u043A\u0430\u043C\u0438.",
  "settings.summaryEmpty": "\u0412 \u0438\u0441\u0442\u043E\u0447\u043D\u0438\u043A\u0435 \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D\u043E \u043A\u0438\u0442\u0430\u0439\u0441\u043A\u0438\u0445 \u043A\u0430\u0440\u0442\u043E\u0447\u0435\u043A.",
  "settings.summary": "\u0418\u0435\u0440\u043E\u0433\u043B\u0438\u0444\u043E\u0432 \u0432 \u0438\u0441\u0442\u043E\u0447\u043D\u0438\u043A\u0435: {total}. \u0418\u0437\u0443\u0447\u0435\u043D\u043E (\u043D\u0430\u043F\u0438\u0441\u0430\u043D\u043E \u0445\u043E\u0442\u044F \u0431\u044B \u0440\u0430\u0437): {learned}.",
  "settings.reset": "\u0421\u0431\u0440\u043E\u0441\u0438\u0442\u044C \u043F\u0440\u043E\u0433\u0440\u0435\u0441\u0441",
  "settings.reset.desc": "\u0423\u0434\u0430\u043B\u0438\u0442\u044C \u0441\u0442\u0430\u0442\u0438\u0441\u0442\u0438\u043A\u0443 \u043D\u0430\u043F\u0438\u0441\u0430\u043D\u0438\u044F \u0438 \u043F\u043E\u0440\u044F\u0434\u043E\u043A \u043F\u043E\u0432\u0442\u043E\u0440\u0435\u043D\u0438\u044F. \u0421\u0430\u043C\u0438 \u043A\u0430\u0440\u0442\u043E\u0447\u043A\u0438 \u0432 \u0437\u0430\u043C\u0435\u0442\u043A\u0430\u0445 \u043E\u0441\u0442\u0430\u043D\u0443\u0442\u0441\u044F.",
  "settings.reset.button": "\u0421\u0431\u0440\u043E\u0441\u0438\u0442\u044C",
  "settings.resetConfirm.title": "\u0421\u0431\u0440\u043E\u0441\u0438\u0442\u044C \u043F\u0440\u043E\u0433\u0440\u0435\u0441\u0441?",
  "settings.resetConfirm.message": "\u0412\u0441\u044F \u0441\u0442\u0430\u0442\u0438\u0441\u0442\u0438\u043A\u0430 \u0442\u0440\u0435\u043D\u0438\u0440\u043E\u0432\u043E\u043A \u0431\u0443\u0434\u0435\u0442 \u0443\u0434\u0430\u043B\u0435\u043D\u0430. \u041A\u0430\u0440\u0442\u043E\u0447\u043A\u0438 \u0432 \u0437\u0430\u043C\u0435\u0442\u043A\u0430\u0445 \u043D\u0435 \u0438\u0437\u043C\u0435\u043D\u044F\u0442\u0441\u044F.",
  "settings.resetConfirm.confirm": "\u0421\u0431\u0440\u043E\u0441\u0438\u0442\u044C"
};
var current = "en";
var dictionary = en;
function detectLanguage(preference) {
  if (preference === "ru" || preference === "en") return preference;
  return obsidianLanguage() === "ru" ? "ru" : "en";
}
function obsidianLanguage() {
  var _a;
  try {
    const stored = window.localStorage.getItem("language");
    if (stored) return stored.toLowerCase().slice(0, 2);
  } catch (e) {
  }
  const moment = window.moment;
  const locale = (_a = moment == null ? void 0 : moment.locale) == null ? void 0 : _a.call(moment);
  return typeof locale === "string" ? locale.toLowerCase().slice(0, 2) : "en";
}
function setLanguage(preference) {
  current = detectLanguage(preference);
  dictionary = current === "ru" ? ru : en;
}
function t(key, vars) {
  var _a;
  const template = (_a = dictionary[key]) != null ? _a : en[key];
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (match, name) => {
    const value = vars[name];
    return value === void 0 ? match : String(value);
  });
}

// src/practice.ts
function isScratchMode(settings) {
  return settings.practiceMode === "scratch";
}
function getPromptVisibility(settings, primary, wordCount, revealed) {
  const hidden = isScratchMode(settings) && !revealed;
  return {
    pattern: !hidden,
    pinyin: Boolean(primary.pinyin),
    translation: Boolean(primary.translation) && (!hidden || settings.scratchPrompt !== "pinyin-only"),
    example: Boolean(primary.example) && !hidden,
    words: revealed && wordCount > 1
  };
}
function getInitialFeedback(settings) {
  return isScratchMode(settings) ? t("practice.scratchInitial") : t("practice.guidedInitial");
}

// src/ui.ts
var BLANK = "\uFF3F";
var SVG_NS = "http://www.w3.org/2000/svg";
var SKIP_ANIMATION_SPEED = 4;
var SKIP_ANIMATION_DELAY = 50;
var SKIP_ANIMATION_FADE = 100;
function blankChar(text, char) {
  return text.split(char).join(BLANK);
}
function getPrimaryWord(entry) {
  var _a;
  return (_a = entry.words[0]) != null ? _a : {
    word: entry.char,
    hanzi: entry.char,
    pinyin: "",
    translation: "",
    example: "",
    sourcePath: "",
    line: 0
  };
}
function renderHighlighted(el, text, char) {
  el.empty();
  if (!text) return;
  const parts = text.split(char);
  parts.forEach((part, index) => {
    if (part) el.appendText(part);
    if (index < parts.length - 1) {
      el.createSpan({ cls: "obsidianzi-hit", text: char });
    }
  });
}
function renderPinyin(el, pinyin, word, char) {
  el.empty();
  if (!pinyin) return;
  const parts = splitPinyinForChar(pinyin, word, char);
  if (!parts.some((part) => part.hit)) {
    el.appendText(pinyin);
    return;
  }
  for (const part of parts) {
    if (part.hit) {
      el.createSpan({ cls: "obsidianzi-pinyin-hit", text: part.text });
    } else {
      el.appendText(part.text);
    }
  }
}
function createPracticeGrid(size, padding) {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("class", "obsidianzi-grid");
  svg.setAttribute("viewBox", `0 0 ${size} ${size}`);
  svg.setAttribute("width", String(size));
  svg.setAttribute("height", String(size));
  svg.setAttribute("aria-hidden", "true");
  const left = padding;
  const top = padding;
  const side = size - padding * 2;
  const right = left + side;
  const bottom = top + side;
  const midX = left + side / 2;
  const midY = top + side / 2;
  const rect = document.createElementNS(SVG_NS, "rect");
  rect.setAttribute("class", "obsidianzi-grid-border");
  rect.setAttribute("x", String(left));
  rect.setAttribute("y", String(top));
  rect.setAttribute("width", String(side));
  rect.setAttribute("height", String(side));
  svg.appendChild(rect);
  const addLine = (x1, y1, x2, y2, cls) => {
    const line = document.createElementNS(SVG_NS, "line");
    line.setAttribute("class", cls);
    line.setAttribute("x1", String(x1));
    line.setAttribute("y1", String(y1));
    line.setAttribute("x2", String(x2));
    line.setAttribute("y2", String(y2));
    svg.appendChild(line);
  };
  addLine(midX, top, midX, bottom, "obsidianzi-grid-line");
  addLine(left, midY, right, midY, "obsidianzi-grid-line");
  addLine(left, top, right, bottom, "obsidianzi-grid-diag");
  addLine(right, top, left, bottom, "obsidianzi-grid-diag");
  return svg;
}
var HEX_COLOR = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;
function clampChannel(value) {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(255, Math.round(value)));
}
function normalizeCssColor(computed) {
  const value = computed.trim();
  if (!value) return null;
  if (HEX_COLOR.test(value)) return value;
  const match = value.match(/^rgba?\(([^)]*)\)$/i);
  if (match) {
    const parts = match[1].split(/[\s,/]+/).filter(Boolean);
    if (parts.length >= 3) {
      const channel = (part) => part.endsWith("%") ? parseFloat(part) / 100 * 255 : parseFloat(part);
      const r = clampChannel(channel(parts[0]));
      const g = clampChannel(channel(parts[1]));
      const b = clampChannel(channel(parts[2]));
      const rawAlpha = parts.length >= 4 ? parseFloat(parts[3]) : 1;
      const alpha = parts.length >= 4 && parts[3].endsWith("%") ? rawAlpha / 100 : rawAlpha;
      if (Number.isFinite(alpha) && alpha < 1) {
        const clamped = Math.max(0, Math.min(1, Number(alpha.toFixed(3))));
        return `rgba(${r}, ${g}, ${b}, ${clamped})`;
      }
      return `rgb(${r}, ${g}, ${b})`;
    }
  }
  try {
    const canvas = document.createElement("canvas");
    canvas.width = 1;
    canvas.height = 1;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return null;
    ctx.fillStyle = value;
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillRect(0, 0, 1, 1);
    const data = ctx.getImageData(0, 0, 1, 1).data;
    if (data[3] === 0) return null;
    if (data[3] < 255) {
      return `rgba(${data[0]}, ${data[1]}, ${data[2]}, ${Number((data[3] / 255).toFixed(3))})`;
    }
    return `rgb(${data[0]}, ${data[1]}, ${data[2]})`;
  } catch (e) {
    return null;
  }
}
function resolveColor(variable, fallback) {
  var _a;
  let value = "";
  try {
    value = getComputedStyle(document.body).getPropertyValue(variable).trim();
  } catch (e) {
    return fallback;
  }
  if (!value) return fallback;
  if (HEX_COLOR.test(value)) return value;
  try {
    const probe = document.createElement("span");
    probe.style.cssText = "position:absolute;left:-9999px;top:-9999px;visibility:hidden;pointer-events:none;";
    probe.style.color = value;
    if (!probe.style.color) return fallback;
    document.body.appendChild(probe);
    const computed = getComputedStyle(probe).color;
    probe.remove();
    return (_a = normalizeCssColor(computed)) != null ? _a : fallback;
  } catch (e) {
    return fallback;
  }
}
var PracticeModal = class extends import_obsidian2.Modal {
  constructor(app, plugin, queue) {
    super(app);
    this.current = null;
    this.ctx = null;
    this.writer = null;
    this.completed = false;
    this.busy = false;
    this.closed = false;
    this.done = 0;
    this.skipped = 0;
    this.mistakes = 0;
    this.renderId = 0;
    this.plugin = plugin;
    this.queue = [...queue];
    this.total = plugin.getSessionGoal(queue.length);
  }
  onOpen() {
    this.modalEl.addClass("obsidianzi-modal");
    this.contentEl.addClass("obsidianzi-content");
    this.scope.register([], "Enter", (event) => {
      if (!this.completed || !this.current) return true;
      event.preventDefault();
      this.goNext();
      return false;
    });
    void this.renderNext();
  }
  onClose() {
    this.closed = true;
    this.renderId += 1;
    this.writer = null;
    this.ctx = null;
    this.contentEl.empty();
  }
  renderNext() {
    if (this.closed) return;
    if (this.done >= this.total) {
      this.renderFinished();
      return;
    }
    const next = this.queue.shift();
    if (!next) {
      this.renderFinished();
      return;
    }
    void this.renderCurrent(next);
  }
  goNext() {
    if (!this.completed) return;
    this.renderNext();
  }
  getWriterSize() {
    const byScreen = Math.floor(Math.min(window.innerWidth * 0.64, window.innerHeight * 0.42));
    return Math.max(180, Math.min(300, byScreen));
  }
  async renderCurrent(entry) {
    const renderId = ++this.renderId;
    this.current = entry;
    this.completed = false;
    this.busy = false;
    this.writer = null;
    this.contentEl.empty();
    const remaining = Math.max(0, this.total - this.done);
    const primary = getPrimaryWord(entry);
    const fromScratch = isScratchMode(this.plugin.settings);
    const root = this.contentEl.createDiv({ cls: "obsidianzi-practice" });
    const header = root.createDiv({ cls: "obsidianzi-header" });
    const meta = header.createDiv({ cls: "obsidianzi-header-meta" });
    const remainingEl = meta.createSpan({ cls: "obsidianzi-remaining", text: t("remaining", { count: remaining }) });
    const counterEl = meta.createSpan({ cls: "obsidianzi-counter", text: t("written", { count: this.done }) });
    if (primary.sourcePath) {
      const sourceButton = header.createEl("button", {
        cls: "obsidianzi-source",
        attr: {
          title: primary.sourcePath,
          "aria-label": t("aria.openNote", { path: primary.sourcePath })
        }
      });
      (0, import_obsidian2.setIcon)(sourceButton, "file-text");
      sourceButton.addEventListener("click", () => {
        void this.app.workspace.openLinkText(primary.sourcePath, "", "tab");
      });
    }
    const progress = root.createDiv({ cls: "obsidianzi-progress" });
    const fill = progress.createDiv({ cls: "obsidianzi-progress-fill" });
    fill.style.width = `${Math.min(100, Math.round(this.done / Math.max(1, this.total) * 100))}%`;
    const progressFillEl = fill;
    const card = root.createDiv({ cls: "obsidianzi-card" });
    const prompt = card.createDiv({ cls: "obsidianzi-prompt" });
    prompt.createDiv({
      cls: "obsidianzi-front-label",
      text: t(fromScratch ? "prompt.scratch" : "prompt.guided")
    });
    const patternEl = prompt.createDiv({ cls: "obsidianzi-word-pattern" });
    const pinyinEl = prompt.createDiv({ cls: "obsidianzi-pinyin" });
    const translationEl = prompt.createDiv({ cls: "obsidianzi-translation" });
    const exampleEl = prompt.createDiv({ cls: "obsidianzi-example" });
    const wordsEl = prompt.createDiv({ cls: "obsidianzi-words" });
    wordsEl.style.display = "none";
    const writerWrapEl = card.createDiv({ cls: "obsidianzi-writer-wrap" });
    const boardEl = writerWrapEl.createDiv({ cls: "obsidianzi-board" });
    const targetEl = boardEl.createDiv({ cls: "obsidianzi-writer" });
    const loadingEl = writerWrapEl.createDiv({ cls: "obsidianzi-loading", text: t("loading.strokes") });
    const feedbackEl = card.createDiv({
      cls: "obsidianzi-feedback",
      text: getInitialFeedback(this.plugin.settings)
    });
    const actionsEl = card.createDiv({ cls: "obsidianzi-actions" });
    const ctx = {
      entry,
      renderId,
      refs: {
        remainingEl,
        counterEl,
        progressFillEl,
        patternEl,
        pinyinEl,
        translationEl,
        exampleEl,
        wordsEl,
        feedbackEl,
        actionsEl,
        writerWrapEl
      }
    };
    this.ctx = ctx;
    this.applyPromptState(ctx, false);
    const upcoming = this.queue[0];
    if (upcoming) {
      void this.plugin.charData.get(upcoming.char).catch(() => void 0);
    }
    let data;
    try {
      data = await this.plugin.charData.get(entry.char);
    } catch (error) {
      if (this.closed || renderId !== this.renderId) return;
      console.warn("Obsidianzi: \u043D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0437\u0430\u0433\u0440\u0443\u0437\u0438\u0442\u044C \u0448\u0442\u0440\u0438\u0445\u0438", error);
      loadingEl.remove();
      boardEl.remove();
      this.renderLoadError(ctx);
      return;
    }
    if (this.closed || renderId !== this.renderId) return;
    loadingEl.remove();
    const size = this.getWriterSize();
    const padding = Math.round(size * 0.08);
    const strokeColor = resolveColor("--text-normal", "#e0e0e0");
    const outlineColor = resolveColor("--text-faint", "#8a8a8a");
    const highlightColor = resolveColor("--interactive-accent", "#7f6df2");
    const hintAfterMisses = this.getHintAfterMisses();
    boardEl.style.width = `${size}px`;
    boardEl.style.height = `${size}px`;
    if (fromScratch) {
      boardEl.addClass("is-scratch");
      boardEl.prepend(createPracticeGrid(size, padding));
    }
    let writer;
    try {
      writer = index_esm_default.create(targetEl, entry.char, {
        width: size,
        height: size,
        padding,
        showCharacter: false,
        showOutline: !fromScratch && this.plugin.settings.showOutline,
        strokeColor,
        outlineColor,
        highlightColor,
        drawingColor: strokeColor,
        drawingWidth: 5,
        drawingFadeDuration: 320,
        strokeAnimationSpeed: 1.2,
        delayBetweenStrokes: 280,
        showHintAfterMisses: hintAfterMisses > 0 ? hintAfterMisses : false,
        highlightOnComplete: true,
        charDataLoader: (_char, onLoad) => {
          onLoad(data);
        }
      });
    } catch (error) {
      if (this.closed || renderId !== this.renderId) return;
      console.warn("Obsidianzi: \u043D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0441\u043E\u0437\u0434\u0430\u0442\u044C \u043F\u043E\u043B\u0435 \u043F\u0438\u0441\u044C\u043C\u0430", error);
      loadingEl.remove();
      boardEl.remove();
      this.renderLoadError(ctx);
      return;
    }
    this.writer = writer;
    this.renderActionButtons(ctx);
    this.startQuiz(ctx);
  }
  applyPromptState(ctx, revealed) {
    const { entry, refs } = ctx;
    const primary = getPrimaryWord(entry);
    const visibility = getPromptVisibility(
      this.plugin.settings,
      primary,
      entry.words.length,
      revealed
    );
    const { patternEl, pinyinEl, translationEl, exampleEl, wordsEl } = refs;
    if (visibility.pattern) {
      patternEl.style.display = "";
      if (revealed) {
        renderHighlighted(patternEl, primary.word, entry.char);
      } else {
        patternEl.setText(blankChar(primary.word, entry.char));
      }
    } else {
      patternEl.empty();
      patternEl.style.display = "none";
    }
    renderPinyin(pinyinEl, primary.pinyin, primary.word, entry.char);
    pinyinEl.style.display = visibility.pinyin ? "" : "none";
    translationEl.setText(primary.translation);
    translationEl.style.display = visibility.translation ? "" : "none";
    if (visibility.example) {
      exampleEl.style.display = "";
      if (revealed) {
        renderHighlighted(exampleEl, primary.example, entry.char);
      } else {
        exampleEl.setText(blankChar(primary.example, entry.char));
      }
    } else {
      exampleEl.empty();
      exampleEl.style.display = "none";
    }
    if (visibility.words) {
      wordsEl.setText(t("words", { words: entry.words.map((word) => word.word).join(" \xB7 ") }));
      wordsEl.style.display = "";
    } else {
      wordsEl.empty();
      wordsEl.style.display = "none";
    }
  }
  getHintAfterMisses() {
    return isScratchMode(this.plugin.settings) ? this.plugin.settings.scratchHintAfterMisses : this.plugin.settings.hintAfterMisses;
  }
  updateSessionProgress(refs) {
    refs.remainingEl.setText(t("remaining", { count: Math.max(0, this.total - this.done) }));
    refs.counterEl.setText(t("written", { count: this.done }));
    refs.progressFillEl.style.width = `${Math.min(100, Math.round(this.done / Math.max(1, this.total) * 100))}%`;
  }
  renderActionButtons(ctx) {
    const { actionsEl } = ctx.refs;
    actionsEl.empty();
    if (!isScratchMode(this.plugin.settings)) {
      const orderButton = actionsEl.createEl("button", { text: t("button.strokeOrder") });
      orderButton.addEventListener("click", () => this.showStrokeOrder(ctx));
    }
    const skipButton = actionsEl.createEl("button", { text: t("button.skip") });
    skipButton.addEventListener("click", () => {
      if (ctx.renderId !== this.renderId || this.completed) return;
      this.skipCurrent(ctx);
    });
  }
  startQuiz(ctx) {
    const writer = this.writer;
    if (!writer || ctx.renderId !== this.renderId) return;
    const { feedbackEl } = ctx.refs;
    const fromScratch = isScratchMode(this.plugin.settings);
    const hintAfterMisses = this.getHintAfterMisses();
    const options = {
      showHintAfterMisses: hintAfterMisses > 0 ? hintAfterMisses : false,
      onMistake: (stroke) => {
        if (ctx.renderId !== this.renderId || this.completed) return;
        feedbackEl.removeClass("is-success");
        feedbackEl.addClass("is-error");
        if (hintAfterMisses > 0 && stroke.mistakesOnStroke >= hintAfterMisses) {
          feedbackEl.setText(t("feedback.hintStroke"));
        } else {
          feedbackEl.setText(t("feedback.wrongStroke"));
        }
      },
      onCorrectStroke: (stroke) => {
        if (ctx.renderId !== this.renderId || this.completed) return;
        feedbackEl.removeClass("is-error", "is-success");
        const left = stroke.strokesRemaining;
        feedbackEl.setText(left > 0 ? t("feedback.correctLeft", { left }) : t("feedback.correct"));
      },
      onComplete: (summary) => {
        if (ctx.renderId !== this.renderId) return;
        this.handleComplete(ctx, summary.totalMistakes);
      }
    };
    void writer.quiz(options).catch((error) => {
      console.warn("Obsidianzi: \u043D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0437\u0430\u043F\u0443\u0441\u0442\u0438\u0442\u044C \u043F\u0440\u043E\u0432\u0435\u0440\u043A\u0443 \u0448\u0442\u0440\u0438\u0445\u043E\u0432", error);
      if (ctx.renderId !== this.renderId || this.closed) return;
      feedbackEl.removeClass("is-error", "is-success");
      feedbackEl.setText(
        t(fromScratch ? "feedback.quizErrorScratch" : "feedback.quizErrorGuided")
      );
    });
  }
  showStrokeOrder(ctx) {
    const writer = this.writer;
    if (!writer || ctx.renderId !== this.renderId || this.completed || this.busy || isScratchMode(this.plugin.settings)) {
      return;
    }
    this.busy = true;
    const { feedbackEl, actionsEl } = ctx.refs;
    feedbackEl.removeClass("is-error", "is-success");
    feedbackEl.setText(t("feedback.showingOrder"));
    const buttons = actionsEl.querySelectorAll("button");
    buttons.forEach((button) => {
      button.disabled = true;
    });
    void writer.animateCharacter({
      onComplete: (result) => {
        if (this.closed || ctx.renderId !== this.renderId || this.ctx !== ctx) return;
        this.busy = false;
        buttons.forEach((button) => {
          button.disabled = false;
        });
        if (result.canceled || this.completed) return;
        feedbackEl.setText(t("feedback.writeFromMemory"));
        this.startQuiz(ctx);
      }
    }).catch((error) => {
      console.warn("Obsidianzi: \u043D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u043F\u043E\u043A\u0430\u0437\u0430\u0442\u044C \u043F\u043E\u0440\u044F\u0434\u043E\u043A \u0448\u0442\u0440\u0438\u0445\u043E\u0432", error);
      if (this.closed || ctx.renderId !== this.renderId || this.ctx !== ctx) return;
      this.busy = false;
      buttons.forEach((button) => {
        button.disabled = false;
      });
      feedbackEl.addClass("is-error");
      feedbackEl.setText(t("feedback.showOrderError"));
    });
  }
  handleComplete(ctx, totalMistakes) {
    if (this.completed || ctx.renderId !== this.renderId) return;
    this.completed = true;
    this.busy = false;
    this.done += 1;
    this.mistakes += totalMistakes;
    const { feedbackEl, actionsEl } = ctx.refs;
    void this.plugin.recordCompleted(ctx.entry.char, totalMistakes);
    this.applyPromptState(ctx, true);
    this.updateSessionProgress(ctx.refs);
    feedbackEl.removeClass("is-error");
    feedbackEl.addClass("is-success");
    feedbackEl.setText(
      totalMistakes === 0 ? t("feedback.doneNoMistakes") : t("feedback.doneMistakes", { count: totalMistakes })
    );
    actionsEl.empty();
    const againButton = actionsEl.createEl("button", { text: t("button.again") });
    againButton.addEventListener("click", () => {
      if (ctx.renderId !== this.renderId) return;
      this.restart(ctx);
    });
    const nextButton = actionsEl.createEl("button", { cls: "mod-cta", text: t("button.next") });
    nextButton.addEventListener("click", () => this.goNext());
    nextButton.focus();
  }
  restart(ctx) {
    if (!this.completed || ctx.renderId !== this.renderId) return;
    this.completed = false;
    this.busy = false;
    const { feedbackEl } = ctx.refs;
    this.applyPromptState(ctx, false);
    feedbackEl.removeClass("is-error", "is-success");
    feedbackEl.setText(getInitialFeedback(this.plugin.settings));
    this.renderActionButtons(ctx);
    this.startQuiz(ctx);
  }
  skipCurrent(ctx) {
    if (this.closed || this.completed || this.busy || ctx.renderId !== this.renderId) return;
    const writer = this.writer;
    this.skipped += 1;
    this.queue.push(ctx.entry);
    void this.plugin.recordSkipped(ctx.entry.char);
    if (!writer) {
      this.renderNext();
      return;
    }
    this.busy = true;
    const { feedbackEl, actionsEl } = ctx.refs;
    feedbackEl.removeClass("is-error", "is-success");
    feedbackEl.setText(t("feedback.showingCharacter"));
    actionsEl.querySelectorAll("button").forEach((button) => {
      button.disabled = true;
    });
    const writerOptions = writer._options;
    const previous = writerOptions ? {
      speed: writerOptions.strokeAnimationSpeed,
      delay: writerOptions.delayBetweenStrokes,
      fade: writerOptions.strokeFadeDuration
    } : null;
    if (writerOptions) {
      writerOptions.strokeAnimationSpeed = SKIP_ANIMATION_SPEED;
      writerOptions.delayBetweenStrokes = SKIP_ANIMATION_DELAY;
      writerOptions.strokeFadeDuration = SKIP_ANIMATION_FADE;
    }
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      if (writerOptions && previous) {
        writerOptions.strokeAnimationSpeed = previous.speed;
        writerOptions.delayBetweenStrokes = previous.delay;
        writerOptions.strokeFadeDuration = previous.fade;
      }
      if (this.closed || ctx.renderId !== this.renderId) return;
      this.busy = false;
      this.renderNext();
    };
    void writer.animateCharacter({
      onComplete: () => finish()
    }).catch((error) => {
      console.warn("Obsidianzi: \u043D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u043F\u043E\u043A\u0430\u0437\u0430\u0442\u044C \u043D\u0430\u043F\u0438\u0441\u0430\u043D\u0438\u0435 \u043F\u0440\u0438 \u043F\u0440\u043E\u043F\u0443\u0441\u043A\u0435", error);
      finish();
    });
  }
  renderLoadError(ctx) {
    const { writerWrapEl, feedbackEl, actionsEl } = ctx.refs;
    const box = writerWrapEl.createDiv({ cls: "obsidianzi-error" });
    box.createDiv({
      cls: "obsidianzi-error-title",
      text: t("error.title", { char: ctx.entry.char })
    });
    box.createDiv({
      cls: "obsidianzi-error-text",
      text: t("error.text")
    });
    feedbackEl.setText(t("error.feedback"));
    actionsEl.empty();
    const retryButton = actionsEl.createEl("button", { cls: "mod-cta", text: t("button.retry") });
    retryButton.addEventListener("click", () => {
      if (ctx.renderId !== this.renderId) return;
      void this.renderCurrent(ctx.entry);
    });
    const skipButton = actionsEl.createEl("button", { text: t("button.skip") });
    skipButton.addEventListener("click", () => {
      if (ctx.renderId !== this.renderId) return;
      this.skipCurrent(ctx);
    });
  }
  renderFinished() {
    this.current = null;
    this.ctx = null;
    this.writer = null;
    this.completed = false;
    this.contentEl.empty();
    const root = this.contentEl.createDiv({ cls: "obsidianzi-practice obsidianzi-done" });
    const icon = root.createDiv({ cls: "obsidianzi-done-icon" });
    (0, import_obsidian2.setIcon)(icon, "check-circle");
    root.createDiv({ cls: "obsidianzi-done-title", text: t("done.title") });
    const parts = [t("done.written", { count: this.done })];
    if (this.skipped > 0) parts.push(t("done.skipped", { count: this.skipped }));
    if (this.mistakes > 0) parts.push(t("done.mistakes", { count: this.mistakes }));
    root.createDiv({ cls: "obsidianzi-done-text", text: parts.join(" ") });
    const closeButton = root.createEl("button", { cls: "mod-cta", text: t("close") });
    closeButton.addEventListener("click", () => this.close());
    closeButton.focus();
  }
};
var ConfirmModal = class extends import_obsidian2.Modal {
  constructor(app, heading, message, confirmText, onConfirm) {
    super(app);
    this.heading = heading;
    this.message = message;
    this.confirmText = confirmText;
    this.onConfirm = onConfirm;
    this.modalEl.addClass("obsidianzi-modal", "obsidianzi-confirm-modal");
  }
  onOpen() {
    this.titleEl.setText(this.heading);
    this.contentEl.createEl("p", { text: this.message });
    const actions = this.contentEl.createDiv({ cls: "obsidianzi-confirm-actions" });
    const cancel = actions.createEl("button", { text: t("cancel") });
    cancel.addEventListener("click", () => this.close());
    const confirm = actions.createEl("button", {
      cls: "mod-warning",
      text: this.confirmText
    });
    confirm.addEventListener("click", async () => {
      confirm.disabled = true;
      await this.onConfirm();
      this.close();
    });
  }
};

// src/settings-tab.ts
var ObsidianziSettingTab = class extends import_obsidian3.PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.summaryEl = null;
    this.statsTimer = null;
    this.plugin = plugin;
  }
  display() {
    const { containerEl } = this;
    containerEl.empty();
    containerEl.addClass("obsidianzi-settings");
    this.summaryEl = null;
    new import_obsidian3.Setting(containerEl).setName(t("settings.language")).setDesc(t("settings.language.desc")).addDropdown(
      (dropdown) => dropdown.addOption("auto", t("settings.auto")).addOption("ru", t("settings.ru")).addOption("en", t("settings.en")).setValue(this.plugin.settings.language).onChange(async (value) => {
        this.plugin.settings.language = value;
        await this.plugin.saveSettings();
        this.display();
      })
    );
    new import_obsidian3.Setting(containerEl).setName(t("settings.training")).setHeading();
    new import_obsidian3.Setting(containerEl).setName(t("settings.source")).setDesc(t("settings.source.desc")).addText(
      (text) => text.setPlaceholder(t("settings.source.placeholder")).setValue(this.plugin.settings.source).onChange(async (value) => {
        this.plugin.settings.source = normalizeFolder(value);
        await this.plugin.saveSettings();
        this.scheduleStatsRefresh();
      })
    );
    new import_obsidian3.Setting(containerEl).setName(t("settings.sessionSize")).setDesc(t("settings.sessionSize.desc")).addSlider(
      (slider) => slider.setLimits(0, 100, 1).setValue(this.plugin.settings.sessionSize).setDynamicTooltip().onChange(async (value) => {
        this.plugin.settings.sessionSize = value;
        await this.plugin.saveSettings();
      })
    );
    const scratch = this.plugin.settings.practiceMode === "scratch";
    new import_obsidian3.Setting(containerEl).setName(t("settings.mode")).setDesc(t("settings.mode.desc")).addDropdown(
      (dropdown) => dropdown.addOption("guided", t("settings.mode.guided")).addOption("scratch", t("settings.mode.scratch")).setValue(this.plugin.settings.practiceMode).onChange(async (value) => {
        this.plugin.settings.practiceMode = value === "scratch" ? "scratch" : "guided";
        await this.plugin.saveSettings();
        this.display();
      })
    );
    if (scratch) {
      new import_obsidian3.Setting(containerEl).setName(t("settings.scratchPrompt")).setDesc(t("settings.scratchPrompt.desc")).addDropdown(
        (dropdown) => dropdown.addOption("pinyin-translation", t("settings.scratchPrompt.pinyinTranslation")).addOption("pinyin-only", t("settings.scratchPrompt.pinyinOnly")).setValue(this.plugin.settings.scratchPrompt).onChange(async (value) => {
          this.plugin.settings.scratchPrompt = value === "pinyin-only" ? "pinyin-only" : "pinyin-translation";
          await this.plugin.saveSettings();
        })
      );
    }
    const outlineSetting = new import_obsidian3.Setting(containerEl).setName(t("settings.outline")).setDesc(t("settings.outline.desc")).addToggle(
      (toggle) => toggle.setValue(this.plugin.settings.showOutline).onChange(async (value) => {
        this.plugin.settings.showOutline = value;
        await this.plugin.saveSettings();
      })
    );
    outlineSetting.settingEl.style.display = scratch ? "none" : "";
    new import_obsidian3.Setting(containerEl).setName(t("settings.hint")).setDesc(t(scratch ? "settings.hint.descScratch" : "settings.hint.descGuided")).addSlider(
      (slider) => slider.setLimits(0, 15, 1).setValue(
        scratch ? this.plugin.settings.scratchHintAfterMisses : this.plugin.settings.hintAfterMisses
      ).setDynamicTooltip().onChange(async (value) => {
        if (scratch) {
          this.plugin.settings.scratchHintAfterMisses = value;
        } else {
          this.plugin.settings.hintAfterMisses = value;
        }
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian3.Setting(containerEl).setName(t("settings.syntax")).setHeading();
    const syntax = containerEl.createDiv({ cls: "obsidianzi-syntax" });
    syntax.createEl("p", { text: t("settings.syntax.1") });
    syntax.createEl("pre", { text: t("settings.syntax.example1") });
    syntax.createEl("p", { text: t("settings.syntax.2") });
    syntax.createEl("pre", { text: t("settings.syntax.example2") });
    syntax.createEl("p", { text: t("settings.syntax.3") });
    new import_obsidian3.Setting(containerEl).setName(t("settings.progress")).setHeading();
    this.summaryEl = containerEl.createEl("p", {
      cls: "obsidianzi-settings-summary",
      text: t("settings.summaryLoading")
    });
    this.scheduleStatsRefresh(0);
    new import_obsidian3.Setting(containerEl).setName(t("settings.reset")).setDesc(t("settings.reset.desc")).addButton(
      (button) => button.setButtonText(t("settings.reset.button")).setWarning().onClick(() => {
        new ConfirmModal(
          this.app,
          t("settings.resetConfirm.title"),
          t("settings.resetConfirm.message"),
          t("settings.resetConfirm.confirm"),
          async () => {
            await this.plugin.resetProgress();
            new import_obsidian3.Notice(t("notice.progressReset"));
            this.display();
          }
        ).open();
      })
    );
  }
  hide() {
    if (this.statsTimer !== null) {
      window.clearTimeout(this.statsTimer);
      this.statsTimer = null;
    }
    this.summaryEl = null;
  }
  scheduleStatsRefresh(delay = 350) {
    if (this.statsTimer !== null) window.clearTimeout(this.statsTimer);
    this.statsTimer = window.setTimeout(() => {
      this.statsTimer = null;
      void this.refreshStats();
    }, delay);
  }
  async refreshStats() {
    const target = this.summaryEl;
    if (!target) return;
    const stats = await this.plugin.getSourceStats();
    if (!target.isConnected || target !== this.summaryEl) return;
    if (!stats.found) {
      target.setText(t("settings.summaryNotFound"));
    } else if (stats.total === 0) {
      target.setText(t("settings.summaryEmpty"));
    } else {
      target.setText(
        t("settings.summary", { total: stats.total, learned: stats.learned })
      );
    }
  }
};

// src/main.ts
var ObsidianziPlugin = class extends import_obsidian4.Plugin {
  constructor() {
    super(...arguments);
    this.settings = { ...DEFAULT_SETTINGS };
    this.progress = {};
  }
  async onload() {
    var _a;
    await this.loadPluginData();
    setLanguage(this.settings.language);
    this.charData = new CharDataStore(
      this.app.vault.adapter,
      (_a = this.manifest.dir) != null ? _a : ".obsidian/plugins/obsidianzi"
    );
    this.addRibbonIcon("pencil", t("ribbon"), () => {
      void this.startPractice();
    });
    this.addCommand({
      id: "start-practice",
      name: t("cmd.start"),
      callback: () => void this.startPractice()
    });
    this.addCommand({
      id: "practice-current-note",
      name: t("cmd.currentNote"),
      callback: () => void this.practiceCurrentNote()
    });
    this.addSettingTab(new ObsidianziSettingTab(this.app, this));
  }
  onunload() {
    var _a;
    void ((_a = this.charData) == null ? void 0 : _a.flush());
  }
  async loadPluginData() {
    const raw = await this.loadData();
    this.settings = normalizeSettings(raw == null ? void 0 : raw.settings);
    this.progress = {};
    if ((raw == null ? void 0 : raw.progress) && typeof raw.progress === "object") {
      for (const [char, value] of Object.entries(raw.progress)) {
        if (!value || typeof value !== "object") continue;
        this.progress[char] = {
          completed: Math.max(0, Math.round(Number(value.completed) || 0)),
          skipped: Math.max(0, Math.round(Number(value.skipped) || 0)),
          mistakes: Math.max(0, Math.round(Number(value.mistakes) || 0)),
          lastSeen: typeof value.lastSeen === "number" ? value.lastSeen : null,
          lastCompleted: typeof value.lastCompleted === "number" ? value.lastCompleted : null
        };
      }
    }
  }
  async savePluginData() {
    await this.saveData({
      settings: this.settings,
      progress: this.progress
    });
  }
  async saveSettings() {
    this.settings = normalizeSettings(this.settings);
    setLanguage(this.settings.language);
    await this.savePluginData();
  }
  // ——— прогресс ———
  getProgress(char) {
    var _a;
    return (_a = this.progress[char]) != null ? _a : createProgress();
  }
  async recordCompleted(char, totalMistakes) {
    var _a;
    const now = Date.now();
    const state = (_a = this.progress[char]) != null ? _a : this.progress[char] = createProgress();
    state.completed += 1;
    state.mistakes += Math.max(0, Math.round(totalMistakes));
    state.lastSeen = now;
    state.lastCompleted = now;
    await this.savePluginData();
  }
  async recordSkipped(char) {
    var _a;
    const state = (_a = this.progress[char]) != null ? _a : this.progress[char] = createProgress();
    state.skipped += 1;
    state.lastSeen = Date.now();
    await this.savePluginData();
  }
  async resetProgress() {
    this.progress = {};
    await this.savePluginData();
  }
  // ——— источник карточек ———
  getSourceFiles(source) {
    return this.app.vault.getMarkdownFiles().filter((file) => isInFolder(file.path, source)).sort((left, right) => left.path.localeCompare(right.path));
  }
  async loadSource(source) {
    const files = this.getSourceFiles(source);
    const parsed = [];
    for (const file of files) {
      const content = await this.app.vault.cachedRead(file);
      parsed.push(parseChineseNote(content, file.path));
    }
    return mergeCharEntries(...parsed);
  }
  async getSourceStats() {
    try {
      const files = this.getSourceFiles(this.settings.source);
      if (files.length === 0) return { found: false, total: 0, learned: 0 };
      const chars = await this.loadSource(this.settings.source);
      const learned = chars.filter(
        (entry) => {
          var _a, _b;
          return ((_b = (_a = this.progress[entry.char]) == null ? void 0 : _a.completed) != null ? _b : 0) > 0;
        }
      ).length;
      return { found: true, total: chars.length, learned };
    } catch (error) {
      console.error("Obsidianzi: \u043D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u043F\u043E\u0441\u0447\u0438\u0442\u0430\u0442\u044C \u0438\u0435\u0440\u043E\u0433\u043B\u0438\u0444\u044B", error);
      return { found: false, total: 0, learned: 0 };
    }
  }
  // ——— очередь тренировки ———
  /**
   * Возвращает весь пул иероглифов для сессии в случайном порядке
   * (перемешивание Фишера—Йетса): новые и пропущенные группы идут первыми,
   * но вразнобой; повторение — следом, тоже вразнобой.
   *
   * Иероглифы одного слова тренируются подряд слева направо
   * («高兴» → сначала 高, потом 兴; «老师» → сначала 老, потом 师).
   */
  buildQueue(chars, random = Math.random) {
    var _a;
    const shuffle = (items) => {
      for (let i = items.length - 1; i > 0; i -= 1) {
        const j = Math.min(i, Math.floor(random() * (i + 1)));
        [items[i], items[j]] = [items[j], items[i]];
      }
      return items;
    };
    const entryByChar = new Map(chars.map((entry) => [entry.char, entry]));
    const sourceIndex = new Map(chars.map((entry, index) => [entry.char, index]));
    const wordKey = (word) => `${word.word}\0${word.pinyin}\0${word.translation}\0${word.sourcePath}\0${word.line}`;
    const uniqueWords = /* @__PURE__ */ new Map();
    for (const entry of chars) {
      for (const word of entry.words) {
        const key = wordKey(word);
        if (!uniqueWords.has(key)) uniqueWords.set(key, word);
      }
    }
    const wordOrder = new Map([...uniqueWords.keys()].map((key, index) => [key, index]));
    const candidates = [...uniqueWords.entries()].map(([key, word]) => ({ key, word, chars: uniqueChars(word.word) })).filter((item) => item.chars.length >= 2).sort(
      (left, right) => {
        var _a2, _b;
        return right.chars.length - left.chars.length || ((_a2 = wordOrder.get(left.key)) != null ? _a2 : 0) - ((_b = wordOrder.get(right.key)) != null ? _b : 0);
      }
    );
    const assigned = /* @__PURE__ */ new Set();
    const groups = [];
    for (const candidate of candidates) {
      const unassigned = candidate.chars.filter(
        (ch) => !assigned.has(ch) && entryByChar.has(ch)
      );
      if (unassigned.length < 2) continue;
      for (const ch of unassigned) assigned.add(ch);
      groups.push({
        word: candidate.word,
        chars: unassigned,
        order: Math.min(...unassigned.map((ch) => {
          var _a2;
          return (_a2 = sourceIndex.get(ch)) != null ? _a2 : 0;
        }))
      });
    }
    for (const entry of chars) {
      if (assigned.has(entry.char)) continue;
      groups.push({
        word: entry.words[0],
        chars: [entry.char],
        order: (_a = sourceIndex.get(entry.char)) != null ? _a : 0
      });
    }
    groups.sort((left, right) => left.order - right.order);
    const findWord = (entry, target) => {
      const targetKey = wordKey(target);
      return entry.words.find((word) => word === target || wordKey(word) === targetKey);
    };
    const toEntries = (group) => group.chars.map((ch) => {
      const entry = entryByChar.get(ch);
      const chosen = findWord(entry, group.word);
      if (!chosen) return entry;
      const words = entry.words[0] === chosen ? entry.words : [chosen, ...entry.words.filter((word) => word !== chosen)];
      return { char: ch, words };
    });
    const isFreshGroup = (group) => group.chars.some((ch) => {
      const state = this.progress[ch];
      return !state || state.completed === 0;
    });
    const freshGroups = groups.filter(isFreshGroup);
    const reviewGroups = groups.filter((group) => !isFreshGroup(group));
    const queue = [];
    for (const group of shuffle(freshGroups)) queue.push(...toEntries(group));
    for (const group of shuffle(reviewGroups)) queue.push(...toEntries(group));
    return queue;
  }
  /**
   * Цель сессии — сколько иероглифов нужно написать за запуск.
   * Пропуски не засчитываются: вместо пропущенного иероглифа даётся другой.
   * 0 в настройках — все иероглифы источника.
   */
  getSessionGoal(poolSize) {
    const limit = this.settings.sessionSize;
    if (limit <= 0) return poolSize;
    return Math.min(limit, poolSize);
  }
  // ——— запуск тренировки ———
  async startPractice(specificPath) {
    const source = specificPath != null ? specificPath : this.settings.source;
    let chars;
    try {
      chars = await this.loadSource(source);
    } catch (error) {
      console.error("Obsidianzi: \u043E\u0448\u0438\u0431\u043A\u0430 \u0447\u0442\u0435\u043D\u0438\u044F \u0438\u0441\u0442\u043E\u0447\u043D\u0438\u043A\u0430", error);
      new import_obsidian4.Notice(t("notice.readError"));
      return;
    }
    if (chars.length === 0) {
      new import_obsidian4.Notice(
        source ? t("notice.noCardsSource", { source }) : t("notice.noCardsVault")
      );
      return;
    }
    const queue = this.buildQueue(chars);
    if (queue.length === 0) {
      new import_obsidian4.Notice(t("notice.noChars"));
      return;
    }
    new PracticeModal(this.app, this, queue).open();
  }
  async practiceCurrentNote() {
    const file = this.app.workspace.getActiveFile();
    if (!file || file.extension !== "md") {
      new import_obsidian4.Notice(t("notice.openNote"));
      return;
    }
    await this.startPractice(file.path);
  }
};
