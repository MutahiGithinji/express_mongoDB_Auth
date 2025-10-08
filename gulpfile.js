//import dependencies

import { src, dest, watch, series } from "gulp";
import * as compiler from "sass";
import sass from "gulp-sass";

const sassCompiler = sass(compiler);

//file path
const files = {
    scssPath: "./public/css/**.scss",
    cssPath: "./public/css"
};

//build style task
function buildStyles() {
  return src(files.scssPath)
    .pipe(sassCompiler().on("error", sassCompiler.logError))
    .pipe(dest(files.cssPath));
}

//watch task
function watchTask() {
  watch([files.scssPath], buildStyles);
}

//default gulp task
export default series(buildStyles, watchTask);
