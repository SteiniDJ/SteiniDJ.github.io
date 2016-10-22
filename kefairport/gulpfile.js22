
/* jshint node: true */
/* eslint no-undef: "error"*/
/*eslint-env node*/

const gulp = require('gulp');
const sass = require('gulp-sass');
const sassLint = require('gulp-sass-lint');
const eslint = require('gulp-eslint');
const babel = require('gulp-babel');
const browserSync = require('browser-sync').create();

gulp.task('lint-javascript', () => {
    return gulp.src(['src/*.js','!node_modules/**'])
        .pipe(eslint())
        .pipe(eslint.format())
        .pipe(eslint.failOnError());
});

gulp.task('lint-scss', () => {
    return gulp.src('src/*.s+(a|c)ss')
        .pipe(sassLint({indentation: -4}))
        .pipe(sassLint.format())
        .pipe(sassLint.failOnError());
});

gulp.task('lint-css', function lintCssTask() {
    const gulpStylelint = require('gulp-stylelint');

    return gulp
        .src('dist/**/*.css')
        .pipe(gulpStylelint({
            reporters: [
                {formatter: 'string', console:true}
            ]
        }));
});

gulp.task('serve', () => {
    browserSync.init({
        server: {
            baseDir: "./"
        }
    });

    gulp.watch("./src/*.scss", ['sassInject']);
    gulp.watch("*.html").on('change', browserSync.reload);
    gulp.watch(".dist/*.css").on('change', browserSync.reload);
});

gulp.task('sass', function () {
    return gulp.src('./src/*.scss')
        .pipe(sass({outputStyle: 'expanded', indentWidth: '4'}).on('error', sass.logError))
        .pipe(gulp.dest('./dist/styles'));
});

gulp.task('sass:watch', function () {
  gulp.watch('./src/*.scss', ['sass']);
});

gulp.task('sassInject', function() {
    return gulp.src("src/*.scss")
        .pipe(sass({outputStyle: 'expanded', indentWidth: '4'}))
        .pipe(gulp.dest("./dist/styles"))
        .pipe(browserSync.stream());
});

gulp.task('babel', () => {
    return gulp.src('src/main.js')
        .pipe(babel({
            presets: ['es2015']
        }))
        .pipe(gulp.dest('dist/js'));
});

gulp.task('lint', ['lint-scss', 'lint-javascript', 'lint-css']);

gulp.task('default', ['lint', 'sass', 'babel', 'serve']);
