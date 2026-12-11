"use strict";

var assert = require("node:assert/strict");
var fs = require("node:fs");
var path = require("node:path");
var test = require("node:test");
var loadCmsData = require("../scripts/load-cms-data.js");

var root = path.resolve(__dirname, "..");
var applicationUrl = "https://app.zornicare.com/enrollment/apls/apply";
var programs = ["preschool", "kindergarten", "after-school", "saturday-school", "summer-camp"];
var pages = programs.map(function (program) { return program + ".html"; });

function read(file) {
  return fs.readFileSync(path.join(root, file), "utf8");
}

test("enrollment step two links directly to the online application", function () {
  var page = read("enrollment-process.html");
  assert.match(page, /<a href="https:\/\/app\.zornicare\.com\/enrollment\/apls\/apply" class="btn btn-ghost">Apply here<\/a>/);
  assert.doesNotMatch(page, /return it to the office|View application forms/i);
});

test("forms page offers one application button instead of program-specific applications", function () {
  var page = read("forms.html");
  assert.match(page, /<a href="https:\/\/app\.zornicare\.com\/enrollment\/apls\/apply" class="btn btn-primary">Apply here<\/a>/);
  assert.equal((page.match(/https:\/\/app\.zornicare\.com\/enrollment\/apls\/apply/g) || []).length, 1);
  assert.doesNotMatch(page, /data-application-program=/);
  assert.match(page, /data-program-documents="summer-camp"/);
});

test("program pages do not show program-specific application links", function () {
  var tuition = loadCmsData(root).tuition.programs;
  programs.forEach(function (program) {
    assert.equal(tuition[program].applicationUrl, applicationUrl, program);
  });
  pages.forEach(function (page) {
    assert.doesNotMatch(read(page), /data-application-program=|https:\/\/app\.zornicare\.com\/enrollment\/apls\/apply/, page);
  });
  assert.match(read("summer-camp.html"), /pdfs\/Summer-Camp-Flyer-2026\.pdf/);
});

test("retired application PDFs are not included in the public deployment list", function () {
  var script = read(".github/scripts/prepare-site.sh");
  [
    "Preschool-Application.pdf",
    "Kindergarten-1st-Grade-Application.pdf",
    "Summer-Camp-Application-2026.pdf",
    "Chinese-Japanese MW-W afterschool classes-Fall 2026_Final.pdf",
    "Sat. school classes_APLS_Fall 2026_Final.pdf"
  ].forEach(function (file) {
    assert.ok(!script.includes(file), file);
    assert.equal(fs.existsSync(path.join(root, "pdfs", file)), false, file);
  });
});
