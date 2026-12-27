const adHocSign = require("./adHocSign.cjs").default;
const forceX11 = require("./forceX11.cjs").default;

/** Both scripts skip the platforms they aren't meant for. */
exports.default = function afterPack(context) {
  forceX11(context);
  adHocSign(context);
};
