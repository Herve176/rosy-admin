import { Wl as map } from "./core-BPDB2tc5.js";
// node_modules/rxjs/dist/esm/internal/util/mapOneOrManyArgs.js
var { isArray: isArray$1 } = Array;
function callOrApply(fn, args) {
	return isArray$1(args) ? fn(...args) : fn(args);
}
function mapOneOrManyArgs(fn) {
	return map((args) => callOrApply(fn, args));
}
// node_modules/rxjs/dist/esm/internal/util/argsArgArrayOrObject.js
var { isArray } = Array;
var { getPrototypeOf, prototype: objectProto, keys: getKeys } = Object;
function argsArgArrayOrObject(args) {
	if (args.length === 1) {
		const first = args[0];
		if (isArray(first)) return {
			args: first,
			keys: null
		};
		if (isPOJO(first)) {
			const keys = getKeys(first);
			return {
				args: keys.map((key) => first[key]),
				keys
			};
		}
	}
	return {
		args,
		keys: null
	};
}
function isPOJO(obj) {
	return obj && typeof obj === "object" && getPrototypeOf(obj) === objectProto;
}
// node_modules/rxjs/dist/esm/internal/util/createObject.js
function createObject(keys, values) {
	return keys.reduce((result, key, i) => (result[key] = values[i], result), {});
}
export { argsArgArrayOrObject as n, mapOneOrManyArgs as r, createObject as t };
