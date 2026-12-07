const fs = require('fs');
const src = fs.readFileSync(__dirname + '/content.js', 'utf8');
const { globToRe } = new Function(src + '\nreturn { globToRe };')();

const cases = [
  // [glob, path, expected]
  ['**/*.md', 'docs/code-map/x.md', true],
  ['**/*.md', 'a/b/c/x.md', true],
  ['**/*.md', 'x.md', true],
  ['**/*.md', 'docs/x.markdown', false],
  ['**/pom.xml', 'pom.xml', true],
  ['**/pom.xml', 'mod/pom.xml', true],
  ['**/pom.xml', 'mod/pom.xml.bak', false],
  ['**/*Test.java', 'src/test/java/foo/FooTest.java', true],
  ['**/*Test.java', 'src/main/java/foo/Foo.java', false],
  ['*-common/**/thrift/*.java',
    'foo-common/src/main/java/com/example/foo/thrift/TFooInfo.java', true],
  ['*-common/**/thrift/*.java',
    'foo-server/src/main/java/com/example/foo/thrift/TFooInfo.java', false],
  ['*-common/**/thrift/*.java',
    'foo-common/src/main/java/com/example/foo/thrift/sub/TFooInfo.java', false],
  ['src/*.js', 'src/a.js', true],
  ['src/*.js', 'src/x/a.js', false],
];

let fail = 0;
for (const [glob, path, want] of cases) {
  const got = globToRe(glob).test(path);
  if (got !== want) {
    fail++;
    console.log(`FAIL ${glob}  vs  ${path}  want=${want} got=${got}`);
  }
}
console.log(fail ? `${fail} failed` : `all ${cases.length} passed`);
process.exit(fail ? 1 : 0);
